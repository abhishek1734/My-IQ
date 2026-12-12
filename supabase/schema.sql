create table if not exists public.practice_attempts (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  id uuid not null,
  version integer not null,
  completed_at timestamptz not null,
  answers jsonb not null,
  constraint practice_attempts_versioned_answers_check check (
    case when jsonb_typeof(answers) = 'array'
      then (version = 1 and jsonb_array_length(answers) = 12)
        or (version = 2 and jsonb_array_length(answers) = 16)
        or (version = 3 and jsonb_array_length(answers) = 40)
      else false end
  ),
  primary key (user_id, id)
);
alter table public.practice_attempts enable row level security;
revoke all on public.practice_attempts from anon;
create policy "Read own attempts" on public.practice_attempts for select to authenticated using (auth.uid() = user_id);
create policy "Insert own attempts" on public.practice_attempts for insert to authenticated with check (auth.uid() = user_id);
create policy "Delete own attempts" on public.practice_attempts for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.billing_subscriptions (
  stripe_subscription text primary key,
  stripe_customer text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null,
  updated_at timestamptz not null default now()
);
alter table public.billing_subscriptions enable row level security;
revoke all on public.billing_subscriptions from anon, authenticated;
grant select on public.billing_subscriptions to authenticated;
create policy "Read own subscriptions" on public.billing_subscriptions for select to authenticated using (auth.uid() = user_id);
