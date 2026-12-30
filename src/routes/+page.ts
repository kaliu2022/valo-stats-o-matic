import { sameOutput } from '../utils/output';
import { safePlayer } from '../utils/sanitize';
import type { PageLoad } from './$types'
import { updateAgents } from '../stores/Agents';
import { updateMaps } from '../stores/Maps';

interface EditorState {
    stats: App.LocalMatch[];
    // Whose matches these are
    player: App.Player | null;
    lastOutput: App.Output | null;
    notice: string;
}

const EMPTY: EditorState = { stats: [], player: null, lastOutput: null, notice: '' };

export const load: PageLoad = async ({ fetch, parent }) => {

    await Promise.all([updateMaps(), updateAgents()]);

    // Continues with the last match that was sent. Everyone else starts without any matches.
    const statsPromise = (async (): Promise<EditorState> => {
        const { supabase, user } = await parent();
        if (!user) return EMPTY;

        const { data, error } = await supabase
            .schema('stats')
            .from('users')
            .select('current_match, current_preset')
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            console.error('Failed to load the last match:', error);
            return { ...EMPTY, notice: 'The last match you sent could not be loaded. Reload the page to try again.' };
        }

        // What was saved can have any shape, and something broken is not even the same as itself
        const lastOutput = data as App.Output | null;
        if (!lastOutput || !sameOutput(lastOutput, lastOutput)) return EMPTY;

        const player = safePlayer(lastOutput.current_match.player);
        if (!player) return { ...EMPTY, lastOutput };

        // The sent match can be shown without the other ones, so a failure here is only a notice
        let reason = 'Please try again later.';
        try {
            const response = await fetch(`/api/match?${new URLSearchParams({ ...player })}`);
            if (response.ok) {
                const stats: App.LocalMatch[] = await response.json();
                return { stats, player, lastOutput, notice: response.headers.get('x-match-notice') ?? '' };
            }
            reason = (await response.json()).error ?? reason;
        } catch (error) {
            console.error('Failed to load the matches of the last player:', error);
        }
        return { stats: [], player, lastOutput, notice: `Only showing the last match you sent. ${reason}` };
    })();

    // The page handles this in onMount. Without this, a failure while the server renders the page would
    // crash the server. It has to be here, because the page itself is not reached if the layout fails.
    statsPromise.catch(() => {});

    return {
        statsPromise
    }
}
