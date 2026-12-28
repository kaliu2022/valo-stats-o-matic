<script lang="ts">
    import LogoUpload from '../LogoUpload.svelte';
    import { logos } from '../../stores/Logos';

    export let leftName: string;
    export let rightName: string;

    const setLogo = (key: keyof App.Logos) => (logo: string | undefined) =>
        logos.update((current) => ({ ...current, [key]: logo }));
</script>

<div class="grid grid-cols-2 gap-x-3 gap-y-5">
    <div class="flex flex-col gap-3">
        <h3 class="label">Left team</h3>
        <label class="text-sm text-muted">
            Name
            <input type="text" class="field mt-1.5" maxlength="5" bind:value={leftName}>
        </label>
        <LogoUpload label="Logo" logo={$logos.left} onchange={setLogo('left')} />
    </div>
    <div class="flex flex-col gap-3">
        <h3 class="label">Right team</h3>
        <label class="text-sm text-muted">
            Name
            <input type="text" class="field mt-1.5" maxlength="5" bind:value={rightName}>
        </label>
        <LogoUpload label="Logo" logo={$logos.right} onchange={setLogo('right')} />
    </div>

    <h3 class="label col-span-2 border-t border-line pt-5">Event</h3>
    <LogoUpload label="Event logo" logo={$logos.event} onchange={setLogo('event')} />
    <LogoUpload label="Sponsor logo" logo={$logos.sponsor} onchange={setLogo('sponsor')} />
</div>

<p class="text-sm text-muted">Names can be up to 5 characters. Logos look best with a transparent background.</p>
