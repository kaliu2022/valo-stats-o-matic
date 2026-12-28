<script lang="ts">
    import StatsPlayer from "./StatsPlayer.svelte";
    import agents from "../stores/Agents";
    import maps from "../stores/Maps";
    import { safeColors, safeLogos } from "../utils/sanitize";

    export let playerData: App.LocalMatch;
    export let colors: App.ColorPreset;
    export let logos: App.Logos = {};

    const ROWS = 4;

    $: color = safeColors(colors);
    $: logo = safeLogos(logos);

    // Undefined if the map or agent list failed to load, or does not have this one yet
    $: map = $maps[playerData.mapName] as App.ValorantMap | undefined;
    $: portraits = Object.fromEntries(
        Object.entries($agents).map(([name, agent]) => [name, agent.fullPortrait])
    ) as Record<string, string | undefined>;

    $: sides = [
        {
            side: 'left' as const,
            team: playerData.blue_team,
            logo: logo.left,
            bg: color.leftbgcolor,
            text: color.leftbigtextcolor,
            accent: color.leftsmalltextcolor
        },
        {
            side: 'right' as const,
            team: playerData.red_team,
            logo: logo.right,
            bg: color.rightbgcolor,
            text: color.rightbigtextcolor,
            accent: color.rightsmalltextcolor
        }
    ];
</script>

<!--
    Sizes are in units of the original 1253 x 711 design (--u), which scale with the width of the
    frame. The parent only has to decide how wide the scoreboard is.
-->
<div class="frame">
    <div
        class="scoreboard"
        style:--banner-bg={color.mvpbannerbgcolor}
        style:--banner-text={color.mvpbannertextcolor}
        style:--mvp-agent={color.mvpagentcolor}
        style:--mvp-name={color.mvptextcolor}
        style:--general={color.globaltextcolor}
        style:--left-accent={color.leftsmalltextcolor}
        style:--right-accent={color.rightsmalltextcolor}
    >
        {#each sides as { side, team, logo: teamLogo, bg, text, accent } (side)}
            {@const mvp = team.players[0]}
            <div class="side {side}" style:--bg={bg} style:--text={text} style:--accent={accent}>
                <!-- The map, dimmed, behind the header and MVP -->
                <div class="art">
                    {#if map}<img src={map.splash} alt="">{/if}
                </div>

                <div class="header">
                    {#if teamLogo}<img class="team-logo" src={teamLogo} alt="">{/if}
                    <div class="team">
                        <div class="team-name">{team.team_name.substring(0, 5)}</div>
                        <div class="result">{team.won}</div>
                    </div>
                    <div class="score num">{team.rounds_won}</div>
                </div>

                <div class="mvp">
                    {#if portraits[mvp.agent]}
                        <img class="portrait" src={portraits[mvp.agent]} alt="">
                    {/if}
                    <div class="tag mvp-tag">MVP</div>
                    <div class="mvp-text">
                        <div class="mvp-agent">{mvp.agent}</div>
                        <div class="mvp-name">{mvp.name}</div>
                    </div>
                    <div class="mvp-stats num">
                        <div>{mvp.kills}/{mvp.deaths}</div>
                        <div>{mvp.acs}</div>
                        <div>{mvp.firstkills}</div>
                    </div>
                </div>

                <div class="lower">
                    <div class="block">
                        {#if side === 'left'}
                            {#if map}<img class="map" src={map.splash} alt="">{/if}
                            <div class="tag map-tag">{playerData.mapName}</div>
                        {:else if logo.sponsor}
                            <img class="sponsor" src={logo.sponsor} alt="">
                        {/if}
                    </div>
                    <div class="players">
                        {#each team.players.slice(1, ROWS + 1) as player (player.puuid)}
                            <StatsPlayer {player} {side} icon={$agents[player.agent]?.displayIcon} />
                        {/each}
                    </div>
                </div>
            </div>
        {/each}

        <div class="centre">
            <div class="art">
                {#if map}<img src={map.splash} alt="">{/if}
            </div>
            <div class="event">
                {#if logo.event}<img src={logo.event} alt="">{/if}
            </div>
            <div class="mvp-labels">
                <div>KD</div>
                <div>ACS</div>
                <div>First Kills</div>
            </div>
            <div class="row-labels">
                <!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
                {#each Array(ROWS) as _}
                    <div>
                        <div>KD</div>
                        <div>ACS</div>
                    </div>
                {/each}
            </div>
        </div>

        <div class="bar upper"></div>
        <div class="bar under"></div>
    </div>
</div>

<style>
    .frame {
        container-type: inline-size;
        width: 100%;
        aspect-ratio: 1253 / 711;
    }

    .scoreboard {
        --u: calc(100cqw / 1253);
        --header: calc(157 * var(--u));
        --mvp: calc(224 * var(--u));
        position: relative;
        display: grid;
        grid-template: 100% / 504fr 245fr 504fr;
        grid-template-areas: 'left centre right';
        height: 100%;
        overflow: hidden;
        border-radius: calc(6 * var(--u));
        line-height: 1;
        text-transform: uppercase;
        white-space: nowrap;
    }

    /* The app sets a font on every element, so it has to be replaced on every element here */
    .scoreboard,
    .scoreboard :global(*) {
        font-family: 'Replica', 'Helvetica Neue', Arial, sans-serif;
    }

    .scoreboard :global(.num),
    .scoreboard :global(.num *) {
        font-family: 'Foundry', 'Helvetica Neue', Arial, sans-serif;
    }

    /* Three stacked bands. Both sides and the centre share them, so they always line up. */
    .side,
    .centre {
        position: relative;
        display: grid;
        grid-template-columns: 100%;
        grid-template-rows: var(--header) var(--mvp) minmax(0, 1fr);
        min-width: 0;
        height: 100%;
    }

    .side {
        background: var(--bg);
        color: var(--text);
    }

    .left { grid-area: left; }
    .right { grid-area: right; }

    .centre {
        grid-area: centre;
        background: #161616;
        color: var(--general);
        text-align: center;
    }

    .bar {
        position: absolute;
        inset-inline: 0;
        height: calc(7 * var(--u));
        background: linear-gradient(90deg, var(--left-accent) 40%, var(--right-accent) 60%);
    }

    .upper { top: calc(150 * var(--u)); }
    .under { top: calc(374 * var(--u)); }

    .art {
        position: absolute;
        inset: 0 0 auto;
        height: calc(var(--header) + var(--mvp));
        overflow: hidden;
    }

    /* Every column shows its own part of one image that spans the whole scoreboard */
    .art img {
        position: absolute;
        left: 0;
        width: calc(1253 * var(--u));
        max-width: none;
        height: calc(var(--header) + var(--mvp));
        object-fit: cover;
        opacity: 0.4;
    }

    .centre .art { height: var(--header); }
    .centre .art img { left: calc(-504 * var(--u)); }
    .right .art img { left: calc(-749 * var(--u)); }

    /* Header */
    .header {
        position: relative;
        display: flex;
        align-items: center;
        gap: calc(12 * var(--u));
        padding: 0 calc(15 * var(--u)) calc(7 * var(--u)) calc(38 * var(--u));
    }

    .team-logo {
        flex: none;
        width: calc(100 * var(--u));
        height: calc(106 * var(--u));
        object-fit: contain;
    }

    .team-name { font-size: calc(40 * var(--u)); }

    .result {
        margin-top: calc(11 * var(--u));
        color: var(--accent);
        font-size: calc(22 * var(--u));
    }

    .score {
        margin-left: auto;
        font-size: calc(72 * var(--u));
    }

    .right .header {
        flex-direction: row-reverse;
        padding-right: calc(24 * var(--u));
        padding-left: calc(15 * var(--u));
        text-align: right;
    }

    .right .team-logo { width: calc(114 * var(--u)); }

    .right .header:not(:has(.team-logo)) { padding-right: calc(38 * var(--u)); }

    .right .score {
        margin-right: auto;
        margin-left: 0;
    }

    /* MVP: always dark, since presets pick its text colors for a dark background */
    .mvp {
        position: relative;
        background: linear-gradient(rgb(8 8 8 / 0.75), rgb(8 8 8 / 0.97) 90%);
        overflow: hidden;
    }

    .portrait {
        position: absolute;
        top: calc(-62 * var(--u));
        left: calc(-67 * var(--u));
        width: calc(640 * var(--u));
        max-width: none;
    }

    .right .portrait {
        right: calc(-67 * var(--u));
        left: auto;
    }

    .tag {
        position: absolute;
        display: grid;
        place-items: center;
        height: calc(38 * var(--u));
        background: var(--banner-bg);
        color: var(--banner-text);
        font-size: calc(20 * var(--u));
    }

    .mvp-tag {
        top: 0;
        left: 0;
        width: calc(87 * var(--u));
        border-bottom-right-radius: calc(5 * var(--u));
    }

    .right .mvp-tag {
        right: 0;
        left: auto;
        border-radius: 0 0 0 calc(5 * var(--u));
    }

    .mvp-text {
        position: absolute;
        bottom: calc(18 * var(--u));
        left: calc(21 * var(--u));
        max-width: calc(350 * var(--u));
    }

    .right .mvp-text {
        right: calc(21 * var(--u));
        left: auto;
        text-align: right;
    }

    .mvp-agent {
        color: var(--mvp-agent);
        font-size: calc(24 * var(--u));
    }

    .mvp-name {
        overflow: hidden;
        margin-top: calc(6 * var(--u));
        color: var(--mvp-name);
        font-size: calc(33 * var(--u));
        line-height: 1.15;
        text-overflow: ellipsis;
    }

    .mvp-stats,
    .mvp-labels {
        display: grid;
        align-content: center;
        grid-auto-rows: calc(48 * var(--u));
        align-items: center;
        height: calc(217 * var(--u));
    }

    .mvp-stats {
        position: relative;
        padding: 0 calc(15 * var(--u));
        color: var(--general);
        font-size: calc(37 * var(--u));
        text-align: right;
    }

    .right .mvp-stats { text-align: left; }

    .mvp-labels { font-size: calc(19 * var(--u)); }

    .event {
        position: relative;
        display: grid;
        place-items: center;
        height: calc(150 * var(--u));
        padding: calc(18 * var(--u));
    }

    .event img {
        width: 100%;
        height: calc(114 * var(--u));
        object-fit: contain;
    }

    /* Players */
    .lower {
        position: relative;
        display: grid;
        grid-template: 100% / calc(201 * var(--u)) minmax(0, 1fr);
        background: var(--bg);
    }

    .right .lower { grid-template-columns: minmax(0, 1fr) calc(201 * var(--u)); }

    .block {
        position: relative;
        min-width: 0;
    }

    .right .block { order: 1; }

    .map {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .map-tag {
        bottom: 0;
        left: 0;
        min-width: calc(156 * var(--u));
        padding: 0 calc(12 * var(--u));
        border-top-right-radius: calc(5 * var(--u));
    }

    .sponsor {
        width: 100%;
        height: 100%;
        padding: calc(28 * var(--u));
        object-fit: contain;
    }

    .players,
    .row-labels {
        display: grid;
        grid-template-columns: 100%;
        grid-template-rows: repeat(4, minmax(0, 1fr));
        min-width: 0;
        height: 100%;
    }

    .row-labels { font-size: calc(13 * var(--u)); }

    .row-labels > div {
        display: grid;
        align-content: center;
        align-items: center;
        grid-auto-rows: calc(31 * var(--u));
    }

    .row-labels > div + div { box-shadow: inset 0 calc(1.5 * var(--u)) var(--banner-bg); }
</style>
