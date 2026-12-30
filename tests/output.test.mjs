import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildOutput, sameOutput } from '../src/utils/output.ts';

const player = (name) => ({ puuid: name, name, agent: 'Omen', kills: 1, deaths: 2, acs: 3, firstkills: 0 });
const team = (name) => ({ team_id: name, team_name: name, won: 'WIN', rounds_won: 13, players: [player(name)] });
const match = { index: 0, match_id: 'a', mapName: 'Lotus', blue_team: team('Blue'), red_team: team('Red') };
const names = { left: 'ATK', right: 'DEF' };
const colors = { preset_id: 6, leftbgcolor: '#000000', globaltextcolor: '#ffffff' };
const logos = { left: 'data:image/webp;base64,L', event: 'data:image/webp;base64,E' };
const all = { teamLogos: true, event: true, sponsor: true, map: true };

const build = (changes = {}) => {
    const input = { match, names, colors, logos, layers: all, ...changes };
    return buildOutput(input.match, input.names, input.colors, input.logos, input.layers, input.player);
};

// Like the database, which does not keep the order of keys
const reorder = (value) => {
    if (Array.isArray(value)) return value.map(reorder);
    if (value === null || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).reverse().map(([key, item]) => [key, reorder(item)]));
};

test('an output is still the same after being saved', () => {
    assert.ok(sameOutput(build(), reorder(JSON.parse(JSON.stringify(build())))));
});

test('the player is saved with the match', () => {
    const saved = (output) => JSON.parse(JSON.stringify(output)).current_match;
    const player = { region: 'eu', name: 'Some One', tag: '1234' };
    assert.deepEqual(saved(build({ player })).player, player);

    // A restored match already has a player, which must not stay when it is not the current one
    const other = { ...player, name: 'Other' };
    assert.deepEqual(saved(build({ match: { ...match, player: other }, player })).player, player);
    assert.ok(!('player' in saved(build())));
});

test('ignores what can not be seen', () => {
    assert.ok(sameOutput(build(), build({ player: { region: 'eu', name: 'Some One', tag: '1234' } })));
    assert.ok(sameOutput(build(), build({ match: { ...match, index: 4 } })));
    assert.ok(sameOutput(build(), build({ colors: { ...colors, preset_id: 1, globaltextcolor: '#FFFFFF' } })));
});

test('notices every visible change', () => {
    assert.ok(!sameOutput(build(), build({ names: { left: 'LOUD', right: 'DEF' } })));
    assert.ok(!sameOutput(build(), build({ colors: { ...colors, leftbgcolor: '#111111' } })));
    assert.ok(!sameOutput(build(), build({ match: { ...match, blue_team: match.red_team, red_team: match.blue_team } })));
    assert.ok(!sameOutput(build(), build({ layers: { ...all, event: false } })));
    assert.ok(!sameOutput(build(), build({ layers: { ...all, map: false } })));
});

test('hidden logos are not sent', () => {
    const { logos: sent } = build({ layers: { ...all, teamLogos: false } }).current_match;
    assert.deepEqual(sent, { event: logos.event });
});

test('hiding a logo that was never added changes nothing', () => {
    assert.ok(sameOutput(build(), build({ layers: { ...all, sponsor: false } })));
});

test('outputs from before the show/hide switches show everything', () => {
    const old = build();
    delete old.current_match.hideMap;
    assert.ok(sameOutput(build(), old));
});

test('a broken saved output counts as different', () => {
    assert.ok(!sameOutput(build(), { current_match: { mapName: 'Lotus' }, current_preset: null }));
});
