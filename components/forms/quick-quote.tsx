"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateQuote } from "@/lib/actions";

export function QuickQuote({ code, value }: { code: string; value: number | null }) {
  const router = useRouter();
  const [val, setVal] = useState(value !== null && value !== undefined ? String(value) : "");
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const fd = new FormData();
    fd.set("code", code);
    fd.set("price", val);
    start(async () => {
      try {
        const res = await updateQuote({ ok: true, message: "" }, fd);
        setFeedback({ ok: res.ok, text: res.message });
      } catch (err) {
        setFeedback({
          ok: false,
          text: (err as Error).message || "Erro ao salvar a cotação.",
        });
      } finally {
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-400">{code}</span>
        <Input
          type="number"
          step="0.01"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="0,00"
          className="h-8 w-28"
        />
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          {pending ? "…" : "Ok"}
        </Button>
      </div>
      {feedback && (
        <span className={`text-xs ${feedback.ok ? "text-emerald-600" : "text-red-600"}`}>
          {feedback.text}
        </span>
      )}
    </form>
  );
}
