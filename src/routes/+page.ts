import { processMatches } from '../utils/match';
import { safeText } from '../utils/sanitize';
import type { PageLoad } from './$types'
import { updateAgents } from '../stores/Agents';
import { updateMaps } from '../stores/Maps';

const DEFAULT_PLAYER = { region: 'na', name: 'zeek', tag: '777' };
const SAMPLE_PLAYER = 'sen z#5193';

export const load: PageLoad = async ({ fetch, parent }) => {

    await Promise.all([updateMaps(), updateAgents()]);

    const statsPromise = (async () => {
        const { supabase, user } = await parent();

        // Logged in users get the matches of whoever was in the last match they sent to their output
        let puuids: string[] = [];
        let region = DEFAULT_PLAYER.region;
        let lastOutput: App.Output | null = null;
        if (user?.id) {
            const { data, error } = await supabase
                .schema('stats')
                .from('users')
                .select('current_match, current_preset')
                .eq("user_id", user.id)
                .maybeSingle();

            if (error) console.error('Failed to load the last match:', error);
            if (data?.current_match && data.current_preset) lastOutput = data as App.Output;

            const lastMatch = data?.current_match as App.LocalMatch | null | undefined;
            const players = lastMatch?.red_team?.players;
            // Limited because each one is a search, and users can save anything as their last match
            puuids = Array.isArray(players) ? players.slice(0, 5).map((p) => safeText(p?.puuid)) : [];
            region = safeText(lastMatch?.region) || region;
        }

        const queries = puuids.length > 0
            ? puuids.map((puuid) => new URLSearchParams({ region, puuid }))
            : [new URLSearchParams(DEFAULT_PLAYER)];

        for (const query of queries) {
            const response = await fetch(`/api/match?${query}`);
            if (response.ok) {
                const stats: App.LocalMatch[] = await response.json();
                const puuid = query.get('puuid');
                const player = [...stats[0].red_team.players, ...stats[0].blue_team.players]
                    .find((p) => p.puuid === puuid);

                return {
                    stats,
                    player: player ? `${player.name}#${player.tag}` : `${DEFAULT_PLAYER.name}#${DEFAULT_PLAYER.tag}`,
                    region,
                    lastOutput,
                    notice: response.headers.get('x-match-notice') ?? ''
                };
            }
            // Only "not found" is specific to this player, anything else would fail for the next one too
            if (response.status !== 404) break;
        }

        const sample = await fetch('/ref.json');
        return {
            stats: processMatches(await sample.json()),
            player: SAMPLE_PLAYER,
            region,
            lastOutput,
            notice: 'Showing sample data because live matches could not be loaded.'
        };
    })();

    // The page handles this in onMount. Without this, a failure while the server renders the page would
    // crash the server. It has to be here, because the page itself is not reached if the layout fails.
    statsPromise.catch(() => {});

    return {
        statsPromise
    }
}
