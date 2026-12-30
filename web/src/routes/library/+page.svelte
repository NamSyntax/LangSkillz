<script lang="ts">
  import type { PageProps } from './$types';
  import { done } from '../../lib/study';
  import CourseCard from '../../lib/ui/CourseCard.svelte';
  import Companion from '../../lib/ui/Companion.svelte';
  let { data }: PageProps = $props();
  let active = $derived(data.courses.filter((c) => c.joined && done(c) < c.lessons.length));
  let finished = $derived(data.courses.filter((c) => c.joined && done(c) === c.lessons.length));
</script>

<svelte:head><title>Khóa của tôi · LearnSkillz</title></svelte:head>
<h1>Khóa của tôi</h1>
{#each [{ title: 'Đang học', list: active }, { title: 'Đã hoàn thành', list: finished }] as group}
  {#if group.list.length}
    <section class="section">
      <h2 class="section-title">{group.title}</h2>
      <div class="cards">
        {#each group.list as course}<CourseCard {course} />{/each}
      </div>
    </section>
  {/if}
{/each}
{#if !active.length && !finished.length}
  <div class="panel section empty">
    <div style="width:180px"><Companion mood="wave" /></div>
    <h2>Bạn muốn học gì hôm nay?</h2>
    <p>
      Khóa học bạn tham gia sẽ hiện ở đây. Mỗi lần quay lại, bạn có thể học tiếp đúng câu đang làm.
    </p>
    <a class="btn" href="/courses">Khám phá khóa học</a>
  </div>
{/if}
