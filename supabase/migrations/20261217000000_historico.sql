-- Histórico dos treinos e das dietas montados: o atual e os 5 anteriores por perfil.
-- São só os esquemas (o plano e o cardápio), nunca o que a pessoa fez ou comeu.
-- 'restaurado' = a pessoa trouxe de volta uma versão anterior.

-- ---------------------------------------------------------------------------
-- 1. Treinos: de 3 para 6 por perfil (atual + 5 anteriores)
-- ---------------------------------------------------------------------------
alter table public.workout_plans drop constraint workout_plans_origem_check;
alter table public.workout_plans add constraint workout_plans_origem_check
  check (origem in ('manual', 'claude', 'app', 'restaurado'));

create or replace function public.tg_keep_last_6_plans()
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
      limit 6
    );
  return null;
end;
$$;
revoke all on function public.tg_keep_last_6_plans() from public, anon, authenticated;

drop trigger workout_plans_keep_3 on public.workout_plans;
create trigger workout_plans_keep_6
  after insert on public.workout_plans
  for each row execute function public.tg_keep_last_6_plans();
drop function public.tg_keep_last_3_plans();

-- Guardar um treino no histórico (usada pelo app).
-- * Edições manuais seguidas (até 2 horas da anterior) contam como um treino só.
-- * Um treino igual ao último guardado não ocupa outra vaga.
-- * p_de: ao trazer de volta uma versão anterior, a linha antiga sai e a versão volta
--   para o topo, para a mesma versão não aparecer duas vezes na lista.
drop function public.registrar_treino(text, text, jsonb);
create or replace function public.registrar_treino(p_perfil text, p_origem text, p_plano jsonb, p_de uuid default null)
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
  if p_origem not in ('manual', 'claude', 'app', 'restaurado') then
    raise exception 'origem inválida';
  end if;
  if p_de is not null then
    delete from public.workout_plans where id = p_de and user_id = v_uid and perfil = p_perfil;
  end if;
  select id, origem, criado_em, plano into v_ult from public.workout_plans
    where user_id = v_uid and perfil = p_perfil
    order by criado_em desc, id desc limit 1;
  if found and (v_ult.plano - 'updatedAt' - 'by' - 'planId') = (p_plano - 'updatedAt' - 'by' - 'planId') then
    return v_ult.id;
  end if;
  if found and p_origem = 'manual' and v_ult.origem = 'manual' and v_ult.criado_em > now() - interval '2 hours' then
    delete from public.workout_plans where id = v_ult.id;
  end if;
  insert into public.workout_plans (user_id, perfil, origem, titulo, plano)
  values (v_uid, p_perfil, p_origem, left(coalesce(nullif(p_plano ->> 'title', ''), 'Meu treino'), 60), p_plano)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.registrar_treino(text, text, jsonb, uuid) from public, anon;
grant execute on function public.registrar_treino(text, text, jsonb, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Dietas: mesma ideia, atual + 5 anteriores por perfil
-- ---------------------------------------------------------------------------
create table public.diet_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  perfil      text not null check (perfil ~ '^[a-z0-9]{1,24}$'),
  origem      text not null check (origem in ('manual', 'claude', 'app', 'restaurado')),
  titulo      text not null check (char_length(titulo) between 1 and 60),
  dieta       jsonb not null,
  criado_em   timestamptz not null default clock_timestamp(),
  constraint diet_plans_tamanho check (pg_column_size(dieta) < 65536),
  constraint diet_plans_formato check (jsonb_typeof(dieta -> 'variants') = 'array')
);
create index diet_plans_user_data on public.diet_plans (user_id, perfil, criado_em desc);

create or replace function public.tg_keep_last_6_diets()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.diet_plans
  where user_id = new.user_id
    and perfil = new.perfil
    and id not in (
      select id from public.diet_plans
      where user_id = new.user_id and perfil = new.perfil
      order by criado_em desc, id desc
      limit 6
    );
  return null;
end;
$$;
revoke all on function public.tg_keep_last_6_diets() from public, anon, authenticated;

create trigger diet_plans_keep_6
  after insert on public.diet_plans
  for each row execute function public.tg_keep_last_6_diets();

alter table public.diet_plans enable row level security;
create policy "dietas: dono lê"    on public.diet_plans for select to authenticated using ((select auth.uid()) = user_id);
create policy "dietas: dono cria"  on public.diet_plans for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "dietas: dono apaga" on public.diet_plans for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.diet_plans from anon, authenticated;
grant select, insert, delete on public.diet_plans to authenticated;

-- Guardar uma dieta no histórico (usada pelo app e pelo conector de IA), com as mesmas regras do treino.
create or replace function public.registrar_dieta(p_perfil text, p_origem text, p_dieta jsonb, p_de uuid default null)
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
  if p_origem not in ('manual', 'claude', 'app', 'restaurado') then
    raise exception 'origem inválida';
  end if;
  if p_de is not null then
    delete from public.diet_plans where id = p_de and user_id = v_uid and perfil = p_perfil;
  end if;
  select id, origem, criado_em, dieta into v_ult from public.diet_plans
    where user_id = v_uid and perfil = p_perfil
    order by criado_em desc, id desc limit 1;
  if found and (v_ult.dieta - 'updatedAt' - 'by') = (p_dieta - 'updatedAt' - 'by') then
    return v_ult.id;
  end if;
  if found and p_origem = 'manual' and v_ult.origem = 'manual' and v_ult.criado_em > now() - interval '2 hours' then
    delete from public.diet_plans where id = v_ult.id;
  end if;
  insert into public.diet_plans (user_id, perfil, origem, titulo, dieta)
  values (v_uid, p_perfil, p_origem, left(coalesce(nullif(p_dieta ->> 'title', ''), 'Minha dieta'), 60), p_dieta)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.registrar_dieta(text, text, jsonb, uuid) from public, anon;
grant execute on function public.registrar_dieta(text, text, jsonb, uuid) to authenticated;

-- A dieta atual de quem já usa o app entra como primeira versão do histórico.
insert into public.diet_plans (user_id, perfil, origem, titulo, dieta, criado_em)
select d.user_id,
       substr(d.path, 5),
       case when d.data -> 'diet' ->> 'by' in ('manual', 'claude', 'app') then d.data -> 'diet' ->> 'by' else 'app' end,
       left(coalesce(nullif(d.data -> 'diet' ->> 'title', ''), 'Minha dieta'), 60),
       d.data -> 'diet',
       coalesce(to_timestamp(nullif(d.data -> 'diet' ->> 'updatedAt', '')::numeric / 1000), now())
from public.docs d
where d.path ~ '^nut_[a-z0-9]{1,24}$'
  and jsonb_typeof(d.data -> 'diet') = 'object'
  and jsonb_typeof(d.data -> 'diet' -> 'variants') = 'array'
  and pg_column_size(d.data -> 'diet') < 65536
  and coalesce(d.data -> 'diet' ->> 'updatedAt', '') ~ '^([0-9]{1,15}(\.[0-9]+)?)?$';

-- ---------------------------------------------------------------------------
-- 3. Apagar um perfil também apaga o histórico de dietas
-- ---------------------------------------------------------------------------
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
  delete from public.diet_plans where user_id = v_uid and perfil = p_perfil;
end;
$$;
