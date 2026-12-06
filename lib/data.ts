import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";
import { assets, purchases, sales, dividends } from "./schema";
import { eq, count } from "drizzle-orm";
import {
  computeReport,
  computeSaleTaxes,
  type AssetInput,
  type PurchaseInput,
  type SaleInput,
  type DividendInput,
  type AssetClass,
} from "./finance";

export interface PortfolioCounts {
  assets: number;
  purchases: number;
  sales: number;
  dividends: number;
}

export async function loadCounts(userId: string): Promise<PortfolioCounts> {
  const [a, p, s, d] = await Promise.all([
    db.select({ c: count() }).from(assets).where(eq(assets.ownerId, userId)),
    db.select({ c: count() }).from(purchases).where(eq(purchases.ownerId, userId)),
    db.select({ c: count() }).from(sales).where(eq(sales.ownerId, userId)),
    db.select({ c: count() }).from(dividends).where(eq(dividends.ownerId, userId)),
  ]);
  return {
    assets: a[0]?.c ?? 0,
    purchases: p[0]?.c ?? 0,
    sales: s[0]?.c ?? 0,
    dividends: d[0]?.c ?? 0,
  };
}

export interface UserData {
  userId: string;
  name: string;
  email: string;
  assets: AssetInput[];
  purchases: PurchaseInput[];
  sales: SaleInput[];
  dividends: DividendInput[];
  assetsRaw: (typeof assets.$inferSelect)[];
  purchasesRaw: (typeof purchases.$inferSelect)[];
  salesRaw: (typeof sales.$inferSelect)[];
  dividendsRaw: (typeof dividends.$inferSelect)[];
  report: ReturnType<typeof computeReport>;
  saleTaxes: ReturnType<typeof computeSaleTaxes>;
}

export async function loadUserData(): Promise<UserData | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session?.user?.id;
  if (!userId) return null;

  const [assetRows, purchaseRows, saleRows, dividendRows] = await Promise.all([
    db.select().from(assets).where(eq(assets.ownerId, userId)),
    db.select().from(purchases).where(eq(purchases.ownerId, userId)),
    db.select().from(sales).where(eq(sales.ownerId, userId)),
    db.select().from(dividends).where(eq(dividends.ownerId, userId)),
  ]);

  const assetsInput: AssetInput[] = assetRows.map((a) => ({
    code: a.code,
    name: a.name,
    cnpj: a.cnpj,
    assetClass: a.assetClass as AssetClass,
    assetType: a.assetType,
    subType: a.subType,
    currentPrice: a.currentPrice === null ? null : Number(a.currentPrice),
  }));

  const purchasesInput: PurchaseInput[] = purchaseRows.map((p) => ({
    code: p.code,
    date: p.date,
    quantity: p.quantity,
    price: Number(p.price),
    settlementFee: Number(p.settlementFee ?? "0"),
    exchangeFee: Number(p.exchangeFee ?? "0"),
  }));

  const salesInput: SaleInput[] = saleRows.map((s) => ({
    code: s.code,
    assetClass: s.assetClass as AssetClass,
    operationType: s.operationType,
    date: s.date,
    quantity: s.quantity,
    price: Number(s.price),
    settlementFee: Number(s.settlementFee ?? "0"),
    exchangeFee: Number(s.exchangeFee ?? "0"),
    exemptionOverride: s.exemptionOverride,
  }));

  const dividendsInput: DividendInput[] = dividendRows.map((d) => ({
    code: d.code,
    date: d.date,
    amount: Number(d.amount),
  }));

  const report = computeReport(assetsInput, purchasesInput, salesInput, dividendsInput);
  const saleTaxes = computeSaleTaxes(purchasesInput, salesInput);

  return {
    userId,
    name: session?.user?.name ?? "Investidor",
    email: session?.user?.email ?? "",
    assets: assetsInput,
    purchases: purchasesInput,
    sales: salesInput,
    dividends: dividendsInput,
    assetsRaw: assetRows,
    purchasesRaw: purchaseRows,
    salesRaw: saleRows,
    dividendsRaw: dividendRows,
    report,
    saleTaxes,
  };
}
