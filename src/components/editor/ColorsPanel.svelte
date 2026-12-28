<script lang="ts">
    import ColorPicker, { ChromeVariant } from 'svelte-awesome-color-picker';
    import { currentColor } from '../../stores/Presets';
    import type { ColorKey } from '../../utils/output';

    // Teams are one column each, next to each other like on the scoreboard. The others use the full width.
    const GROUPS: { name: string; wide?: boolean; colors: { key: ColorKey; label: string }[] }[] = [
        {
            name: 'Left team',
            colors: [
                { key: 'leftbgcolor', label: 'Background' },
                { key: 'leftbigtextcolor', label: 'Text' },
                { key: 'leftsmalltextcolor', label: 'Accent' }
            ]
        },
        {
            name: 'Right team',
            colors: [
                { key: 'rightbgcolor', label: 'Background' },
                { key: 'rightbigtextcolor', label: 'Text' },
                { key: 'rightsmalltextcolor', label: 'Accent' }
            ]
        },
        {
            name: 'MVP',
            wide: true,
            colors: [
                { key: 'mvpbannerbgcolor', label: 'Banner' },
                { key: 'mvpbannertextcolor', label: 'Banner text' },
                { key: 'mvpagentcolor', label: 'Agent' },
                { key: 'mvptextcolor', label: 'Name' }
            ]
        },
        { name: 'General', wide: true, colors: [{ key: 'globaltextcolor', label: 'Stats and labels' }] }
    ];

    let selected: ColorKey = 'leftbgcolor';

    $: group = GROUPS.find(({ colors }) => colors.some(({ key }) => key === selected)) ?? GROUPS[0];
    $: label = group.colors.find(({ key }) => key === selected)?.label;

    function pick(hex: string | undefined) {
        // The picker also reports the color it was just given
        if (!hex || hex === $currentColor[selected]) return;
        currentColor.update((colors) => ({ ...colors, [selected]: hex }));
    }
</script>

<div class="picker rounded border border-line bg-raised p-3">
    <p class="mb-2 text-sm"><span class="text-muted">{group.name}</span> <span class="font-bold">{label}</span></p>
    <!-- A new picker for every color, so that it never reports the previous one -->
    {#key selected}
        <ColorPicker
            isDialog={false}
            components={ChromeVariant}
            sliderDirection="horizontal"
            hex={$currentColor[selected]}
            on:input={({ detail }) => pick(detail.hex)}
        />
    {/key}
</div>

<div class="grid grid-cols-2 gap-x-2 gap-y-4">
{#each GROUPS as { name, wide, colors } (name)}
    <div class="min-w-0 {wide ? 'col-span-2' : ''}">
        <h3 class="label mb-2">{name}</h3>
        <div class="grid gap-2 {wide ? 'grid-cols-2' : ''}">
            {#each colors as { key, label } (key)}
                <button
                    type="button"
                    aria-pressed={key === selected}
                    aria-label="{name} {label}"
                    class="flex min-w-0 items-center gap-2.5 rounded border bg-raised p-2 text-left text-sm transition-colors
                    {key === selected ? 'border-accent' : 'border-line hover:border-muted'}"
                    on:click={() => (selected = key)}
                >
                    <span class="h-6 w-6 shrink-0 rounded-sm ring-1 ring-inset ring-white/25" style:background={$currentColor[key]}></span>
                    <span class="truncate">{label}</span>
                </button>
            {/each}
        </div>
    </div>
{/each}
</div>

<style>
    .picker {
        --cp-bg-color: transparent;
        --cp-border-color: theme('colors.line');
        --cp-text-color: theme('colors.fg');
        --cp-input-color: theme('colors.panel');
        --cp-button-hover-color: theme('colors.line');
        --focus-color: theme('colors.accent');
    }

    /* The library draws its own box, which is not needed inside this one */
    .picker :global(.wrapper) {
        --picker-width: 292px;
        --picker-height: 130px;
        display: block;
        width: auto;
        margin: 0;
        padding: 0;
        border: 0;
    }
</style>
