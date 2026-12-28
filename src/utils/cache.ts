interface Entry<T> {
    value: T;
    expires: number;
}

/**
 * Remembers loaded values in memory, until they expire or the server restarts.
 * `ttl` is how long a value stays fresh, in milliseconds. `max` limits how many are kept.
 */
export function createCache<T>(max: number, ttl: (value: T) => number) {
    const entries = new Map<string, Entry<T>>();
    const pending = new Map<string, Promise<T>>();

    return {
        /** Returns the remembered value, or loads it. Simultaneous calls share one load. */
        get(key: string, load: () => Promise<T>): Promise<T> {
            const entry = entries.get(key);
            if (entry && entry.expires > Date.now()) return Promise.resolve(entry.value);

            const running = pending.get(key);
            if (running) return running;

            const promise = load()
                .then((value) => {
                    // Deleting first moves the key to the end, so the first key is always the oldest
                    entries.delete(key);
                    entries.set(key, { value, expires: Date.now() + ttl(value) });
                    if (entries.size > max) entries.delete(entries.keys().next().value as string);
                    return value;
                })
                .finally(() => pending.delete(key));
            pending.set(key, promise);
            return promise;
        },

        /** Returns the remembered value even if it expired, without loading anything. */
        peek(key: string): T | undefined {
            return entries.get(key)?.value;
        }
    };
}
