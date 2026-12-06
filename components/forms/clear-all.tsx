"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { clearAllData } from "@/lib/actions";
import type { PortfolioCounts } from "@/lib/data";

export function ClearAllButton({ counts }: { counts: PortfolioCounts }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const total = counts.assets + counts.purchases + counts.sales + counts.dividends;

  const confirm = () =>
    start(async () => {
      try {
        const res = await clearAllData({ ok: true, message: "" }, new FormData());
        setFeedback({ ok: res.ok, text: res.message });
      } catch (e) {
        setFeedback({
          ok: false,
          text: (e as Error).message || "Erro ao apagar os dados.",
        });
      } finally {
        router.refresh();
      }
    });

  const close = () => {
    setOpen(false);
    setFeedback(null);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={total === 0}
        title={total === 0 ? "Sua carteira está vazia" : undefined}
        className="text-red-600 hover:border-red-200 hover:bg-red-50"
      >
        Limpar tudo
      </Button>

      <Modal open={open} onClose={close} title="Limpar todos os dados">
        <p className="text-sm text-slate-600">
          Isso vai apagar <strong>permanentemente</strong> os dados da sua carteira. Esta ação{" "}
          <strong>não pode ser desfeita</strong>.
        </p>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <p className="mb-2 font-medium text-slate-700">Serão apagados:</p>
          <ul className="space-y-1 text-slate-600">
            <li>
              <strong className="font-semibold text-slate-900">{counts.assets}</strong>{" "}
              {counts.assets === 1 ? "ativo" : "ativos"}
            </li>
            <li>
              <strong className="font-semibold text-slate-900">{counts.purchases}</strong>{" "}
              {counts.purchases === 1 ? "compra" : "compras"}
            </li>
            <li>
              <strong className="font-semibold text-slate-900">{counts.sales}</strong>{" "}
              {counts.sales === 1 ? "venda" : "vendas"}
            </li>
            <li>
              <strong className="font-semibold text-slate-900">{counts.dividends}</strong>{" "}
              {counts.dividends === 1 ? "dividendo" : "dividendos"}
            </li>
          </ul>
        </div>

        {feedback && (
          <p
            className={`mt-3 text-sm ${feedback.ok ? "text-emerald-600" : "text-red-600"}`}
          >
            {feedback.text}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" disabled={pending} onClick={close}>
            Cancelar
          </Button>
          <Button variant="danger" size="sm" disabled={pending} onClick={confirm}>
            {pending ? "Apagando…" : "Confirmar exclusão"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
