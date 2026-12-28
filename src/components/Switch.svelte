<script lang="ts">
    export let label: string;
    export let checked: boolean;
</script>

<button
    type="button"
    role="switch"
    aria-checked={checked}
    class="inline-flex items-center gap-2 rounded text-sm {checked ? 'text-fg' : 'text-muted'}"
    on:click={() => (checked = !checked)}
>
    <span class="flex h-5 w-9 items-center rounded-full p-0.5 transition-colors {checked ? 'bg-live' : 'bg-line'}">
        <span class="h-4 w-4 rounded-full transition-transform {checked ? 'translate-x-4 bg-canvas' : 'bg-muted'}"></span>
    </span>
    {label}
</button>
