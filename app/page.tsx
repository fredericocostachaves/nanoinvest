import Link from "next/link";
import { Button } from "@/components/ui/button";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://nanoinvest.vercel.app";

const features = [
  { title: "Preço médio automático", desc: "O custo unitário é recalculado a cada compra, incluindo taxas de liquidação e bolsa." },
  { title: "Vendas com IR", desc: "Lucro, prejuízo, IRRF de FII (0,005%), compensação de prejuízos e IRPF de 20% calculados automaticamente." },
  { title: "Isenção de R$ 20 mil", desc: "A regra de isenção mensal por classe de ativo é aplicada sozinha — e você pode ajustar por operação." },
  { title: "Dividendos acumulados", desc: "Registre os proventos por mês e veja o retorno total incluindo dividendos." },
  { title: "Carteira e alocação", desc: "Cotação atual, total hoje, resultado da cota e distribuição por classe, tipo e subtipo." },
  { title: "Login com Google", desc: "Acesse com sua conta Google em um clique, sem senhas novas para memorizar." },
];

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "NanoInvest",
    url: APP_URL,
    description:
      "Gestão de investimentos em renda variável — FII, ETF e ações com preço médio, compensação de prejuízos e IR calculados automaticamente.",
    inLanguage: "pt-BR",
  };
  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
            Renda variável · FII · ETF
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Sua carteira de investimentos <span className="text-emerald-600">em um só lugar</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Registre compras, vendas e dividendos. O NanoInvest mantém o preço médio, calcula o lucro,
            compensa prejuízos e aplica a regra de isenção do IR — exatamente como a sua planilha fazia,
            sem planilha.
          </p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg">Começar grátis</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">Entrar com Google</Button>
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
              </div>
            ))}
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
