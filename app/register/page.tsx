"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<"google" | "cred" | null>(null);

  const google = async () => {
    setLoading("google");
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
    } catch {
      setError("Não foi possível iniciar o login com Google.");
      setLoading(null);
    }
  };

  const cred = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading("cred");
    setError("");
    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        callbackURL: "/dashboard",
      });
      if (error) {
        setError(error.message ?? "Não foi possível criar a conta.");
        setLoading(null);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.");
      setLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
              </svg>
            </span>
            NanoInvest
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-slate-900">Criar sua conta</h1>
          <p className="mt-2 text-sm text-slate-500">Comece a acompanhar sua carteira.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <button
            type="button"
            onClick={google}
            disabled={loading !== null}
            className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <GoogleIcon />
            {loading === "google" ? "Conectando…" : "Continuar com Google"}
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            ou com e-mail
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={cred} className="space-y-4">
            <div>
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Seu nome" />
            </div>
            <div>
              <Label>E-mail</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="voce@exemplo.com" />
            </div>
            <div>
              <Label>Senha</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="Mínimo 8 caracteres" />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading !== null}>
              {loading === "cred" ? "Criando…" : "Criar conta"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-emerald-600 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M21.35 11.1H12v3.6h5.29c-.5 2.5-2.63 4.5-5.29 4.5a6 6 0 1 1 0-12c1.5 0 2.88.55 3.93 1.46l2.66-2.66A9.9 9.9 0 0 0 12 2a10 10 0 1 0 0 20c5.52 0 9.35-3.88 9.35-9.35 0-.53-.05-1.05-.15-1.55z" />
    </svg>
  );
}
