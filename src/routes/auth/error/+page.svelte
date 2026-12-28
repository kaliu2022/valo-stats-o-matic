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
    <h1 class="heading text-5xl">Login failed</h1>
    <p>{message}</p>
    <a href="/" class="btn btn-primary">Back to the scoreboard</a>
</div>
