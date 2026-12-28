import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, locals: { supabase } }) => {
    const oauthError = url.searchParams.get('error');
    if (oauthError) {
        console.error('OAuth error:', oauthError, url.searchParams.get('error_description'));
        redirect(303, `/auth/error?message=${encodeURIComponent(oauthError)}`);
    }

    const code = url.searchParams.get('code');
    if (!code) redirect(303, '/auth/error?message=missing_code');

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
        console.error('Supabase auth error:', error);
        redirect(303, '/auth/error?message=auth_failed');
    }

    redirect(303, '/');
};
