<script lang="ts">
    import Icon from './Icon.svelte';
    import { toast } from '../stores/Toast';
</script>

<!-- Always on the page, since screen readers only announce changes to something that was already there -->
<div aria-live="polite" class="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-center">
    {#if $toast}
        <div
            class="card pointer-events-auto flex max-w-md items-start gap-3 border-l-4 bg-raised p-3 text-sm shadow-xl
            {$toast.kind === 'error' ? 'border-l-accent' : 'border-l-live'}"
        >
            <p class="min-w-0 break-words">{$toast.message}</p>
            <button type="button" class="text-muted hover:text-fg" aria-label="Dismiss" on:click={() => toast.set(null)}>
                <Icon name="close" />
            </button>
        </div>
    {/if}
</div>
