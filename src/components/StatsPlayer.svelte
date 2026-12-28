<script lang="ts">
    export let player: App.LocalPlayer;
    export let side: 'left' | 'right';
    // Undefined if the agent list failed to load or does not have this agent yet
    export let icon: string | undefined;

    // Long names get smaller before they are cut off
    $: scale = Math.max(0.75, Math.min(1, 11 / player.name.length));
</script>

<div class="player {side}">
    <div class="icon">
        {#if icon}<img src={icon} alt="">{/if}
    </div>
    <div class="names">
        <div class="agent">{player.agent}</div>
        <div class="name" style:--scale={scale}>{player.name}</div>
    </div>
    <div class="stats num">
        <div>{player.kills}/{player.deaths}</div>
        <div>{player.acs}</div>
    </div>
</div>

<style>
    /* --u and --banner-bg come from Stats.svelte */
    .player {
        display: flex;
        align-items: center;
        min-height: 0;
    }

    .player + :global(.player) { box-shadow: inset 0 calc(1.5 * var(--u)) var(--banner-bg); }

    .right { flex-direction: row-reverse; }

    .icon {
        flex: none;
        width: calc(82 * var(--u));
        height: 100%;
        background: rgb(255 255 255 / 0.08);
    }

    .icon img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .names {
        flex: 1;
        min-width: 0;
        padding: 0 calc(7 * var(--u));
    }

    .right .names { text-align: right; }

    .agent { font-size: calc(13 * var(--u)); }

    .name {
        overflow: hidden;
        margin-top: calc(4 * var(--u));
        font-size: calc(15 * var(--scale) * var(--u));
        line-height: 1.2;
        text-overflow: ellipsis;
    }

    .stats {
        display: grid;
        grid-auto-rows: calc(31 * var(--u));
        align-items: center;
        padding: 0 calc(14 * var(--u));
        font-size: calc(22 * var(--u));
        text-align: right;
    }

    .right .stats { text-align: left; }
</style>
