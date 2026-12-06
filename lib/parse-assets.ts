import type { AssetClass, AssetInput } from "./finance";

type Cell = unknown;

const ASSET_CLASSES = ["FII", "ETF", "ACAO"] as const;

function asAssetClass(value: string): AssetClass {
  const up = value.toUpperCase();
  return (ASSET_CLASSES as readonly string[]).includes(up) ? (up as AssetClass) : "FII";
}

/** Normalize a header cell: lowercase, strip accents/spaces/underscores/dashes. */
function normalizeHeader(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s_-]+/g, "")
    .trim();
}

type Field = keyof Omit<AssetInput, "currentPrice"> | "currentPrice";

const HEADER_MAP: Record<string, Field> = {
  codigo: "code",
  code: "code",
  ativo: "code",
  ticker: "code",
  cod: "code",
  nome: "name",
  name: "name",
  descricao: "name",
  desc: "name",
  cnpj: "cnpj",
  documento: "cnpj",
  classe: "assetClass",
  class: "assetClass",
  tipo: "assetType",
  type: "assetType",
  tipoativo: "assetType",
  categoriainvestimento: "assetType",
  subtipo: "subType",
  subtype: "subType",
  subtipoativo: "subType",
  preco: "currentPrice",
  price: "currentPrice",
  cotacao: "currentPrice",
  cotacaoatual: "currentPrice",
  valor: "currentPrice",
};

/** Column order used when the file has no header row. */
const DEFAULT_ORDER: Field[] = [
  "code",
  "name",
  "cnpj",
  "assetClass",
  "assetType",
  "subType",
  "currentPrice",
];

/** Coerce an Excel/Csv cell to a trimmed string. */
function coalesce(cell: Cell): string {
  if (cell === null || cell === undefined) return "";
  if (typeof cell === "string") return cell;
  if (typeof cell === "number" || typeof cell === "boolean") return String(cell);
  if (cell instanceof Date) return cell.toISOString();
  if (typeof cell === "object") {
    const c = cell as Record<string, unknown>;
    if (Array.isArray(c.richText)) {
      return (c.richText as { text?: string }[]).map((t) => t.text ?? "").join("");
    }
    if (c.result !== undefined) return coalesce(c.result);
    if (c.v !== undefined) return coalesce(c.v);
    if (c.text !== undefined) return String(c.text);
  }
  return String(cell);
}

function asNumber(s: string): number | null {
  const t = s.trim().replace(/\.(?=.*\.)/g, "").replace(",", ".");
  if (t === "") return null;
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : null;
}

function cellStr(row: string[], col: number | undefined): string {
  if (col === undefined) return "";
  if (col < 0 || col >= row.length) return "";
  return row[col] ?? "";
}

/** Map raw rows (with or without a header) into AssetInput objects. */
export function parseRows(rows: string[][]): AssetInput[] {
  if (rows.length === 0) return [];

  const data = rows.map((r) => r.map(coalesce));

  // Detect a header row: at least one cell matches a known column name.
  const hasHeader = data[0].some((h) => h !== "" && h in HEADER_MAP);
  const headerRow = hasHeader ? data[0] : [];
  const dataRows = hasHeader ? data.slice(1) : data;

  const colIndex: Partial<Record<Field, number>> = {};

  if (hasHeader) {
    headerRow.forEach((h, i) => {
      const key = HEADER_MAP[normalizeHeader(h)];
      if (key) colIndex[key] = i;
    });
  } else {
    DEFAULT_ORDER.forEach((field, i) => {
      colIndex[field] = i;
    });
  }

  const out: AssetInput[] = [];
  for (const row of dataRows) {
    const code = cellStr(row, colIndex.code).toUpperCase();
    if (!code) continue;
    const currentPrice = asNumber(cellStr(row, colIndex.currentPrice));
    out.push({
      code,
      name: cellStr(row, colIndex.name),
      cnpj: cellStr(row, colIndex.cnpj) || null,
      assetClass: asAssetClass(cellStr(row, colIndex.assetClass) || "FII"),
      assetType: cellStr(row, colIndex.assetType) || null,
      subType: cellStr(row, colIndex.subType) || null,
      currentPrice,
    });
  }
  return out;
}

/** Minimal but robust CSV parser (quotes, embedded commas/newlines, CRLF). */
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cur);
        cur = "";
      } else if (ch === "\n") {
        row.push(cur);
        rows.push(row);
        row = [];
        cur = "";
      } else if (ch !== "\r") {
        cur += ch;
      }
    }
  }

  if (cur !== "" || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/** Parse an .xlsx buffer into rows using exceljs (loaded lazily). */
async function parseXlsx(buffer: Uint8Array): Promise<string[][]> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(buffer) as unknown as Parameters<typeof wb.xlsx.load>[0]);
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const rows: string[][] = [];
  ws.eachRow({ includeEmpty: false }, (row) => {
    const values = (row.values as unknown[]) || [];
    rows.push(values.slice(1).map(coalesce));
  });
  return rows;
}

/** Parse an uploaded file buffer (CSV or XLSX) into assets. */
export async function parseCatalogBuffer(
  buffer: Uint8Array,
  fileName: string,
): Promise<AssetInput[]> {
  const buf = Buffer.from(buffer);
  const lower = fileName.toLowerCase();
  const rows = lower.endsWith(".csv")
    ? parseCSV(buf.toString("utf-8"))
    : await parseXlsx(buf);
  return parseRows(rows);
}
