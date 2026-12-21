create table if not exists public.warranty_certificates (
  certificate_id text primary key check (
    certificate_id = upper(btrim(certificate_id))
    and certificate_id ~ '^[A-Z0-9][A-Z0-9/-]{2,63}$'
  ),
  phone text not null check (phone ~ '^[0-9]{10}$'),
  client_name text not null,
  location text not null,
  service_type text not null,
  start_date date not null,
  expiry_date date not null,
  next_inspection date,
  status text not null default 'active' check (
    status in ('active', 'due', 'scheduled_due', 'renewal', 'renewal_open', 'expired')
  ),
  notes text not null default '',
  property_type text,
  inspection_history jsonb not null default '[]'::jsonb check (
    jsonb_typeof(inspection_history) = 'array'
  ),
  created_at timestamptz not null default now()
);

alter table public.warranty_certificates enable row level security;
revoke all on table public.warranty_certificates from anon, authenticated;
grant select on table public.warranty_certificates to service_role;
