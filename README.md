# NanoInvest

Gestão de investimentos em renda variável (FIIs e ETFs) — registro de compras,
vendas e dividendos com controle de **preço médio**, **compensação de prejuízos**,
**IRRF/IRPF** e **isencão de R$ 20 mil/mês**, seguindo a lógica da planilha
"Registro de Ativos - Renda Variável".

## Stack

- **Next.js 16** (App Router, Turbopack) + React 19 + TypeScript + Tailwind CSS 4
- **Better Auth** (auto-hospedado) — login com Google e e-mail/senha
- **PostgreSQL (Neon)** via Drizzle ORM
- Deploy em **Vercel**

## Funcionalidades

| Módulo | Descrição |
|--------|-----------|
| **Visão geral** | KPIs (investido, atual, resultado, dividendos), retorno total, alocação por classe/tipo/subtipo |
| **Carteira** | Posições: quantidade, preço médio, custo, cotação, total atual, resultado da cota, retorno |
| **Compras** | Registro de aquisições → preço médio recalculado automaticamente (inclui taxas) |
| **Vendas** | Lucro/prejuízo, IRRF de FII (0,005%), compensação de prejuízo por classe, IRPF (20%), fator de isenção |
| **Dividendos** | Proventos por ativo/mês → retorno total |
| **Ativos** | Catálogo de ativos, classificação (classe/tipo/subtipo) e cotação atual |

## Regras financeiras implementadas (`lib/finance.ts`)

- **Preço médio**: custo médio ponderado das compras, **incluindo** taxas de
  liquidação e emolumentos/bolsa; recalculado pelo método de custo médio após vendas.
- **Lucro líquido na venda**: `(preço_vencimento − preço_médio) × quantidade − custos_da_venda`.
- **IRRF (FII)**: 0,005% do valor da operação.
- **IRPF**: 20% sobre `(lucro − prejuízo_descontado)`, quando não isento.
- **Compensação de prejuízo**: losses compensam lucros dentro do mesmo bucket de
  classe (FII \| ETF \| AÇÃO); o saldo é consumido conforme lucros são realizados.
- **Fator de isenção**: `1` = não isento, `0` = isento. Regra automática: se o total
  de vendas da classe no mês ≤ R$ 20.000 → isento. Ajustável por operação.
- **Resultado da cota**: `(total_atual − investido) / investido`.
- **Retorno**: `(total_atual + dividendos_acumulados − investido) / investido`.

## Configuração

Copie `.env.example` para `.env.local` e preencha:

```env
DATABASE_URL=postgresql://...            # Neon (pooled)
BETTER_AUTH_SECRET=...                   # gere com: openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### Banco de dados

```bash
npx drizzle-kit generate
npx tsx scripts/migrate.ts      # aplica as migrações de domínio
npx auth@latest migrate --config ./lib/auth.ts --yes   # cria tabelas do Better Auth
```

### Google OAuth

Crie um cliente OAuth em <https://console.cloud.google.com/apis/credentials> para o
tipo **Web**, com os URIs de redirecionamento:

```
https://<seu-dominio-producao>/api/auth/callback/google
http://localhost:3000/api/auth/callback/google
```

Preencha `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no Vercel (e em `.env.local`).

## Scripts

- `npm run dev` — ambiente de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — serve o build
- `npx tsx scripts/migrate.ts` — migrações de domínio

## Estrutura

```
app/                # páginas (landing, login, register, dashboard)
components/         # UI e componentes de formulário
lib/
  finance.ts        # motor de regras financeiras
  schema.ts         # schema Drizzle (asset, purchase, sale, dividend)
  actions.ts        # server actions (CRUD, por usuário)
  data.ts           # carrega e calcula o relatório do usuário
  auth.ts           # configuração do Better Auth
scripts/migrate.ts  # aplica migrações de domínio
drizzle/            # migrações geradas
```
