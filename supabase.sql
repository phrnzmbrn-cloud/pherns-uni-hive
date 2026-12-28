-- 1. Authentication > Users > Add user (your email + password). Copy its User UID.
-- 2. Turn OFF new user sign-ups in the Authentication settings.
-- 3. Replace YOUR-USER-UID twice, then run this in the SQL Editor.
create table quotes (
  id bigint generated always as identity primary key,
  text text not null check (char_length(text) between 1 and 90),
  created_at timestamptz not null default now()
);
alter table quotes enable row level security;
grant select on quotes to anon, authenticated;
grant insert, delete on quotes to authenticated;
create policy "anyone reads" on quotes for select using (true);
create policy "owner adds" on quotes for insert to authenticated with check (auth.uid() = '2282cd1d-9846-4f0a-81ee-f5742014fb28');
create policy "owner deletes" on quotes for delete to authenticated using (auth.uid() = '2282cd1d-9846-4f0a-81ee-f5742014fb28');
