-- Meu Treino: banco inicial (aplicado no projeto Supabase meu-treino em 15/12/2026)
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
-- 1. Documentos do app (o mesmo formato que o app já guarda no aparelho)
--    Cada conta pode ter vários perfis (ex.: você e alguém da família no mesmo
--    celular). O caminho diz o que é e de qual perfil:
--      meta            lista de perfis da conta
--      prof_<perfil>   dados do perfil (idade, peso, objetivo...)
--      plan_<perfil>   treino atual
--      wt_<perfil>     pesos registrados
--      last_<perfil>   últimas cargas por exercício
--      nut_<perfil>    dieta
-- ---------------------------------------------------------------------------
create table public.docs (
  user_id     uuid not null references auth.users (id) on delete cascade,
  path        text not null check (path ~ '^(meta|(prof|plan|wt|last|nut)_[a-z0-9]{1,24})$'),
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, path),
  constraint docs_tamanho check (pg_column_size(data) < 262144)
);
create trigger docs_updated before update on public.docs
  for each row execute function public.tg_set_updated_at();

-- Perfil principal da conta (o primeiro da lista); é o que o Claude usa por padrão.
create or replace function public.perfil_principal()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (select data -> 'profiles' -> 0 ->> 'id' from public.docs
      where user_id = (select auth.uid()) and path = 'meta'),
    'p1');
$$;
revoke all on function public.perfil_principal() from public, anon;
grant execute on function public.perfil_principal() to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Sessões de treino feitas (histórico de execução)
--    d = quando terminou, em milissegundos (como o app já usa)
-- ---------------------------------------------------------------------------
create table public.sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  perfil      text not null check (perfil ~ '^[a-z0-9]{1,24}$'),
  d           bigint not null,
  data        jsonb not null,
  constraint sessions_tamanho check (pg_column_size(data) < 65536)
);
create index sessions_user_perfil_d on public.sessions (user_id, perfil, d desc);

-- ---------------------------------------------------------------------------
-- 3. Histórico dos treinos montados: só os 3 últimos por perfil
--    origem: manual (montado ou editado na mão), claude (montado pelo Claude
--            da pessoa), app (gerado pelo próprio app a partir do perfil)
-- ---------------------------------------------------------------------------
create table public.workout_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  perfil      text not null check (perfil ~ '^[a-z0-9]{1,24}$'),
  origem      text not null check (origem in ('manual', 'claude', 'app')),
  titulo      text not null check (char_length(titulo) between 1 and 60),
  plano       jsonb not null,
  observacao  text check (char_length(observacao) <= 280),
  criado_em   timestamptz not null default clock_timestamp(),
  constraint workout_plans_tamanho check (pg_column_size(plano) < 131072),
  constraint workout_plans_formato check (jsonb_typeof(plano -> 'days') = 'array')
);
create index workout_plans_user_data on public.workout_plans (user_id, perfil, criado_em desc);

-- Depois de cada treino novo, apaga os mais antigos e deixa só 3 por perfil.
create or replace function public.tg_keep_last_3_plans()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.workout_plans
  where user_id = new.user_id
    and perfil = new.perfil
    and id not in (
      select id from public.workout_plans
      where user_id = new.user_id and perfil = new.perfil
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

-- Guardar um treino no histórico (usada pelo app).
-- Várias edições manuais seguidas (até 2 horas da anterior) contam como um treino só,
-- para que mexer num exercício não empurre os outros treinos para fora dos 3.
create or replace function public.registrar_treino(p_perfil text, p_origem text, p_plano jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid  uuid := (select auth.uid());
  v_id   uuid;
  v_ult  record;
begin
  if v_uid is null then
    raise exception 'precisa estar logado';
  end if;
  if p_origem not in ('manual', 'claude', 'app') then
    raise exception 'origem inválida';
  end if;
  if p_origem = 'manual' then
    select id, origem, criado_em into v_ult from public.workout_plans
      where user_id = v_uid and perfil = p_perfil
      order by criado_em desc, id desc limit 1;
    if found and v_ult.origem = 'manual' and v_ult.criado_em > now() - interval '2 hours' then
      delete from public.workout_plans where id = v_ult.id;
    end if;
  end if;
  insert into public.workout_plans (user_id, perfil, origem, titulo, plano)
  values (v_uid, p_perfil, p_origem, left(coalesce(nullif(p_plano ->> 'title', ''), 'Meu treino'), 60), p_plano)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.registrar_treino(text, text, jsonb) from public, anon;
grant execute on function public.registrar_treino(text, text, jsonb) to authenticated;

-- Salvar um treino novo vindo do Claude da pessoa (servidor MCP):
-- grava no histórico e vira o treino atual do perfil, numa transação só.
create or replace function public.salvar_treino(p_plano jsonb, p_origem text, p_observacao text default null, p_perfil text default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid    uuid := (select auth.uid());
  v_perfil text := coalesce(p_perfil, public.perfil_principal());
  v_id     uuid;
begin
  if v_uid is null then
    raise exception 'precisa estar logado';
  end if;
  if p_origem not in ('manual', 'claude', 'app') then
    raise exception 'origem inválida';
  end if;
  insert into public.workout_plans (user_id, perfil, origem, titulo, plano, observacao)
  values (v_uid, v_perfil, p_origem, left(coalesce(nullif(p_plano ->> 'title', ''), 'Meu treino'), 60), p_plano, p_observacao)
  returning id into v_id;

  insert into public.docs (user_id, path, data)
  values (v_uid, 'plan_' || v_perfil,
          p_plano || jsonb_build_object('by', p_origem, 'planId', v_id, 'updatedAt', floor(extract(epoch from now()) * 1000)))
  on conflict (user_id, path) do update set data = excluded.data;

  return v_id;
end;
$$;
revoke all on function public.salvar_treino(jsonb, text, text, text) from public, anon;
grant execute on function public.salvar_treino(jsonb, text, text, text) to authenticated;

-- Apagar um perfil inteiro da conta (documentos, sessões e histórico).
create or replace function public.apagar_perfil(p_perfil text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'precisa estar logado';
  end if;
  delete from public.docs where user_id = v_uid and path in
    ('prof_' || p_perfil, 'plan_' || p_perfil, 'wt_' || p_perfil, 'last_' || p_perfil, 'nut_' || p_perfil);
  delete from public.sessions where user_id = v_uid and perfil = p_perfil;
  delete from public.workout_plans where user_id = v_uid and perfil = p_perfil;
end;
$$;
revoke all on function public.apagar_perfil(text) from public, anon;
grant execute on function public.apagar_perfil(text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Chave própria da Anthropic (opcional, só para o chat dentro do app)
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
alter table public.docs          enable row level security;
alter table public.sessions      enable row level security;
alter table public.workout_plans enable row level security;
alter table public.user_api_keys enable row level security;
alter table public.claude_usage  enable row level security;

-- Ninguém sem login acessa nada.
revoke all on all tables in schema public from anon;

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

-- claude_usage: dono só lê o próprio uso; quem grava é a Edge Function
create policy "uso: dono lê" on public.claude_usage for select to authenticated using ((select auth.uid()) = user_id);

-- user_api_keys: nenhuma política de propósito.

-- Permissões de tabela (o RLS acima filtra as linhas)
grant select, insert, update, delete  on public.docs          to authenticated;
grant select, insert, delete          on public.sessions      to authenticated;
grant select, insert, delete          on public.workout_plans to authenticated;
grant select                          on public.claude_usage  to authenticated;
revoke all on public.user_api_keys from authenticated;

-- ---------------------------------------------------------------------------
-- Tempo real: o app de outro aparelho vê as mudanças na hora.
-- O RLS continua valendo: cada pessoa só recebe as próprias linhas.
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.docs, public.sessions;
  end if;
end;
$$;
