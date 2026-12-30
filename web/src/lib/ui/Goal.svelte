<script lang="ts">
  import { enhance, type SubmitFunction } from '$app/forms';
  import { onMount } from 'svelte';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Check from '@lucide/svelte/icons/check';
  import Target from '@lucide/svelte/icons/target';
  import X from '@lucide/svelte/icons/x';
  import type { calendar as week } from '../study';
  let {
    calendar,
    goal,
    choices,
    message
  }: {
    calendar: ReturnType<typeof week>;
    goal: number;
    choices: number[];
    message?: string;
  } = $props();
  let dialog: HTMLDialogElement;
  let selected = $derived(goal);
  let ready = $state(false);
  let saving = $state(false);
  let warning = $state('');

  onMount(() => {
    ready = true;
  });

  const save: SubmitFunction = ({ cancel }) => {
    if (saving) return cancel();
    saving = true;
    warning = '';
    return async ({ result, update }) => {
      try {
        if (result.type !== 'success') {
          warning = 'Chưa lưu được mục tiêu. Hãy thử lại.';
          return;
        }
        dialog.close();
        await update({ reset: false });
      } finally {
        saving = false;
      }
    };
  };
</script>

<section class="panel daily">
  <div class="between">
    <h3>Mục tiêu hôm nay</h3>
    {#if ready}
      <button
        disabled={saving}
        class="edit"
        aria-label="Đổi mục tiêu"
        onclick={() => {
          selected = goal;
          warning = '';
          dialog.showModal();
        }}
      >
        <Pencil size={16} />
      </button>
    {:else}
      <details class="fallback">
        <summary class="edit" aria-label="Đổi mục tiêu"><Pencil size={16} /></summary>
        <form class="panel" method="post">
          <label>
            Mục tiêu mỗi ngày
            <select class="field" name="goal">
              {#each choices as n}<option value={n} selected={n === goal}>{n} câu</option>{/each}
            </select>
          </label>
          <button class="btn">Lưu mục tiêu</button>
        </form>
      </details>
    {/if}
  </div>
  {#if message}<p role="alert">{message}</p>{/if}
  <div class="metric" aria-live="polite">
    <div class="ring">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" stroke="#eeecff" fill="none" stroke-width="8" />
        <circle
          cx="40"
          cy="40"
          r="34"
          transform="rotate(-90 40 40)"
          stroke="#735aff"
          fill="none"
          stroke-width="8"
          stroke-linecap="round"
          pathLength="100"
          stroke-dasharray={Math.min((calendar.total / goal) * 100, 100) + ' 100'}
        />
      </svg>
      <Target size={36} color="#7256ed" strokeWidth={2.25} />
    </div>
    <div>
      <strong>{calendar.total} <span>/ {goal}</span></strong>
      <p>{calendar.total >= goal ? 'Đã đạt mục tiêu!' : 'câu đã trả lời'}</p>
    </div>
  </div>
  <div class="days">
    {#each calendar.days as day}
      <div
        class={{ today: day.today, achieved: day.total > 0 }}
        title={day.date + ' · ' + day.total + ' câu'}
      >
        {day.label}
        <span>
          {#if day.total}<Check size={15} strokeWidth={3} />{:else}<i></i>{/if}
        </span>
      </div>
    {/each}
  </div>
</section>
<dialog bind:this={dialog} aria-label="Mục tiêu mỗi ngày">
  <form method="post" {@attach enhance(save)}>
    <input type="hidden" name="goal" value={selected} />
    <div class="between">
      <h2>Mục tiêu mỗi ngày</h2>
      <button type="button" class="icon" aria-label="Đóng" onclick={() => dialog.close()}>
        <X size={18} />
      </button>
    </div>
    <p class="sub">Bạn muốn trả lời bao nhiêu câu mỗi ngày?</p>
    <div class="chips">
      {#each choices as n}<button
          type="button"
          class="chip"
          aria-pressed={selected === n}
          onclick={() => (selected = n)}
        >
          {n} câu
        </button>{/each}
    </div>
    {#if warning}<p class="warning" role="alert">{warning}</p>{/if}
    <button class="btn" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu mục tiêu'}</button>
  </form>
</dialog>

<style>
  .fallback {
    position: relative;
  }
  .fallback form {
    position: absolute;
    z-index: 1;
    top: 100%;
    right: 0;
    width: 215px;
    padding: 16px;
  }
  .fallback .field {
    margin: 8px 0 14px;
  }
  .warning {
    margin-bottom: 12px;
  }

  .daily {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 20px 23px 24px;
  }
  .edit {
    display: grid;
    place-items: center;
    color: var(--sub);
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: #f6f7fb;
  }
  .edit:hover {
    background: var(--accent);
    color: var(--primary);
  }
  .metric {
    display: flex;
    gap: 21px;
    align-items: center;
    justify-content: center;
    margin: 15px 0 19px;
  }
  .ring {
    width: 85px;
    position: relative;
    display: grid;
    place-items: center;
  }
  .ring svg {
    width: 100%;
  }
  .ring circle {
    transition: stroke-dasharray 0.5s ease-out;
  }
  .ring :global(svg:nth-child(2)) {
    position: absolute;
  }
  strong {
    font: 900 33px/1.2 var(--display);
  }
  strong span {
    font-size: 25px;
    color: var(--sub);
  }
  p {
    font-size: 13px;
    color: var(--sub);
  }
  .days {
    display: flex;
    justify-content: space-between;
    padding-top: 17px;
    border-top: 1px solid var(--edge);
  }
  .days > div {
    display: grid;
    gap: 7px;
    justify-items: center;
    color: #777e96;
    font-weight: 500;
    font-size: 12px;
  }
  .days span {
    border-radius: 50%;
    width: 26px;
    height: 26px;
    background: #f2f3f9;
    display: grid;
    place-items: center;
  }
  .days .today {
    color: #5942dc;
    font-weight: 700;
  }
  .today span {
    background: #efedff;
    outline: 2px solid #705aef;
    outline-offset: -2px;
  }
  .today i {
    width: 7px;
    height: 7px;
    border-radius: 10px;
    background: #7962ea;
  }
  .achieved span {
    background: #6451e4;
    color: white;
  }
  @media (max-width: 650px) {
    .daily {
      padding: 16px 18px;
    }
    .metric {
      margin: 5px 0 12px;
      justify-content: start;
      gap: 10px;
    }
    .ring {
      width: 53px;
    }
    .ring :global(svg:nth-child(2)) {
      width: 25px;
    }
    .metric > div + div {
      display: flex;
      gap: 12px;
      align-items: baseline;
    }
    strong,
    strong span {
      font-size: 22px;
    }
    .days {
      padding-top: 10px;
    }
    .days > div {
      gap: 3px;
    }
  }
</style>
