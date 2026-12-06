"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { ActionForm } from "./action-form";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/actions";

export function FormModal({
  action,
  title,
  triggerLabel,
  triggerVariant = "outline",
  submitLabel = "Salvar",
  children,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  title: string;
  triggerLabel: string;
  triggerVariant?: "outline" | "primary" | "secondary";
  submitLabel?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={triggerVariant} size="sm" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={title}>
        <ActionForm
          action={action}
          submitLabel={submitLabel}
          onSuccess={() => setOpen(false)}
        >
          {children}
        </ActionForm>
      </Modal>
    </>
  );
}
