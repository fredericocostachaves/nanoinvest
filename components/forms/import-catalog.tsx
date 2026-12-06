"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { importDefaultAssets } from "@/lib/actions";

export function ImportCatalogButton() {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await importDefaultAssets({ ok: true, message: "" }, new FormData());
        })
      }
    >
      {pending ? "Importando…" : "Importar catálogo"}
    </Button>
  );
}
