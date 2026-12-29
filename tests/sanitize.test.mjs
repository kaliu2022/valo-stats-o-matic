import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeColors, safeLogos, safePlayer, safeText } from '../src/utils/sanitize.ts';

test('keeps only text', () => {
    assert.equal(safeText('na'), 'na');
    // As a string, this one would throw an error
    for (const value of [{ toString: 1, valueOf: 1 }, ['na'], 5, null, undefined]) {
        assert.equal(safeText(value), '');
    }
});

test('keeps only complete players', () => {
    const player = { region: 'eu', name: 'Some One', tag: '1234' };
    assert.deepEqual(safePlayer({ ...player, extra: 1 }), player);
    for (const value of [undefined, null, 'a#b', {}, { ...player, tag: '' }, { ...player, name: ['a'] }]) {
        assert.equal(safePlayer(value), null);
    }
});

test('keeps only hex colors', () => {
    assert.deepEqual(
        safeColors({
            leftbgcolor: '#1a2B3c',
            rightbgcolor: '#1a2b3cff',
            mvptextcolor: 'red;position:fixed',
            mvpagentcolor: 'url(https://example.com/x.png)',
            globaltextcolor: '#fff;color:red',
            font: 'Arial',
            preset_id: 5
        }),
        { leftbgcolor: '#1a2B3c', rightbgcolor: '#1a2b3cff' }
    );
});

test('keeps only uploaded logos', () => {
    const left = 'data:image/webp;base64,AAAA';
    assert.deepEqual(
        safeLogos({ left, right: 'https://example.com/x.png', event: 'data:text/html,x', sponsor: null }),
        { left }
    );
});
