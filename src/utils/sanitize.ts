const COLOR = /^#[0-9a-f]{3,8}$/i;

// Saved scoreboards and shared presets are written by users, who could put anything in them.

/** Empty for everything that is not text. Using an object as text can cause an error. */
export function safeText(value: unknown): string {
    return typeof value === 'string' ? value : '';
}

/** Null for everything that is not a complete player. */
export function safePlayer(value: unknown): App.Player | null {
    const { region, name, tag } = (value ?? {}) as Record<string, unknown>;
    const player = { region: safeText(region), name: safeText(name), tag: safeText(tag) };
    return player.region && player.name && player.tag ? player : null;
}

/** Leaves out everything that is not a hex color, which could otherwise add its own CSS to the page. */
export function safeColors(colors: Partial<App.ColorPreset>): Partial<App.ColorPreset> {
    return Object.fromEntries(
        Object.entries(colors).filter(([, value]) => typeof value === 'string' && COLOR.test(value))
    );
}

/** Leaves out everything that is not an uploaded image, such as links to other servers. */
export function safeLogos(logos: App.Logos): App.Logos {
    return Object.fromEntries(
        Object.entries(logos).filter(([, value]) => typeof value === 'string' && value.startsWith('data:image/'))
    );
}
