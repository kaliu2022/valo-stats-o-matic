<script lang="ts">
    import Icon from '../Icon.svelte';
    import maps from '../../stores/Maps';
    import { timeAgo } from '../../utils/time';

    export let matches: App.LocalMatch[];
    export let selected: number;
    // Null if nobody was searched for, or if the only match was sent without saving its player
    export let player: App.Player | null;
    export let notice: string;
    export let searching: boolean;
    export let onrefresh: () => void;
</script>

{#if player}
    <div class="flex items-center justify-between gap-3">
        <p class="min-w-0 truncate text-sm text-muted">
            Custom games of <span class="font-bold text-fg">{player.name}#{player.tag}</span>
        </p>
        <button type="button" class="btn p-2" aria-label="Reload matches" title="Reload matches" disabled={searching} on:click={onrefresh}>
            <span class={searching ? 'animate-spin' : ''}><Icon name="refresh" size={16} /></span>
        </button>
    </div>
{:else if matches.length > 0}
    <p class="text-sm text-muted">The last match you sent. Search for a player to see more.</p>
{:else}
    <p class="text-sm text-muted">Matches show up here after you search for a player.</p>
{/if}

{#if notice}
    <p class="rounded border-l-2 border-accent bg-raised px-3 py-2 text-sm">{notice}</p>
{/if}

<ul class="flex flex-col gap-2 transition-opacity {searching ? 'pointer-events-none opacity-40' : ''}">
    {#each matches as match, i (match.match_id)}
        <li>
            <button
                type="button"
                aria-pressed={i === selected}
                class="relative flex h-[4.5rem] w-full items-center overflow-hidden rounded border border-l-4 bg-raised px-3 text-left transition-colors
                {i === selected ? 'border-accent' : 'border-line hover:border-muted'}"
                on:click={() => (selected = i)}
            >
                {#if $maps[match.mapName]?.listViewIcon}
                    <img
                        src={$maps[match.mapName].listViewIcon}
                        alt=""
                        class="absolute inset-0 h-full w-full object-cover {i === selected ? 'opacity-60' : 'opacity-25'}"
                    />
                    <span class="absolute inset-0 bg-gradient-to-r from-canvas/90 to-canvas/30"></span>
                {/if}
                <span class="relative min-w-0 flex-1">
                    <span class="heading block truncate">{match.mapName}</span>
                    <span class="mt-1 block text-xs text-fg/70">{timeAgo(match.startTime)}</span>
                </span>
                <span class="relative font-display text-3xl leading-none tabular-nums">
                    {match.blue_team.rounds_won}<span class="px-1 text-fg/50">:</span>{match.red_team.rounds_won}
                </span>
            </button>
        </li>
    {/each}
</ul>
