import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLimit, visitorKey } from '../src/utils/limit.ts';

test('limits each visitor separately, until the minute is over', (t) => {
    t.mock.timers.enable({ apis: ['Date'] });
    const limit = createLimit(2);

    assert.deepEqual([limit.take('a'), limit.take('a'), limit.take('a')], [0, 0, 60]);
    assert.equal(limit.take('b'), 0);
    t.mock.timers.tick(45_000);
    assert.equal(limit.take('a'), 15);
    t.mock.timers.tick(15_000);
    assert.equal(limit.take('a'), 0);
});

test('identifies visitors by IPv4 address or IPv6 network', () => {
    assert.equal(visitorKey('203.0.113.7'), '203.0.113.7');
    assert.equal(visitorKey('::ffff:203.0.113.7'), '203.0.113.7');
    assert.equal(visitorKey('2001:db8:1:2:3:4:5:6'), '2001:db8:1:2');
    assert.equal(visitorKey('2001:db8:1:2::9'), '2001:db8:1:2');
    assert.equal(visitorKey('2001:db8::1'), '2001:db8:0:0');
    // Nonsense in a header must not cause an error
    assert.equal(typeof visitorKey('1:2:3:4:5:6:7:8::9:::'), 'string');
});
