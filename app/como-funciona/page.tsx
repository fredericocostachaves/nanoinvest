import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://nanoinvest.vercel.app";

export const metadata: Metadata = {
  title: "Como funciona",
  description:
    "Saiba como o NanoInvest registra compras, vendas e dividendos, calcula o preço médio, compensa prejuízos e aplica a regra de isenção do IR — em poucos passos.",
  alternates: {
    canonical: "/como-funciona",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: `${APP_URL}/como-funciona`,
    siteName: "NanoInvest",
    title: "Como funciona o NanoInvest",
    description:
      "Registre compras, vendas e dividendos com preço médio, compensação de prejuízos e IR calculados automaticamente.",
  },
};

const steps = [
  {
    n: "1",
    title: "Cadastre a sua carteira de ativos",
    desc: "Comece cadastrando os ativos que você já possui: FII, ETF e ações. Use o catálogo pronto com mais de 20 ativos ou crie o seu próprio.",
  },
  {
    n: "2",
    title: "Registre as compras",
    desc: "Informe quantidade, preço e taxas. O NanoInvest recalcula o preço médio a cada operação, incluindo custos de liquidação e bolsa.",
  },
  {
    n: "3",
    title: "Registre as vendas",
    desc: "A cada venda o lucro ou prejuízo é calculado automaticamente, com IRRF de FII (0,005%), compensação de prejuízos e IRPF de 20% quando aplicável.",
  },
  {
    n: "4",
    title: "Acompanhe os dividendos",
    desc: "Lance os proventos por mês e veja o retorno total da carteira — não só a valorização, mas também os rendimentos recebidos.",
  },
  {
    n: "5",
    title: "Aplique a regra de isenção do IR",
    desc: "A isenção mensal de R$ 20 mil por classe de ativo é aplicada sozinha, e você ainda pode ajustar a isenção por operação.",
  },
  {
    n: "6",
    title: "Veja tudo no painel",
    desc: "Uma visão geral com total investido, resultado hoje, distribuição por classe/tipo/subtipo e a cotação atual de cada ativo.",
  },
];

export default function ComoFunciona() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
              </svg>
            </span>
            NanoInvest
          </Link>
          <nav className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm">Início</Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">Entrar</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Começar grátis</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 pt-20 pb-6 text-center">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
            Como funciona
          </span>
          <h1 className="mx-auto mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Do preço médio ao IR, <span className="text-emerald-600">em poucos passos</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Em vez de manter uma planilha, você registra as operações e o NanoInvest cuida de todo o
            cálculo. Veja o passo a passo.
          </p>
        </section>

        <section className="mx-auto max-w-3xl px-6 py-12">
          <ol className="space-y-6">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-semibold text-white">
                  {s.n}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-3xl px-6 py-12 text-center">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-8">
            <h2 className="text-2xl font-bold text-slate-900">Pronto para organizar sua carteira?</h2>
            <p className="mx-auto mt-2 max-w-xl text-slate-600">
              Cadastre-se grátis e tenha preço médio, compensação de prejuízos e IR calculados automaticamente.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg">Começar grátis</Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">Entrar com Google</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <p className="text-sm text-slate-500">© 2026 NanoInvest. Controle de renda variável.</p>
          <p className="text-sm text-slate-400">Acesse com sua conta Google.</p>
          <p className="text-sm text-slate-400">
            Contato:{" "}
            <a
              href="mailto:fcostachaves@gmail.com"
              className="text-slate-500 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-emerald-600 hover:decoration-emerald-300"
            >
              fcostachaves@gmail.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
