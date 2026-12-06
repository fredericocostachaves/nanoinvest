import { notFound } from "next/navigation";
import { loadUserData } from "@/lib/data";
import { addSale, deleteSale } from "@/lib/actions";
import { formatBRL, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field, Grid } from "@/components/forms/field";
import { FormModal } from "@/components/forms/form-modal";
import { DeleteButton } from "@/components/delete-button";

export const dynamic = "force-dynamic";

export default async function VendasPage() {
  const data = await loadUserData();
  if (!data) notFound();

  const sortedRows = [...data.salesRaw].sort((a, b) => (a.date < b.date ? -1 : 1));
  // saleTaxes is in the same date-sorted order; zip by index.
  const rows = sortedRows.map((row, i) => ({ row, tax: data.saleTaxes[i] }));

  const totalVendido = data.sales.reduce((a, s) => a + s.quantity * s.price, 0);
  const lucroTotal = data.saleTaxes.reduce((a, t) => a + t.profit, 0);
  const irrfTotal = data.saleTaxes.reduce((a, t) => a + t.irrf, 0);
  const irpfTotal = data.saleTaxes.reduce((a, t) => a + t.taxIRPF, 0);

  // Remaining compensation pools per class.
  const pools = { FII: 0, ETF: 0, ACAO: 0 } as Record<string, number>;
  for (const t of data.saleTaxes) {
    if (t.profit < 0) pools[t.assetClass] += Math.abs(t.profit);
    else if (t.profit > 0 && t.factor === 1) pools[t.assetClass] -= t.lossOffset;
  }

  const codes = data.assets.map((a) => a.code);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vendas</h1>
          <p className="mt-1 text-sm text-slate-500">
            Lucro, compensação de prejuízo, IRRF e IRPF calculados automaticamente.
          </p>
        </div>
        <FormModal action={addSale} title="Registrar venda" triggerLabel="Registrar venda" triggerVariant="primary">
          <Grid>
            <Field label="Ativo">
              <Input name="code" list="asset-codes" required placeholder="Ex.: HCTR11" />
            </Field>
            <Field label="Classe do ativo">
              <Select name="assetClass" defaultValue="FII">
                <option value="FII">FII</option>
                <option value="ETF">ETF</option>
                <option value="ACAO">Ação</option>
              </Select>
            </Field>
            <Field label="Tipo de operação">
              <Select name="operationType" defaultValue="SWING TRADE">
                <option value="SWING TRADE">Swing trade</option>
                <option value="DAY TRADE">Day trade</option>
              </Select>
            </Field>
            <Field label="Data">
              <Input name="date" type="date" required />
            </Field>
            <Field label="Quantidade">
              <Input name="quantity" type="number" step="1" min="1" required />
            </Field>
            <Field label="Preço unitário (R$)">
              <Input name="price" type="number" step="0.01" required />
            </Field>
            <Field label="Taxa de liquidação (R$)" hint="Opcional">
              <Input name="settlementFee" type="number" step="0.01" defaultValue="0" />
            </Field>
            <Field label="Emolumentos / Bolsa (R$)" hint="Opcional">
              <Input name="exchangeFee" type="number" step="0.01" defaultValue="0" />
            </Field>
          </Grid>
          <Field label="Fator de isenção" hint="Automático = regra dos R$ 20 mil mensais por classe">
            <Select name="exemptionOverride" defaultValue="">
              <option value="">Automático</option>
              <option value="0">Isento (0)</option>
              <option value="1">Não isento (1)</option>
            </Select>
          </Field>
          <datalist id="asset-codes">
            {codes.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormModal>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader><CardTitle>Total vendido</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums">{formatBRL(totalVendido)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Lucro realizado</CardTitle></CardHeader>
          <CardContent>
            <p className={`text-2xl font-semibold tabular-nums ${lucroTotal >= 0 ? "text-emerald-600" : "text-red-600"}`}>{formatBRL(lucroTotal)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>IRRF retido (FII)</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums">{formatBRL(irrfTotal)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>IRPF devido</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums text-amber-600">{formatBRL(irpfTotal)}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de vendas</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">Nenhuma venda registrada ainda.</p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Data</TH>
                  <TH>Ativo</TH>
                  <TH>Classe</TH>
                  <TH>Op.</TH>
                  <TH className="text-right">Qtd</TH>
                  <TH className="text-right">Valor</TH>
                  <TH className="text-right">Lucro líq.</TH>
                  <TH className="text-right">Compensado</TH>
                  <TH className="text-right">IRRF</TH>
                  <TH className="text-right">IRPF</TH>
                  <TH>Isenção</TH>
                  <TH className="text-right">Ações</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map(({ row, tax }) => (
                  <TR key={row.id}>
                    <TD>{formatDate(row.date)}</TD>
                    <TD className="font-medium text-slate-900">{row.code}</TD>
                    <TD>{row.assetClass}</TD>
                    <TD className="text-slate-500">{row.operationType}</TD>
                    <TD className="text-right tabular-nums">{row.quantity}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(Number(row.price) * row.quantity)}</TD>
                    <TD className={`text-right tabular-nums ${tax.profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                      {formatBRL(tax.profit)}
                    </TD>
                    <TD className="text-right tabular-nums text-slate-500">{formatBRL(tax.lossOffset)}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(tax.irrf)}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(tax.taxIRPF)}</TD>
                    <TD>
                      <Badge variant={tax.exempt ? "green" : "red"}>
                        {tax.exempt ? "Isento" : "Tributado"}
                      </Badge>
                    </TD>
                    <TD className="text-right">
                      <DeleteButton action={deleteSale} id={row.id} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Disponível para compensar (prejuízo)</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {(["FII", "ETF", "ACAO"] as const).map((c) => (
              <div key={c} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">{c === "ACAO" ? "Ações" : c}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums">{formatBRL(pools[c])}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
