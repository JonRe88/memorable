-- Momentia tables for custom JWT accounts, designs, payments, files and RSVPs.

create table if not exists public.users (
  id varchar(36) primary key,
  email varchar(320) not null unique,
  name varchar(80) not null,
  role varchar(20) not null default 'user',
  created_at varchar(40) not null,
  password_hash text not null
);

create table if not exists public.momentia_designs (
  id uuid primary key,
  user_id varchar(36) not null references public.users(id),
  name varchar(120) not null,
  template_id varchar(120) not null,
  config jsonb not null,
  event jsonb not null,
  status varchar(20) not null default 'draft',
  slug varchar(80) unique,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists momentia_designs_user_updated on public.momentia_designs(user_id, updated_at desc);

create table if not exists public.momentia_payments (
  id varchar(36) primary key,
  external_reference varchar(100) not null unique,
  preference_id varchar(100),
  user_id varchar(36) not null references public.users(id),
  design_id uuid not null references public.momentia_designs(id),
  amount numeric not null,
  currency varchar(8) not null default 'MXN',
  status varchar(40) not null default 'pending',
  payment_id varchar(100),
  created_at varchar(40) not null,
  approved_at varchar(40)
);
create index if not exists momentia_payments_user on public.momentia_payments(user_id);

alter table public.momentia_payments drop constraint if exists momentia_payments_design_id_fkey;
alter table public.momentia_payments add constraint momentia_payments_design_id_fkey
  foreign key (design_id) references public.momentia_designs(id) on delete cascade;

create table if not exists public.files (
  file_id varchar(64) primary key,
  user_id varchar(36) not null references public.users(id),
  storage_path text not null,
  content_type varchar(120) not null,
  original_filename text,
  size integer not null,
  is_deleted boolean not null default false,
  created_at varchar(40) not null
);
create index if not exists files_user on public.files(user_id);

create table if not exists public.momentia_rsvps (
  id varchar(36) primary key,
  design_id uuid not null references public.momentia_designs(id) on delete cascade,
  guest_name varchar(120) not null,
  attending varchar(12) not null check (attending in ('si','no','quiza')),
  guests_count integer not null default 1 check (guests_count between 1 and 20),
  message text not null default '',
  email varchar(320) not null default '',
  phone varchar(40) not null default '',
  created_at varchar(40) not null
);
create index if not exists momentia_rsvps_design_created on public.momentia_rsvps(design_id, created_at desc);

alter table public.users enable row level security;
alter table public.momentia_designs enable row level security;
alter table public.momentia_payments enable row level security;
alter table public.files enable row level security;
alter table public.momentia_rsvps enable row level security;

-- Correct the RSVP foreign key if an earlier draft pointed it at Supabase Auth designs.
alter table public.momentia_rsvps drop constraint if exists momentia_rsvps_design_id_fkey;
alter table public.momentia_rsvps add constraint momentia_rsvps_design_id_fkey
  foreign key (design_id) references public.momentia_designs(id) on delete cascade;
