-- ============================================================================
-- west /tech × Dionywest Tech — Production Schema (Supabase / PostgreSQL)
-- Executa este script no SQL Editor do teu projeto Supabase.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper: verifica se o utilizador autenticado tem role = 'admin' no JWT
-- (Define via Dashboard -> Authentication -> Users -> Raw App Meta Data:
--  { "role": "admin" }  — nunca editable pelo próprio cliente!)
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- 1. Configurações globais do site
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  site_name text not null default 'west /tech',
  channel_name text not null default 'Dionywest Tech',
  channel_handle text not null default '@DionywestTech',
  channel_url text not null default 'https://www.youtube.com/@DionywestTech',
  announcement_tag text not null default 'NOVO EPISÓDIO',
  announcement_text text not null default 'Novidades e ferramentas prontas no west /tech!',
  hero_kicker text not null default 'EDIÇÃO 042 — DIONYWEST TECH',
  hero_title text not null default 'Tecnologia de ponta explicada sem rodeios.',
  hero_subtitle text not null default 'Análises profundas, inteligência artificial prática e downloads gratuitos e premium.',
  subscribers_count bigint not null default 148500,
  monthly_readers bigint not null default 312400,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- 2. Artigos do blog (leitura pública, escrita apenas Admin)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null default 'IA & Futuro',
  excerpt text not null,
  content text not null,
  image_url text not null,
  author text not null default 'Dionywest',
  read_time text not null default '5 min',
  views bigint not null default 0,
  likes bigint not null default 0,
  featured boolean not null default false,
  youtube_url text,
  linked_download_id uuid,
  published_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Downloads gratuitos e Packs Premium
create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Guias & E-books',
  description text not null,
  is_premium boolean not null default false,
  price_usd numeric(10,2) not null default 0,
  price_aoa bigint not null default 0,
  price_brl numeric(10,2) not null default 0,
  version text not null default 'v1.0',
  size_label text not null default '2.0 MB',
  format_label text not null default 'PACK',
  storage_path text,               -- Caminho no bucket privado 'premium-files' ou público
  file_name text not null,
  downloads_count bigint not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Encomendas / Pagamentos verificados pelo servidor (webhook)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  download_id uuid not null references public.downloads(id) on delete cascade,
  customer_email text not null,
  provider text not null,          -- 'stripe' | 'paypal' | 'multicaixa' | 'pix'
  provider_ref text unique,        -- ID da sessão / referência ProxyPay / paymentIntent
  currency text not null default 'AOA',
  amount numeric(12,2) not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  access_token uuid not null default gen_random_uuid(),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Notificações internas exibidas no sino do site
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  target_view text default 'home',
  target_article_id uuid references public.articles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. Subscrições Web Push (para alertar mesmo com o site fechado)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.site_settings enable row level security;
alter table public.articles enable row level security;
alter table public.downloads enable row level security;
alter table public.orders enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;

-- Leitura pública livre (sem login)
create policy "Public read site_settings" on public.site_settings for select using (true);
create policy "Public read articles" on public.articles for select using (true);
create policy "Public read downloads" on public.downloads for select using (true);
create policy "Public read notifications" on public.notifications for select using (true);

-- Escrita apenas para Admin autenticado
create policy "Admin update site_settings" on public.site_settings for update using (public.is_admin());
create policy "Admin manage articles" on public.articles for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage downloads" on public.downloads for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage notifications" on public.notifications for all using (public.is_admin()) with check (public.is_admin());

-- Pedidos: apenas Admin vê todos (webhooks usam Service Role Key)
create policy "Admin read orders" on public.orders for select using (public.is_admin());

-- Subscrições Push: qualquer visitante pode ativar alertas; apenas Admin lê para disparar
create policy "Public insert push_subscriptions" on public.push_subscriptions for insert with check (true);
create policy "Admin read push_subscriptions" on public.push_subscriptions for select using (public.is_admin());
create policy "Admin delete push_subscriptions" on public.push_subscriptions for delete using (public.is_admin());

-- Incrementos públicos seguros via RPC (sem dar permissão de UPDATE geral em articles/downloads)
create or replace function public.increment_article_view(p_article_id uuid)
returns void language sql security definer as $$
  update public.articles set views = views + 1 where id = p_article_id;
$$;

create or replace function public.increment_article_like(p_article_id uuid, p_delta int default 1)
returns bigint language sql security definer as $$
  update public.articles
  set likes = greatest(0, likes + case when p_delta >= 0 then 1 else -1 end)
  where id = p_article_id
  returning likes;
$$;

-- Buckets de Storage (executa se quiseres criar automaticamente)
insert into storage.buckets (id, name, public)
values ('public-assets', 'public-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('premium-files', 'premium-files', false)
on conflict (id) do nothing;
