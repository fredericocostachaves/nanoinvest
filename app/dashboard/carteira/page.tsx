import { notFound } from "next/navigation";
import Link from "next/link";
import { loadUserData } from "@/lib/data";
import { formatBRL, formatPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ImportCatalogButton } from "@/components/forms/import-catalog";

export const dynamic = "force-dynamic";

export default async function CarteiraPage() {
  const data = await loadUserData();
  if (!data) notFound();
  const { report } = data;

  const holdings = [...report.holdings].sort((a, b) => b.totalCurrent - a.totalCurrent);
  const hasHoldings = holdings.some((h) => h.totalCurrent !== 0 || h.invested !== 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Carteira</h1>
          <p className="mt-1 text-sm text-slate-500">
            Posições atuais — preço médio, custo, cotação e retorno por ativo.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ImportCatalogButton />
          <Link href="/dashboard/compras">
            <Button size="sm">Registrar compra</Button>
          </Link>
          <Link href="/dashboard/vendas">
            <Button size="sm" variant="outline">Registrar venda</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Posições</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!hasHoldings ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Nenhuma posição ainda. Registre compras e importe o catálogo de ativos para começar.
            </p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Ativo</TH>
                  <TH className="text-right">Qtde</TH>
                  <TH className="text-right">Preço médio</TH>
                  <TH className="text-right">Investido</TH>
                  <TH className="text-right">Cotação</TH>
                  <TH className="text-right">Total atual</TH>
                  <TH className="text-right">Resultado</TH>
                  <TH className="text-right">Divid. acum.</TH>
                  <TH className="text-right">Retorno</TH>
                </TR>
              </THead>
              <TBody>
                {holdings.map((h) => (
                  <TR key={h.code}>
                    <TD>
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-600">
                          {h.code.slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{h.code}</p>
                          <p className="text-xs text-slate-400">{h.name}</p>
                        </div>
                      </div>
                    </TD>
                    <TD className="text-right tabular-nums">{h.quantity}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(h.avgPrice)}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(h.invested)}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(h.currentPrice)}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(h.totalCurrent)}</TD>
                    <TD className="text-right">
                      <Badge variant={h.quoteResult !== null && h.quoteResult >= 0 ? "green" : "red"}>
                        {formatPercent(h.quoteResult)}
                      </Badge>
                    </TD>
                    <TD className="text-right tabular-nums">{formatBRL(h.dividends)}</TD>
                    <TD className="text-right">
                      <Badge variant={h.totalReturn !== null && h.totalReturn >= 0 ? "green" : "red"}>
                        {formatPercent(h.totalReturn)}
                      </Badge>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
