<script lang="ts">
  import type { PageProps } from './$types';
  import Flame from '@lucide/svelte/icons/flame';
  import BookCheck from '@lucide/svelte/icons/book-check';
  import CheckCheck from '@lucide/svelte/icons/check-check';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import { done, dateLabel, due, lessonUrl } from '../../lib/study';
  let { data }: PageProps = $props();
  let n = $derived(data.history.reduce((n, a) => n + a.total, 0));
  let correct = $derived(data.history.reduce((n, a) => n + a.correct, 0));
  let completed = $derived(data.courses.reduce((n, c) => n + done(c), 0));
  let peak = $derived(Math.max(1, ...data.calendar.days.map((d) => d.total)));
  let stats = $derived(data.retention);
  const percent = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 1 });
  function measures({ mature, returned, independent }: typeof data.retention.all) {
    return [
      { label: 'Đã quay lại ôn', value: returned, total: mature, base: 'bài' },
      { label: 'Tự làm đúng khi ôn', value: independent, total: returned, base: 'bài đã ôn' },
      { label: 'Tự làm đúng trên tổng số bài', value: independent, total: mature, base: 'bài' }
    ];
  }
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
{#snippet rates(counts: typeof data.retention.all)}
  <dl class="rates">
    {#each measures(counts) as rate}
      <div>
        <dt>{rate.label}</dt>
        <dd>
          {#if rate.total}
            <strong>{percent.format(rate.value / rate.total)}</strong>
            <span>{rate.value} trong {rate.total} {rate.base}</span>
          {:else}
            <span>Chưa có bài ôn đúng hạn</span>
          {/if}
        </dd>
      </div>
    {/each}
  </dl>
{/snippet}
<section class="panel retention" aria-labelledby="review-stats">
  <h2 id="review-stats">Kết quả sau một tuần</h2>
  <p class="sub">
    Bảy ngày sau khi bạn nộp câu đầu, một câu ôn mới sẽ mở. Từ ngày thứ 10, mỗi bài được tính một
    lần dựa trên kết quả ôn từ ngày 7 đến hết ngày 9. Bạn vẫn có thể ôn muộn hơn.
  </p>
  {#if stats.all.mature}
    {@render rates(stats.all)}
    {#if stats.initiallyWrong.mature}
      <details>
        <summary>Xem riêng {stats.initiallyWrong.mature} bài bạn làm sai câu đầu</summary>
        {@render rates(stats.initiallyWrong)}
      </details>
    {/if}
    {#if stats.all.unavailable}
      <p class="sub">Trong tổng số bài có {stats.all.unavailable} bài thiếu câu ôn mới.</p>
    {/if}
    <p class="basis">
      Nộp đáp án hoặc mở lời giải đều tính là quay lại. Để được tính là tự làm đúng, bạn cần trả lời
      đúng ngay lần đầu mà chưa xem trợ giúp. Nếu bạn chưa quay lại, ứng dụng chưa thể biết bạn còn
      nhớ bài hay không.
    </p>
  {:else if !stats.waiting}
    <p class="basis">Hãy nộp câu đầu tiên của một bài để bắt đầu theo dõi.</p>
  {/if}
  {#if stats.waiting}
    <p class="basis">{stats.waiting} bài đang chờ hết ngày thứ 9.</p>
  {/if}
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
  .chart,
  .retention {
    padding: 25px;
    margin-top: 22px;
  }
  .rates {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
    margin: 20px 0 0;
  }
  .rates > div {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 5px;
  }
  dt {
    font-weight: 600;
  }
  dd {
    margin: 0;
  }
  dd strong {
    display: block;
    font: 900 28px/1.25 var(--display);
    color: #5942c9;
  }
  dd span,
  .basis {
    color: #58617a;
    font-size: 13px;
  }
  details,
  .basis {
    margin-top: 15px;
  }
  details {
    padding-top: 15px;
    border-top: 1px solid var(--edge);
  }
  summary {
    font-weight: 600;
    color: #5942c9;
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
    .chart,
    .retention {
      padding: 18px;
    }
    .rates {
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .rates > div {
      flex-direction: row;
      align-items: center;
      gap: 16px;
    }
    dd {
      text-align: right;
    }
    .cards {
      grid-template-columns: 1fr;
    }
  }
</style>
