import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCache } from '../src/utils/cache.ts';

function counter() {
    const load = async () => ++load.calls;
    load.calls = 0;
    return load;
}

test('loads again only after the value expires', async (t) => {
    t.mock.timers.enable({ apis: ['Date'] });
    const cache = createCache(10, () => 1000);
    const load = counter();

    assert.equal(await cache.get('a', load), 1);
    t.mock.timers.tick(999);
    assert.equal(await cache.get('a', load), 1);
    t.mock.timers.tick(1);
    assert.equal(cache.peek('a'), 1);
    assert.equal(await cache.get('a', load), 2);
});

test('simultaneous calls share one load', async () => {
    const cache = createCache(10, () => 1000);
    const load = counter();
    assert.deepEqual(await Promise.all([cache.get('a', load), cache.get('a', load)]), [1, 1]);
    assert.equal(load.calls, 1);
});

test('failures are not remembered and keep the old value', async () => {
    const cache = createCache(10, () => 0);
    await cache.get('a', async () => 'old');
    await assert.rejects(cache.get('a', async () => { throw new Error('down'); }), /down/);
    assert.equal(cache.peek('a'), 'old');
    assert.equal(await cache.get('a', async () => 'new'), 'new');
});

test('drops the oldest value when full', async () => {
    const cache = createCache(2, () => 1000);
    for (const key of ['a', 'b', 'c']) await cache.get(key, async () => key);
    assert.equal(cache.peek('a'), undefined);
    assert.equal(cache.peek('b'), 'b');
    assert.equal(cache.peek('c'), 'c');
});
