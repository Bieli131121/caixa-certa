# Caixa Certa

SaaS de controle financeiro: tire foto de um comprovante (ou envie um extrato em PDF) e a IA identifica se e **despesa** ou **receita**, extrai data/valor/categoria, e lanca automaticamente no caixa. Inclui dashboard financeiro detalhado e um livro de lancamentos com filtros e exportacao CSV.

## Stack

- React + Vite + TypeScript
- Tailwind CSS
- Supabase (opcional — funciona em modo local sem ele)
- Vercel Serverless Function (`api/analyze.js`) chamando a API da Anthropic (Claude) com visao
- recharts (graficos), lucide-react (icones)

## Como funciona

1. Voce envia uma foto (recibo, nota, comprovante PIX) ou um PDF de extrato na aba **Capturar**
2. O frontend redimensiona a imagem (ou le o PDF) e manda para `/api/analyze`
3. Essa funcao roda no servidor, chama a API da Anthropic com a sua chave (que nunca fica exposta no navegador), e devolve um JSON com as transacoes ja classificadas como receita/despesa, com categoria e nivel de confianca
4. Voce revisa, edita se precisar, e confirma — o lancamento cai no banco (Supabase) ou no localStorage
5. **Dashboard** e **Lancamentos** mostram tudo: saldo, entradas x saidas, categorias, historico filtravel

## 1. Instalar

```bash
npm install
```

## 2. Configurar variaveis de ambiente

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

- **`ANTHROPIC_API_KEY`** (obrigatoria para a extracao por IA funcionar): pegue em console.anthropic.com
- **`VITE_SUPABASE_URL`** e **`VITE_SUPABASE_ANON_KEY`** (opcionais): sem elas, o app salva tudo no `localStorage` do navegador — otimo para testar. Para usar um banco de verdade:
  1. Crie um projeto em supabase.com
  2. Abra o **SQL Editor** e rode o conteudo de `schema.sql`
  3. Copie a URL e a `anon key` em *Project Settings → API* e cole no `.env`

## 3. Rodar localmente

A funcao de IA mora em `/api`, que o `npm run dev` (Vite puro) **nao** executa. Para testar a captura por IA localmente, use a CLI da Vercel:

```bash
npm i -g vercel   # se ainda nao tiver
vercel dev
```

Isso serve o frontend e a funcao `/api/analyze` juntos. Se voce so quiser navegar no Dashboard/Lancamentos sem testar a extracao por IA, `npm run dev` e suficiente.

## 4. Deploy (Vercel)

```bash
vercel deploy
```

ou conecte o repositorio direto no painel da Vercel. Depois, em **Settings → Environment Variables**, adicione as mesmas tres variaveis do `.env`. O framework e detectado automaticamente (Vite) e a pasta `api/` ja funciona sem configuracao extra.

## Estrutura do projeto

```
api/analyze.js           -> funcao serverless que chama a Anthropic API
schema.sql                -> schema da tabela `transacoes` para o Supabase
src/
  components/             -> StampBadge, StatCard, QueueCard, Nav, EmptyState...
  hooks/useTransactions.ts-> hook central de dados (lista/adiciona/edita/remove)
  lib/
    api.ts                -> chamada ao /api/analyze
    files.ts              -> conversao e compressao de imagem antes do envio
    transactions.ts       -> camada de dados (Supabase OU localStorage)
    supabase.ts           -> client do Supabase (null se nao configurado)
    exportCsv.ts           -> exportacao de lancamentos em CSV
  pages/
    Dashboard.tsx          -> KPIs, graficos mensais, saldo acumulado, categorias
    Capturar.tsx           -> upload + fila de extracao por IA
    Lancamentos.tsx        -> tabela completa com filtros e edicao inline
```

## Personalizacoes comuns

- **Categorias**: o prompt em `api/analyze.js` sugere categorias-padrao, mas a IA pode retornar qualquer texto. Para fixar uma lista, edite o prompt e troque o campo de categoria em `QueueCard.tsx` por um `<select>`.
- **Cores/fontes**: tudo centralizado em `tailwind.config.js` (`ink`, `paper`, `receita`, `despesa`, `gold`) e nas fontes carregadas em `index.html` (Fraunces, IBM Plex Mono, Inter).
- **Limite de tamanho de arquivo**: funcoes serverless da Vercel tem um limite de corpo de requisicao (cerca de 4.5MB). Fotos ja sao comprimidas no navegador antes do envio (`src/lib/files.ts`); para PDFs de extratos muito grandes, considere dividir o arquivo.
- **Multi-tenant**: o `schema.sql` ja traz, comentado, o caminho para adicionar `empresa_id` e politicas de RLS por usuario/empresa quando voce adicionar login.

## Limitacoes conhecidas

- A classificacao despesa/receita e uma sugestao da IA — comprovantes PIX sem contexto claro vem marcados como confianca "baixa" e merecem revisao antes de confirmar.
- Sem Supabase configurado, os dados ficam so no navegador onde foram lancados (nao sincronizam entre dispositivos).
