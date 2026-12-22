create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    case when lower(new.email) = 'kavroagency21@gmail.com' then 'admin' else 'member' end
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.models (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  age integer not null default 21 check (age between 14 and 100),
  gender text not null default 'Other' check (gender in ('Female', 'Male', 'Other')),
  height text not null default '',
  bust_chest text not null default '',
  waist text not null default '',
  hips text not null default '',
  shoe_size text not null default '',
  hair_color text not null default '',
  eye_color text not null default '',
  location text not null default 'Europe',
  languages text not null default 'English',
  categories text not null default 'Fashion, Commercial',
  experience text not null default 'Beginner',
  photo_url text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.profiles (id, email, full_name, role)
select id, email, coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name'), 'admin'
from auth.users
where lower(email) = 'kavroagency21@gmail.com'
on conflict (id) do update set role = 'admin';

alter table public.profiles enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.models enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "Admins can read submissions" on public.contact_submissions;
create policy "Admins can read submissions"
on public.contact_submissions for select to authenticated
using (public.is_admin());

drop policy if exists "Admins can update submissions" on public.contact_submissions;
create policy "Admins can update submissions"
on public.contact_submissions for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public can read active models" on public.models;
create policy "Public can read active models"
on public.models for select
using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert models" on public.models;
create policy "Admins can insert models"
on public.models for insert to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update models" on public.models;
create policy "Admins can update models"
on public.models for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete models" on public.models;
create policy "Admins can delete models"
on public.models for delete to authenticated
using (public.is_admin());
