import { processMatches } from '../utils/match';
import { safePlayer } from '../utils/sanitize';
import type { PageLoad } from './$types'
import { updateAgents } from '../stores/Agents';
import { updateMaps } from '../stores/Maps';

// Shown to everyone who is logged out, or has not searched for a player yet
const DEFAULT_PLAYER: App.Player = { region: 'na', name: 'okeanos', tag: 'hana' };

export const load: PageLoad = async ({ fetch, parent }) => {

    await Promise.all([updateMaps(), updateAgents()]);

    const statsPromise = (async () => {
        const { supabase, user } = await parent();

        let lastPlayer: App.Player | null = null;
        let lastOutput: App.Output | null = null;
        if (user?.id) {
            const [{ data, error }, { data: auth }] = await Promise.all([
                supabase
                    .schema('stats')
                    .from('users')
                    .select('current_match, current_preset')
                    .eq("user_id", user.id)
                    .maybeSingle(),
                // The user from the layout is from when the site was opened, so it misses later searches
                supabase.auth.getUser()
            ]);

            if (error) console.error('Failed to load the last match:', error);
            if (data?.current_match && data.current_preset) lastOutput = data as App.Output;
            lastPlayer = safePlayer((auth.user ?? user).user_metadata.last_player);
        }

        for (const player of lastPlayer ? [lastPlayer, DEFAULT_PLAYER] : [DEFAULT_PLAYER]) {
            const response = await fetch(`/api/match?${new URLSearchParams({ ...player })}`);
            if (response.ok) {
                const stats: App.LocalMatch[] = await response.json();
                return { stats, player, lastOutput, notice: response.headers.get('x-match-notice') ?? '' };
            }
            // Only "not found" is specific to this player, anything else would fail for the next one too
            if (response.status !== 404) break;
        }

        const sample = await fetch('/ref.json');
        return {
            stats: processMatches(await sample.json()),
            // Not the player in the sample, so that reloading tries the right one again
            player: lastPlayer ?? DEFAULT_PLAYER,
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
