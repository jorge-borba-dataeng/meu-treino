-- Meu Treino: banco inicial (RASCUNHO, ainda não aplicado em nenhum projeto)
--
-- Regras de segurança deste arquivo:
--   * Toda tabela tem RLS ligado. Sem política = ninguém do app acessa.
--   * Cada pessoa só lê e grava as próprias linhas (user_id = auth.uid()).
--   * A chave "anon" que vai no app é pública de propósito; quem protege os dados é o RLS.
--   * Chaves de API das pessoas ficam numa tabela sem nenhuma política:
--     só as Edge Functions (com a service role, que nunca vai para o navegador) leem.
--   * Nada aqui contém segredo; este arquivo pode ficar no repositório público.

-- gen_random_uuid() já vem no Postgres 13+, sem extensão.

-- ---------------------------------------------------------------------------
-- Utilitário: updated_at automático
-- ---------------------------------------------------------------------------
create or replace function public.tg_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Perfil da pessoa (um por conta)
-- ---------------------------------------------------------------------------
create table public.profiles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  nome        text check (char_length(nome) <= 40),
  sexo        text check (sexo in ('M', 'F', 'O')),
  nascimento  date check (nascimento between date '1930-01-01' and current_date),
  peso_kg     numeric(5,1) check (peso_kg between 30 and 250),
  altura_cm   smallint check (altura_cm between 120 and 230),
  objetivo    text check (objetivo in ('hip', 'forca', 'emag', 'saude')),
  nivel       text check (nivel in ('ini', 'int', 'avc')),
  dias        smallint check (dias between 2 and 6),
  minutos     smallint check (minutos in (45, 60, 90)),
  local       text check (local in ('gym', 'home', 'body')),
  updated_at  timestamptz not null default now()
);
create trigger profiles_updated before update on public.profiles
  for each row execute function public.tg_set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Documentos do app (mesmo formato do localStorage de hoje)
--    kind: plan (treino atual), wt (pesos), last (últimas cargas), nut (dieta)
-- ---------------------------------------------------------------------------
create table public.docs (
  user_id     uuid not null references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('plan', 'wt', 'last', 'nut')),
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, kind),
  constraint docs_tamanho check (pg_column_size(data) < 262144)
);
create trigger docs_updated before update on public.docs
  for each row execute function public.tg_set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Sessões de treino feitas (histórico de execução)
-- ---------------------------------------------------------------------------
create table public.sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  feito_em    timestamptz not null default now(),
  dia         text check (char_length(dia) <= 12),
  data        jsonb not null,
  constraint sessions_tamanho check (pg_column_size(data) < 65536)
);
create index sessions_user_data on public.sessions (user_id, feito_em desc);

-- ---------------------------------------------------------------------------
-- 4. Histórico dos treinos montados: só os 3 últimos por pessoa
--    origem: manual (montado na mão), claude (montado pelo Claude da pessoa),
--            app (gerado pelo próprio app a partir do perfil)
-- ---------------------------------------------------------------------------
create table public.workout_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  origem      text not null check (origem in ('manual', 'claude', 'app')),
  titulo      text not null check (char_length(titulo) between 1 and 60),
  plano       jsonb not null,
  observacao  text check (char_length(observacao) <= 280),
  criado_em   timestamptz not null default now(),
  constraint workout_plans_tamanho check (pg_column_size(plano) < 131072),
  constraint workout_plans_formato check (jsonb_typeof(plano -> 'days') = 'array')
);
create index workout_plans_user_data on public.workout_plans (user_id, criado_em desc);

-- Depois de cada treino novo, apaga os mais antigos e deixa só 3 por pessoa.
create or replace function public.tg_keep_last_3_plans()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.workout_plans
  where user_id = new.user_id
    and id not in (
      select id from public.workout_plans
      where user_id = new.user_id
      order by criado_em desc, id desc
      limit 3
    );
  return null;
end;
$$;
revoke all on function public.tg_keep_last_3_plans() from public, anon, authenticated;

create trigger workout_plans_keep_3
  after insert on public.workout_plans
  for each row execute function public.tg_keep_last_3_plans();

-- Salvar um treino novo: grava no histórico e vira o treino atual, numa transação só.
-- Usada pelo app (origem manual/app) e pelo servidor MCP (origem claude).
create or replace function public.salvar_treino(p_plano jsonb, p_origem text, p_observacao text default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id  uuid;
begin
  if v_uid is null then
    raise exception 'precisa estar logado';
  end if;
  if p_origem not in ('manual', 'claude', 'app') then
    raise exception 'origem inválida';
  end if;
  insert into public.workout_plans (user_id, origem, titulo, plano, observacao)
  values (v_uid, p_origem, left(coalesce(p_plano ->> 'title', 'Meu treino'), 60), p_plano, p_observacao)
  returning id into v_id;

  insert into public.docs (user_id, kind, data)
  values (v_uid, 'plan', p_plano || jsonb_build_object('by', p_origem, 'planId', v_id))
  on conflict (user_id, kind) do update set data = excluded.data;

  return v_id;
end;
$$;
revoke all on function public.salvar_treino(jsonb, text, text) from public, anon;
grant execute on function public.salvar_treino(jsonb, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Academias (lista pública, só leitura para quem está logado)
-- ---------------------------------------------------------------------------
create table public.gyms (
  id       bigint generated always as identity primary key,
  nome     text not null,
  endereco text,
  lat      double precision not null,
  lng      double precision not null,
  wellhub  text not null default '?' check (wellhub in ('sim', 'nao', '?')),
  wh_url   text check (wh_url is null or wh_url like 'https://wellhub.com/%'),
  nota     text
);

-- ---------------------------------------------------------------------------
-- 6. Chave própria da Anthropic (opcional, só para o chat dentro do app)
--    Guardada cifrada pela Edge Function (AES-GCM, chave mestra em segredo do Supabase).
--    SEM políticas de RLS: o navegador nunca lê esta tabela, nem a própria linha.
-- ---------------------------------------------------------------------------
create table public.user_api_keys (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  cifrada     bytea not null,
  iv          bytea not null,
  final4      text not null check (char_length(final4) = 4),
  criada_em   timestamptz not null default now()
);

-- Uso do Claude dentro do app (para limitar gasto por pessoa)
create table public.claude_usage (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  em          timestamptz not null default now(),
  tokens_in   integer not null default 0,
  tokens_out  integer not null default 0
);
create index claude_usage_user_dia on public.claude_usage (user_id, em desc);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles      enable row level security;
alter table public.docs          enable row level security;
alter table public.sessions      enable row level security;
alter table public.workout_plans enable row level security;
alter table public.gyms          enable row level security;
alter table public.user_api_keys enable row level security;
alter table public.claude_usage  enable row level security;

-- Ninguém sem login acessa nada.
revoke all on all tables in schema public from anon;

-- profiles: só o dono
create policy "perfil: dono lê"     on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "perfil: dono cria"   on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "perfil: dono altera" on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- docs: só o dono
create policy "docs: dono lê"     on public.docs for select to authenticated using ((select auth.uid()) = user_id);
create policy "docs: dono cria"   on public.docs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "docs: dono altera" on public.docs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "docs: dono apaga"  on public.docs for delete to authenticated using ((select auth.uid()) = user_id);

-- sessions: só o dono
create policy "sessões: dono lê"    on public.sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "sessões: dono cria"  on public.sessions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "sessões: dono apaga" on public.sessions for delete to authenticated using ((select auth.uid()) = user_id);

-- workout_plans: dono lê, cria e apaga; não edita (histórico é imutável)
create policy "treinos: dono lê"    on public.workout_plans for select to authenticated using ((select auth.uid()) = user_id);
create policy "treinos: dono cria"  on public.workout_plans for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "treinos: dono apaga" on public.workout_plans for delete to authenticated using ((select auth.uid()) = user_id);

-- gyms: qualquer pessoa logada lê; ninguém grava pelo app (só pelo painel)
create policy "academias: logado lê" on public.gyms for select to authenticated using (true);

-- claude_usage: dono só lê o próprio uso; quem grava é a Edge Function
create policy "uso: dono lê" on public.claude_usage for select to authenticated using ((select auth.uid()) = user_id);

-- user_api_keys: nenhuma política de propósito.

-- Permissões de tabela (o RLS acima filtra as linhas)
grant select, insert, update          on public.profiles      to authenticated;
grant select, insert, update, delete  on public.docs          to authenticated;
grant select, insert, delete          on public.sessions      to authenticated;
grant select, insert, delete          on public.workout_plans to authenticated;
grant select                          on public.gyms          to authenticated;
grant select                          on public.claude_usage  to authenticated;
revoke all on public.user_api_keys from authenticated;
