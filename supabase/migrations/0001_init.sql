-- =============================================================================
-- RuangKu — Skema awal
-- Tabel multi-user, Row Level Security, dan bucket penyimpanan file.
-- Cara pakai: buka Supabase Dashboard -> SQL Editor -> tempel seluruh isi file ini.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Tabel
-- -----------------------------------------------------------------------------

create table if not exists public.folders (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  parent_id  uuid references public.folders (id) on delete cascade,
  name       text not null check (length(trim(name)) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.files (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  folder_id    uuid references public.folders (id) on delete set null,
  name         text not null check (length(trim(name)) between 1 and 255),
  storage_path text not null unique,
  mime_type    text,
  size_bytes   bigint not null default 0 check (size_bytes >= 0),
  category     text not null default 'Lainnya',
  deleted_at   timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.tasks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  title      text not null check (length(trim(title)) between 1 and 200),
  note       text,
  done       boolean not null default false,
  due_date   date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  type       text not null check (type in ('in', 'out')),
  amount     numeric(14, 2) not null check (amount > 0),
  note       text not null check (length(trim(note)) between 1 and 200),
  category   text not null default 'Lainnya',
  date       date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Indeks
-- -----------------------------------------------------------------------------

create index if not exists folders_user_parent_idx    on public.folders (user_id, parent_id);
create index if not exists files_user_folder_idx      on public.files (user_id, folder_id) where deleted_at is null;
create index if not exists files_user_deleted_idx     on public.files (user_id, deleted_at) where deleted_at is not null;
create index if not exists tasks_user_due_date_idx    on public.tasks (user_id, due_date);
create index if not exists transactions_user_date_idx on public.transactions (user_id, date desc);

-- -----------------------------------------------------------------------------
-- 3. updated_at otomatis
-- -----------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists folders_touch_updated_at on public.folders;
create trigger folders_touch_updated_at before update on public.folders
  for each row execute function public.touch_updated_at();

drop trigger if exists files_touch_updated_at on public.files;
create trigger files_touch_updated_at before update on public.files
  for each row execute function public.touch_updated_at();

drop trigger if exists tasks_touch_updated_at on public.tasks;
create trigger tasks_touch_updated_at before update on public.tasks
  for each row execute function public.touch_updated_at();

drop trigger if exists transactions_touch_updated_at on public.transactions;
create trigger transactions_touch_updated_at before update on public.transactions
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security — setiap pengguna hanya melihat datanya sendiri
-- -----------------------------------------------------------------------------

alter table public.folders      enable row level security;
alter table public.files        enable row level security;
alter table public.tasks        enable row level security;
alter table public.transactions enable row level security;

-- folders, files, tasks, transactions memakai pola user_id yang sama
drop policy if exists "folders: baca milik sendiri"  on public.folders;
drop policy if exists "folders: tambah milik sendiri" on public.folders;
drop policy if exists "folders: ubah milik sendiri"  on public.folders;
drop policy if exists "folders: hapus milik sendiri" on public.folders;

create policy "folders: baca milik sendiri" on public.folders
  for select to authenticated using (user_id = auth.uid());
create policy "folders: tambah milik sendiri" on public.folders
  for insert to authenticated with check (user_id = auth.uid());
create policy "folders: ubah milik sendiri" on public.folders
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "folders: hapus milik sendiri" on public.folders
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists "files: baca milik sendiri"   on public.files;
drop policy if exists "files: tambah milik sendiri" on public.files;
drop policy if exists "files: ubah milik sendiri"   on public.files;
drop policy if exists "files: hapus milik sendiri"  on public.files;

create policy "files: baca milik sendiri" on public.files
  for select to authenticated using (user_id = auth.uid());
create policy "files: tambah milik sendiri" on public.files
  for insert to authenticated with check (user_id = auth.uid());
create policy "files: ubah milik sendiri" on public.files
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "files: hapus milik sendiri" on public.files
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists "tasks: baca milik sendiri"   on public.tasks;
drop policy if exists "tasks: tambah milik sendiri" on public.tasks;
drop policy if exists "tasks: ubah milik sendiri"   on public.tasks;
drop policy if exists "tasks: hapus milik sendiri"  on public.tasks;

create policy "tasks: baca milik sendiri" on public.tasks
  for select to authenticated using (user_id = auth.uid());
create policy "tasks: tambah milik sendiri" on public.tasks
  for insert to authenticated with check (user_id = auth.uid());
create policy "tasks: ubah milik sendiri" on public.tasks
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tasks: hapus milik sendiri" on public.tasks
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists "transactions: baca milik sendiri"   on public.transactions;
drop policy if exists "transactions: tambah milik sendiri" on public.transactions;
drop policy if exists "transactions: ubah milik sendiri"   on public.transactions;
drop policy if exists "transactions: hapus milik sendiri"  on public.transactions;

create policy "transactions: baca milik sendiri" on public.transactions
  for select to authenticated using (user_id = auth.uid());
create policy "transactions: tambah milik sendiri" on public.transactions
  for insert to authenticated with check (user_id = auth.uid());
create policy "transactions: ubah milik sendiri" on public.transactions
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "transactions: hapus milik sendiri" on public.transactions
  for delete to authenticated using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- 5. Bucket penyimpanan file (privat, 25 MB per file)
--    Struktur path: {user_id}/{folder_id atau 'root'}/{uuid}-{nama-file}
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit)
values ('ruangku-files', 'ruangku-files', false, 26214400)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit;

drop policy if exists "ruangku-files: baca milik sendiri"   on storage.objects;
drop policy if exists "ruangku-files: tambah milik sendiri" on storage.objects;
drop policy if exists "ruangku-files: ubah milik sendiri"   on storage.objects;
drop policy if exists "ruangku-files: hapus milik sendiri"  on storage.objects;

create policy "ruangku-files: baca milik sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'ruangku-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "ruangku-files: tambah milik sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'ruangku-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "ruangku-files: ubah milik sendiri" on storage.objects
  for update to authenticated
  using (bucket_id = 'ruangku-files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'ruangku-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "ruangku-files: hapus milik sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'ruangku-files' and (storage.foldername(name))[1] = auth.uid()::text);
