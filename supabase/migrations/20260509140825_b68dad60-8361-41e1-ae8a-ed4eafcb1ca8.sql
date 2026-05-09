
-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  theme text default 'system',
  preferred_voice text,
  speech_rate numeric default 1.0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Conversations
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'transcription',
  original_text text not null,
  simplified_text text,
  created_at timestamptz not null default now()
);
alter table public.conversations enable row level security;
create index conversations_user_idx on public.conversations(user_id, created_at desc);
create policy "Users select own conversations" on public.conversations for select using (auth.uid() = user_id);
create policy "Users insert own conversations" on public.conversations for insert with check (auth.uid() = user_id);
create policy "Users update own conversations" on public.conversations for update using (auth.uid() = user_id);
create policy "Users delete own conversations" on public.conversations for delete using (auth.uid() = user_id);

-- Quick phrases
create table public.quick_phrases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  text text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.quick_phrases enable row level security;
create index quick_phrases_user_idx on public.quick_phrases(user_id, sort_order);
create policy "Users select own phrases" on public.quick_phrases for select using (auth.uid() = user_id);
create policy "Users insert own phrases" on public.quick_phrases for insert with check (auth.uid() = user_id);
create policy "Users update own phrases" on public.quick_phrases for update using (auth.uid() = user_id);
create policy "Users delete own phrases" on public.quick_phrases for delete using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Updated_at trigger for profiles
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Seed default phrases for new users
create or replace function public.seed_default_phrases()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.quick_phrases (user_id, label, text, sort_order) values
    (new.id, 'Hello', 'Hello, nice to meet you.', 0),
    (new.id, 'Thank you', 'Thank you so much for your patience.', 1),
    (new.id, 'Repeat please', 'Could you please repeat that more slowly?', 2),
    (new.id, 'Need help', 'I need a little help, please.', 3),
    (new.id, 'Yes', 'Yes, that sounds good.', 4),
    (new.id, 'No', 'No, thank you.', 5);
  return new;
end; $$;

create trigger seed_phrases_after_profile
  after insert on public.profiles
  for each row execute function public.seed_default_phrases();
