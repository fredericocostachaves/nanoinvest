"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const [pending, setPending] = useState(false);

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await authClient.signOut({ callbackURL: "/" });
        setPending(false);
      }}
    >
      {pending ? "Saindo…" : "Sair"}
    </Button>
  );
}
