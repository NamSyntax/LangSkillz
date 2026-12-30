<script lang="ts">
  import Companion from './Companion.svelte';
</script>

<div class="space" aria-hidden="true">
  <svg viewBox="0 0 420 272" fill="none">
    <ellipse
      cx="230"
      cy="273"
      rx="302"
      ry="138"
      stroke="#fff"
      stroke-opacity=".2"
      transform="rotate(-23 230 273)"
    />
    <ellipse
      cx="226"
      cy="57"
      rx="263"
      ry="116"
      stroke="#fff"
      stroke-opacity=".2"
      stroke-dasharray="5 9"
      transform="rotate(-32 226 57)"
    />
    <g transform="translate(346 199) rotate(-26)">
      <circle r="34" fill="#ff96be" />
      <path d="M-33-5Q-4 0 28-18A34 34 0 0 1-33-5Z" fill="#f678ab" />
      <path d="M-24-13Q-16-26-1-27" stroke="#ffbcda" stroke-width="6" stroke-linecap="round" />
      <path d="M-33-6c-68 6 6 32 79 16q29-11-12-16" stroke="#ffce89" stroke-width="6" />
    </g>
    <g transform="translate(104 50) rotate(24)">
      <circle r="21" fill="#68dffa" />
      <path d="M-21-2Q3 9 21-4M-15 11Q0 17 15 11" stroke="#49c2f4" stroke-width="5" />
    </g>
    {#each [[39, 118, 1], [343, 52, 1], [152, 224, 1.15], [76, 177, 0.6], [289, 25, 0.53], [395, 137, 0.8], [234, 240, 0.6], [123, 89, 0.52]] as [x, y, z], i}
      <path
        class="twinkle"
        style:animation-delay={-i * 0.4 + 's'}
        fill={i % 3 ? '#ffe57b' : '#fff'}
        transform="translate({x} {y}) scale({z})"
        d="M0-13Q2-2 12 0 2 2 0 13-2 2-12 0-2-2 0-13Z"
      />
    {/each}
    {#each Array(24) as _, i}
      <circle
        cx={(i * 189.7 + 50) % 414}
        cy={(i * 53.6 + 7) % 261}
        r={i % 4 ? 1.6 : 3}
        fill="#fff"
        opacity=".6"
      />
    {/each}
    <path
      d="m340 81 41-19M58 227l40-20M33 236l15-5"
      stroke="#fff"
      stroke-width="3"
      stroke-linecap="round"
      opacity=".45"
    />
  </svg>
  <div class="rocket"><Companion mood="fly" /></div>
</div>

<style>
  .space {
    width: 100%;
    aspect-ratio: 420/272;
    position: relative;
    pointer-events: none;
  }
  svg {
    width: 100%;
    overflow: visible;
    display: block;
  }
  .rocket {
    position: absolute;
    width: 66%;
    left: 19%;
    top: 9%;
    filter: drop-shadow(0 11px 7px #21156636);
  }
  .twinkle {
    animation: twinkle 3s ease-in-out infinite;
  }
  @keyframes twinkle {
    50% {
      opacity: 0.25;
    }
  }
</style>
