-- Run this after deploying the version of the site that saves the player with the sent match. The version
-- before it would save these again.

-- Searches are no longer saved with the account, so this deletes the ones that were.
update auth.users
  set raw_user_meta_data = raw_user_meta_data - 'last_player'
  where raw_user_meta_data ? 'last_player';
