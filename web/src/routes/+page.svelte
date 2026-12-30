<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Play from '@lucide/svelte/icons/play';
  import Clock3 from '@lucide/svelte/icons/clock-3';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Sparkles from '@lucide/svelte/icons/sparkles';
  import RefreshCcw from '@lucide/svelte/icons/refresh-ccw';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import type { PageProps } from './$types';
  import { recommendation, due, lessonUrl } from '../lib/study';
  import Scene from '../lib/ui/Scene.svelte';
  import Goal from '../lib/ui/Goal.svelte';
  import CourseCard from '../lib/ui/CourseCard.svelte';
  let { data, form }: PageProps = $props();
  let next = $derived(recommendation(data.courses, data.now));
  let p = $derived(next?.lesson.progress);
  let review = $derived(next && due(next.lesson, data.now));
  let pending = $derived(
    data.courses
      .filter((c) => c.joined)
      .flatMap((c) => c.lessons)
      .filter((l) => due(l, data.now))
  );
</script>

<svelte:head><title>Hôm nay · LearnSkillz</title></svelte:head>
<h1>
  {data.user.isAnonymous ? 'Chào bạn' : 'Chào ' + data.user.name}! <span class="hello">👋</span>
</h1>
<p class="sub">
  {pending.length
    ? 'Bạn có ' + pending.length + ' bài đến hạn ôn hôm nay.'
    : 'Mỗi ngày một chút, tiến bộ từng bước.'}
</p>
<div class="focus">
  {#if next}
    <section class="hero">
      <div class="art"><Scene /></div>
      <div class="story">
        <div class="badge">
          {#if review}<RefreshCcw size={15} /> Đến hạn ôn
          {:else if p?.inProgress}<BookOpen size={15} /> Học tiếp
          {:else}<Sparkles size={16} fill="#ffe274" color="#ffe274" />
            {p?.completed ? 'Luyện thêm' : 'Gợi ý hôm nay'}{/if}
        </div>
        <h2>{next.lesson.title}</h2>
        <p>{next.course.title}</p>
        <div class="start">
          <a class="btn" href={lessonUrl(next.lesson, data.now)}>
            <Play size={16} fill="currentColor" />{review
              ? 'Ôn tập ngay'
              : p?.inProgress
                ? 'Tiếp tục học'
                : p?.completed
                  ? 'Luyện lại'
                  : 'Bắt đầu học'}
          </a>
          <span><Clock3 size={15} /> 5 phút</span>
        </div>
      </div>
    </section>
  {:else}<div class="panel empty">
      <h2>Chưa có bài học</h2>
      <a class="btn" href="/studio">Soạn bài đầu tiên</a>
    </div>{/if}
  <Goal
    calendar={data.calendar}
    goal={data.dailyGoal}
    choices={data.choices}
    message={form?.message}
  />
</div>
{#if pending.length}
  <section class="section">
    <div class="section-title"><h2>Đến hạn ôn</h2></div>
    {#each pending as lesson}
      <a class="panel between review" href={lessonUrl(lesson, data.now)}>
        <RefreshCcw size={18} /><b>{lesson.title}</b><ArrowRight size={18} />
      </a>
    {/each}
  </section>
{/if}
<section class="section">
  <div class="section-title">
    <h2>Khám phá khóa học</h2>
    <a class="link" href="/courses">Xem tất cả <ChevronRight size={17} /></a>
  </div>
  <div class="cards">
    {#each data.courses.slice(0, 3) as course}<CourseCard {course} />{/each}
  </div>
</section>

<style>
  .hello {
    display: inline-block;
    transform-origin: 70% 80%;
    animation: hello 1s ease-out;
  }
  @keyframes hello {
    20%,
    60% {
      transform: rotate(20deg);
    }
    40%,
    80% {
      transform: rotate(-8deg);
    }
  }
  .focus {
    display: grid;
    grid-template-columns: minmax(0, 2.1fr) minmax(275px, 1fr);
    gap: 20px;
    margin-top: 24px;
  }
  .hero {
    border-radius: 22px;
    isolation: isolate;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    background:
      radial-gradient(ellipse at 84% 11%, #a798ff 0%, transparent 56%),
      linear-gradient(120deg, #5a45dc 0%, #6854f1 58%, #8971ff 100%);
    color: white;
  }
  .hero:before,
  .hero:after {
    content: '';
    position: absolute;
    inset: auto -6% -55% 10%;
    border-radius: 50% 50% 0 0;
    background: #ffffff0e;
    height: 83%;
    transform: rotate(-13deg);
    z-index: -2;
  }
  .hero:after {
    inset: -80% 61% auto -40%;
    height: 120%;
    transform: rotate(22deg);
  }
  .art {
    width: 55%;
    position: absolute;
    right: -1%;
    top: 50%;
    transform: translateY(-49%);
    z-index: -1;
  }
  .story {
    padding: 28px clamp(23px, 2.35vw, 40px) 30px;
    max-width: 66%;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.5;
    border-radius: 24px;
    background: #ffffff29;
    padding: 6px 13px;
  }
  .hero h2 {
    font-size: clamp(27px, 2.55vw, 40px);
    line-height: 1.16;
    max-width: 14ch;
    margin: 16px 0 8px;
    font-weight: 900;
    letter-spacing: -0.026em;
    text-wrap: balance;
  }
  .hero p {
    font-size: 14px;
    color: #f3f1ff;
  }
  .start,
  .start span {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }
  .start {
    margin-top: 26px;
  }
  .start span {
    gap: 6px;
    font-size: 13px;
  }
  .start .btn {
    background: white;
    color: #5542d4;
    box-shadow:
      0 4px 0 #dbd7ff,
      0 5px 12px #31238b47;
    font-weight: 700;
  }
  .start .btn:hover {
    background: #fffdeb;
  }
  .review {
    padding: 18px;
    margin-bottom: 10px;
  }
  .review b {
    flex: 1;
  }
  @media (max-width: 1170px) and (min-width: 971px), (max-width: 860px) {
    .focus {
      gap: 14px;
    }
    .story {
      padding: 23px 18px;
    }
    .start {
      gap: 9px;
    }
    .start .btn {
      padding: 12px;
    }
    .hero h2 {
      font-size: 26px;
    }
    .hero p {
      font-size: 13px;
    }
  }
  @media (max-width: 780px) {
    .focus {
      grid-template-columns: 1fr;
    }
    .story {
      padding: 26px;
      max-width: 60%;
    }
    .art {
      max-width: 360px;
    }
    .hero h2 {
      font-size: 32px;
    }
  }
  @media (max-width: 530px) {
    .focus {
      margin-top: 18px;
    }
    .hero h2 {
      font-size: 26px;
      margin-top: 12px;
    }
    .story {
      padding: 20px;
      max-width: 65%;
    }
    .art {
      right: -6%;
      top: 44%;
    }
    .start {
      margin-top: 16px;
    }
    .start span {
      display: none;
    }
    .start .btn {
      padding: 11px 14px;
      min-height: 42px;
    }
    .hero p {
      font-size: 12px;
    }
    .badge {
      font-size: 11px;
      padding: 5px 9px;
    }
  }
</style>
