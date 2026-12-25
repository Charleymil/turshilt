create table if not exists voucher_claims (
  code text primary key,
  organization text not null,
  recipient_name text not null,
  contact text not null,
  amount text not null,
  note text not null default '',
  claimed_at timestamptz not null default now(),
  redeemed boolean not null default false,
  redeemed_at timestamptz
);

create index if not exists voucher_claims_claimed_at_idx
  on voucher_claims (claimed_at desc);
