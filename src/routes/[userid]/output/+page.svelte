<script lang='ts'>
   import { onMount } from "svelte";
   import Stats from "../../../components/Stats.svelte";
   export let data;

   // Reload whenever the user pushes a new match or preset
   onMount(() => {
       if (!data.outputUserId) return;

       const channel = data.supabase
           .channel(`user:${data.outputUserId}`)
           .on(
               'postgres_changes',
               {
                   event: 'UPDATE',
                   schema: 'stats',
                   table: 'users',
                   filter: `user_id=eq.${data.outputUserId}`
               },
               () => window.location.reload()
           )
           .subscribe();

       return () => {
           data.supabase.removeChannel(channel);
       };
   });
</script>

<!-- No background, so that OBS shows whatever is behind this source -->
<div class="flex h-screen items-center justify-center overflow-hidden">
   {#if data.match && data.preset}
       <!-- As large as fits in the window with a small margin: 1846 x 1048 on a 1920 x 1080 canvas -->
       <div style="width: min(97vw, 97vh * 1253 / 711)">
           <Stats 
               playerData={data.match}
               colors={data.preset}
               logos={data.match.logos}
           />
       </div>
   {:else if data.loadFailed}
       <p>Could not load this output, please refresh the page.</p>
   {:else}
       <p>No output found. Click "Send to output" on the scoreboard page first.</p>
   {/if}
</div>
