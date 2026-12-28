import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { createCache } from '../../../utils/cache';
import { createLimit, visitorKey } from '../../../utils/limit';
import { processMatches } from '../../../utils/match';
import type { RequestHandler } from './$types';

const API_BASE = 'https://api.henrikdev.xyz/valorant/v4';
const REGIONS = ['na', 'eu', 'ap', 'kr', 'latam', 'br'];
const MINUTE = 60 * 1000;

// All visitors share the rate limit of one API key, and a search takes a request for the list and one
// for each match. The ids of each player's recent matches are kept briefly, to notice new matches.
const matchIds = createCache<string[]>(500, () => MINUTE);

// Finished matches don't change, except that player names can be missing at first.
// Null is a match that the scoreboard can't show, such as a deathmatch.
const matches = createCache<{ match: App.LocalMatch | null; final: boolean }>(2000, ({ final }) =>
    final ? Infinity : MINUTE
);

// Keeps one visitor from using up the rate limit for everyone: enough for three searches a minute that
// aren't cached at all, out of about five
const visitors = createLimit(18);

// The first two are not sent to the API as a value, but would change the path of the request
const PLAYER_TEXT = /^(?!\.{1,2}$).{1,50}$/u;
const PUUID = /^[\w-]{1,100}$/;

// When the API said that the rate limit is over
let limitedUntil = 0;

class MatchError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

function rateLimitError(seconds = Math.ceil((limitedUntil - Date.now()) / 1000)) {
    const wait = seconds > 0 ? `in ${seconds} second${seconds === 1 ? '' : 's'}` : 'in a minute';
    return new MatchError(429, `Too many requests, please try again ${wait}.`);
}

async function fetchApi<T>(path: string, apiKey: string, visitor: string): Promise<T> {
    if (limitedUntil > Date.now()) throw rateLimitError();

    const wait = visitors.take(visitor);
    if (wait > 0) throw rateLimitError(wait);

    const response = await fetch(`${API_BASE}${path}`, {
        headers: { Authorization: apiKey },
        signal: AbortSignal.timeout(15000)
    });

    if (response.ok) return (await response.json()).data;

    switch (response.status) {
        case 404:
            throw new MatchError(404, 'User not found!');
        case 429: {
            const seconds = Number(response.headers.get('x-ratelimit-reset'));
            if (seconds > 0) limitedUntil = Date.now() + Math.min(seconds, 60) * 1000;
            throw rateLimitError();
        }
        case 401:
        case 403:
            throw new MatchError(503, 'The match API rejected the VALORANT_API_KEY.');
        default:
            throw new MatchError(502, `The match API is unavailable (status ${response.status}).`);
    }
}

async function loadMatch(region: string, id: string, apiKey: string, visitor: string) {
    const data = await fetchApi<App.ValorantMatch>(`/match/${region}/${id}`, apiKey, visitor);
    return {
        match: processMatches({ status: 200, data: [data] })[0] ?? null,
        final: data.metadata.is_completed && data.players.every((player) => player.name)
    };
}

function toSelection(found: (App.LocalMatch | null | undefined)[]): App.LocalMatch[] {
    return found.filter((match) => !!match).map((match, index) => ({ ...match, index }));
}

export const GET: RequestHandler = async ({ url, request, getClientAddress }) => {
    const region = url.searchParams.get('region') ?? '';
    const name = url.searchParams.get('name');
    const tag = url.searchParams.get('tag');
    const puuid = url.searchParams.get('puuid');

    if (!REGIONS.includes(region)) {
        return json({ error: `Region must be one of: ${REGIONS.join(', ')}` }, { status: 400 });
    }

    if (puuid ? !PUUID.test(puuid) : [name, tag].some((text) => text && !PLAYER_TEXT.test(text))) {
        return json({ error: 'That is not a valid player.' }, { status: 400 });
    }

    let playerPath: string;
    if (puuid) {
        playerPath = `/by-puuid/matches/${region}/pc/${encodeURIComponent(puuid)}`;
    } else if (name && tag) {
        playerPath = `/matches/${region}/pc/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`;
    } else {
        return json({ error: 'A puuid, or a name and tag, is required.' }, { status: 400 });
    }

    // Player names are not case sensitive
    const playerKey = playerPath.toLowerCase();

    // Set by Cloudflare or Railway, which would otherwise be the visitor themselves
    const visitor = visitorKey(
        request.headers.get('cf-connecting-ip') ?? request.headers.get('x-real-ip') ?? getClientAddress()
    );

    try {
        const apiKey = env.VALORANT_API_KEY;
        if (!apiKey) throw new MatchError(503, 'VALORANT_API_KEY is not set, so matches cannot be loaded.');

        const ids = await matchIds.get(playerKey, async () => {
            const list = await fetchApi<App.ValorantMatch[]>(`${playerPath}?mode=custom`, apiKey, visitor);
            return list.map((match) => match.metadata.match_id);
        });

        // The match list can be missing player names, so each match is fetched individually.
        const found = await Promise.all(
            ids.map((id) => matches.get(id, () => loadMatch(region, id, apiKey, visitor)))
        );

        const selection = toSelection(found.map(({ match }) => match));
        if (selection.length === 0) {
            throw new MatchError(404, 'No recent custom matches found for this player.');
        }
        return json(selection);
    } catch (error) {
        const known = error instanceof MatchError;
        if (known) console.warn('Match lookup failed:', error.message);
        else console.error('Error fetching match data:', error);

        const status = known ? error.status : 502;
        const message = known ? error.message : 'Failed to fetch match data, please try again later.';

        // If the API is busy or down, matches from an earlier search are better than none
        if (status !== 404) {
            const saved = toSelection(
                (matchIds.peek(playerKey) ?? []).map((id) => matches.peek(id)?.match)
            );
            if (saved.length > 0) {
                return json(saved, {
                    headers: { 'x-match-notice': `Showing saved matches, newer ones may be missing. ${message}` }
                });
            }
        }

        return json({ error: message }, { status });
    }
};
