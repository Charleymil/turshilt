create table if not exists voucher_claim_attempts (
  id bigserial primary key,
  client_key text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists voucher_claim_attempts_key_time_idx
  on voucher_claim_attempts (client_key, attempted_at desc);
