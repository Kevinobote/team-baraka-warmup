create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (btrim(name, E' \t\n\r') <> ''),
  created_at timestamptz not null default now()
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text text not null check (btrim(text, E' \t\n\r') <> ''),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index lists_user_id_idx on public.lists (user_id);
create index items_list_id_idx on public.items (list_id);
create index items_user_id_idx on public.items (user_id);

-- Closed to the API until the per-user policies and grants land (issue #3).
alter table public.lists enable row level security;
alter table public.items enable row level security;
revoke all on public.lists, public.items from anon, authenticated;
