import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { processMatches } from '../../../utils/match';
import type { RequestHandler } from './$types';

const API_BASE = 'https://api.henrikdev.xyz/valorant/v4';
const REGIONS = ['na', 'eu', 'ap', 'kr', 'latam', 'br'];

class MatchError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

async function fetchApi<T>(path: string, apiKey: string): Promise<T> {
    const response = await fetch(`${API_BASE}${path}`, {
        headers: { Authorization: apiKey },
        signal: AbortSignal.timeout(15000)
    });

    if (response.ok) return (await response.json()).data;

    switch (response.status) {
        case 404:
            throw new MatchError(404, 'User not found!');
        case 429:
            throw new MatchError(429, 'Too many requests, please wait a minute and try again.');
        case 401:
        case 403:
            throw new MatchError(503, 'The match API rejected the VALORANT_API_KEY.');
        default:
            throw new MatchError(502, `The match API is unavailable (status ${response.status}).`);
    }
}

export const GET: RequestHandler = async ({ url }) => {
    const region = url.searchParams.get('region') ?? '';
    const name = url.searchParams.get('name');
    const tag = url.searchParams.get('tag');
    const puuid = url.searchParams.get('puuid');

    if (!REGIONS.includes(region)) {
        return json({ error: `Region must be one of: ${REGIONS.join(', ')}` }, { status: 400 });
    }

    let playerPath: string;
    if (puuid) {
        playerPath = `/by-puuid/matches/${region}/pc/${encodeURIComponent(puuid)}`;
    } else if (name && tag) {
        playerPath = `/matches/${region}/pc/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`;
    } else {
        return json({ error: 'A puuid, or a name and tag, is required.' }, { status: 400 });
    }

    try {
        const apiKey = env.VALORANT_API_KEY;
        if (!apiKey) throw new MatchError(503, 'VALORANT_API_KEY is not set, so matches cannot be loaded.');

        const matches = await fetchApi<App.ValorantMatch[]>(`${playerPath}?mode=custom`, apiKey);

        // The match list can be missing player names, so each match is fetched individually.
        const fullMatches = await Promise.all(
            matches.map((match) =>
                fetchApi<App.ValorantMatch>(`/match/${region}/${match.metadata.match_id}`, apiKey)
            )
        );

        const selection = processMatches({ status: 200, data: fullMatches });
        if (selection.length === 0) {
            throw new MatchError(404, 'No recent custom matches found for this player.');
        }
        return json(selection);
    } catch (error) {
        if (error instanceof MatchError) {
            console.warn('Match lookup failed:', error.message);
            return json({ error: error.message }, { status: error.status });
        }
        console.error('Error fetching match data:', error);
        return json({ error: 'Failed to fetch match data, please try again later.' }, { status: 502 });
    }
};
