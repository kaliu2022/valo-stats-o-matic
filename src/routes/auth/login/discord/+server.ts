import { redirect } from '@sveltejs/kit';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals: { supabase }, url }) => {
    // Still the placeholder from .env.example
    if (PUBLIC_SUPABASE_URL.includes('your-project')) {
        redirect(303, '/auth/error?message=not_configured');
    }

    const { data } = await supabase.auth.signInWithOAuth({
        provider: 'discord',
        options: {
            redirectTo: `${url.origin}/auth/callback`
        }
    });

    redirect(303, data.url ?? '/auth/error?message=auth_failed');
};
