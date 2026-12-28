import { browser } from '$app/environment';
import { writable, type Writable } from 'svelte/store';

/** A store that is remembered in this browser. */
export function persisted<T extends object>(key: string, initial: T): Writable<T> {
    let value = initial;
    if (browser) {
        try {
            value = { ...initial, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
        } catch {
            // Starts over if the saved value can't be read
        }
    }

    const store = writable(value);
    if (browser) {
        store.subscribe((current) => {
            try {
                localStorage.setItem(key, JSON.stringify(current));
            } catch (error) {
                // It still works until the page is closed
                console.error(`Could not remember the ${key}:`, error);
            }
        });
    }
    return store;
}
