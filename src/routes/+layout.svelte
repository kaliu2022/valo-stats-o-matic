<script lang="ts">
	import '../app.css';
	import { invalidate } from '$app/navigation'
	import { page } from '$app/stores';
	const { data: propsData, children } = $props();
    const { supabase, session, user } = $derived(propsData);

	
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

<div class="min-h-screen flex flex-col">
	{#if !$page.data.hideHeader}
  		<header class="bg-gray-500 flex items-center justify-between p-1 shadow-md">
			<!-- Stats Link -->
			<a 
			href="/" 
			class="text-xl font-semibold text-gray-800 hover:text-gray-600 transition ml-4"
			>
			Stats
			</a>
		
			<!-- Login/Profile Section -->
			{#if propsData.supabase}
			<div class="ml-auto relative">
				{#if user}
					<div class="flex items-center space-x-2">

					<button
						type="submit" 
						class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
						onclick={signOut}
					>
					Logout
					</button>

					<div class="relative">
						<img 
						src={user.user_metadata.avatar_url} 
						alt="User Profile" 
						class="w-11 h-11 rounded-full border-2 border-gray-300 hover:border-blue-600 transition cursor-pointer"
						/>
					</div>
					</div>
				{:else}
					<a
						href="/auth/login/discord"
						data-sveltekit-reload
						class="inline-block bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
					>
						Login with Discord
					</a>
				{/if}
			</div>
			{/if}
  		</header>

  	{/if}
	<main class="flex-1 overflow-hidden">
		{@render children()}
	</main>
	{#if !$page.data.hideHeader}
	<footer class="flex flex-row items-center gap-4 bg-gray-800 text-white p-4">
		<!-- Notice required by https://www.riotgames.com/en/legal -->
		<p class="text-sm">
			Valorant Stats was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games.
			Riot Games does not endorse or sponsor this project.
		</p>
		<a href="/tos" class="ml-auto shrink-0 hover:text-gray-400">Terms of Service</a>
		<a href="/privacy" class="shrink-0 hover:text-gray-400">Privacy Policy</a>
	</footer>
	{/if}
</div>