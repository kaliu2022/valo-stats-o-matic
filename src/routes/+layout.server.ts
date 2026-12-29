import type { LayoutServerLoad } from './$types'

export const load: LayoutServerLoad = async ({ locals: { safeGetSession }, cookies }) => {
  const { session } = await safeGetSession()
  return {
    session,
    // Only the ones of Supabase, since this ends up in the page, where any script can read it
    cookies: cookies.getAll().filter(({ name }) => name.startsWith('sb-')),
  }
}