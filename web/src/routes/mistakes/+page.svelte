<script lang="ts">
  import type { PageProps } from './$types';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import CircleX from '@lucide/svelte/icons/circle-x';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import CalendarDays from '@lucide/svelte/icons/calendar-days';
  import BadgeCheck from '@lucide/svelte/icons/badge-check';
  import Companion from '../../lib/ui/Companion.svelte';
  import { dateLabel, due, lessonUrl } from '../../lib/study';
  let { data }: PageProps = $props();
  let selected = $state('');
  let courses = $derived(
    data.courses.filter((c) =>
      c.lessons.some((l) => data.mistakes.some((m) => m.lessonId === l.id))
    )
  );
  let list = $derived(
    data.mistakes
      .map((m) => ({
        ...m,
        lesson: courses.flatMap((c) => c.lessons).find((l) => l.id === m.lessonId)
      }))
      .filter(
        (m) =>
          !selected ||
          courses.find((c) => c.id === selected)?.lessons.some((l) => l.id === m.lessonId)
      )
  );
</script>

<svelte:head><title>Sổ lỗi sai · LearnSkillz</title></svelte:head>
<h1>Sổ lỗi sai</h1>
<p class="sub">Xem lại các câu chưa đúng gần đây và luyện thêm từng kỹ năng.</p>
{#if data.mistakes.length}
  <div class="chips">
    <button class="chip" aria-pressed={!selected} onclick={() => (selected = '')}>
      Tất cả ({data.mistakes.length})
    </button>
    {#each courses as c}<button
        class="chip"
        aria-pressed={c.id === selected}
        onclick={() => (selected = c.id)}
      >
        {c.title}
      </button>{/each}
  </div>
  {#each list as m (m)}
    <details class="panel">
      <summary>
        <span class="between">
          <span class="tag">{m.lesson?.title}</span><span class="muted">{dateLabel(m.at)}</span>
        </span>
        <span class="between question">{m.prompt} <ChevronDown size={19} /></span>
        <span class="journey">
          {#if m.recovery}
            <span class="solved">
              <BadgeCheck size={17} />
              {m.recovery === 'review' ? 'Tự giải đúng khi ôn' : 'Đã làm đúng câu thử lại'}
            </span>
          {/if}
          {#if m.lesson?.progress?.dueAt}
            <span>
              <CalendarDays size={16} />
              {due(m.lesson, data.now)
                ? 'Đến hạn ôn'
                : 'Ôn ngày ' + dateLabel(m.lesson.progress.dueAt)}
            </span>
          {/if}
        </span>
      </summary>
      <div class="solution">
        <p><CircleX color="#e46466" size={19} /> Bạn đã chọn <b>{m.given}</b></p>
        {#if m.explanation}
          <p><CircleCheck color="#199868" size={19} /> Đáp án <b>{m.answer}</b></p>
          <p class="sub">{m.explanation}</p>
        {:else}<p class="sub">
            Lời giải sẽ mở lại sau khi bạn hoàn thành lượt học đang diễn ra.
          </p>{/if}
        {#if m.lesson}<a class="link" href={lessonUrl(m.lesson, data.now)}>
            {due(m.lesson, data.now)
              ? 'Ôn tập ngay'
              : m.lesson.progress?.inProgress
                ? 'Tiếp tục học'
                : 'Luyện thêm'}
            <ArrowRight size={16} />
          </a>{/if}
      </div>
    </details>
  {/each}
{:else}
  <div class="empty section panel">
    <div style="width:180px"><Companion mood="yes" /></div>
    <h2>Sổ của bạn đang trống</h2>
    <p>Khi gặp một câu khó, bạn có thể quay lại đây để xem lời giải và thử lại.</p>
    <a href="/" class="btn">Học ngay</a>
  </div>
{/if}

<style>
  details {
    padding: 22px;
    margin-bottom: 14px;
    overflow-wrap: anywhere;
  }
  summary {
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary .muted {
    font-size: 13px;
  }
  .question {
    margin-top: 12px;
    font-weight: 600;
    font-size: 16px;
  }
  details[open] .question :global(svg) {
    transform: rotate(180deg);
  }
  .journey,
  .journey > span {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .journey {
    flex-wrap: wrap;
    gap: 8px 20px;
    color: var(--sub);
    font-size: 13px;
    font-weight: 500;
  }
  .journey > span {
    padding-top: 12px;
  }
  .solved {
    color: #087452;
  }
  .solution {
    border-top: 1px solid var(--edge);
    margin-top: 15px;
    padding-top: 8px;
  }
  .solution p {
    margin: 10px 0;
  }
  .solution :global(svg) {
    margin-right: 5px;
  }
</style>
