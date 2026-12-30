export const COLOR_KEYS = [
    'leftbgcolor',
    'leftbigtextcolor',
    'leftsmalltextcolor',
    'rightbgcolor',
    'rightbigtextcolor',
    'rightsmalltextcolor',
    'mvpbannerbgcolor',
    'mvpbannertextcolor',
    'mvpagentcolor',
    'mvptextcolor',
    'globaltextcolor'
] as const;

export type ColorKey = (typeof COLOR_KEYS)[number];

export function sameColors(a: App.ColorPreset, b: App.ColorPreset): boolean {
    return COLOR_KEYS.every((key) => a[key]?.toLowerCase() === b[key]?.toLowerCase());
}

/**
 * Everything the output page needs. The preview in the editor is drawn from this too, so that it
 * always shows what would be sent. Hidden logos are left out, since outputs are public.
 */
export function buildOutput(
    match: App.LocalMatch,
    names: { left: string; right: string },
    colors: App.ColorPreset,
    logos: App.Logos,
    layers: App.Layers,
    player?: App.Player
): App.Output {
    const shown: App.Logos = {};
    if (layers.teamLogos && logos.left) shown.left = logos.left;
    if (layers.teamLogos && logos.right) shown.right = logos.right;
    if (layers.event && logos.event) shown.event = logos.event;
    if (layers.sponsor && logos.sponsor) shown.sponsor = logos.sponsor;

    return {
        current_match: {
            ...match,
            blue_team: { ...match.blue_team, team_name: names.left.slice(0, 5) },
            red_team: { ...match.red_team, team_name: names.right.slice(0, 5) },
            logos: shown,
            hideMap: !layers.map,
            player
        },
        current_preset: colors
    };
}

// Only what can be seen, always in the same order. The database changes the order of the keys.
function picture({ current_match: match, current_preset: colors }: App.Output): string {
    const team = (t: App.LocalTeam) => [
        t.team_name,
        t.won,
        t.rounds_won,
        t.players.map((p) => [p.name, p.agent, p.kills, p.deaths, p.acs, p.firstkills])
    ];
    const { left, right, event, sponsor } = match.logos ?? {};

    return JSON.stringify([
        match.mapName,
        !!match.hideMap,
        team(match.blue_team),
        team(match.red_team),
        [left, right, event, sponsor],
        COLOR_KEYS.map((key) => colors[key]?.toLowerCase())
    ]);
}

/** Whether two outputs look the same. */
export function sameOutput(a: App.Output, b: App.Output): boolean {
    try {
        return picture(a) === picture(b);
    } catch {
        // Something that was saved earlier can have any shape
        return false;
    }
}
