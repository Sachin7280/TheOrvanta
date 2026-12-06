-- Orvanta v1 Initial Schema, RLS Policies, Triggers & Storage Buckets
-- Run via Supabase CLI (`supabase db push`) or Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. Helper Functions
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 2. Profiles & Role Helpers
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  phone text,
  role text not null default 'user' check (role in ('user', 'editor', 'admin')),
  is_blocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and is_blocked = false
  );
$$;

create or replace function public.is_editor_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('editor', 'admin')
      and is_blocked = false
  );
$$;

-- Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 3. Core Content Tables
-- ============================================================================

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  short_desc text not null default '',
  long_desc text not null default '',
  icon text not null default 'sparkles',
  cover_url text,
  starting_price numeric(10, 2),
  process jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  translations jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_desc text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  kind text not null check (kind in ('product', 'sample')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (slug, kind)
);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create table if not exists public.samples (
  id uuid primary key default gen_random_uuid(),
  service_id uuid references public.services(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  cover_url text,
  gallery text[] not null default '{}',
  description text not null default '',
  video_url text,
  live_url text,
  tags text[] not null default '{}',
  client_name text,
  translations jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_samples_updated_at
  before update on public.samples
  for each row execute function public.set_updated_at();

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('course', 'ebook', 'video', 'source_code')),
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  cover_url text,
  short_desc text not null default '',
  long_desc text not null default '',
  includes text[] not null default '{}',
  price numeric(10, 2) not null default 0,
  sale_price numeric(10, 2),
  is_free boolean not null default false,
  external_url text not null,
  button_label text not null default 'Get access',
  preview_url text,
  tags text[] not null default '{}',
  translations jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Public-safe view that NEVER exposes external_url
create or replace view public.public_products as
select
  id,
  type,
  category_id,
  title,
  slug,
  cover_url,
  short_desc,
  long_desc,
  includes,
  price,
  sale_price,
  is_free,
  button_label,
  preview_url,
  tags,
  translations,
  is_featured,
  status,
  created_at,
  updated_at
from public.products
where status = 'published' and deleted_at is null;

grant select on public.public_products to anon, authenticated;

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  slug text not null unique,
  role_title text not null,
  photo_url text,
  short_bio text not null default '',
  bio text not null default '',
  skills text[] not null default '{}',
  socials jsonb not null default '{}'::jsonb,
  email text,
  show_email boolean not null default false,
  service_ids uuid[] not null default '{}',
  translations jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_team_members_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  service_id uuid references public.services(id) on delete set null,
  budget text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'replied', 'closed')),
  admin_notes text,
  admin_reply text,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_inquiries_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

create table if not exists public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  sample_id uuid references public.samples(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint wishlist_target_check check (
    (product_id is not null and sample_id is null) or
    (product_id is null and sample_id is not null)
  ),
  unique (user_id, product_id),
  unique (user_id, sample_id)
);

create table if not exists public.product_clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  referrer text,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  avatar_url text,
  quote text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_testimonials_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_pages_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  table_name text not null,
  record_id uuid,
  diff jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 4. Indexes (Slugs, Filters, Full-Text Search)
-- ============================================================================

create index if not exists idx_services_active_order on public.services (is_active, sort_order);
create index if not exists idx_samples_status_service on public.samples (status, service_id, sort_order);
create index if not exists idx_samples_featured on public.samples (is_featured) where status = 'published';
create index if not exists idx_products_status_type on public.products (status, type, is_featured);
create index if not exists idx_team_active_order on public.team_members (is_active, sort_order);
create index if not exists idx_inquiries_status_created on public.inquiries (status, created_at desc);
create index if not exists idx_product_clicks_product_created on public.product_clicks (product_id, created_at desc);
create index if not exists idx_notifications_user_unread on public.notifications (user_id, is_read, created_at desc);

create index if not exists idx_products_fts on public.products
  using gin (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(short_desc, '')));
create index if not exists idx_samples_fts on public.samples
  using gin (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '')));

-- ============================================================================
-- 5. Audit Trigger for Key Tables
-- ============================================================================

create or replace function public.log_audit_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_record_id uuid;
  v_diff jsonb;
begin
  if (tg_op = 'DELETE') then
    v_record_id := old.id;
    v_diff := jsonb_build_object('old', to_jsonb(old));
  elsif (tg_op = 'INSERT') then
    v_record_id := new.id;
    v_diff := jsonb_build_object('new', to_jsonb(new));
  else
    v_record_id := new.id;
    v_diff := jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new));
  end if;

  insert into public.audit_logs (actor_id, action, table_name, record_id, diff)
  values (auth.uid(), tg_op, tg_table_name, v_record_id, v_diff);

  return coalesce(new, old);
end;
$$;

create trigger trg_audit_services
  after insert or update or delete on public.services
  for each row execute function public.log_audit_event();

create trigger trg_audit_products
  after insert or update or delete on public.products
  for each row execute function public.log_audit_event();

create trigger trg_audit_site_settings
  after insert or update or delete on public.site_settings
  for each row execute function public.log_audit_event();

-- ============================================================================
-- 6. Row Level Security (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.categories enable row level security;
alter table public.samples enable row level security;
alter table public.products enable row level security;
alter table public.team_members enable row level security;
alter table public.inquiries enable row level security;
alter table public.wishlist enable row level security;
alter table public.product_clicks enable row level security;
alter table public.testimonials enable row level security;
alter table public.pages enable row level security;
alter table public.site_settings enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

-- profiles: users read/update own profile (cannot self-promote role); admin full access
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and is_blocked = (select p.is_blocked from public.profiles p where p.id = auth.uid())
  );

create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- services: public reads active non-deleted; admin manages all
create policy "services_public_read" on public.services
  for select using (is_active = true and deleted_at is null);

create policy "services_admin_all" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

-- categories: public read; admin write
create policy "categories_public_read" on public.categories
  for select using (true);

create policy "categories_admin_all" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- samples: public reads published; admin & editor write
create policy "samples_public_read" on public.samples
  for select using (status = 'published');

create policy "samples_editor_admin_all" on public.samples
  for all using (public.is_editor_or_admin()) with check (public.is_editor_or_admin());

-- products: direct table readable only by admin; public uses public_products view
create policy "products_admin_all" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- team_members: public reads active; admin all; editor can update own linked profile
create policy "team_public_read" on public.team_members
  for select using (is_active = true);

create policy "team_admin_all" on public.team_members
  for all using (public.is_admin()) with check (public.is_admin());

create policy "team_editor_update_own" on public.team_members
  for update using (profile_id = auth.uid() and public.is_editor_or_admin())
  with check (profile_id = auth.uid() and public.is_editor_or_admin());

-- inquiries: anyone can insert (rate-limited at API/edge); user reads own; admin full access
create policy "inquiries_insert_any" on public.inquiries
  for insert with check (true);

create policy "inquiries_select_own_or_admin" on public.inquiries
  for select using (user_id = auth.uid() or public.is_admin());

create policy "inquiries_admin_update_delete" on public.inquiries
  for update using (public.is_admin()) with check (public.is_admin());

create policy "inquiries_admin_delete" on public.inquiries
  for delete using (public.is_admin());

-- wishlist: owner only
create policy "wishlist_owner_all" on public.wishlist
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- product_clicks: admin reads; inserts happen server-side via service_role
create policy "product_clicks_admin_read" on public.product_clicks
  for select using (public.is_admin());

-- testimonials: public reads visible; admin all
create policy "testimonials_public_read" on public.testimonials
  for select using (is_visible = true);

create policy "testimonials_admin_all" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

-- pages: public read; admin all
create policy "pages_public_read" on public.pages
  for select using (true);

create policy "pages_admin_all" on public.pages
  for all using (public.is_admin()) with check (public.is_admin());

-- site_settings: public reads public keys; admin all
create policy "site_settings_public_read" on public.site_settings
  for select using (is_public = true or public.is_admin());

create policy "site_settings_admin_all" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- notifications: owner reads/marks read; admin all
create policy "notifications_owner_read" on public.notifications
  for select using (user_id = auth.uid() or public.is_admin());

create policy "notifications_owner_update_read" on public.notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notifications_admin_all" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- audit_logs: admin read only
create policy "audit_logs_admin_read" on public.audit_logs
  for select using (public.is_admin());

-- ============================================================================
-- 7. Storage Buckets & Policies (covers, team, site — 2MB image limit)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('covers', 'covers', true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('team', 'team', true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('site', 'site', true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/x-icon'])
on conflict (id) do nothing;

create policy "storage_public_read" on storage.objects
  for select using (bucket_id in ('covers', 'team', 'site'));

create policy "storage_admin_insert" on storage.objects
  for insert with check (bucket_id in ('covers', 'team', 'site') and public.is_admin());

create policy "storage_admin_update" on storage.objects
  for update using (bucket_id in ('covers', 'team', 'site') and public.is_admin());

create policy "storage_admin_delete" on storage.objects
  for delete using (bucket_id in ('covers', 'team', 'site') and public.is_admin());
