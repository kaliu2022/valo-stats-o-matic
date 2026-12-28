<script lang="ts" context="module">
    const PATHS = {
        match: 'M4 6h16M4 12h16M4 18h10',
        teams: 'M12 3 4 6v6c0 5 3.5 7.7 8 9 4.5-1.3 8-4 8-9V6z',
        colors: 'M12 3s7 6.6 7 11.5a7 7 0 0 1-14 0C5 9.6 12 3 12 3z',
        presets: 'M6 3h12v18l-6-4.5L6 21z',
        search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
        refresh: 'M20 5v5h-5M4 19v-5h5M19 10a7.5 7.5 0 0 0-13-3.5M5 14a7.5 7.5 0 0 0 13 3.5',
        swap: 'M4 8h15l-4-4M20 16H5l4 4',
        open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
        send: 'M12 19V5M5 12l7-7 7 7',
        upload: 'M4 16v4h16v-4M12 15V4M7 9l5-5 5 5',
        close: 'M6 6l12 12M18 6 6 18',
        check: 'M5 12.5 10 17.5 19.5 7',
        copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
        undo: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3',
        trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
        login: 'M14 4h6v16h-6M4 12h11M11 8l4 4-4 4',
        logout: 'M10 4H4v16h6M9 12h11M16 8l4 4-4 4'
    } as const;

    export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
    export let name: IconName;
    export let size = 18;
</script>

<svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="square"
    aria-hidden="true"
    class="shrink-0"
>
    <path d={PATHS[name]} />
</svg>
