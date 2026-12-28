<script lang="ts">
    export let label: string;
    export let logo: string | undefined;
    export let onchange: (logo: string | undefined) => void;
    export let onerror: (message: string) => void;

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
            onerror(`"${file.name}" is not an image that can be used as a logo.`);
        } finally {
            // Allows picking the same file again
            input.value = '';
        }
    }
</script>

<div class="mx-2 py-1 text-sm text-white">
    <div class="mb-1">{label}</div>
    <div class="flex items-center gap-2">
        <label class="flex h-12 w-20 cursor-pointer items-center justify-center rounded-lg bg-slate-800 p-1 hover:bg-slate-700 focus-within:ring-2 focus-within:ring-blue-500">
            {#if logo}
                <img src={logo} alt="{label} preview" class="h-full w-full object-contain">
            {:else}
                Upload
            {/if}
            <input type="file" accept="image/*" class="sr-only" aria-label={label} on:change={pick}>
        </label>
        {#if logo}
            <button type="button" class="hover:underline" aria-label="Remove {label}" on:click={() => onchange(undefined)}>
                Remove
            </button>
        {/if}
    </div>
</div>
