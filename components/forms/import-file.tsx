"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { importAssetsFile } from "@/lib/actions";

export function ImportFileButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(importAssetsFile, {
    ok: false,
    message: "",
  });

  useEffect(() => {
    if (state.ok) {
      router.refresh();
      setOpen(false);
    }
  }, [state.ok, router]);

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Importar arquivo
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Importar ativos de arquivo">
        <form action={formAction} className="space-y-4">
          <p className="text-sm text-slate-600">
            Selecione um arquivo <strong>.csv</strong> ou <strong>.xlsx</strong> com a sua carteira.
          </p>

          <input
            type="file"
            name="file"
            accept=".csv,.xlsx,.xls"
            required
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-emerald-700 hover:file:bg-emerald-100"
          />

          <p className="text-xs text-slate-400">
            Colunas aceitas (só <strong>Código</strong> é obrigatória): Código, Nome, Classe, Tipo,
            Sub-tipo, CNPJ, Cotação. Se houver cabeçalho, os nomes são reconhecidos automaticamente.
          </p>

          <p className="text-xs">
            <a
              href="/modelo-importacao.csv"
              download="modelo-importacao.csv"
              className="font-medium text-emerald-600 hover:underline"
            >
              Baixar modelo (CSV)
            </a>
          </p>

          {state.message && (
            <p
              className={`text-sm ${state.ok ? "text-emerald-600" : "text-red-600"}`}
            >
              {state.message}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Importando…" : "Importar"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
