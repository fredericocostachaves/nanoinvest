"use client";

import { useTransition } from "react";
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
  const [pending, start] = useTransition();

  return (
    <Button
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={() => {
        const fd = new FormData();
        fd.set(field, id);
        start(async () => {
          await action({ ok: true, message: "" }, fd);
        });
      }}
    >
      {pending ? "…" : label}
    </Button>
  );
}
