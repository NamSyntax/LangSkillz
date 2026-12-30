<script lang="ts">
  import type { PageProps } from './$types';
  import { Flame, BookCheck, CheckCheck, ArrowRight } from '@lucide/svelte';
  import { done, dateLabel, due, lessonUrl } from '../../lib/study';
  let { data }: PageProps = $props();
  let n = $derived(data.history.reduce((n, a) => n + a.total, 0));
  let correct = $derived(data.history.reduce((n, a) => n + a.correct, 0));
  let completed = $derived(data.courses.reduce((n, c) => n + done(c), 0));
  let peak = $derived(Math.max(1, ...data.calendar.days.map((d) => d.total)));
  let reviews = $derived(
    data.courses
      .flatMap((c) => c.lessons)
      .filter((l) => l.progress?.dueAt)
      .sort((a, b) => a.progress!.dueAt!.localeCompare(b.progress!.dueAt!))
  );
</script>

<svelte:head><title>Tiến độ · LearnSkillz</title></svelte:head>
<h1>Tiến độ học tập</h1>
<p class="sub">Thống kê các lượt trả lời của bạn theo giờ Việt Nam.</p>
<div class="cards section">
  <article class="panel">
    <Flame color="#ff8e41" />
    <div>
      <h2>{data.calendar.streak} ngày</h2>
      <span class="muted">Chuỗi học hiện tại</span>
    </div>
  </article>
  <article class="panel">
    <BookCheck color="#7255f5" />
    <div>
      <h2>{completed} bài</h2>
      <span class="muted">Đã học trong các khóa</span>
    </div>
  </article>
  <article class="panel">
    <CheckCheck color="#189762" />
    <div>
      <h2>{correct}/{n}</h2>
      <span class="muted">Câu trả lời đúng</span>
    </div>
  </article>
</div>
<section class="panel chart">
  <h2>Số câu đã trả lời tuần này</h2>
  <div class="plot">
    {#each data.calendar.days as day}
      <div class="column">
        <div style:height={(day.total / peak) * 100 + '%'} class={['bar', { today: day.today }]}>
          <b>{day.total}</b>
        </div>
        <span>{day.label}</span>
      </div>
    {/each}
  </div>
</section>
<section class="section">
  <h2 class="section-title">Lịch ôn tập</h2>
  {#each reviews as lesson}
    <div class="panel schedule">
      <div>
        <h3>{lesson.title}</h3>
        <p class="muted">Ngày {dateLabel(lesson.progress!.dueAt!)}</p>
      </div>
      {#if due(lesson, data.now)}<a class="link" href={lessonUrl(lesson, data.now)}>
          Ôn tập <ArrowRight size={16} />
        </a>{:else}<span class="tag">Sắp tới</span>{/if}
    </div>
  {:else}
    <p class="panel schedule">
      Hiện chưa có bài đến hạn. Sau khi nộp câu đầu tiên, bạn sẽ có lịch ôn bằng một tình huống mới.
    </p>
  {/each}
</section>

<style>
  article,
  .schedule {
    display: flex;
    align-items: center;
    padding: 22px;
    gap: 15px;
  }
  article :global(svg) {
    width: 35px;
    height: 35px;
  }
  .schedule {
    justify-content: space-between;
    margin: 10px 0;
    flex-wrap: wrap;
  }
  .chart {
    padding: 25px;
    margin-top: 22px;
  }
  .plot {
    display: flex;
    margin: 50px 0 35px;
    justify-content: space-around;
    height: 145px;
  }
  .column {
    display: flex;
    align-items: end;
    justify-content: center;
    width: 12%;
    position: relative;
  }
  .bar {
    background: #b1a7ff;
    min-height: 5px;
    border-radius: 7px;
    width: min(90%, 44px);
    position: relative;
    transform-origin: bottom;
    animation: grow 0.5s ease both;
  }
  .bar.today {
    background: var(--primary);
  }
  .column b,
  .column span {
    position: absolute;
    left: 0;
    width: 100%;
    text-align: center;
    font-size: 13px;
  }
  .column b {
    top: -25px;
  }
  .column span {
    bottom: -30px;
    color: var(--sub);
  }
  @keyframes grow {
    from {
      transform: scaleY(0.05);
    }
  }
  @media (max-width: 600px) {
    article,
    .schedule {
      padding: 16px;
    }
    .chart {
      padding: 18px;
    }
    .cards {
      grid-template-columns: 1fr;
    }
  }
</style>
