export const PANELS = [
    { id: 'match', label: 'Match' },
    { id: 'teams', label: 'Teams' },
    { id: 'colors', label: 'Colors' },
    { id: 'presets', label: 'Presets' }
] as const;

export type Panel = (typeof PANELS)[number]['id'];

/** The open panel is part of the address, so that links to it and the back button work. */
export function panelOf(url: URL): Panel {
    const id = url.searchParams.get('panel');
    return PANELS.find((panel) => panel.id === id)?.id ?? 'match';
}
