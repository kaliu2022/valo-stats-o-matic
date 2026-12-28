const MINUTE = 60 * 1000;

/** Lets each key do something `max` times a minute. */
export function createLimit(max: number) {
    const used = new Map<string, number>();
    let ends = 0;

    return {
        /** Counts one use. Returns 0 if it is allowed, otherwise the seconds until the next one is. */
        take(key: string): number {
            const now = Date.now();
            if (now >= ends) {
                used.clear();
                ends = now + MINUTE;
            }

            const count = used.get(key) ?? 0;
            if (count >= max) return Math.ceil((ends - now) / 1000);
            used.set(key, count + 1);
            return 0;
        }
    };
}

/** Identifies a visitor by IP address. An IPv6 connection has a whole /64 block, so only that part counts. */
export function visitorKey(ip: string): string {
    const address = ip.replace(/^::ffff:(?=[\d.]+$)/i, '');
    if (!address.includes(':')) return address;

    const [start, end] = address.split('::').map((part) => (part ? part.split(':') : []));
    const zeros = end ? Math.max(0, 8 - start.length - end.length) : 0;
    return [...start, ...Array(zeros).fill('0'), ...(end ?? [])].slice(0, 4).join(':');
}
