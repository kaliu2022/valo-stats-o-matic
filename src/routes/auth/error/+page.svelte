<script lang="ts">
    import { page } from '$app/stores';

    const messages = new Map(Object.entries({
        access_denied: 'The login was cancelled.',
        not_configured: 'Login is not set up yet. Add your Supabase details to .env (see .env.example).'
    }));

    $: message =
        messages.get($page.url.searchParams.get('message') ?? '') ??
        'Something went wrong while logging in. Please try again.';
</script>

<div class="flex flex-col items-center gap-4 p-16 text-center">
    <h1 class="text-3xl">Login failed</h1>
    <p>{message}</p>
    <a href="/" class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition">Back to the scoreboard</a>
</div>
