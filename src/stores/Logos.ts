import { browser } from '$app/environment';
import { writable, type Writable } from 'svelte/store';

const KEY = 'logos';

function load(): App.Logos {
    if (!browser) return {};
    try {
        return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
    } catch {
        return {};
    }
}

// The logos picked in the editor, as data URLs. Remembered in this browser.
export const logos: Writable<App.Logos> = writable(load());

if (browser) {
    logos.subscribe((value) => {
        try {
            localStorage.setItem(KEY, JSON.stringify(value));
        } catch (error) {
            // They still work until the page is closed
            console.error('Could not remember the logos:', error);
        }
    });
}
