import { notFound } from "next/navigation";
import { loadUserData } from "@/lib/data";
import { addAsset, deleteAsset } from "@/lib/actions";
import { ASSET_TYPES, FII_SUBTYPES } from "@/lib/seed-assets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field, Grid } from "@/components/forms/field";
import { FormModal } from "@/components/forms/form-modal";
import { ImportCatalogButton } from "@/components/forms/import-catalog";
import { ImportFileButton } from "@/components/forms/import-file";
import { QuickQuote } from "@/components/forms/quick-quote";
import { DeleteButton } from "@/components/delete-button";

export const dynamic = "force-dynamic";

function AddAssetForm() {
  const types = ["FII", "ETF", "ACAO"];
  return (
    <Grid>
      <Field label="Código do ativo">
        <Input name="code" placeholder="Ex.: HCTR11" required />
      </Field>
      <Field label="Nome do ativo">
        <Input name="name" placeholder="Ex.: Hectare CE - FI Imobiliario" />
      </Field>
      <Field label="CNPJ">
        <Input name="cnpj" placeholder="Ex.: 30.248.180/0001-96" />
      </Field>
      <Field label="Classe">
        <Select name="assetClass" defaultValue="FII">
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
      </Field>
      <Field label="Tipo">
        <Select name="assetType" defaultValue="">
          <option value="">—</option>
          {ASSET_TYPES["FII"].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
          {ASSET_TYPES["ETF"].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
      </Field>
      <Field label="Sub-tipo">
        <Select name="subType" defaultValue="">
          <option value="">—</option>
          {FII_SUBTYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
      </Field>
    </Grid>
  );
}

export default async function AtivosPage() {
  const data = await loadUserData();
  if (!data) notFound();
  const assets = [...data.assets].sort((a, b) => a.code.localeCompare(b.code));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ativos</h1>
          <p className="mt-1 text-sm text-slate-500">
            Cadastro de ativos, classificação e atualização da cotação atual.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ImportCatalogButton />
          <ImportFileButton />
          <FormModal
            action={addAsset}
            title="Adicionar ativo"
            triggerLabel="Adicionar ativo"
            triggerVariant="primary"
          >
            <AddAssetForm />
          </FormModal>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Catálogo de ativos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {assets.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Você ainda não tem ativos cadastrados. Importe o catálogo ou adicione manualmente.
            </p>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Ativo</TH>
                  <TH>Classe</TH>
                  <TH>Tipo</TH>
                  <TH>Sub-tipo</TH>
                  <TH>CNPJ</TH>
                  <TH>Cotação atual</TH>
                  <TH className="text-right">Ações</TH>
                </TR>
              </THead>
              <TBody>
                {assets.map((a) => (
                  <TR key={`${a.code}-${a.name}`}>
                    <TD>
                      <p className="font-medium text-slate-900">{a.code}</p>
                      <p className="text-xs text-slate-400">{a.name}</p>
                    </TD>
                    <TD>{a.assetClass}</TD>
                    <TD>{a.assetType ?? "—"}</TD>
                    <TD>{a.subType ?? "—"}</TD>
                    <TD className="text-slate-500">{a.cnpj ?? "—"}</TD>
                    <TD>
                      <QuickQuote code={a.code} value={a.currentPrice} />
                    </TD>
                    <TD className="text-right">
                      <DeleteButton action={deleteAsset} id={a.code} field="code" label="Remover" />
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
