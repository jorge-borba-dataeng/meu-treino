-- Lembrete de treino no celular (web push, gratuito, sem serviço pago).
-- Guarda só o endereço de push do aparelho e as horas de aviso em UTC.
-- Nenhum fuso horário, localização ou texto do treino fica gravado.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create table public.push_subs (
  endpoint   text primary key check (char_length(endpoint) between 20 and 1024 and endpoint like 'https://%'),
  user_id    uuid not null references auth.users(id) on delete cascade,
  -- horas da semana em UTC (0 = domingo 00h ... 167 = sábado 23h), de 1 a 7 por aparelho
  slots      smallint[] not null check (cardinality(slots) between 1 and 7 and 0 <= all(slots) and 167 >= all(slots)),
  criado_em  timestamptz not null default now(),
  enviado_em timestamptz
);
create index push_subs_user on public.push_subs (user_id);
create index push_subs_slots on public.push_subs using gin (slots);

-- Chaves VAPID e o token do agendador. Só o servidor lê (sem política, sem permissão).
create table public.push_cfg (
  id    int primary key check (id = 1),
  pub   text,
  priv  jsonb,
  cron  text not null
);
insert into public.push_cfg (id, cron) values (1, encode(extensions.gen_random_bytes(32), 'hex'));

alter table public.push_subs enable row level security;
alter table public.push_cfg  enable row level security;
-- push_subs e push_cfg: nenhuma política de propósito. Só a função "lembrete" (service role) mexe.
revoke all on public.push_subs from anon, authenticated;
revoke all on public.push_cfg  from anon, authenticated;
-- A chave de servidor deste projeto não tem acesso automático: só o que a função precisa.
grant select, insert, update, delete on public.push_subs to service_role;
grant select, update on public.push_cfg to service_role;

-- Quem treinou recentemente, sem abrir a tabela de sessões inteira para a função.
create or replace function public.lembrete_treinaram(p_ids uuid[], p_desde bigint)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select distinct s.user_id from public.sessions s where s.user_id = any(p_ids) and s.d > p_desde
$$;
revoke all on function public.lembrete_treinaram(uuid[], bigint) from public, anon, authenticated;
grant execute on function public.lembrete_treinaram(uuid[], bigint) to service_role;

-- A cada hora cheia, chama a função que manda os avisos daquela hora.
select cron.schedule(
  'lembrete-de-treino',
  '0 * * * *',
  $$select net.http_post(
      url := 'https://ofdavkuuufmqrrnarnjq.supabase.co/functions/v1/lembrete',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select cron from public.push_cfg where id = 1)),
      body := '{"acao":"enviar"}'::jsonb,
      timeout_milliseconds := 25000
  )$$
);
