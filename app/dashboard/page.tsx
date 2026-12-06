import { notFound } from "next/navigation";
import Link from "next/link";
import { loadUserData } from "@/lib/data";
import { formatBRL, formatPercent, cn } from "@/lib/utils";
import { StatCard, AllocationBar } from "@/components/dashboard/stat";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const data = await loadUserData();
  if (!data) notFound();
  const { report, saleTaxes } = data;

  const holdings = [...report.holdings].sort((a, b) => b.totalCurrent - a.totalCurrent);
  const hasHoldings = holdings.some((h) => h.totalCurrent !== 0 || h.invested !== 0);

  const taxInfo = {
    irrf: saleTaxes.reduce((a, s) => a + s.irrf, 0),
    irpf: saleTaxes.reduce((a, s) => a + s.taxIRPF, 0),
    totalProfit: saleTaxes.reduce((a, s) => a + s.profit, 0),
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Visão geral</h1>
        <p className="mt-1 text-sm text-slate-500">
          Resumo da sua carteira · {data.name}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Valor investido" value={formatBRL(report.totals.invested)} />
        <StatCard label="Valor atual" value={formatBRL(report.totals.current)} />
        <StatCard
          label="Resultado da carteira"
          value={formatBRL(report.totals.result)}
          sub={
            report.totals.invested > 0
              ? formatPercent(report.totals.result / report.totals.invested)
              : undefined
          }
          tone={report.totals.result >= 0 ? "green" : "red"}
        />
        <StatCard label="Dividendos acumulados" value={formatBRL(report.totals.dividends)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Retorno total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={cn("text-3xl font-bold tabular-nums", report.totals.totalReturn >= 0 ? "text-emerald-600" : "text-red-600")}>
              {formatPercent(report.totals.totalReturn)}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Inclui valorização + dividendos sobre o investido.
            </p>
            <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">IRRF retido (FII)</span>
                <span className="font-medium">{formatBRL(taxInfo.irrf)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">IRPF devido</span>
                <span className="font-medium">{formatBRL(taxInfo.irpf)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lucro realizado</span>
                <span className="font-medium">{formatBRL(taxInfo.totalProfit)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Alocação da carteira</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {report.allocation.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">
                Adicione cotações aos seus ativos para ver a alocação.
              </p>
            ) : (
              report.allocation.map((a) => (
                <AllocationBar
                  key={`${a.assetClass}-${a.assetType}-${a.subType}`}
                  label={
                    [a.assetClass, a.assetType, a.subType].filter(Boolean).join(" · ") || "Outros"
                  }
                  value={formatBRL(a.current)}
                  pct={a.pct}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Carteira</CardTitle>
          <Link href="/dashboard/carteira">
            <Button variant="outline" size="sm">Ver tudo</Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {!hasHoldings ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Você ainda não tem operações. Registre sua primeira compra para começar.
            </p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Ativo</TH>
                  <TH className="text-right">Qtde</TH>
                  <TH className="text-right">Investido</TH>
                  <TH className="text-right">Atual</TH>
                  <TH className="text-right">Resultado</TH>
                </TR>
              </THead>
              <TBody>
                {holdings.slice(0, 6).map((h) => (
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
                    <TD className="text-right tabular-nums">{formatBRL(h.invested)}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(h.totalCurrent)}</TD>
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
