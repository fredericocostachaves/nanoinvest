"use client";

import { useActionState, useEffect } from "react";
import type { ActionState } from "@/lib/actions";
import { Button } from "@/components/ui/button";

export function ActionForm({
  action,
  children,
  submitLabel = "Salvar",
  onSuccess,
  className,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel?: string;
  onSuccess?: () => void;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {
    ok: false,
    message: "",
  });

  useEffect(() => {
    if (state.ok && onSuccess) onSuccess();
  }, [state, onSuccess]);

  return (
    <form action={formAction} className={className}>
      {children}
      {state.message && (
        <p
          className={
            state.ok ? "mt-2 text-sm text-emerald-600" : "mt-2 text-sm text-red-600"
          }
        >
          {state.message}
        </p>
      )}
      <div className="mt-5 flex items-center justify-end gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
