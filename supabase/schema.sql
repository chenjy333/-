-- ============================================================
-- WealthTrack Pro — Supabase 数据库初始化脚本
-- 请在 Supabase Dashboard → SQL Editor 中执行此脚本
-- ============================================================

-- 资产渠道表
create table if not exists public.asset_channels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  type text not null,
  balance numeric(15, 2) not null default 0,
  color text not null default 'bg-indigo-500',
  created_at timestamptz default now() not null
);

-- 流水记录表
create table if not exists public.asset_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  channel_id uuid references public.asset_channels(id) on delete set null,
  channel_name text not null,
  amount numeric(15, 2) not null,
  type text not null check (type in ('INIT', 'UPDATE')),
  note text,
  timestamp bigint not null,
  created_at timestamptz default now() not null
);

-- ============================================================
-- 开启行级安全策略 (Row Level Security)
-- ============================================================

alter table public.asset_channels enable row level security;
alter table public.asset_records enable row level security;

-- 渠道表：用户只能访问自己的数据
create policy "channels_select" on public.asset_channels
  for select using (auth.uid() = user_id);

create policy "channels_insert" on public.asset_channels
  for insert with check (auth.uid() = user_id);

create policy "channels_update" on public.asset_channels
  for update using (auth.uid() = user_id);

create policy "channels_delete" on public.asset_channels
  for delete using (auth.uid() = user_id);

-- 流水表：用户只能访问自己的数据
create policy "records_select" on public.asset_records
  for select using (auth.uid() = user_id);

create policy "records_insert" on public.asset_records
  for insert with check (auth.uid() = user_id);

create policy "records_delete" on public.asset_records
  for delete using (auth.uid() = user_id);

-- ============================================================
-- 索引优化
-- ============================================================

create index if not exists idx_channels_user_id on public.asset_channels(user_id);
create index if not exists idx_records_user_id on public.asset_records(user_id);
create index if not exists idx_records_channel_id on public.asset_records(channel_id);
create index if not exists idx_records_timestamp on public.asset_records(timestamp desc);
