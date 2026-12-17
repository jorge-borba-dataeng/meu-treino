-- Painel "Saúde do app" (só para quem administra o app).
-- Regras: só números somados, calculados na hora em que o painel abre. Nada de nome, e-mail,
-- endereço de internet ou localização. A única coisa guardada é um contador por função e por dia,
-- só dos últimos 7 dias (no máximo 21 linhas, menos de 2 KB), que se apaga sozinho.

-- ---------------------------------------------------------------------------
-- 1. Quem pode abrir o painel. A conta é cadastrada direto no banco, nunca pelo app.
-- ---------------------------------------------------------------------------
create table public.app_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.app_admins enable row level security;
revoke all on public.app_admins from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Contador das funções do servidor: acertos e falhas por dia, 7 dias no máximo.
-- ---------------------------------------------------------------------------
create table public.saude_funcoes (
  dia    date    not null,
  funcao text    not null check (funcao in ('academias', 'mcp', 'lembrete')),
  ok     integer not null default 0,
  erro   integer not null default 0,
  primary key (dia, funcao)
);
alter table public.saude_funcoes enable row level security;
revoke all on public.saude_funcoes from anon, authenticated;

-- Só as funções do servidor (service_role) chamam. Conta 1 e apaga o que passou de 7 dias.
create or replace function public.saude_contar(p_funcao text, p_ok boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if p_funcao not in ('academias', 'mcp', 'lembrete') then
    return;
  end if;
  insert into public.saude_funcoes (dia, funcao, ok, erro)
  values (v_dia, p_funcao, case when p_ok then 1 else 0 end, case when p_ok then 0 else 1 end)
  on conflict (dia, funcao) do update
    set ok = public.saude_funcoes.ok + excluded.ok,
        erro = public.saude_funcoes.erro + excluded.erro;
  delete from public.saude_funcoes where dia < v_dia - 6;
end;
$$;
revoke all on function public.saude_contar(text, boolean) from public, anon, authenticated;
grant execute on function public.saude_contar(text, boolean) to service_role;

-- ---------------------------------------------------------------------------
-- 3. O painel: devolve null para qualquer conta que não esteja em app_admins.
--    "Ativo" = entrou no app (sessão renovada) ou salvou algo no período.
-- ---------------------------------------------------------------------------
create or replace function public.painel_saude()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
  r     jsonb;
begin
  if v_uid is null or not exists (select 1 from public.app_admins where user_id = v_uid) then
    return null;
  end if;

  with atividade as (
    select uid, max(t) as t
    from (
      select rt.user_id::uuid as uid, rt.updated_at as t
      from auth.refresh_tokens rt
      where rt.user_id ~ '^[0-9a-f-]{36}$'
      union all
      select d.user_id, d.updated_at from public.docs d
    ) x
    group by uid
  )
  select jsonb_build_object(
    'contas',       (select count(*) from auth.users),
    'novas_7d',     (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'ativos_1d',    (select count(*) from atividade where t > now() - interval '1 day'),
    'ativos_7d',    (select count(*) from atividade where t > now() - interval '7 days'),
    'ativos_30d',   (select count(*) from atividade where t > now() - interval '30 days'),
    'banco_bytes',  pg_database_size(current_database()),
    'limite_bytes', 524288000,
    'tabelas', jsonb_build_object(
      'dados do app',     (select count(*) from public.docs),
      'treinos montados', (select count(*) from public.workout_plans),
      'dietas montadas',  (select count(*) from public.diet_plans),
      'sessões',          (select count(*) from public.sessions),
      'lembretes',        (select count(*) from public.push_subs),
      'contador',         (select count(*) from public.saude_funcoes)
    ),
    'funcoes', coalesce((
      select jsonb_agg(jsonb_build_object('dia', f.dia, 'funcao', f.funcao, 'ok', f.ok, 'erro', f.erro) order by f.dia, f.funcao)
      from public.saude_funcoes f
      where f.dia >= v_dia - 6
    ), '[]'::jsonb),
    'hoje', v_dia,
    'em',   now()
  ) into r;
  return r;
end;
$$;
revoke all on function public.painel_saude() from public, anon;
grant execute on function public.painel_saude() to authenticated;
