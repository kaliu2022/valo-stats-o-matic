<script lang="ts">
    import Icon from './Icon.svelte';
    import { notify } from '../stores/Toast';

    export let label: string;
    export let logo: string | undefined;
    export let onchange: (logo: string | undefined) => void;

    const MAX_SIZE = 400;

    // Shrinks the image, since it is stored in the match that gets sent to the output page
    async function shrink(file: File): Promise<string> {
        const url = URL.createObjectURL(file);
        try {
            const image = new Image();
            image.src = url;
            await image.decode();

            const scale = Math.min(1, MAX_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

            const context = canvas.getContext('2d');
            if (!context) throw new Error('Canvas is not available');
            context.imageSmoothingQuality = 'high';
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            return canvas.toDataURL('image/webp', 0.9);
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    async function pick(event: Event & { currentTarget: HTMLInputElement }) {
        const input = event.currentTarget;
        const file = input.files?.[0];
        if (!file) return;

        try {
            onchange(await shrink(file));
        } catch (error) {
            console.error('Could not read the logo:', error);
            notify('error', `"${file.name}" is not an image that can be used as a logo.`);
        } finally {
            // Allows picking the same file again
            input.value = '';
        }
    }
</script>

<div class="text-sm">
    <div class="mb-1.5 flex h-5 items-center justify-between gap-2">
        <span class="truncate text-muted">{label}</span>
        {#if logo}
            <button type="button" class="text-muted hover:text-accent" aria-label="Remove {label}" on:click={() => onchange(undefined)}>
                <Icon name="trash" size={16} />
            </button>
        {/if}
    </div>
    <label
        class="flex h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded border bg-raised p-3 text-muted transition-colors focus-within:border-accent hover:border-muted hover:text-fg
        {logo ? 'border-line' : 'border-dashed border-line'}"
    >
        {#if logo}
            <img src={logo} alt="{label} preview" class="h-full w-full object-contain">
        {:else}
            <Icon name="upload" size={20} />
            Upload
        {/if}
        <input type="file" accept="image/*" class="sr-only" aria-label={label} on:change={pick}>
    </label>
</div>
