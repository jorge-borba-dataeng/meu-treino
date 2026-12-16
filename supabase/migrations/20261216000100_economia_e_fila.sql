-- Meu Treino: fila de envio offline e economia do plano grátis.
-- 1) Um treino é único por conta, perfil e horário: se o celular reenviar o mesmo
--    treino (fila offline), o banco ignora o repetido em vez de duplicar.
-- 2) Cada perfil guarda na nuvem só os 100 treinos mais recentes (o app mostra 30).
-- 3) Documentos saem do tempo real: o app confere as versões ao voltar para a tela.

create unique index if not exists sessions_user_perfil_d_uniq on public.sessions (user_id, perfil, d);
drop index if exists public.sessions_user_perfil_d;

create or replace function public.tg_sessions_manter_100()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.sessions s
   where s.user_id = new.user_id
     and s.perfil = new.perfil
     and s.id in (
       select x.id from public.sessions x
        where x.user_id = new.user_id and x.perfil = new.perfil
        order by x.d desc
        offset 100
     );
  return null;
end;
$$;
revoke execute on function public.tg_sessions_manter_100() from public, anon, authenticated;

drop trigger if exists sessions_manter_100 on public.sessions;
create trigger sessions_manter_100 after insert on public.sessions
  for each row execute function public.tg_sessions_manter_100();

do $$
begin
  if exists (select 1 from pg_publication_tables
              where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs') then
    alter publication supabase_realtime drop table public.docs;
  end if;
end $$;
