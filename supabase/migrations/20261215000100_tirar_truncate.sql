-- TRUNCATE ignora o RLS: ninguém do app pode ter. REFERENCES e TRIGGER também não fazem sentido para o app.
-- (O Supabase dá esses direitos por padrão a tabelas novas; este passo tira.)
revoke truncate, references, trigger on public.docs, public.sessions, public.workout_plans, public.claude_usage, public.user_api_keys from authenticated, anon;
revoke execute on function public.tg_set_updated_at() from public, anon, authenticated;
