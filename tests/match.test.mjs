import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { processMatches } from '../src/utils/match.ts';

const load = () => JSON.parse(readFileSync(new URL('../static/ref.json', import.meta.url), 'utf8'));

test('turns the sample data into displayable matches', () => {
    const matches = processMatches(load());

    assert.equal(matches.length, 5);
    assert.deepEqual(matches.map((m) => m.index), [0, 1, 2, 3, 4]);

    const [first] = matches;
    assert.equal(first.mapName, 'Haven');
    assert.equal(first.blue_team.rounds_won, 13);
    assert.equal(first.blue_team.won, 'WIN');
    assert.equal(first.red_team.rounds_won, 2);
    assert.equal(first.red_team.won, 'LOSS');
});

test('puts players on their own team, best ACS first', () => {
    for (const match of processMatches(load())) {
        for (const team of [match.red_team, match.blue_team]) {
            assert.equal(team.players.length, 5);
            assert.ok(team.players.every((p) => p.team === team.team_id));
            const acs = team.players.map((p) => p.acs);
            assert.deepEqual(acs, [...acs].sort((a, b) => b - a));
        }
    }
});

test('counts one first kill per round', () => {
    const data = load();
    const [match] = processMatches(data);
    const total = [...match.red_team.players, ...match.blue_team.players]
        .reduce((sum, p) => sum + p.firstkills, 0);
    assert.equal(total, new Set(data.data[0].kills.map((k) => k.round)).size);
});

test('skips matches that cannot be shown', () => {
    const data = load();
    data.data[0].metadata.queue.mode_type = 'Deathmatch';
    data.data[1].players = data.data[1].players.filter((p) => p.team_id === 'Red');

    const matches = processMatches(data);
    assert.equal(matches.length, 3);
    assert.deepEqual(matches.map((m) => m.index), [0, 1, 2]);
});
