import type { PageLoad } from './$types';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const load: PageLoad = async ({ params, parent }) => {
  const { supabase } = await parent();

  // Quoted so that names containing commas, dots or brackets can't break the filter
  const quoted = `"${params.userid.replace(/["\\]/g, '\\$&')}"`;

  const { data, error } = await supabase
    .schema('stats')
    .from('users')
    .select('user_id, current_preset, current_match')
    .or(UUID.test(params.userid)
      ? `user_id.eq.${params.userid}`
      : `provider_username.eq.${quoted},provider_id.eq.${quoted}`
    )
    .limit(1)
    .maybeSingle();

  if (error) console.error('Failed to load output:', error);

  return {
    outputUserId: data?.user_id as string | undefined,
    match: data?.current_match as App.LocalMatch | undefined,
    preset: data?.current_preset as App.ColorPreset | undefined,
    loadFailed: !!error,
    hideHeader: true
  };
};
