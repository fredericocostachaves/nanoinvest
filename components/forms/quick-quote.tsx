"use client";

import { useTransition, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateQuote } from "@/lib/actions";

export function QuickQuote({ code, value }: { code: string; value: number | null }) {
  const [val, setVal] = useState(value !== null && value !== undefined ? String(value) : "");
  const [pending, start] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData();
        fd.set("code", code);
        fd.set("price", val);
        start(async () => {
          await updateQuote({ ok: true, message: "" }, fd);
        });
      }}
      className="flex items-center gap-2"
    >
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
    </form>
  );
}
