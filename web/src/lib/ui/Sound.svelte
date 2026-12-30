<script lang="ts">
  import Volume2 from '@lucide/svelte/icons/volume-2';
  import VolumeX from '@lucide/svelte/icons/volume-x';
  import { onMount } from 'svelte';
  let enabled = $state(true);
  let ctx: AudioContext | undefined;
  onMount(() => {
    try {
      enabled = localStorage.getItem('learn:sound') !== 'off';
    } catch {
      enabled = false;
    }
    return () => {
      void ctx?.close();
    };
  });
  export function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') void ctx.resume().catch(() => (enabled = false));
    } catch {
      enabled = false;
    }
  }
  // Short synthesized UI blips and a rubbery downward sweep.
  export function play(ok: boolean) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime,
      src = ctx.createOscillator(),
      gain = ctx.createGain();
    src.frequency.setValueAtTime(ok ? 525 : 270, t);
    src.frequency.exponentialRampToValueAtTime(ok ? 1050 : 116, t + 0.14);
    src.type = ok ? 'sine' : 'triangle';
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.27);
    src.connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.3);
  }
  function toggle() {
    enabled = !enabled;
    try {
      localStorage.setItem('learn:sound', enabled ? 'on' : 'off');
    } catch {
      // Keep this preference in memory when site storage is blocked.
    }
    unlock();
    play(true);
  }
</script>

<button
  type="button"
  class="icon"
  aria-label={enabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
  title={enabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
  onclick={toggle}
>
  {#if enabled}<Volume2 size={20} />{:else}<VolumeX size={20} />{/if}
</button>
