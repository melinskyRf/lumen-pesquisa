-- Inicialização opcional para um projeto Supabase vazio.
begin;
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text, avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null,
  user_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  parts jsonb not null,
  created_at timestamptz not null default now(),
  foreign key (thread_id, user_id) references public.threads(id, user_id) on delete cascade
);
create index threads_by_user on public.threads (user_id, updated_at desc);
create index messages_by_thread on public.messages (thread_id, created_at);
alter table public.profiles enable row level security;
alter table public.threads enable row level security;
alter table public.messages enable row level security;
revoke all on public.profiles, public.threads, public.messages from anon, public, authenticated;
grant select, insert, update, delete on public.profiles, public.threads, public.messages to authenticated;
create policy own_profile on public.profiles for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_threads on public.threads for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_messages on public.messages for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
commit;
