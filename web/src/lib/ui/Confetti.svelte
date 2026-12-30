<script lang="ts">
  const palette = ['#7665ff', '#52d2b5', '#ffb846', '#ff7592', '#62baf4', '#fbd462'];
  const pieces = Array.from({ length: 56 }, (_, i) => {
    const angle = i * 2.4;
    const distance = 17 + ((i * 17) % 31);
    return {
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance * 0.5 - 18,
      color: palette[i % palette.length],
      delay: (i * 51) % 200,
      turn: 180 + ((i * 93) % 620),
      duration: 900 + ((i * 41) % 720)
    };
  });
</script>

<div class="burst" aria-hidden="true">
  {#each pieces as p}
    <i
      style="--dx:{p.dx}vmin;--dy:{p.dy}vmin;--turn:{p.turn}deg;background:{p.color};animation-delay:{p.delay}ms;animation-duration:{p.duration}ms"
    ></i>
  {/each}
</div>

<style>
  .burst {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 6;
    overflow: hidden;
  }
  i {
    position: absolute;
    left: 50%;
    top: 55%;
    width: 9px;
    height: 15px;
    border-radius: 3px;
    animation: burst 1.3s both;
  }
  i:nth-child(3n) {
    border-radius: 100%;
    height: 9px;
  }
  i:nth-child(4n) {
    width: 6px;
  }
  @keyframes burst {
    0% {
      opacity: 0;
      transform: scale(0.25);
    }
    5% {
      opacity: 1;
    }
    40% {
      transform: translate(calc(var(--dx) * 0.85), var(--dy)) rotate(var(--turn));
      animation-timing-function: ease-in;
    }
    60% {
      opacity: 0.95;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), calc(var(--dy) + 44vmin)) rotate(calc(var(--turn) * 2));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .burst {
      display: none;
    }
  }
</style>
