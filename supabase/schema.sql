-- =====================================================================
-- YoursDreamDecoration - Supabase (PostgreSQL) Schema
-- =====================================================================

-- 1. CATEGORIES & SUBCATEGORIES
create table if not exists public.categories (
  id bigserial primary key,
  name text not null,
  slug text not null unique,
  image text,
  parent_id bigint references public.categories(id) on delete set null,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 2. SERVICES (Packages & Inclusions)
create table if not exists public.services (
  id bigserial primary key,
  title text not null,
  slug text not null unique,
  category_id bigint references public.categories(id) on delete set null,
  subcategory_id bigint references public.categories(id) on delete set null,
  price numeric(10,2) not null,
  old_price numeric(10,2),
  short_desc text,
  inclusions text,
  exclusions text,
  main_image text,
  gallery_images text[] default '{}',
  is_featured boolean default false,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. BOOKING ENQUIRIES
create table if not exists public.enquiries (
  id bigserial primary key,
  service_id bigint references public.services(id) on delete set null,
  name text not null,
  phone text not null,
  message text,
  status text default 'new',
  created_at timestamptz default now()
);

-- 4. CHATBOT MEMORY (Intents, Phrases, Knowledge Graph)
create table if not exists public.chatbot_intents (
  id bigserial primary key,
  intent_key text not null unique,
  title text not null,
  category text default 'General',
  tone text default 'Friendly',
  priority int default 5,
  response_en text not null,
  response_hinglish text not null,
  response_hi text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.chatbot_phrases (
  id bigserial primary key,
  intent_key text not null references public.chatbot_intents(intent_key) on delete cascade,
  language text not null default 'hinglish',
  phrase text not null,
  weight numeric(4,2) default 1.00
);

create table if not exists public.chatbot_pending_doubts (
  id bigserial primary key,
  session_id text,
  user_message text not null,
  detected_lang text default 'hinglish',
  status text default 'pending',
  admin_answer text,
  created_at timestamptz default now()
);

-- 5. SEED 6 PARENT CATEGORIES
insert into public.categories (name, slug, sort_order, is_active) values
  ('Couple''s Special', 'couples-special', 1, true),
  ('Kid''s Special', 'kids-special', 2, true),
  ('Adults Decorations', 'adults-decorations', 3, true),
  ('Wedding Decoration', 'wedding-decoration', 4, true),
  ('Premium Setup', 'premium-setup', 5, true),
  ('Festival Decoration', 'festival-decoration', 6, true)
on conflict (slug) do nothing;
