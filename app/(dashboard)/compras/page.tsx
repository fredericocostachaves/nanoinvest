import { notFound } from "next/navigation";
import { loadUserData } from "@/lib/data";
import { addPurchase, deletePurchase } from "@/lib/actions";
import { formatBRL, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Field, Grid } from "@/components/forms/field";
import { FormModal } from "@/components/forms/form-modal";
import { DeleteButton } from "@/components/delete-button";

export const dynamic = "force-dynamic";

export default async function ComprasPage() {
  const data = await loadUserData();
  if (!data) notFound();
  const rows = [...data.purchasesRaw].sort((a, b) => (a.date < b.date ? 1 : -1));

  const totalComprado = data.purchases.reduce((a, p) => a + p.quantity * p.price, 0);
  const totalCustos = rows.reduce((a, r) => a + Number(r.price) * r.quantity + Number(r.settlementFee ?? 0) + Number(r.exchangeFee ?? 0), 0);

  const codes = data.assets.map((a) => a.code);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Compras</h1>
          <p className="mt-1 text-sm text-slate-500">
            Registre as aquisições — o preço médio é recalculado automaticamente.
          </p>
        </div>
        <FormModal action={addPurchase} title="Registrar compra" triggerLabel="Registrar compra" triggerVariant="primary">
          <Grid>
            <Field label="Ativo">
              <Input name="code" list="asset-codes" required placeholder="Ex.: HCTR11" />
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
          <Field label="Observação" >
            <Input name="note" placeholder="Opcional" />
          </Field>
          <datalist id="asset-codes">
            {codes.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormModal>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Operações</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums">{rows.length}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total comprado</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums">{formatBRL(totalComprado)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total de custos</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums">{formatBRL(totalCustos)}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Histórico de compras</CardTitle></CardHeader>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">Nenhuma compra registrada ainda.</p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Data</TH>
                  <TH>Ativo</TH>
                  <TH className="text-right">Qtd</TH>
                  <TH className="text-right">Preço</TH>
                  <TH className="text-right">Valor</TH>
                  <TH className="text-right">Custos</TH>
                  <TH className="text-right">Total</TH>
                  <TH className="text-right">Ações</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map((r) => {
                  const value = Number(r.price) * r.quantity;
                  const fees = Number(r.settlementFee ?? 0) + Number(r.exchangeFee ?? 0);
                  return (
                    <TR key={r.id}>
                      <TD>{formatDate(r.date)}</TD>
                      <TD className="font-medium text-slate-900">{r.code}</TD>
                      <TD className="text-right tabular-nums">{r.quantity}</TD>
                      <TD className="text-right tabular-nums">{formatBRL(Number(r.price))}</TD>
                      <TD className="text-right tabular-nums">{formatBRL(value)}</TD>
                      <TD className="text-right tabular-nums text-slate-500">{formatBRL(fees)}</TD>
                      <TD className="text-right tabular-nums font-medium">{formatBRL(value + fees)}</TD>
                      <TD className="text-right">
                        <DeleteButton action={deletePurchase} id={r.id} />
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
