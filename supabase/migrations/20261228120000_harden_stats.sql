-- Run this right before deploying the version of the site that uses stats.find_output.

-- Finds one output by Discord username, Discord ID or user ID. Before, the output page needed read
-- access to those columns, which let anyone download the Discord names and IDs of all users.
create function stats.find_output(lookup text)
returns table (user_id uuid, current_match jsonb, current_preset jsonb)
language sql stable security definer set search_path = ''
as $$
  select u.user_id, u.current_match, u.current_preset
  from stats.users u
  where u.user_id::text = lower(lookup) or u.provider_id = lookup or u.provider_username = lookup
  -- IDs go first, so that nobody can take over an ID by using it as their username
  order by u.user_id::text = lower(lookup) desc, u.provider_id = lookup desc
  limit 1;
$$;

revoke execute on function stats.find_output(text) from public;
grant execute on function stats.find_output(text) to anon, authenticated;
revoke select (provider_id, provider_username) on stats.users from anon, authenticated;

-- Limits, so that one account can't fill up the database. An output with four logos is well under 4 MB.
-- "not valid" only skips checking the rows that are already there.
alter table stats.users
  add constraint users_output_size check (
    octet_length(current_match::text) <= 4000000 and octet_length(current_preset::text) <= 10000
  ) not valid;

alter table stats.presets
  add constraint presets_size check (
    length(preset_name) <= 100
    and length(concat(
      left_background, left_bigtext, left_smalltext, right_background, right_bigtext, right_smalltext,
      mvpbanner_background, mvpbanner_text, mvp_agent, mvp_text, global_text, font, share_code
    )) <= 500
  ) not valid;

create function stats.limit_presets()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if (select count(*) from stats.presets p where p.user_id = new.user_id) >= 100 then
    raise exception 'You can save up to 100 presets.';
  end if;
  return new;
end;
$$;

create trigger limit_presets
  before insert on stats.presets
  for each row execute function stats.limit_presets();
