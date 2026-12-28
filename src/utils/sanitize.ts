const COLOR = /^#[0-9a-f]{3,8}$/i;

// Saved scoreboards and shared presets are written by users, who could put anything in them.

/** Leaves out everything that is not a hex color, which could otherwise add its own CSS to the page. */
export function safeColors(colors: App.ColorPreset): Partial<App.ColorPreset> {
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
