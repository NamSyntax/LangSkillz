<script lang="ts">
  import type { PageProps } from './$types';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import Play from '@lucide/svelte/icons/play';
  import Check from '@lucide/svelte/icons/check';
  import Layers from '@lucide/svelte/icons/layers';
  import Clock3 from '@lucide/svelte/icons/clock-3';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { dateLabel, done, due, lessonUrl, recommendation } from '../../../lib/study';
  import Cover from '../../../lib/ui/Cover.svelte';
  let { data }: PageProps = $props();
  let course = $derived(data.course);
  let next = $derived(recommendation([course], data.now)?.lesson);
  let confirmation: HTMLDialogElement;
</script>

<svelte:head><title>{course.title} · LearnSkillz</title></svelte:head>
<a href="/courses" class="link"><ChevronLeft size={17} /> Tất cả khóa học</a>
<section class="panel overview">
  <div class="visual"><Cover art={course.art} /></div>
  <div class="summary">
    <span class="tag">{course.subject}</span>
    <h1>{course.title}</h1>
    <p class="sub">{course.description}</p>
    <p class="row muted">
      <Layers size={17} />{course.lessons.length} bài học &nbsp; · &nbsp; <Clock3
        size={17}
      />{course.lessons.length * 5} phút
    </p>
    <div class="row actions">
      {#if course.joined}
        {#if next}<a class="btn" href={lessonUrl(next, data.now)}>
            <Play size={16} fill="currentColor" />{due(next, data.now)
              ? 'Ôn tập'
              : next.progress?.inProgress
                ? 'Tiếp tục'
                : next.progress?.completed
                  ? 'Luyện lại'
                  : 'Bắt đầu học'}
          </a>{/if}
        <button class="muted" onclick={() => confirmation.showModal()}>Rời khóa học</button>
      {:else}
        <form method="post">
          <button class="btn" name="active" value="true">Tham gia khóa học</button>
        </form>
      {/if}
    </div>
  </div>
</section>
<div class="section">
  <div class="section-title">
    <h2>Nội dung bài học</h2>
    <span class="muted">{done(course)}/{course.lessons.length} bài</span>
  </div>
  {#each course.lessons as lesson, index}
    <a class="panel row lesson" href={lessonUrl(lesson, data.now)}>
      <span class={['number', { finished: lesson.progress?.completed }]}>
        {#if lesson.progress?.completed}<Check />{:else}{index + 1}{/if}
      </span>
      <div>
        <h3>{lesson.title}</h3>
        <p class="muted">
          {#if due(lesson, data.now)}Đến hạn ôn
          {:else if lesson.progress?.inProgress}Đang học
          {:else if lesson.progress?.reviewed}Đã ôn tập
          {:else if lesson.progress?.dueAt}Ôn ngày {dateLabel(lesson.progress.dueAt)}
          {:else}5 phút{/if}
        </p>
      </div>
      <ChevronRight color="#775aea" size={22} />
    </a>
  {/each}
  {#if !course.joined}<p class="sub">
      Bắt đầu một bài sẽ tự động thêm khóa này vào Khóa của tôi.
    </p>{/if}
</div>
<dialog bind:this={confirmation}>
  <h2>Rời khóa học?</h2>
  <p class="sub">
    Lịch ôn và lỗi sai của khóa này sẽ ẩn đi. Bạn có thể tham gia lại để xem tiến độ đã lưu.
  </p>
  <form method="post" class="section between">
    <button type="button" class="btn secondary" onclick={() => confirmation.close()}>Hủy</button>
    <button class="btn" name="active" value="false">Rời khóa học</button>
  </form>
</dialog>

<style>
  .overview {
    margin-top: 20px;
    display: grid;
    grid-template-columns: 36% 1fr;
    overflow: hidden;
  }
  .summary {
    padding: 30px;
  }
  h1 {
    margin-top: 12px;
  }
  .summary p.row {
    margin: 19px 0;
    font-size: 13px;
  }
  .actions {
    gap: 22px;
    flex-wrap: wrap;
  }
  .actions .muted:hover {
    color: #b83859;
  }
  .lesson {
    padding: 18px 22px;
    margin-bottom: 12px;
    gap: 16px;
  }
  .lesson:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
  }
  .lesson > div {
    flex: 1;
  }
  .lesson p {
    font-size: 13px;
  }
  .number {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    background: var(--accent);
    color: var(--primary);
    border-radius: 14px;
    font-weight: 700;
    font-size: 18px;
  }
  .finished {
    background: #dafbea;
    color: #17825d;
  }
  @media (max-width: 720px) {
    .overview {
      display: block;
    }
    .visual {
      height: 150px;
    }
    .summary {
      padding: 22px 18px;
    }
    .lesson {
      padding: 15px;
      gap: 12px;
    }
    .lesson h3 {
      font-size: 17px;
    }
  }
</style>
