-- REVIEW ONLY. Do not run on production until authorization and isolation tests pass.
begin;
create table public.sumg_liner_notes (
  recording_slug text not null check (recording_slug ~ '^[a-z0-9-]{1,200}$'),
  recording_id text not null check (char_length(recording_id) between 1 and 200),
  state text not null check (state in ('draft','published')),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  updated_at timestamptz not null default now(),
  primary key (recording_slug, state)
);
alter table public.sumg_liner_notes enable row level security;
revoke all on public.sumg_liner_notes from public, anon, authenticated;
grant select on public.sumg_liner_notes to anon, authenticated;
grant insert, update, delete on public.sumg_liner_notes to authenticated;
create policy liner_public_read on public.sumg_liner_notes for select to anon, authenticated using (state = 'published');
create policy liner_exec_read on public.sumg_liner_notes for select to authenticated using ((select auth.jwt()->'app_metadata'->>'role') in ('owner','co_owner','admin'));
create policy liner_exec_insert on public.sumg_liner_notes for insert to authenticated with check ((select auth.jwt()->'app_metadata'->>'role') in ('owner','co_owner','admin'));
create policy liner_exec_update on public.sumg_liner_notes for update to authenticated using ((select auth.jwt()->'app_metadata'->>'role') in ('owner','co_owner','admin')) with check ((select auth.jwt()->'app_metadata'->>'role') in ('owner','co_owner','admin'));
create policy liner_exec_delete on public.sumg_liner_notes for delete to authenticated using ((select auth.jwt()->'app_metadata'->>'role') in ('owner','co_owner','admin'));
commit;
