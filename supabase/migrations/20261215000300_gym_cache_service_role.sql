-- A função "academias" usa a chave de servidor (service_role) para ler e gravar a tabela.
grant select, insert, update on public.gym_cache to service_role;
