import { writable } from 'svelte/store';

export const toast = writable<{ kind: 'error' | 'success'; message: string } | null>(null);

let timer: ReturnType<typeof setTimeout> | undefined;

export function notify(kind: 'error' | 'success', message: string) {
    clearTimeout(timer);
    toast.set({ kind, message });
    timer = setTimeout(() => toast.set(null), kind === 'error' ? 7000 : 3000);
}
