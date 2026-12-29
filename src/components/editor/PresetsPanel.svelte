<script lang="ts">
    import { onMount } from 'svelte';
    import type { SupabaseClient } from '@supabase/supabase-js';
    import Icon from '../Icon.svelte';
    import { currentColor, presets } from '../../stores/Presets';
    import { notify } from '../../stores/Toast';
    import { sameColors } from '../../utils/output';
    import { safeColors } from '../../utils/sanitize';

    export let supabase: SupabaseClient;
    export let userid: string | undefined;

    // Presets that come with the site have lower IDs. Colors that are not from a preset have ID 0.
    const FIRST_USER_ID = 100;

    let newName = '';
    let code = '';
    let rename = '';
    let confirmDelete = false;
    let busy = false;

    $: entries = Object.entries($presets).sort((a, b) => b[1].preset_id - a[1].preset_id);
    $: groups = [
        { name: 'Yours', items: entries.filter(([, { preset_id }]) => preset_id >= FIRST_USER_ID) },
        { name: 'Built-in', items: entries.filter(([, { preset_id }]) => preset_id < FIRST_USER_ID) }
    ].filter(({ items }) => items.length > 0);

    $: current = entries.find(([, { preset_id }]) => preset_id === $currentColor.preset_id);
    $: currentName = current?.[0];
    $: isOwn = !!current && current[1].preset_id >= FIRST_USER_ID;
    $: isEdited = !!current && !sameColors(current[1], $currentColor);
    $: resetForm(currentName);

    function resetForm(name: string | undefined) {
        rename = name ?? '';
        confirmDelete = false;
    }

    function toColorPreset(preset: App.DatabaseColorPresetResponse): App.ColorPreset {
        const colors = {
            leftbgcolor: preset.left_background,
            leftbigtextcolor: preset.left_bigtext,
            leftsmalltextcolor: preset.left_smalltext,
            rightbgcolor: preset.right_background,
            rightbigtextcolor: preset.right_bigtext,
            rightsmalltextcolor: preset.right_smalltext,
            mvpbannerbgcolor: preset.mvpbanner_background,
            mvpbannertextcolor: preset.mvpbanner_text,
            mvpagentcolor: preset.mvp_agent,
            mvptextcolor: preset.mvp_text,
            globaltextcolor: preset.global_text
        };
        // Shared presets are written by others
        return {
            ...safeColors(colors),
            preset_id: preset.preset_id,
            font: preset.font,
            share_code: preset.share_code
        } as App.ColorPreset;
    }

    function toDatabase(colors: App.ColorPreset, preset_name: string) {
        return {
            preset_name,
            last_updated: new Date().toISOString(),
            left_background: colors.leftbgcolor,
            left_bigtext: colors.leftbigtextcolor,
            left_smalltext: colors.leftsmalltextcolor,
            right_background: colors.rightbgcolor,
            right_bigtext: colors.rightbigtextcolor,
            right_smalltext: colors.rightsmalltextcolor,
            mvpbanner_background: colors.mvpbannerbgcolor,
            mvpbanner_text: colors.mvpbannertextcolor,
            mvp_agent: colors.mvpagentcolor,
            mvp_text: colors.mvptextcolor,
            global_text: colors.globaltextcolor,
            font: colors.font,
            share_code: colors.share_code
        };
    }

    function select(preset: App.ColorPreset) {
        currentColor.set({ ...preset });
    }

    /** Ignores case, except for the preset that is being renamed itself. */
    function isTaken(name: string, except?: string): boolean {
        return Object.keys($presets).some((key) => key !== except && key.toLowerCase() === name.toLowerCase());
    }

    /** Shows what went wrong, and blocks the buttons until it is done. */
    async function run(action: () => Promise<void>) {
        busy = true;
        try {
            await action();
        } catch (error) {
            console.error(error);
            notify('error', (error as { message?: string })?.message || 'Something went wrong, please try again.');
        } finally {
            busy = false;
        }
    }

    async function loadOwn() {
        if (!userid) return;
        const { data, error } = await supabase.from('presets').select('*').eq('user_id', userid);
        if (error) throw error;

        presets.update((all) => ({
            ...Object.fromEntries(Object.entries(all).filter(([, { preset_id }]) => preset_id < FIRST_USER_ID)),
            ...Object.fromEntries(data.map((preset) => [preset.preset_name, toColorPreset(preset)]))
        }));
    }

    async function insert(colors: App.ColorPreset, name: string) {
        const { data, error } = await supabase
            .from('presets')
            .insert({ user_id: userid, ...toDatabase(colors, name) })
            .select()
            .single();
        if (error) throw error;

        await loadOwn();
        // Select the saved copy, so that saving and deleting act on it and not on the original
        select(toColorPreset(data));
    }

    async function saveNew() {
        const name = newName.trim();
        if (!name) return;
        if (isTaken(name)) throw new Error(`There already is a preset named "${name}".`);

        const share_code = Math.random().toString(36).slice(2, 8).toUpperCase();
        await insert({ ...$currentColor, font: 'Arial', share_code }, name);
        newName = '';
        notify('success', `Saved "${name}".`);
    }

    async function saveChanges() {
        const name = rename.trim();
        if (!name) throw new Error('A preset needs a name.');
        if (isTaken(name, currentName)) throw new Error(`There already is a preset named "${name}".`);

        const { error } = await supabase
            .from('presets')
            .update(toDatabase($currentColor, name))
            .eq('user_id', userid)
            .eq('preset_id', $currentColor.preset_id);
        if (error) throw error;

        await loadOwn();
        notify('success', `Saved "${name}".`);
    }

    async function remove() {
        const name = currentName;
        const { error } = await supabase
            .from('presets')
            .delete()
            .eq('user_id', userid)
            .eq('preset_id', $currentColor.preset_id);
        if (error) throw error;

        await loadOwn();
        notify('success', `Deleted "${name}".`);
    }

    async function copyCode() {
        await navigator.clipboard.writeText($currentColor.share_code);
        notify('success', `Copied ${$currentColor.share_code}.`);
    }

    async function loadCode() {
        const share_code = code.trim().toUpperCase();
        if (!share_code) return;

        const known = entries.find(([, preset]) => preset.share_code === share_code);
        if (known) {
            select(known[1]);
            notify('success', `Loaded "${known[0]}".`);
            code = '';
            return;
        }

        // Loading a preset copies its code, and anyone can reuse one. The oldest is the original.
        const { data, error } = await supabase
            .from('presets')
            .select('*')
            .eq('share_code', share_code)
            .order('preset_id')
            .limit(1);
        if (error) throw error;
        if (data.length === 0) throw new Error(`No preset has the code ${share_code}.`);

        const preset: App.DatabaseColorPresetResponse = data[0];
        // ID 0, because this one belongs to someone else until it is copied
        const colors = { ...toColorPreset(preset), preset_id: 0 };
        select(colors);
        code = '';

        if (isTaken(preset.preset_name)) {
            newName = `${preset.preset_name} 2`;
            notify('error', `Loaded, but not saved because you already have a preset named "${preset.preset_name}". You can save it under a new name.`);
            return;
        }
        await insert(colors, preset.preset_name);
        notify('success', `Loaded "${preset.preset_name}" and saved it to your presets.`);
    }

    onMount(() => run(loadOwn));
</script>

<div class="flex flex-col gap-3 rounded border border-line bg-raised p-3">
    <div class="flex items-center justify-between gap-2">
        <p class="min-w-0 truncate font-bold">{currentName ?? 'Unsaved colors'}</p>
        {#if isEdited}<span class="shrink-0 rounded-sm bg-line px-1.5 py-0.5 text-xs">Edited</span>{/if}
    </div>

    {#if isOwn}
        <input type="text" class="field bg-panel" aria-label="Preset name" maxlength="100" bind:value={rename}>
    {/if}

    <div class="flex flex-wrap gap-2 empty:hidden">
        {#if isOwn}
            <button
                type="button"
                class="btn"
                disabled={busy || (!isEdited && rename.trim() === currentName)}
                on:click={() => run(saveChanges)}
            >
                <Icon name="check" size={16} />Save changes
            </button>
        {/if}
        {#if isEdited && current}
            <button type="button" class="btn" on:click={() => current && select(current[1])}>
                <Icon name="undo" size={16} />Undo changes
            </button>
        {/if}
        <!-- The code shares what is saved, not the changes -->
        {#if current && !isEdited}
            <button type="button" class="btn" on:click={() => run(copyCode)}><Icon name="copy" size={16} />Copy code</button>
        {/if}
        {#if isOwn && !confirmDelete}
            <button type="button" class="btn" on:click={() => (confirmDelete = true)}><Icon name="trash" size={16} />Delete</button>
        {/if}
    </div>

    {#if confirmDelete}
        <div class="flex flex-wrap items-center gap-2 border-t border-line pt-3 text-sm">
            <p class="w-full">Delete "{currentName}"? This can't be undone.</p>
            <button type="button" class="btn btn-danger" disabled={busy} on:click={() => run(remove)}>Delete</button>
            <button type="button" class="btn" on:click={() => (confirmDelete = false)}>Keep it</button>
        </div>
    {/if}
</div>

{#each groups as { name, items } (name)}
    <div>
        <h3 class="label mb-2">{name}</h3>
        <div class="grid grid-cols-2 gap-2">
            {#each items as [presetName, preset] (presetName)}
                <button
                    type="button"
                    aria-pressed={presetName === currentName}
                    class="min-w-0 overflow-hidden rounded border bg-raised text-left text-sm transition-colors
                    {presetName === currentName ? 'border-accent' : 'border-line hover:border-muted'}"
                    on:click={() => select(preset)}
                >
                    <!-- A tiny version of the scoreboard: both sides, with their accents and the MVP banner -->
                    <span class="flex h-9" aria-hidden="true">
                        {#each [[preset.leftbgcolor, preset.leftbigtextcolor, preset.leftsmalltextcolor], [preset.rightbgcolor, preset.rightbigtextcolor, preset.rightsmalltextcolor]] as [background, text, accent], i (i)}
                            <span class="flex flex-1 items-center justify-center gap-1 border-b-4" style:background style:border-color={accent}>
                                <span class="h-2 w-5 rounded-sm" style:background={text}></span>
                                <span class="h-2 w-2 rounded-sm" style:background={preset.mvpbannerbgcolor}></span>
                            </span>
                        {/each}
                    </span>
                    <span class="block truncate px-2.5 py-2">{presetName}</span>
                </button>
            {/each}
        </div>
    </div>
{/each}

{#if userid}
    <form class="border-t border-line pt-4" on:submit|preventDefault={() => run(saveNew)}>
        <label class="label" for="new-preset">Save these colors as a new preset</label>
        <div class="mt-2 flex gap-2">
            <input id="new-preset" type="text" class="field" placeholder="Name" maxlength="100" bind:value={newName}>
            <button type="submit" class="btn" disabled={busy || !newName.trim()}>Save</button>
        </div>
    </form>
    <form on:submit|preventDefault={() => run(loadCode)}>
        <label class="label" for="preset-code">Load a preset someone shared</label>
        <div class="mt-2 flex gap-2">
            <input id="preset-code" type="text" class="field uppercase placeholder:normal-case" placeholder="Code" autocomplete="off" bind:value={code}>
            <button type="submit" class="btn" disabled={busy || !code.trim()}>Load</button>
        </div>
    </form>
{:else}
    <p class="border-t border-line pt-4 text-sm text-muted">
        <a href="/auth/login/discord" data-sveltekit-reload class="text-fg underline">Log in with Discord</a>
        to save your own presets and load shared ones.
    </p>
{/if}
