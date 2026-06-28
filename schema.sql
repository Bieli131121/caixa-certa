-- Caixa Certa — schema Supabase
-- Cole isso no SQL Editor do seu projeto Supabase.

create extension if not exists "pgcrypto";

create table if not exists transacoes (
  id uuid primary key default gen_random_uuid(),
  data date not null,
  descricao text not null,
  valor numeric(12,2) not null,
  tipo text not null check (tipo in ('receita','despesa')),
  categoria text default 'Outros',
  confianca text default 'alta',
  origem text default 'manual',
  created_at timestamptz default now()
);

alter table transacoes enable row level security;

-- Política aberta — serve para protótipo/uso single-tenant.
-- Aperte isso antes de ir para produção com múltiplos usuários.
create policy "Permitir tudo (prototipo)" on transacoes
  for all using (true) with check (true);

-- Para multi-tenant (várias empresas/clientes no mesmo banco), um caminho comum:
--
-- alter table transacoes add column empresa_id uuid not null references empresas(id);
--
-- drop policy "Permitir tudo (prototipo)" on transacoes;
--
-- create policy "Usuario ve so a propria empresa" on transacoes
--   for all
--   using (empresa_id = (auth.jwt() ->> 'empresa_id')::uuid)
--   with check (empresa_id = (auth.jwt() ->> 'empresa_id')::uuid);
