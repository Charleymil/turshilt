create table if not exists request_limits (
  id bigserial primary key,
  kind text not null,
  client_key text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists request_limits_kind_key_time_idx
  on request_limits (kind, client_key, attempted_at desc);

create index if not exists request_limits_kind_time_idx
  on request_limits (kind, attempted_at desc);
