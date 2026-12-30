<script lang="ts">
  import type { PageProps } from './$types';
  import CourseCard from '../../lib/ui/CourseCard.svelte';
  let { data }: PageProps = $props();
  let filter = $state('');
  let subjects = $derived([...new Set(data.courses.map((c) => c.subject))]);
  let filtered = $derived(data.courses.filter((c) => !filter || c.subject === filter));
</script>

<svelte:head><title>Khám phá · LearnSkillz</title></svelte:head>
<h1>Khám phá khóa học</h1>
<p class="sub">Chọn một chủ đề và thử sức với những tình huống thực tế.</p>
<div class="chips" aria-label="Lọc theo môn" role="group">
  {#each ['', ...subjects] as subject}
    <button class="chip" aria-pressed={filter === subject} onclick={() => (filter = subject)}>
      {subject || 'Tất cả'}
    </button>
  {/each}
</div>
{#key filter}
  <div class="cards">
    {#each filtered as course}<CourseCard {course} />{:else}<p class="sub">
        Chưa có khóa học nào.
      </p>{/each}
  </div>
{/key}

<style>
  .cards {
    animation: enter 0.24s ease;
  }
</style>
