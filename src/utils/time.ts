const UNITS = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1]
] as const;

const format = new Intl.RelativeTimeFormat('en');

/** For example "3 hours ago". Empty if the time can't be read. */
export function timeAgo(time: string | Date, now = Date.now()): string {
    const seconds = Math.max(0, Math.floor((now - new Date(time).getTime()) / 1000));
    if (Number.isNaN(seconds)) return '';

    const [unit, size] = UNITS.find(([, size]) => seconds >= size) ?? UNITS[UNITS.length - 1];
    return format.format(-Math.floor(seconds / size), unit);
}
