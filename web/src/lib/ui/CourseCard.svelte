<script lang="ts">
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
  import Layers3 from '@lucide/svelte/icons/layers';
  import Clock3 from '@lucide/svelte/icons/clock-3';
  import type { Course } from '../contracts';
  import { done } from '../study';
  import Cover from './Cover.svelte';
  let { course }: { course: Course } = $props();
  let n = $derived(done(course));
</script>

<a class="course panel" href={'/courses/' + course.id}>
  <div class="visual"><Cover art={course.art} /></div>
  <div class="info">
    <div class="between">
      <span class="topic">{course.subject}</span><ArrowUpRight size={18} color="#788098" />
    </div>
    <h3>{course.title}</h3>
    {#if course.joined}
      <div class="meter"><i style:width={(100 * n) / course.lessons.length + '%'}></i></div>
      <div class="meta">{n}/{course.lessons.length} bài đã học</div>
    {:else}
      <div class="meta">
        <Layers3 size={16} />{course.lessons.length} bài học <b>·</b>
        <Clock3 size={15} />{course.lessons.length * 5} phút
      </div>
    {/if}
  </div>
</a>

<style>
  .course {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-width: 0;
  }
  .course:hover {
    transform: translateY(-4px);
    box-shadow: 0 9px 25px #35376512;
    border-color: #d1cdf6;
  }
  .visual {
    height: clamp(134px, 11vw, 174px);
  }
  .info {
    padding: 17px 20px 19px;
    display: flex;
    flex-direction: column;
    flex: 1;
  }
  .topic {
    color: #6654cd;
    font-size: 12px;
    font-weight: 600;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 7px;
    color: var(--sub);
    font-size: 12.5px;
    margin-top: auto;
  }
  .meta b {
    margin: 0 3px;
  }
  h3 {
    margin: 7px 0 14px;
    line-height: 1.3;
  }
  .meter {
    background: var(--muted);
    height: 6px;
    border-radius: 9px;
    margin: auto 0 9px;
  }
  .meter i {
    display: block;
    height: 100%;
    background: var(--primary);
    border-radius: inherit;
  }
</style>
