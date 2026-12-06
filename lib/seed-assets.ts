import type { AssetInput } from "./finance";

/**
 * Asset catalog from the source spreadsheet ("CARTEIRA DE ATIVOS"). Imported into
 * a user's account on request so they don't have to retype the tickers. Quotes
 * (cotação atual) are left empty — the user enters the live price.
 */
export const DEFAULT_ASSETS: AssetInput[] = [
  { code: "HCTR11", name: "Hectare CE - FI Imobiliario", cnpj: "30.248.180/0001-96", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "VIUR11", name: "Vinci Imoveis Urbanos FI Imobiliario", cnpj: "36.445.587/0001-90", assetClass: "FII", assetType: "TIJOLO", subType: "RENDA URBANA", currentPrice: null },
  { code: "SARE11", name: "Santander Renda de Alugueis FII", cnpj: "32.903.702/0001-71", assetClass: "FII", assetType: "TIJOLO", subType: "LAJES", currentPrice: null },
  { code: "XPCI11", name: "XP Credito Imobiliario Fdo Inv Mob", cnpj: "28.516.301/0001-91", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "PLAG11", name: "Quasar Agro - Fundo de Investimento Imobiliario", cnpj: "32.754.734/0001-52", assetClass: "FII", assetType: "TIJOLO", subType: "AGRO", currentPrice: null },
  { code: "XPSF11", name: "Xp Selection Fundo de Fundos Inv Imob Fii", cnpj: "30.983.020/0001-90", assetClass: "FII", assetType: "PAPEL", subType: "FUNDOS", currentPrice: null },
  { code: "RZAT11", name: "Riza Arctium Real Estate FII", cnpj: "28.267.696/0001-36", assetClass: "FII", assetType: "TIJOLO", subType: "SALE LEASEBACK", currentPrice: null },
  { code: "DEVA11", name: "Devant Recebiveis Imobiliarios FII", cnpj: "37.087.810/0001-37", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "XPML11", name: "XP Malls Fundo de Investimento Imobiliario", cnpj: "28.757.546/0001-00", assetClass: "FII", assetType: "TIJOLO", subType: "SHOPPING", currentPrice: null },
  { code: "PLCR11", name: "Plural Recebiveis Imobiliarios FII", cnpj: "32.527.683/0001-26", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "BTLG11", name: "BTG Pactual Logistica FI Imobiliario", cnpj: "11.839.593/0001-09", assetClass: "FII", assetType: "TIJOLO", subType: "LOGÍSTICA", currentPrice: null },
  { code: "RECR11", name: "FII Rec Recebiveis Imobiliarios", cnpj: "28.152.272/0001-26", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "JSRE11", name: "JS Real Estate Multigestao FII", cnpj: "13.371.132/0001-71", assetClass: "FII", assetType: "TIJOLO", subType: "LAJES", currentPrice: null },
  { code: "URPR11", name: "Urca Prime Renda FII", cnpj: "34.508.872/0001-87", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "VISC11", name: "Vinci Shopping Centers FI Imobiliario", cnpj: "17.554.274/0001-25", assetClass: "FII", assetType: "TIJOLO", subType: "SHOPPING", currentPrice: null },
  { code: "BCRI11", name: "Banestes Recebiveis Imobiliarios FII", cnpj: "22.219.335/0001-38", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "PCIP11", name: "Patria Cred Imob Precos FII RL", cnpj: "28.729.197/0001-13", assetClass: "FII", assetType: "PAPEL", subType: "CRI", currentPrice: null },
  { code: "RECT11", name: "FI Imobiliario - FII Rec Renda Imobiliaria", cnpj: "32.274.163/0001-59", assetClass: "FII", assetType: "TIJOLO", subType: "LAJES", currentPrice: null },
  { code: "TRXF11", name: "TRX Real Estate FII Closed Fund", cnpj: "28.548.288/0001-52", assetClass: "FII", assetType: "TIJOLO", subType: "RENDA URBANA", currentPrice: null },
  { code: "IVVB11", name: "iShares S&P 500 FIC de Fundo de Indice IE", cnpj: "19.909.560/0001-91", assetClass: "ETF", assetType: "AMERICANO", subType: null, currentPrice: null },
  { code: "BOVA11", name: "Ishares Ibovespa Fundo de Indice", cnpj: "10.406.511/0001-61", assetClass: "ETF", assetType: "NACIONAL", subType: null, currentPrice: null },
];

export const ASSET_TYPES: Record<string, string[]> = {
  FII: ["PAPEL", "TIJOLO"],
  ETF: ["AMERICANO", "NACIONAL"],
  ACAO: [],
};

export const FII_SUBTYPES = [
  "CRI",
  "LAJES",
  "LOGÍSTICA",
  "SHOPPING",
  "AGRO",
  "RENDA URBANA",
  "SALE LEASEBACK",
  "FUNDOS",
];
