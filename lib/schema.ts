import { pgTable, text, uuid, timestamp, numeric, integer, date } from "drizzle-orm/pg-core";

/**
 * Domain schema for NanoInvest.
 *
 * Auth (users/sessions/accounts) is managed by Better Auth and lives in its own
 * tables. These tables hold the investment portfolio, keyed by owner (the
 * Better Auth user id) and by asset code (same model as the source spreadsheet).
 *
 * "Automatic" values from the spreadsheet (avg price, total cost, current value,
 * profit/loss, IR tax, dividends accumulated) are computed at runtime in
 * `lib/finance.ts`, never stored — the source of truth is the transaction log.
 */

export const assets = pgTable("asset", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  cnpj: text("cnpj"),
  assetClass: text("asset_class").notNull(), // FII | ETF | ACAO
  assetType: text("asset_type"), // PAPEL | TIJOLO | AMERICANO | NACIONAL
  subType: text("sub_type"), // CRI | LAJES | LOGÍSTICA | SHOPPING | AGRO | RENDA URBANA | SALE LEASEBACK | FUNDOS
  currentPrice: numeric("current_price"), // cotação atual (manual input)
  createdAt: timestamp("created_at").defaultNow(),
});

export const purchases = pgTable("purchase", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull(),
  code: text("code").notNull(),
  date: date("date").notNull(),
  quantity: integer("quantity").notNull(),
  price: numeric("price").notNull(), // unit price
  settlementFee: numeric("settlement_fee").default("0"), // taxa de liquidação
  exchangeFee: numeric("exchange_fee").default("0"), // bolsa / emolumentos
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sales = pgTable("sale", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull(),
  code: text("code").notNull(),
  assetClass: text("asset_class").notNull(), // FII | ETF | ACAO (compensation bucket)
  operationType: text("operation_type").notNull(), // SWING TRADE | DAY TRADE
  date: date("date").notNull(),
  quantity: integer("quantity").notNull(),
  price: numeric("price").notNull(),
  settlementFee: numeric("settlement_fee").default("0"),
  exchangeFee: numeric("exchange_fee").default("0"),
  // 0 = isento, 1 = não isento, null = automático (regra dos R$ 20k/mês)
  exemptionOverride: integer("exemption_override"),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dividends = pgTable("dividend", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull(),
  code: text("code").notNull(),
  date: date("date").notNull(),
  amount: numeric("amount").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
