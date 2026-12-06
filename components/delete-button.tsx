"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/actions";

export function DeleteButton({
  action,
  id,
  field = "id",
  label = "Excluir",
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  id: string;
  field?: string;
  label?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const run = () => {
    setFeedback(null);
    const fd = new FormData();
    fd.set(field, id);
    start(async () => {
      try {
        const res = await action({ ok: true, message: "" }, fd);
        setFeedback({ ok: res.ok, text: res.message });
      } catch (err) {
        setFeedback({
          ok: false,
          text: (err as Error).message || "Erro ao excluir.",
        });
      } finally {
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="danger" size="sm" disabled={pending} onClick={run}>
        {pending ? "…" : label}
      </Button>
      {feedback && (
        <span className={`text-xs ${feedback.ok ? "text-emerald-600" : "text-red-600"}`}>
          {feedback.text}
        </span>
      )}
    </div>
  );
}
