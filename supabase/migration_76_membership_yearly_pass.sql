-- Yearly membership pass (₹4,400, one-time, 12 months, no auto-renewal).
-- Decided 2026-12-02 alongside the monthly price change to ₹499.
--
-- Stored separately from `subscriptions` (which holds Razorpay auto-renewing
-- monthly subscriptions) so a mother can never end up with two rows that
-- break hasActiveSubscription()'s single-row lookup. Rows are written ONLY by
-- server code with the service role (order/create route + webhook) — users
-- can read their own rows but cannot insert or update, so nobody can mark
-- themselves paid.

create table if not exists user_membership_passes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  razorpay_order_id text not null unique,
  razorpay_payment_id text,
  amount_paid numeric not null default 0,
  status text not null default 'created'
    check (status in ('created', 'paid', 'failed')),
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists user_membership_passes_user_idx
  on user_membership_passes (user_id, status, expires_at);

alter table user_membership_passes enable row level security;

drop policy if exists "Users read own membership passes" on user_membership_passes;
create policy "Users read own membership passes"
  on user_membership_passes for select
  using (auth.uid() = user_id);

-- No insert/update/delete policies on purpose: service role only.
