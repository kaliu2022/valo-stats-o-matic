<script lang="ts">
  import Icon from "../Icon.svelte";
  import Stats from "../Stats.svelte";
  import Switch from "../Switch.svelte";
  import { layers } from "../../stores/Layers";

  export let output: App.Output;
  export let status: "loggedout" | "empty" | "changed" | "sending" | "sent";
  // Undefined if nobody is logged in
  export let outputUrl: string | undefined;
  export let onsend: () => void;
  export let onswapsides: () => void;
  export let onswapcolors: () => void;

  const STATUS = {
    loggedout: "Log in to output to OBS/vMix",
    empty: "Nothing sent yet",
    changed: "Changes not sent",
    sending: "Sending…",
    sent: "Output is up to date",
  };
</script>

<div class="flex flex-wrap items-center justify-between gap-3">
  <h2 class="heading">Preview</h2>
  <p class="flex items-center gap-2 text-sm" role="status">
    <span
      class="h-2 w-2 rounded-full {status === 'sent'
        ? 'bg-live'
        : status === 'changed'
          ? 'bg-accent'
          : 'bg-muted'}"
    ></span>
    {STATUS[status]}
  </p>
</div>

<!-- Checkered like in an image editor, since parts of the scoreboard are see-through -->
<div class="stage mx-auto w-full rounded border border-line p-3 lg:p-5">
  <Stats
    playerData={output.current_match}
    colors={output.current_preset}
    logos={output.current_match.logos}
  />
</div>

<div class="card flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
  <h3 class="label">Show</h3>
  <Switch label="Team Logos" bind:checked={$layers.teamLogos} />
  <Switch label="Event Logo" bind:checked={$layers.event} />
  <Switch label="Sponsor" bind:checked={$layers.sponsor} />
  <Switch label="Map Picture" bind:checked={$layers.map} />
</div>

<div class="flex flex-wrap gap-2">
  <button type="button" class="btn" on:click={onswapsides}>
    <Icon name="swap" size={16} />Swap Sides
  </button>
  <button type="button" class="btn" on:click={onswapcolors}>
    <Icon name="colors" size={16} />Swap Colors
  </button>

  <div class="flex flex-1 flex-wrap justify-end gap-2">
    {#if outputUrl}
      <a href={outputUrl} target="_blank" class="btn">
        <Icon name="open" size={16} />Open Output
      </a>
      <button
        type="button"
        class="btn btn-primary px-6"
        disabled={status === "sending"}
        on:click={onsend}
      >
        <Icon name="send" size={16} />Send to Output
      </button>
    {:else}
      <a
        href="/auth/login/discord"
        data-sveltekit-reload
        class="btn btn-primary px-6"
      >
        <Icon name="login" size={16} />Log in with Discord
      </a>
    {/if}
  </div>
</div>

<style>
  .stage {
    /* As wide as possible while the controls below it still fit in the window */
    max-width: max(480px, calc((100dvh - 330px) * 1253 / 711));
    background: repeating-conic-gradient(#141b23 0 25%, #0e141a 0 50%) 0 0 /
      24px 24px;
  }
</style>
