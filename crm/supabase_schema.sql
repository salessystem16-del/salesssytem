-- Run this in your Supabase SQL Editor

create type statut_enum as enum (
  'Confirmé',
  'Injoignable',
  'Reporté',
  'En attente',
  'Annulé par prospect'
);

create table if not exists setter_calls (
  id uuid primary key default gen_random_uuid(),
  nom_prospect text not null,
  date_rdv date not null,
  heure_rdv time not null,
  closer_assigne text not null,
  setter_assigne text,
  t1_repondu boolean default null,
  t2_repondu boolean default null,
  t3_repondu boolean default null,
  statut_final statut_enum default 'En attente',
  qualifie boolean default null,
  commentaire text default '',
  preuve_appel_recu boolean default false,
  created_at timestamptz default now()
);

-- Enable Row Level Security (optional - we handle auth in app)
alter table setter_calls enable row level security;

-- Allow all operations for now (auth handled in React)
create policy "Allow all" on setter_calls for all using (true) with check (true);
