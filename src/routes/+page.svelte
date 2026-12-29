<script lang="ts" context="module">
    // Colors outlive this page, so they are only restored the first time it opens. Coming back
    // from another page must not undo changes.
    let colorsRestored = false;
</script>

<script lang="ts">
    import { onMount } from 'svelte';
    import { page } from '$app/stores';
    import Icon from '../components/Icon.svelte';
    import Toast from '../components/Toast.svelte';
    import ColorsPanel from '../components/editor/ColorsPanel.svelte';
    import MatchPanel from '../components/editor/MatchPanel.svelte';
    import PresetsPanel from '../components/editor/PresetsPanel.svelte';
    import PreviewPanel from '../components/editor/PreviewPanel.svelte';
    import TeamsPanel from '../components/editor/TeamsPanel.svelte';
    import { layers } from '../stores/Layers';
    import { logos } from '../stores/Logos';
    import { currentColor } from '../stores/Presets';
    import { notify } from '../stores/Toast';
    import { buildOutput, sameOutput } from '../utils/output';
    import { PANELS, panelOf } from '../utils/panels';

    export let data;

    const REGIONS = ['na', 'eu', 'ap', 'kr', 'latam', 'br'];

    let loading = true;
    let loadError = '';
    let searching = false;
    let sending = false;

    let matches: App.LocalMatch[] = [];
    let selected = 0;
    let leftName = 'ATK';
    let rightName = 'DEF';

    let region = 'na';
    let search = '';
    // Whose matches are shown, which stays the same while typing a new search
    let player: App.Player = { name: '', tag: '', region };
    let notice = '';

    // What the output page shows right now, as far as this page knows
    let lastOutput: App.Output | null = null;

    $: ({ supabase, user } = data);
    $: panel = panelOf($page.url);
    $: match = matches[selected] as App.LocalMatch | undefined;
    $: output = match && buildOutput(match, { left: leftName, right: rightName }, $currentColor, $logos, $layers);

    // The username works too, but it can change and then belong to someone else
    $: outputUrl = user ? `/${user.id}/output` : undefined;

    $: status = !user
        ? ('loggedout' as const)
        : sending
          ? ('sending' as const)
          : !lastOutput
            ? ('empty' as const)
            : output && sameOutput(output, lastOutput)
              ? ('sent' as const)
              : ('changed' as const);

    async function searchPlayer() {
        const [name, tag, ...rest] = search.split('#').map((part) => part.trim());
        if (!name || !tag || rest.length > 0) {
            notify('error', 'Enter the player as Name#Tag, for example Player#1234.');
            return;
        }
        const query = { name, tag, region };
        if (await loadMatches(query)) await rememberPlayer(query);
    }

    /** Saved with the account, so that the editor opens with this player next time, on any device. */
    async function rememberPlayer(last_player: App.Player) {
        if (!user) return;
        const { error } = await supabase.auth.updateUser({ data: { last_player } });
        if (error) console.error('Could not remember the player:', error);
    }

    /** Returns whether it worked. */
    async function loadMatches(query: App.Player): Promise<boolean> {
        searching = true;
        try {
            const response = await fetch(`/api/match?${new URLSearchParams({ ...query })}`);
            if (!response.ok) {
                const body = await response.json().catch(() => null);
                throw new Error(body?.error ?? 'Failed to load matches, please try again later.');
            }
            matches = await response.json();
            selected = 0;
            player = query;
            notice = response.headers.get('x-match-notice') ?? '';
            return true;
        } catch (error) {
            console.error(error);
            notify('error', error instanceof Error ? error.message : String(error));
            return false;
        } finally {
            searching = false;
        }
    }

    async function send() {
        if (!user || !output || sending) return;

        const sent = output;
        sending = true;
        try {
            const { data: rows, error } = await supabase
                .schema('stats')
                .from('users')
                .update(sent)
                .eq('user_id', user.id)
                .select('user_id');
            if (error) throw error;
            if (rows.length === 0) throw new Error('Your output was not found. Please log out and in again.');

            lastOutput = sent;
            notify('success', 'Sent to your output.');
        } catch (error) {
            console.error('Could not send the output:', error);
            notify('error', `Not sent: ${(error as { message?: string })?.message || 'please try again later.'}`);
        } finally {
            sending = false;
        }
    }

    /** Continues with what was sent last, instead of starting over with the default names and colors. */
    function restore(sent: App.Output) {
        // What was saved can have any shape, and something broken is not even the same as itself
        if (!sameOutput(sent, sent)) return;

        lastOutput = sent;
        leftName = sent.current_match.blue_team.team_name;
        rightName = sent.current_match.red_team.team_name;
        if (!colorsRestored) currentColor.set(sent.current_preset);
        colorsRestored = true;

        // The saved match replaces the loaded one, since its sides may have been swapped. It can also
        // be too old to have been loaded.
        matches = [sent.current_match, ...matches.filter(({ match_id }) => match_id !== sent.current_match.match_id)].sort(
            (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
        );
        selected = matches.indexOf(sent.current_match);
    }

    function swapSides() {
        if (!match) return;
        matches[selected] = { ...match, blue_team: match.red_team, red_team: match.blue_team };
        [leftName, rightName] = [rightName, leftName];
        logos.update((current) => ({ ...current, left: current.right, right: current.left }));
    }

    function swapColors() {
        currentColor.update((colors) => ({
            ...colors,
            leftbgcolor: colors.rightbgcolor,
            leftbigtextcolor: colors.rightbigtextcolor,
            leftsmalltextcolor: colors.rightsmalltextcolor,
            rightbgcolor: colors.leftbgcolor,
            rightbigtextcolor: colors.leftbigtextcolor,
            rightsmalltextcolor: colors.leftsmalltextcolor
        }));
    }

    onMount(async () => {
        try {
            const result = await data.statsPromise;
            matches = result.stats;
            region = REGIONS.includes(result.player.region) ? result.player.region : 'na';
            player = { ...result.player, region };
            search = `${player.name}#${player.tag}`;
            notice = result.notice;
            if (result.lastOutput) restore(result.lastOutput);
        } catch (error) {
            console.error('Failed to load the editor:', error);
            loadError = error instanceof Error ? error.message : String(error);
        } finally {
            loading = false;
        }
    });
</script>

<Toast />

<div class="flex flex-col lg:grid lg:h-full lg:grid-cols-[22rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
    <header class="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line px-4 py-3 lg:col-span-2 lg:h-16">
        <h1 class="heading text-3xl">Scoreboard</h1>
        <form class="flex w-full min-w-0 gap-2 sm:ml-auto sm:w-auto" on:submit|preventDefault={searchPlayer}>
            <select class="field w-24 shrink-0 pr-8" aria-label="Region" bind:value={region}>
                {#each REGIONS as id (id)}<option value={id}>{id.toUpperCase()}</option>{/each}
            </select>
            <input type="search" class="field min-w-0 sm:w-64" aria-label="Player" placeholder="Name#Tag" bind:value={search}>
            <button type="submit" class="btn" disabled={searching || loading}>
                <Icon name="search" size={16} />{searching ? 'Searching…' : 'Search'}
            </button>
        </form>
    </header>

    {#if loadError}
        <div class="p-10 text-center lg:col-span-2">
            <h2 class="heading text-3xl">The editor could not be loaded</h2>
            <p class="mt-3 text-muted">{loadError}</p>
            <button type="button" class="btn btn-primary mt-5" on:click={() => location.reload()}>Try again</button>
        </div>
    {:else}
        <section class="order-last flex min-w-0 flex-col gap-4 border-line bg-panel p-4 lg:order-none lg:py-6 lg:overflow-y-auto lg:border-r">
            <h2 class="heading">{PANELS.find(({ id }) => id === panel)?.label}</h2>
            {#if loading}
                <div class="flex animate-pulse flex-col gap-2" role="status" aria-label="Loading">
                    {#each [1, 2, 3, 4, 5] as i (i)}<div class="h-[4.5rem] rounded bg-raised"></div>{/each}
                </div>
            {:else if panel === 'teams'}
                <TeamsPanel bind:leftName bind:rightName />
            {:else if panel === 'colors'}
                <ColorsPanel />
            {:else if panel === 'presets'}
                <PresetsPanel {supabase} userid={user?.id} />
            {:else}
                <MatchPanel {matches} bind:selected player={player.name} {notice} {searching} onrefresh={() => loadMatches(player)} />
            {/if}
        </section>

        <section class="flex min-w-0 flex-col gap-4 p-4 lg:overflow-y-auto lg:p-6">
            {#if output}
                <PreviewPanel {output} {status} {outputUrl} onsend={send} onswapsides={swapSides} onswapcolors={swapColors} />
            {:else if loading}
                <div class="flex aspect-[1253/711] w-full animate-pulse items-center justify-center rounded bg-panel text-muted">
                    Loading matches…
                </div>
            {/if}
        </section>
    {/if}
</div>
