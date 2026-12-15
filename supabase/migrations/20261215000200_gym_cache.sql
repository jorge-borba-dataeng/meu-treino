-- Guarda as academias do OpenStreetMap por região (~1 km), sem dado de quem pediu.
-- Só a função "academias" (chave de servidor) lê e grava; o app não acessa a tabela.
create table if not exists public.gym_cache (
  cell text primary key,
  items jsonb not null default '[]'::jsonb,
  fetched_at timestamptz not null default now()
);
alter table public.gym_cache enable row level security;
revoke all on public.gym_cache from anon, authenticated;
