begin;

create table if not exists public.study_records (
  owner uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind text not null,
  id text not null check (length(id) between 1 and 100),
  body jsonb not null check (jsonb_typeof(body) = 'object'),
  primary key (owner, kind, id),
  check (body->>'id' is not distinct from id)
);
alter table public.study_records drop constraint if exists study_records_kind_check;
alter table public.study_records add constraint study_records_kind_check
  check (kind in ('topics','plans','sessions','journal','assessments','errors','reviews','resources','goals','tasks','settings','credentials'));
alter table public.study_records enable row level security;
revoke all on public.study_records from anon;
grant select, insert, update, delete on public.study_records to authenticated;
drop policy if exists "Private study records" on public.study_records;
create policy "Private study records" on public.study_records
  for all to authenticated using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

commit;
