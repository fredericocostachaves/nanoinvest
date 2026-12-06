"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";
import { assets, purchases, sales, dividends } from "./schema";
import { ASSET_CLASSES, type AssetClass, type AssetInput } from "./finance";
import { DEFAULT_ASSETS } from "./seed-assets";
import { eq, and } from "drizzle-orm";
import { parseCatalogBuffer } from "./parse-assets";

export type ActionState = { ok: boolean; message: string };

async function userId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user?.id ?? null;
}

function str(fd: FormData, name: string): string {
  return String(fd.get(name) ?? "").trim();
}

function num(fd: FormData, name: string): number {
  const raw = String(fd.get(name) ?? "").trim().replace(",", ".");
  const v = parseFloat(raw);
  return Number.isFinite(v) ? v : 0;
}

function int(fd: FormData, name: string): number {
  const raw = String(fd.get(name) ?? "").trim();
  const v = parseInt(raw, 10);
  return Number.isFinite(v) ? v : 0;
}

async function requireOwner(): Promise<string> {
  const id = await userId();
  if (!id) throw new Error("Não autenticado");
  return id;
}

const ok = (message = "Salvo com sucesso"): ActionState => ({ ok: true, message });
const err = (message: string): ActionState => ({ ok: false, message });

function asClass(value: string): AssetClass {
  const up = value.toUpperCase();
  return (ASSET_CLASSES as string[]).includes(up) ? (up as AssetClass) : "FII";
}

// ---------------------------------------------------------------------------
// Assets
// ---------------------------------------------------------------------------

export async function addAsset(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const code = str(fd, "code").toUpperCase();
    if (!code) return err("Código do ativo é obrigatório.");
    const assetClass = asClass(str(fd, "assetClass") || "FII");
    const item: AssetInput = {
      code,
      name: str(fd, "name"),
      cnpj: str(fd, "cnpj") || null,
      assetClass: assetClass,
      assetType: str(fd, "assetType") || null,
      subType: str(fd, "subType") || null,
      currentPrice: null,
    };
    await db.insert(assets).values({ ...item, ownerId, currentPrice: null });
    revalidatePath("/dashboard");
    return ok("Ativo adicionado.");
  } catch (e) {
    return err((e as Error).message || "Erro ao salvar.");
  }
}

export async function deleteAsset(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const code = str(fd, "code").toUpperCase();
    await db.delete(assets).where(and(eq(assets.code, code), eq(assets.ownerId, ownerId)));
    revalidatePath("/dashboard");
    return ok("Ativo removido.");
  } catch (e) {
    return err((e as Error).message || "Erro ao remover.");
  }
}

export async function updateQuote(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const code = str(fd, "code").toUpperCase();
    const price = num(fd, "price");
    // Upsert the asset record if missing, otherwise update the quote.
    await db
      .update(assets)
      .set({ currentPrice: price > 0 ? String(price) : null })
      .where(and(eq(assets.code, code), eq(assets.ownerId, ownerId)));
    revalidatePath("/dashboard");
    return ok("Cotação atualizada.");
  } catch (e) {
    return err((e as Error).message || "Erro ao atualizar.");
  }
}

export async function importDefaultAssets(_prev: ActionState, _fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    let created = 0;
    for (const a of DEFAULT_ASSETS) {
      const existing = await db.query.assets.findFirst({
        where: and(eq(assets.code, a.code), eq(assets.ownerId, ownerId)),
      });
      if (existing) continue;
      await db.insert(assets).values({ ...a, ownerId, currentPrice: null });
      created++;
    }
    revalidatePath("/dashboard");
    return ok(created > 0 ? `Catálogo importado (${created} ativos).` : "Catálogo já importado.");
  } catch (e) {
    return err((e as Error).message || "Erro ao importar.");
  }
}

export async function clearAllData(_prev: ActionState, _fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    await db.delete(dividends).where(eq(dividends.ownerId, ownerId));
    await db.delete(sales).where(eq(sales.ownerId, ownerId));
    await db.delete(purchases).where(eq(purchases.ownerId, ownerId));
    await db.delete(assets).where(eq(assets.ownerId, ownerId));
    revalidatePath("/dashboard");
    return ok("Todos os dados da carteira foram apagados.");
  } catch (e) {
    return err((e as Error).message || "Erro ao apagar os dados.");
  }
}

export async function importAssetsFile(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const file = fd.get("file");
    if (!(file instanceof File)) return err("Nenhum arquivo selecionado.");
    if (file.size === 0) return err("O arquivo está vazio.");

    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await parseCatalogBuffer(buffer, file.name);

    const withCode = parsed.filter((a) => a.code);
    if (withCode.length === 0) {
      return err(
        "Nenhum ativo encontrado. Confira se a coluna de Código existe (ex.: HCTR11).",
      );
    }

    let created = 0;
    let skipped = 0;
    for (const a of withCode) {
      const existing = await db.query.assets.findFirst({
        where: and(eq(assets.code, a.code), eq(assets.ownerId, ownerId)),
      });
      if (existing) {
        skipped++;
        continue;
      }
      await db.insert(assets).values({
        ...a,
        ownerId,
        assetClass: a.assetClass ?? "FII",
        currentPrice: a.currentPrice === null ? null : String(a.currentPrice),
      });
      created++;
    }

    revalidatePath("/dashboard");
    const note = skipped > 0 ? ` (${skipped} ${skipped === 1 ? "já existia" : "já existiam"})` : "";
    return ok(`${created} ${created === 1 ? "ativo importado" : "ativos importados"}${note}.`);
  } catch (e) {
    return err((e as Error).message || "Erro ao importar o arquivo.");
  }
}

// ---------------------------------------------------------------------------
// Purchases
// ---------------------------------------------------------------------------

export async function addPurchase(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const code = str(fd, "code").toUpperCase();
    if (!code) return err("Código do ativo é obrigatório.");
    await db.insert(purchases).values({
      ownerId,
      code,
      date: str(fd, "date") || new Date().toISOString().slice(0, 10),
      quantity: int(fd, "quantity"),
      price: String(num(fd, "price")),
      settlementFee: String(num(fd, "settlementFee")),
      exchangeFee: String(num(fd, "exchangeFee")),
      note: str(fd, "note") || null,
    });
    revalidatePath("/dashboard");
    return ok("Compra registrada.");
  } catch (e) {
    return err((e as Error).message || "Erro ao salvar compra.");
  }
}

export async function deletePurchase(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const id = str(fd, "id");
    await db.delete(purchases).where(and(eq(purchases.id, id), eq(purchases.ownerId, ownerId)));
    revalidatePath("/dashboard");
    return ok("Compra removida.");
  } catch (e) {
    return err((e as Error).message || "Erro ao remover.");
  }
}

// ---------------------------------------------------------------------------
// Sales
// ---------------------------------------------------------------------------

export async function addSale(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const code = str(fd, "code").toUpperCase();
    if (!code) return err("Código do ativo é obrigatório.");
    const assetClass = asClass(str(fd, "assetClass") || "FII");
    const overrideRaw = str(fd, "exemptionOverride");
    const exemptionOverride =
      overrideRaw === "0" || overrideRaw === "1" ? parseInt(overrideRaw, 10) : null;
    await db.insert(sales).values({
      ownerId,
      code,
      assetClass,
      operationType: str(fd, "operationType") || "SWING TRADE",
      date: str(fd, "date") || new Date().toISOString().slice(0, 10),
      quantity: int(fd, "quantity"),
      price: String(num(fd, "price")),
      settlementFee: String(num(fd, "settlementFee")),
      exchangeFee: String(num(fd, "exchangeFee")),
      exemptionOverride,
      note: str(fd, "note") || null,
    });
    revalidatePath("/dashboard");
    return ok("Venda registrada.");
  } catch (e) {
    return err((e as Error).message || "Erro ao salvar venda.");
  }
}

export async function deleteSale(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const id = str(fd, "id");
    await db.delete(sales).where(and(eq(sales.id, id), eq(sales.ownerId, ownerId)));
    revalidatePath("/dashboard");
    return ok("Venda removida.");
  } catch (e) {
    return err((e as Error).message || "Erro ao remover.");
  }
}

// ---------------------------------------------------------------------------
// Dividends
// ---------------------------------------------------------------------------

export async function addDividend(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const code = str(fd, "code").toUpperCase();
    if (!code) return err("Código do ativo é obrigatório.");
    await db.insert(dividends).values({
      ownerId,
      code,
      date: str(fd, "date") || new Date().toISOString().slice(0, 10),
      amount: String(num(fd, "amount")),
    });
    revalidatePath("/dashboard");
    return ok("Dividendo registrado.");
  } catch (e) {
    return err((e as Error).message || "Erro ao salvar dividendo.");
  }
}

export async function deleteDividend(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const ownerId = await requireOwner();
    const id = str(fd, "id");
    await db.delete(dividends).where(and(eq(dividends.id, id), eq(dividends.ownerId, ownerId)));
    revalidatePath("/dashboard");
    return ok("Dividendo removido.");
  } catch (e) {
    return err((e as Error).message || "Erro ao remover.");
  }
}
