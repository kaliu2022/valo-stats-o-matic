-- Works with the site from before and after this change, so it can run at any time.
--
-- This DELETES saved outputs and presets of accounts that no longer exist. To see how many, run this first:
--   select count(*) from stats.users u where not exists (select 1 from auth.users a where a.id = u.user_id);

-- Deleting an account now deletes what was saved with it. Before, its output stayed public.
delete from stats.users u
  where not exists (select 1 from auth.users a where a.id = u.user_id);

alter table stats.users
  add constraint users_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;

-- Only the database picks preset IDs. Before, one user could take the next ones, so that nobody else
-- could save a preset.
alter table stats.presets alter column preset_id set generated always;

-- Keeps usernames up to date. Before, they were only saved at the first login, so after a name changed
-- hands on Discord, its output page could show the scoreboard of either person.
create or replace function stats.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  username text := coalesce(new.identity_data->>'full_name', new.provider_id);
begin
  if new.provider = 'discord' then
    -- Discord usernames are unique, so whoever had this one before has a different one by now
    update stats.users u
      set provider_username = u.provider_id
      where u.provider_username = username and u.user_id <> new.user_id;

    insert into stats.users as u (user_id, provider_id, provider, provider_username, provider_image)
    values (new.user_id, new.provider_id, new.provider, username, new.identity_data->>'avatar_url')
    on conflict (user_id) do update
      set provider_id = excluded.provider_id,
          provider_username = excluded.provider_username,
          provider_image = excluded.provider_image
      -- Every update reloads the output page in OBS, so logging in must not cause one for nothing
      where (u.provider_id, u.provider_username, u.provider_image)
        is distinct from (excluded.provider_id, excluded.provider_username, excluded.provider_image);
  end if;
  return new;
end;
$$;

-- Supabase updates identity_data at every login
drop trigger on_auth_user_created on auth.identities;
create trigger on_auth_user_changed
  after insert or update of identity_data on auth.identities
  for each row execute function stats.handle_new_user();

-- To check that it worked, run this. It always ends with an error, which undoes everything it did, and
-- the message has to say "true" twice.
--
--   do $$
--   declare
--     ids_protected boolean := false;
--     names_updated boolean;
--   begin
--     begin
--       insert into stats.presets (preset_id, user_id) select 999999, user_id from stats.users limit 1;
--     exception when generated_always then
--       ids_protected := true;
--     end;
--     update auth.identities set identity_data = identity_data || '{"full_name": "renamed-test"}'::jsonb
--       where id = (select id from auth.identities where provider = 'discord' limit 1);
--     select exists (select 1 from stats.users where provider_username = 'renamed-test') into names_updated;
--     raise exception 'Nothing was changed. Preset IDs protected: %, usernames updated: %', ids_protected, names_updated;
--   end;
--   $$;
