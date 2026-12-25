alter table voucher_claims alter column recipient_name drop not null;
alter table voucher_claims alter column contact drop not null;
alter table voucher_claims alter column claimed_at drop not null;
alter table voucher_claims alter column claimed_at drop default;

alter table voucher_claims add column if not exists status text not null default 'claimed';
alter table voucher_claims add column if not exists issued_at timestamptz not null default now();

update voucher_claims
set status = case when redeemed then 'redeemed' else 'claimed' end
where status is null or status = 'claimed';

create index if not exists voucher_claims_issued_at_idx
  on voucher_claims (issued_at desc);
