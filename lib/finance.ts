/**
 * Core financial engine for NanoInvest.
 *
 * This mirrors the rules of the source spreadsheet ("Registro de Ativos - Renda
 * Variável"). The source of truth is the transaction log (purchases, sales,
 * dividends); derived values are never stored — they are computed here.
 *
 * Key rules reproduced:
 *  - Preço médio: weighted average purchase cost INCLUDING fees (liquidação +
 *    bolsa/emolumentos), recomputed using the *average cost* method after sales.
 *  - LUCRO LÍQUIDO on a sale = (preço - preço médio)*qtd - custos da venda.
 *  - Compensação de prejuízo: losses offset profits within the same asset class
 *    bucket (FII | ETF | AÇÃO). The pool is consumed as profits are realized.
 *  - Fator de isenção: 1 = não isento, 0 = isento. Auto rule: monthly total of
 *    sales of that asset class ≤ R$ 20.000 → isento (no IRPF). Can be overridden.
 *  - IRRF (FII): 0,005% of the sale value.
 *  - IRPF: 20% of (lucro - prejuízo descontado).
 *  - RESULTADO DA COTA = (total_atual - investido) / investido.
 *  - RETORNO = (total_atual + dividendos_acumulados - investido) / investido.
 */

export type AssetClass = "FII" | "ETF" | "ACAO";

export interface PurchaseInput {
  code: string;
  date: string; // YYYY-MM-DD
  quantity: number;
  price: number;
  settlementFee?: number;
  exchangeFee?: number;
}

export interface SaleInput {
  code: string;
  assetClass: AssetClass;
  operationType: string;
  date: string; // YYYY-MM-DD
  quantity: number;
  price: number;
  settlementFee?: number;
  exchangeFee?: number;
  exemptionOverride?: number | null; // 0 isento, 1 não isento, null automático
}

export interface DividendInput {
  code: string;
  date: string;
  amount: number;
}

export interface AssetInput {
  code: string;
  name: string;
  cnpj: string | null;
  assetClass: AssetClass;
  assetType: string | null;
  subType: string | null;
  currentPrice: number | null;
}

const n = (v: number | string | null | undefined): number =>
  v === null || v === undefined || v === "" ? 0 : Number(v);

const round2 = (v: number) => Math.round(v * 100) / 100;

/** IRRF rate per asset class (matching the spreadsheet). */
export const IRRF_RATE: Record<AssetClass, number> = {
  FII: 0.00005, // 0,005%
  ETF: 0,
  ACAO: 0,
};

export const IRPF_RATE = 0.2; // 20%
/** R$ 20.000 monthly sales threshold below which the class month is exempt. */
export const EXEMPTION_MONTHLY_LIMIT = 20000;

const key = (date: string) => date.slice(0, 7); // YYYY-MM

export const ASSET_CLASSES: AssetClass[] = ["FII", "ETF", "ACAO"];

function feeOf(input: { settlementFee?: number; exchangeFee?: number }): number {
  return n(input.settlementFee) + n(input.exchangeFee);
}

interface BuyEvent {
  kind: "buy";
  date: string;
  qty: number;
  cost: number; // qty*price + fees
}
interface SellEvent {
  kind: "sell";
  date: string;
  qty: number;
  price: number;
  fees: number;
  id: number;
}
type Event = BuyEvent | SellEvent;

export interface CostSimulation {
  qty: number;
  avg: number;
  totalCost: number;
  saleDetail: SaleDetail[];
}

export interface SaleDetail {
  sale: SaleInput;
  avgBefore: number;
  basis: number;
  profit: number;
}



/**
 * Simulates the average-cost method for one asset code across its whole buy/sell
 * history. Returns the remaining holdings and the realized profit of each sale
 * (profession used by the tax engine).
 */
export function simulateCost(code: string, buys: PurchaseInput[], sells: SaleInput[]): CostSimulation {
  const buyEvents: BuyEvent[] = buys
    .filter((b) => b.code === code)
    .map((b) => ({
      kind: "buy" as const,
      date: b.date,
      qty: n(b.quantity),
      cost: n(b.price) * n(b.quantity) + feeOf(b),
    }));
  const sellEvents: SellEvent[] = sells
    .filter((s) => s.code === code)
    .map((s, idx) => ({
      kind: "sell" as const,
      date: s.date,
      qty: n(s.quantity),
      price: n(s.price),
      fees: feeOf(s),
      id: idx,
    }));

  const events: Event[] = [...buyEvents, ...sellEvents];
  // Deterministic chronological order: buys before sells on the same day.
  events.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.kind !== b.kind) return a.kind === "buy" ? -1 : 1;
    return a.kind === "buy" ? 0 : (a as SellEvent).id - (b as SellEvent).id;
  });

  let qty = 0;
  let totalCost = 0;
  const saleDetail: SaleDetail[] = [];

  for (const ev of events) {
    if (ev.kind === "buy") {
      qty += ev.qty;
      totalCost += ev.cost;
    } else {
      const avg = qty > 0 ? totalCost / qty : 0;
      const basis = round2(avg * ev.qty);
      const profit = round2(n(ev.price) * ev.qty - basis - ev.fees);
      // Locate the original sale input to attach detail.
      totalCost = round2(totalCost - basis);
      qty -= ev.qty;
      if (qty < 0) qty = 0;
      if (totalCost < 0) totalCost = 0;
      saleDetail.push({ sale: sells.find((s) => s.code === code)!, avgBefore: avg, basis, profit });
    }
  }

  const avg = qty > 0 ? totalCost / qty : 0;
  return { qty, avg, totalCost: round2(totalCost), saleDetail };
}

/**
 * Computes the per-sale tax outcome applying the compensation-of-losses logic.
 * Losses are pooled per asset class; profits, when not exempt, offset against the
 * pool and pay IRPF at 20% on the remainder.
 */
export function computeSaleTaxes(buys: PurchaseInput[], sells: SaleInput[]): SaleTax[] {
  // Deduplicate by identity to keep simulate mapping simple: we recompute basis per sale.
  const sales: SaleTax[] = [];
  const pools: Record<AssetClass, number> = { FII: 0, ETF: 0, ACAO: 0 };

  // Precompute cost basis per sale: run simulation per code, attach details in chronological sale order.
  const codes = Array.from(new Set(sells.map((s) => s.code)));
  const basisByKey = new Map<SaleInput, SaleDetail>();
  for (const code of codes) {
    const sim = simulateCost(code, buys, sells);
    sim.saleDetail.forEach((d) => basisByKey.set(d.sale, d));
  }

  // Monthly gross per asset class, for the automatic R$20k exemption.
  const monthlyGross = new Map<string, number>();
  for (const s of sells) {
    const k = `${s.assetClass}|${key(s.date)}`;
    monthlyGross.set(k, (monthlyGross.get(k) ?? 0) + n(s.price) * n(s.quantity));
  }

  const ordered = [...sells].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return 0;
  });

  for (const s of ordered) {
    const detail = basisByKey.get(s);
    const gross = n(s.price) * n(s.quantity);
    const profit = detail ? detail.profit : round2(gross - n(s.quantity) * avgFallback(s, buys));
    const rateIRRF = IRRF_RATE[s.assetClass] ?? 0;
    const irrf = round2(rateIRRF * gross);

    // Exemption: override wins, else monthly R$20k rule.
    let factor: number;
    if (s.exemptionOverride === 0 || s.exemptionOverride === 1) {
      factor = s.exemptionOverride;
    } else {
      const monthly = monthlyGross.get(`${s.assetClass}|${key(s.date)}`) ?? 0;
      factor = monthly > EXEMPTION_MONTHLY_LIMIT ? 1 : 0;
    }

    let lossOffset = 0;
    let taxableProfit = 0;
    let taxIRPF = 0;

    if (profit < 0) {
      pools[s.assetClass] = round2(pools[s.assetClass] + Math.abs(profit));
    } else if (profit > 0) {
      if (factor === 1) {
        lossOffset = Math.min(profit, pools[s.assetClass]);
        pools[s.assetClass] = round2(pools[s.assetClass] - lossOffset);
        taxableProfit = round2(profit - lossOffset);
        taxIRPF = round2(IRPF_RATE * Math.max(0, taxableProfit));
      }
      // Exempt (factor 0): no IRPF, losses remain available.
    }

    sales.push({
      code: s.code,
      assetClass: s.assetClass,
      operationType: s.operationType,
      date: s.date,
      gross,
      basis: detail ? round2(detail.basis) : round2(avgFallback(s, buys) * n(s.quantity)),
      saleFees: feeOf(s),
      profit,
      rateIRRF,
      irrf,
      exempt: factor === 0,
      factor,
      lossOffset,
      taxableProfit,
      taxIRPF,
    });
  }

  return sales;
}

function avgFallback(s: SaleInput, buys: PurchaseInput[]): number {
  // Only used if simulation detail is unavailable; weighted avg of buys.
  const cb = buys.filter((b) => b.code === s.code);
  const qty = cb.reduce((a, b) => a + n(b.quantity), 0);
  if (qty === 0) return 0;
  return round2(
    cb.reduce((a, b) => a + (n(b.price) * n(b.quantity) + feeOf(b)), 0) / qty,
  );
}

export interface SaleTax {
  code: string;
  assetClass: AssetClass;
  operationType: string;
  date: string;
  gross: number;
  basis: number;
  saleFees: number;
  profit: number;
  rateIRRF: number;
  irrf: number;
  exempt: boolean;
  factor: number;
  lossOffset: number;
  taxableProfit: number;
  taxIRPF: number;
}

export interface Holding extends AssetInput {
  quantity: number;
  avgPrice: number;
  invested: number;
  totalCurrent: number;
  quoteResult: number | null;
  dividends: number;
  totalReturn: number | null;
}

export interface PortfolioReport {
  holdings: Holding[];
  totals: {
    invested: number;
    current: number;
    dividends: number;
    result: number; // current - invested
    totalReturn: number;
  };
  allocation: Allocation[];
}

export interface Allocation {
  assetClass: string | null;
  assetType: string | null;
  subType: string | null;
  current: number;
  pct: number; // 0..1
}

export function computeReport(
  assets: AssetInput[],
  buys: PurchaseInput[],
  sells: SaleInput[],
  dividends: DividendInput[],
): PortfolioReport {
  const holdingMap = new Map<string, Holding>();

  for (const a of assets) {
    const sim = simulateCost(a.code, buys, sells);
    const div = dividends
      .filter((d) => d.code === a.code)
      .reduce((acc, d) => acc + n(d.amount), 0);
    const quantity = sim.qty;
    const invested = sim.totalCost;
    const totalCurrent = n(a.currentPrice) * quantity;
    const quoteResult =
      invested > 0 ? (totalCurrent - invested) / invested : null;
    const totalReturn =
      invested > 0 ? (totalCurrent + div - invested) / invested : null;

    holdingMap.set(a.code, {
      ...a,
      quantity,
      avgPrice: sim.avg,
      invested: round2(invested),
      totalCurrent: round2(totalCurrent),
      quoteResult,
      dividends: round2(div),
      totalReturn,
    });
  }

  // Include codes that have transactions but no registry entry yet.
  const known = new Set(assets.map((a) => a.code));
  const transacted = new Set([
    ...buys.map((b) => b.code),
    ...sells.map((s) => s.code),
    ...dividends.map((d) => d.code),
  ]);
  for (const code of transacted) {
    if (known.has(code)) continue;
    const sim = simulateCost(code, buys, sells);
    const div = dividends
      .filter((d) => d.code === code)
      .reduce((a, b) => a + n(b.amount), 0);
    const quantity = sim.qty;
    const invested = sim.totalCost;
    const totalCurrent = 0;
    const quoteResult =
      invested > 0 ? (totalCurrent - invested) / invested : null;
    const totalReturn =
      invested > 0 ? (totalCurrent + div - invested) / invested : null;
    holdingMap.set(code, {
      code,
      name: code,
      cnpj: null,
      assetClass: "FII",
      assetType: null,
      subType: null,
      currentPrice: 0,
      quantity,
      avgPrice: sim.avg,
      invested: round2(invested),
      totalCurrent: 0,
      quoteResult,
      dividends: round2(div),
      totalReturn,
    });
  }

  const holdings = Array.from(holdingMap.values());
  const investSum = holdings.reduce((a, h) => a + h.invested, 0);
  const currentSum = holdings.reduce((a, h) => a + h.totalCurrent, 0);
  const divSum = holdings.reduce((a, h) => a + h.dividends, 0);
  const result = currentSum - investSum;
  const totalReturn = investSum > 0 ? (currentSum + divSum - investSum) / investSum : 0;

  // Allocation pivot by class -> type -> subtype based on current value.
  const buckets = new Map<string, Allocation>();
  for (const h of holdings) {
    if (h.totalCurrent === 0) continue;
    const cls = h.assetClass ?? null;
    const ty = h.assetType ?? null;
    const st = h.subType ?? null;
    const k = `${cls}|${ty}|${st}`;
    const cur = buckets.get(k) ?? { assetClass: cls, assetType: ty, subType: st, current: 0, pct: 0 };
    cur.current += h.totalCurrent;
    buckets.set(k, cur);
  }
  const allocation = Array.from(buckets.values())
    .map((a) => ({ ...a, pct: currentSum > 0 ? a.current / currentSum : 0 }))
    .sort((a, b) => b.current - a.current);

  return {
    holdings,
    totals: {
      invested: round2(investSum),
      current: round2(currentSum),
      dividends: round2(divSum),
      result: round2(result),
      totalReturn,
    },
    allocation,
  };
}
