<script lang="ts">
	import '../app.css';
	import { invalidate } from '$app/navigation'
	import { page } from '$app/stores';
	import Icon from '../components/Icon.svelte';
	import { PANELS, panelOf } from '../utils/panels';
	import { safeText } from '../utils/sanitize';
	const { data: propsData, children } = $props();
    const { supabase, session, user } = $derived(propsData);
	const panel = $derived($page.url.pathname === '/' ? panelOf($page.url) : null);
	// Users can change these to anything
	const avatar = $derived(safeText(user?.user_metadata.avatar_url));
	const username = $derived(safeText(user?.user_metadata.full_name));

	
	$effect(() => {
		const { data } = supabase.auth.onAuthStateChange((_, newSession) => {
			// I'm keeping this commented out, but we probably need to figure out auth states properly
			// We need to be able to have short sessions (aka log them back in after a while) while still being able to load a site without a session
			// if (!newSession) {
			// 	/**
			// 	 * Queue this as a task so the navigation won't prevent the
			// 	 * triggering function from completing
			// 	 */
			// 	setTimeout(() => {
			// 		goto('/', { invalidateAll: true });
			// 	});
			// }
			if (newSession?.expires_at !== session?.expires_at) {
				invalidate('supabase:auth');
			}
		});

		return () => data.subscription.unsubscribe();
	});

	async function signOut() {
		const { error } = await supabase.auth.signOut();
		if (error) console.error('Sign out error', error.message);
		//Once sign out is done need to refresh page
		location.reload();
	}

</script>

{#if $page.data.hideHeader}
	<!-- The output page. Nothing may be drawn around or behind it, so that OBS shows the stream there. -->
	{@render children()}
{:else}
	<div class="shell flex min-h-dvh flex-col lg:h-dvh lg:flex-row lg:overflow-hidden">
		<nav
			aria-label="Main"
			class="flex shrink-0 items-stretch border-b border-line bg-panel lg:w-20 lg:flex-col lg:border-b-0 lg:border-r"
		>
			<a href="/" aria-label="Val StatOMatic" class="flex w-14 shrink-0 items-center justify-center font-display text-3xl leading-none lg:h-16 lg:w-full">
				V<span class="text-accent">S</span>
			</a>

			{#each PANELS as { id, label } (id)}
				<a
					href="/?panel={id}"
					data-sveltekit-noscroll
					data-sveltekit-keepfocus
					aria-current={panel === id ? 'page' : undefined}
					class="flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 border-b-2 py-3 text-xs font-medium transition-colors lg:flex-none lg:border-b-0 lg:border-l-2 lg:py-4 lg:pr-0.5
					{panel === id ? 'border-accent bg-raised text-fg' : 'border-transparent text-muted hover:text-fg'}"
				>
					<Icon name={id} size={20} />
					{label}
				</a>
			{/each}

			<div class="flex w-14 shrink-0 flex-col items-center justify-center gap-3 lg:mt-auto lg:w-full lg:py-4">
				{#if user}
					{#if avatar}
						<img
							src={avatar}
							alt="Logged in as {username || 'you'}"
							title={username}
							class="hidden h-9 w-9 rounded-full lg:block"
						/>
					{/if}
					<button type="button" onclick={signOut} class="flex flex-col items-center gap-1.5 text-xs font-medium text-muted hover:text-fg">
						<Icon name="logout" size={20} />
						Log out
					</button>
				{:else}
					<a href="/auth/login/discord" data-sveltekit-reload class="flex flex-col items-center gap-1.5 text-xs font-medium text-muted hover:text-fg">
						<Icon name="login" size={20} />
						Log in
					</a>
				{/if}
			</div>
		</nav>

		<div class="flex min-w-0 flex-1 flex-col">
			<main class="min-h-0 flex-1 lg:overflow-y-auto">
				{@render children()}
			</main>
			<footer class="flex shrink-0 flex-col gap-x-6 gap-y-2 border-t border-line px-4 py-2.5 text-xs text-muted md:flex-row md:items-center">
				<!-- Notice required by https://www.riotgames.com/en/legal -->
				<p>
					Valorant Stats was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games.
					Riot Games does not endorse or sponsor this project.
				</p>
				<div class="flex shrink-0 gap-4 md:ml-auto">
					<a href="/tos" class="hover:text-fg">Terms of Service</a>
					<a href="/privacy" class="hover:text-fg">Privacy Policy</a>
				</div>
			</footer>
		</div>
	</div>
{/if}
