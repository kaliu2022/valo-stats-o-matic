-- Presets are shared by code. Not unique: importing a preset copies its code.
alter table stats.presets add column if not exists share_code text;
create index if not exists presets_share_code_idx on stats.presets (share_code);
create index if not exists presets_user_id_idx on stats.presets (user_id);

-- Replace the blanket grants from the first migration.
revoke all on schema stats from anon, authenticated;
revoke all on stats.users, stats.presets from anon, authenticated;
grant usage on schema stats to anon, authenticated;

-- Users: OBS loads the output page without logging in, so what it needs is publicly readable.
-- Rows are created by the stats.handle_new_user trigger, never by clients.
grant select (user_id, provider_id, provider_username, current_match, current_preset)
  on stats.users to anon, authenticated;
grant update (current_match, current_preset) on stats.users to authenticated;

alter table stats.users enable row level security;

create policy "Outputs are publicly readable" on stats.users
  for select to anon, authenticated
  using (true);

create policy "Users update their own output" on stats.users
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Presets: readable by anyone logged in (needed for share codes), writable by their owner.
grant select, insert, update, delete on stats.presets to authenticated;

alter table stats.presets enable row level security;

create policy "Logged in users read presets" on stats.presets
  for select to authenticated
  using (true);

create policy "Users create their own presets" on stats.presets
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update their own presets" on stats.presets
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own presets" on stats.presets
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Lets the output page update live.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'stats' and tablename = 'users'
  ) then
    alter publication supabase_realtime add table stats.users;
  end if;
end;
$$;
