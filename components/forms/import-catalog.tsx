"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { importDefaultAssets } from "@/lib/actions";

type Feedback = { ok: boolean; text: string };

export function ImportCatalogButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const run = () =>
    start(async () => {
      try {
        const res = await importDefaultAssets({ ok: true, message: "" }, new FormData());
        setFeedback({ ok: res.ok, text: res.message });
      } catch (e) {
        setFeedback({
          ok: false,
          text: (e as Error).message || "Erro ao importar o catálogo.",
        });
      } finally {
        router.refresh();
      }
    });

  return (
    <div className="flex flex-col items-start gap-1.5">
      <Button variant="outline" size="sm" onClick={run} disabled={pending}>
        {pending ? "Importando…" : "Importar catálogo"}
      </Button>
      {feedback && (
        <span className={`text-xs ${feedback.ok ? "text-emerald-600" : "text-red-600"}`}>
          {feedback.text}
        </span>
      )}
    </div>
  );
}
