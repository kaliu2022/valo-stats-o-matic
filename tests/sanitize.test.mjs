import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeColors, safeLogos } from '../src/utils/sanitize.ts';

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
