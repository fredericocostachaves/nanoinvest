import { notFound } from "next/navigation";
import { loadUserData } from "@/lib/data";
import { addDividend, deleteDividend } from "@/lib/actions";
import { formatBRL, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Field, Grid } from "@/components/forms/field";
import { FormModal } from "@/components/forms/form-modal";
import { DeleteButton } from "@/components/delete-button";

export const dynamic = "force-dynamic";

export default async function DividendosPage() {
  const data = await loadUserData();
  if (!data) notFound();

  const rows = [...data.dividendsRaw].sort((a, b) => (a.date < b.date ? -1 : 1));
  const total = data.dividends.reduce((a, d) => a + d.amount, 0);

  const byAsset = new Map<string, number>();
  for (const d of data.dividends) byAsset.set(d.code, (byAsset.get(d.code) ?? 0) + d.amount);
  const byAssetList = Array.from(byAsset.entries()).sort((a, b) => b[1] - a[1]);

  const codes = data.assets.map((a) => a.code);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dividendos</h1>
          <p className="mt-1 text-sm text-slate-500">
            Proventos recebidos por ativo — alimentam o retorno total da carteira.
          </p>
        </div>
        <FormModal action={addDividend} title="Registrar dividendo" triggerLabel="Registrar dividendo" triggerVariant="primary">
          <Grid>
            <Field label="Ativo">
              <Input name="code" list="asset-codes" required placeholder="Ex.: HCTR11" />
            </Field>
            <Field label="Data do pagamento">
              <Input name="date" type="date" required />
            </Field>
            <Field label="Valor recebido (R$)" className="sm:col-span-2">
              <Input name="amount" type="number" step="0.01" required />
            </Field>
          </Grid>
          <datalist id="asset-codes">
            {codes.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormModal>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Total em dividendos</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums text-emerald-600">{formatBRL(total)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Pagamentos</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums">{rows.length}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Histórico de pagamentos</CardTitle></CardHeader>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">Nenhum dividendo registrado ainda.</p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Data</TH>
                  <TH>Ativo</TH>
                  <TH className="text-right">Valor</TH>
                  <TH className="text-right">Ações</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map((r) => (
                  <TR key={r.id}>
                    <TD>{formatDate(r.date)}</TD>
                    <TD className="font-medium text-slate-900">{r.code}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(Number(r.amount))}</TD>
                    <TD className="text-right">
                      <DeleteButton action={deleteDividend} id={r.id} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Acumulado por ativo</CardTitle></CardHeader>
        <CardContent className="p-0">
          {byAssetList.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Sem dados.</p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Ativo</TH>
                  <TH className="text-right">Dividendos acumulados</TH>
                </TR>
              </THead>
              <TBody>
                {byAssetList.map(([code, amt]) => (
                  <TR key={code}>
                    <TD className="font-medium text-slate-900">{code}</TD>
                    <TD className="text-right tabular-nums">{formatBRL(amt)}</TD>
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
