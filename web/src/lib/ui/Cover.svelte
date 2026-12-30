<script lang="ts">
  let { art }: { art: string } = $props();
  const colors: Record<string, string[]> = {
    jacket: ['#dedbff', '#b8adff', '#8162ea'],
    math: ['#ffe8c7', '#ffc48d', '#f59851'],
    science: ['#c7f6e9', '#73debe', '#18b793'],
    earth: ['#cbecff', '#99d3ff', '#5da1ff'],
    books: ['#ffdaec', '#fcacd0', '#f06ca6'],
    code: ['#d8e2ff', '#a2c2fd', '#638aef']
  };
  let palette = $derived(colors[art] ?? colors.jacket);
</script>

<div class="cover" style="--a:{palette[0]};--b:{palette[1]};--c:{palette[2]}" aria-hidden="true">
  <svg viewBox="0 0 300 150" fill="none">
    <ellipse
      cx="158"
      cy="76"
      rx="108"
      ry="58"
      transform="rotate(-13 158 76)"
      stroke="white"
      stroke-width="1.8"
      stroke-opacity=".65"
      stroke-dasharray="5 7"
    />
    <g fill="white">
      {#each [[62, 42, 0.95], [228, 107, 1], [50, 117, 0.6], [242, 38, 0.58]] as [x, y, k]}
        <path
          transform="translate({x} {y}) scale({k})"
          d="M0-12Q1-1 11 0 1 1 0 12-1 1-11 0-1-1 0-12"
        />
      {/each}
    </g>
    <g stroke="var(--c)" stroke-width="3" stroke-linecap="round" opacity=".68">
      <path d="M81 95h10m-5-5v10m123-69h10m-5-5v10" />
      <circle cx="250" cy="75" r="4" /><circle cx="103" cy="23" r="2" />
    </g>
    <ellipse cx="151" cy="132" rx="58" ry="6" fill="var(--c)" opacity=".22" />
    <g class="object" stroke-linecap="round" stroke-linejoin="round">
      {#if art === 'math'}
        <g transform="rotate(12 151 73)">
          <rect x="112" y="22" rx="13" width="76" height="108" fill="#cf5346" />
          <rect
            x="108"
            y="18"
            rx="13"
            width="76"
            height="104"
            fill="#ff7862"
            stroke="#e8674d"
            stroke-width="2.5"
          />
          <rect x="117" y="29" width="58" height="26" rx="6" fill="#533e6f" />
          <path d="m125 49 10-15m-4 15 10-15" stroke="#85719d" stroke-width="3" />
          <path stroke="#fff" stroke-width="3" d="m157 37h13v5h-13v6h13" />
          {#each [0, 1, 2] as r}{#each [0, 1, 2] as c}
              <rect
                x={117 + c * 20}
                y={63 + r * 18}
                width="16"
                height="13"
                rx="4"
                fill={c === 2 ? '#ffd367' : '#fff6e4'}
              />
            {/each}{/each}
        </g>
        <g transform="rotate(-12 200 92)">
          <rect x="176" y="72" width="43" height="43" rx="10" fill="#6852cb" />
          <rect x="176" y="68" width="43" height="42" rx="10" fill="#9672fb" />
          <path d="M189 89h17m-9-9v18" stroke="white" stroke-width="6" />
        </g>
        <path d="M89 40l12 14m-13-1 14-12" stroke="#ffa538" stroke-width="6" />
      {:else if art === 'science'}
        <g transform="rotate(13 146 74)">
          <path
            d="M130 30v33l-29 45q-7 15 11 17h74q14-3 7-17l-31-45V30z"
            fill="#edffff"
            stroke="#62c2c2"
            stroke-width="3"
          />
          <path d="M125 79q9-3 21 2t19-2l22 31q3 8-4 8h-70q-8 0-4-8z" fill="#0cc8ae" />
          <path d="M120 91q22 13 53-2l14 21q3 8-4 8h-70q-8 0-4-8z" fill="#129cae" />
          <path d="m130 83-15 25" stroke="#fff" stroke-width="5" />
          <rect
            x="122"
            y="22"
            width="48"
            height="13"
            rx="6.5"
            fill="#fff"
            stroke="#62c2c2"
            stroke-width="3"
          />
          <circle cx="140" cy="104" r="5" fill="#77fbd1" />
          <circle cx="153" cy="89" r="4" fill="#77fbd1" />
        </g>
        <g transform="rotate(-14 195 77)">
          <rect
            x="181"
            y="59"
            width="27"
            height="67"
            rx="13"
            fill="#fff"
            stroke="#7992d7"
            stroke-width="2.5"
          />
          <path d="M186 85h17v27a8.5 8.5 0 0 1-17 0z" fill="#a570fd" />
          <rect x="176" y="53" width="37" height="10" rx="5" fill="#8472ef" />
        </g>
        <circle cx="99" cy="60" r="10" fill="#4adbc3" /><circle
          cx="106"
          cy="40"
          r="6"
          fill="#1aacb1"
        />
        <circle cx="175" cy="15" r="7" fill="#fff" />
      {:else if art === 'earth'}
        <g transform="rotate(15 150 70)" stroke-width="5">
          <path d="M150 9a60 60 0 1 1 0 120M150 10v10m0 95v14" stroke="#5660b4" />
          <circle cx="150" cy="68" r="47" fill="#549afa" />
          <path
            d="M109 46q17-22 36-24l14 14-8 13-16 1-7 14-14-5zm82 0q17 30-9 56l-7-18-19-3-3-24 21-10 1-17zm-87 25 22-5 20 17-13 28Q111 99 104 71"
            fill="#58e3ac"
          />
        </g>
        <path d="M150 130h20l-2 6h-56v-6h18l10-13z" fill="#6051cc" />
      {:else if art === 'code'}
        <rect x="89" y="29" width="122" height="90" fill="#4d54a9" rx="10" />
        <rect x="96" y="36" width="108" height="72" fill="#232e60" rx="5" />
        <path d="m128 56-16 16 16 16m44 0 16-16-16-16" stroke="#62f6ca" stroke-width="7" />
        <path d="m158 48-15 47" stroke="#ffa977" stroke-width="7" />
        <path d="M76 112h148q0 14-14 14H90q-14 0-14-14Z" fill="#8599eb" />
        <path d="M132 112h36l-4 5h-28z" fill="#dee3ff" />
      {:else if art === 'books'}
        {#each ['#735adb', '#ff789a', '#ffb94c'] as c, i}
          <g transform="translate({94 + 7 * i} {100 - i * 30}) rotate({i === 1 ? 6 : -4} 50 8)">
            <path d="M106-9H13Q-5-8-5 10t18 15h96" fill={c} />
            <path d="M103-3H13Q1-3 1 9t12 10h90z" fill="#fff5da" />
            <path d="M24 7h78M62 12h28" stroke="#dabfa2" stroke-width="2" />
          </g>
        {/each}
        <path d="M165 32h16v35l-8-8-8 8Z" fill="#8d4ad8" />
      {:else}
        <g transform="rotate(-12 129 65)">
          <rect x="85" y="22" width="104" height="77" rx="24" fill="#6048d0" />
          <path d="M94 76v39l43-35z" fill="#6048d0" />
          <rect x="85" y="17" width="104" height="76" rx="24" fill="#8465f6" />
          <path d="M93 73v34l38-29Z" fill="#8465f6" />
          <path d="m111 74 16-38h6l15 38m-31-12h25" stroke="white" stroke-width="8" />
        </g>
        <g transform="rotate(9 179 93)">
          <path d="m205 100 6 32-34-20" fill="#f39747" />
          <rect x="143" y="60" width="82" height="59" rx="21" fill="#f39747" />
          <rect x="143" y="54" width="82" height="59" rx="21" fill="#ffbf52" />
          <path d="M207 99v25l-22-19" fill="#ffbf52" />
          {#each [168, 184, 200] as x}<circle cx={x} cy="84" r="4.5" fill="white" />{/each}
        </g>
      {/if}
    </g>
  </svg>
</div>

<style>
  .cover {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    overflow: hidden;
    background:
      radial-gradient(
        ellipse 50% 110% at 0 116%,
        color-mix(in srgb, var(--b) 50%, transparent) 60%,
        transparent 61%
      ),
      radial-gradient(
        ellipse 48% 100% at 100% -18%,
        color-mix(in srgb, var(--b) 44%, transparent) 61%,
        transparent 62%
      ),
      var(--a);
  }
  svg {
    width: 100%;
    height: 100%;
    min-height: 0;
    max-height: 198px;
  }
  .object {
    transform-origin: 50% 60%;
    transition: transform 0.42s cubic-bezier(0.25, 1.5, 0.5, 1);
  }
  .cover:hover .object {
    transform: translateY(-5px) rotate(-5deg);
  }
</style>
