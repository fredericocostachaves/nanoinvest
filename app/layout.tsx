import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://nanoinvest.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "NanoInvest — Gestão de investimentos em renda variável",
    template: "%s | NanoInvest",
  },
  description:
    "Registre compras, vendas, dividendos e acompanhe a cotação da sua carteira com controle de preço médio, compensação de prejuízos e IR — tudo em um só lugar.",
  keywords: [
    "investimentos",
    "renda variável",
    "FII",
    "ETF",
    "ações",
    "preço médio",
    "IRPF",
    "compensação de prejuízo",
    "carteira de investimentos",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: APP_URL,
    siteName: "NanoInvest",
    title: "NanoInvest — Gestão de investimentos em renda variável",
    description:
      "Registre compras, vendas e dividendos com preço médio, compensação de prejuízos e IR calculados automaticamente.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NanoInvest — Gestão de investimentos em renda variável",
    description:
      "Registre compras, vendas e dividendos com preço médio, compensação de prejuízos e IR calculados automaticamente.",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "nUsKOpowgCguDpHDrguEtdhlhrHlF6NNn8rliUCPfLk",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
