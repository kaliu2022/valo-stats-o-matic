import assert from 'node:assert/strict';
import { test } from 'node:test';
import { timeAgo } from '../src/utils/time.ts';

const now = Date.parse('2026-12-28T12:00:00Z');

test('uses the largest unit that fits', () => {
    assert.equal(timeAgo('2026-12-28T11:59:30Z', now), '30 seconds ago');
    assert.equal(timeAgo('2026-12-28T11:59:00Z', now), '1 minute ago');
    assert.equal(timeAgo('2026-12-28T09:10:00Z', now), '2 hours ago');
    assert.equal(timeAgo('2024-06-02T01:02:48.556Z', now), '2 years ago');
});

test('handles bad and future times', () => {
    assert.equal(timeAgo('nope', now), '');
    assert.equal(timeAgo('2026-12-28T12:00:05Z', now), '0 seconds ago');
});
