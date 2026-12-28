import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
  const { supabase } = await parent();

  const { data, error } = await supabase
    .schema('stats')
    .rpc('find_output', { lookup: params.userid })
    .maybeSingle<{ user_id: string; current_match: unknown; current_preset: unknown }>();

  if (error) console.error('Failed to load output:', error);

  return {
    outputUserId: data?.user_id,
    match: data?.current_match as App.LocalMatch | undefined,
    preset: data?.current_preset as App.ColorPreset | undefined,
    loadFailed: !!error,
    hideHeader: true
  };
};
