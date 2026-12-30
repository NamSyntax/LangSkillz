<script lang="ts">
  let { mood = 'idle' }: { mood?: 'idle' | 'yes' | 'no' | 'fly' | 'wave' } = $props();
  const id = $props.id();
</script>

<svg class="buddy {mood}" viewBox="0 0 300 250" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="{id}shell" x1="0" y1="0" x2=".4" y2="1">
      <stop stop-color="#fff" /><stop offset=".62" stop-color="#f7f8ff" /><stop
        offset="1"
        stop-color="#c2c7fb"
      />
    </linearGradient>
    <linearGradient id="{id}glass" x1=".3" y1="0" x2=".4" y2="1">
      <stop stop-color="#80e5fc" /><stop offset=".7" stop-color="#6571e7" /><stop
        offset="1"
        stop-color="#513a9b"
      />
    </linearGradient>
    <linearGradient id="{id}fire" x1=".2" x2=".9" y1="1" y2="0">
      <stop stop-color="#ff7871" /><stop offset="1" stop-color="#ffd844" />
    </linearGradient>
  </defs>
  {#snippet spark(x: number, y: number, size: number, color: string)}
    <path
      transform="translate({x} {y}) scale({size})"
      fill={color}
      d="M0-13Q1 0 12 0 1 1 0 13-1 1-12 0-1-1 0-13Z"
    />
  {/snippet}
  {#if mood === 'yes' || mood === 'wave'}
    {@render spark(35, 90, 1.2, '#ffb627')}{@render spark(273, 133, 1.5, '#ffcf53')}{@render spark(
      244,
      20,
      0.8,
      '#978aff'
    )}
  {/if}
  <g class="pilot" stroke="#312970" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">
    {#if mood === 'fly'}
      <g class="engine">
        <path
          d="M73 175C43 169 27 192 4 196l18 4-14 21 21-6-4 14c26-3 54-13 64-34"
          fill="url(#{id}fire)"
          stroke="none"
        />
        <path d="M90 177c-33 0-32 19-55 27 27 2 39-1 55-13" fill="#fff4ab" stroke="none" />
      </g>
      <path d="M87 195 60 184l6-16-20-15Q83 139 108 157" fill="#ff6985" />
      <path d="m88 162-33 12 13 34 34-13" fill="#8393f7" />
      <path d="m66 171 13 33" stroke="#4f4aaf" />
      <path d="M75 163c44-44 127-85 209-57-8 59-80 119-182 107z" fill="url(#{id}shell)" />
      <path d="M100 201q132 0 176-90c-16 58-100 111-173 101z" fill="#adb7f7" stroke="none" />
      <path d="M223 98q33-3 61 8-4 29-29 54-1-33-32-62Z" fill="#ff7086" />
      <path d="M243 105q20 1 31 6" stroke="#ffa99b" stroke-width="7" />
      <circle cx="207" cy="158" r="22" fill="#9187e9" />
      <circle cx="207" cy="158" r="15.5" fill="#63deff" />
      <path d="M197 158q2-8 10-10" stroke="#ebffff" />
      <path d="m141 191-22 39-42 6 20-36q15-10 44-9Z" fill="#ff688a" />
      <path d="M132 195q-22 5-34 27" stroke="#ffb098" />
    {:else}
      <path d="M101 149Q48 210 92 226l109-3q35-42-20-77" fill="url(#{id}shell)" />
      <path d="M114 205h58v22h-58z" fill="#b8b6fe" />
      <circle cx="142" cy="213" r="5" fill="#f6ab42" stroke="none" />
    {/if}
    <g class="head" transform="rotate(-10 144 103)">
      <path d="M206 59l22-36" stroke-width="6" /><circle cx="229" cy="20" r="9" fill="#ffd254" />
      <path d="M62 88c-31-5-30 56 0 49m161-49c36-3 34 56 0 49" fill="#a896ff" />
      <path
        d="M55 103C55 44 96 18 143 18c53 0 89 35 89 86 0 48-29 76-89 76-56 0-88-22-88-77Z"
        fill="url(#{id}shell)"
      />
      <path
        d="M72 107c0-49 29-70 71-70 44 0 72 25 72 70 0 40-28 57-72 57-49 0-71-19-71-57Z"
        fill="url(#{id}glass)"
      />
      <path
        d="M88 99q-4-20 0-37 4-16 32 4 22-8 46 0 25-21 30-8 5 13 3 41 9 12 4 32-12 29-61 29-50-1-59-29-4-19 5-32Z"
        fill="#fff9ef"
        stroke-width="3.4"
      />
      <path d="M89 95c-4-40-1-51 32-27q-5 24-32 27" stroke="none" fill="#ffb75c" />
      <path d="M95 79q-3-25 13-8Zm82-8q18-19 15 9Z" stroke="none" fill="#ff9fa9" />
      <path d="M135 64v9m12-10v12m12-11v6" stroke="#ffbf67" stroke-width="6" />
      <ellipse cx="105" cy="123" rx="11" ry="6" fill="#ffabc2" stroke="none" />
      <ellipse cx="184" cy="123" rx="11" ry="6" fill="#ffabc2" stroke="none" />
      {#if mood === 'yes'}
        <path d="M104 111q9-17 18 0m43 0q9-17 18 0" stroke-width="6" />
        <path d="M128 122h32q-2 19-16 19t-16-19Z" fill="#fc8a9a" />
      {:else if mood === 'no'}
        <path d="m107 100 13 7-14 6m76-13-13 7 14 6" stroke-width="6" />
        <ellipse cx="144" cy="130" rx="7" ry="9" fill="#ff9aaa" />
      {:else}
        <g class="eyes" fill="#282358" stroke="none">
          <ellipse cx="114" cy="107" rx="7.4" ry="10.5" />
          <ellipse cx="173" cy="107" rx="7.4" ry="10.5" />
          <circle cx="116" cy="103" r="3" fill="white" /><circle
            cx="175"
            cy="103"
            r="3"
            fill="white"
          />
        </g>
        <path d="M132 121q12 5 24 0-2 15-12 15t-12-15Z" fill="#ff96a6" stroke-width="3.3" />
      {/if}
      <path d="M139 114q5-4 10 0l-5 4z" fill="#312970" stroke-width="2" />
      <path d="M83 55q12-14 28-18" stroke="white" stroke-width="8" />
      <path d="M183 51q14 8 18 17" stroke="#c5faff" stroke-width="5" />
    </g>
    <g class="paw">
      <path d="M90 153Q65 149 50 122l-24 21q7 32 56 43" fill="url(#{id}shell)" />
      <path d="m28 149-7-9 28-21 10 12Z" fill="#9389fd" />
      <path
        d="M21 141Q5 128 12 120q-1-7 5-11 4-5 11 1l6 6q-2-11 5-10t11 15l-27 20Z"
        fill="#fff9ef"
      />
      <path d="M19 123q9 6 12-3m-8 5 6 5" stroke="#fba7ae" stroke-width="5" />
    </g>
    <path d="M140 163c8-17 31-10 35 3 2 16-8 26-26 27-11 0-18-15-9-30Z" fill="url(#{id}shell)" />
    <path d="m149 191-1-6m10 5-2-6" stroke-width="2.5" />
  </g>
  {#if mood === 'no'}
    <path d="M264 39q-9 17-9 21a10 10 0 0 0 20 0q0-5-11-21" fill="#52cafa" />
  {/if}
</svg>

<style>
  .buddy {
    width: 100%;
    height: auto;
    overflow: visible;
    display: block;
  }
  .pilot,
  .eyes,
  .engine,
  .paw {
    transform-box: fill-box;
    transform-origin: center;
  }
  .eyes {
    animation: blink 5s infinite;
  }
  .fly .pilot,
  .idle .pilot {
    animation: float 4s ease-in-out infinite;
  }
  .engine {
    animation: flare 0.38s ease-in-out infinite alternate;
    transform-origin: right;
  }
  .paw {
    transform-origin: 90% 85%;
    animation: wave 4s ease-in-out infinite;
  }
  .yes .pilot {
    animation: cheer 0.72s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .no .pilot {
    animation: shake 0.6s both;
  }
  @keyframes blink {
    0%,
    45%,
    50%,
    100% {
      transform: scaleY(1);
    }
    47%,
    48% {
      transform: scaleY(0.12);
    }
  }
  @keyframes float {
    50% {
      transform: translateY(-7px) rotate(2deg);
    }
  }
  @keyframes flare {
    to {
      transform: scale(0.77, 1.07);
    }
  }
  @keyframes wave {
    10%,
    24% {
      transform: rotate(-13deg);
    }
    17%,
    31% {
      transform: rotate(8deg);
    }
    0%,
    40%,
    100% {
      transform: rotate(0);
    }
  }
  @keyframes cheer {
    0% {
      transform: scale(0.8, 1);
    }
    15% {
      transform: scale(1.12, 0.8);
    }
    48% {
      transform: translateY(-18%) rotate(10deg);
    }
    72% {
      transform: scale(1.04, 0.94);
    }
    100% {
      transform: scale(1);
    }
  }
  @keyframes shake {
    20%,
    60% {
      transform: translateX(-6%) rotate(-8deg);
    }
    40%,
    80% {
      transform: translateX(6%) rotate(6deg);
    }
  }
</style>
