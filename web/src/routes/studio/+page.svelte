<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import CheckCircle2 from '@lucide/svelte/icons/circle-check';
  import Plus from '@lucide/svelte/icons/plus';
  import type { PageProps } from './$types';
  import Companion from '../../lib/ui/Companion.svelte';
  import Editor from './Editor.svelte';

  let { data, form }: PageProps = $props();
  let studio = $derived(data.studio);
  let course = $derived(studio?.course);
  const art = [
    ['jacket', 'Mua sắm'],
    ['math', 'Toán học'],
    ['science', 'Khoa học'],
    ['code', 'Tin học'],
    ['earth', 'Địa lý'],
    ['books', 'Sách']
  ];
</script>

<svelte:head><title>Soạn bài · LearnSkillz</title></svelte:head>

<h1>Soạn bài</h1>

{#snippet courseFields()}
  <form class="metadata" method="POST">
    <label>
      Tên khóa học<input
        class="field"
        name="title"
        required
        maxlength="100"
        value={course?.title ?? ''}
        placeholder="Ví dụ, Toán trong thành phố"
      />
    </label>
    <div class="pair">
      <label>
        Môn học<input
          class="field"
          name="subject"
          required
          maxlength="40"
          value={course?.subject ?? ''}
          placeholder="Toán"
        />
      </label>
      <label>
        Minh họa
        <select class="field" name="art">
          {#each art as [key, name]}
            <option value={key} selected={(course?.art ?? 'books') === key}>{name}</option>
          {/each}
        </select>
      </label>
    </div>
    <label>
      Mô tả<textarea
        class="field"
        rows="3"
        name="description"
        maxlength="500"
        required
        placeholder="Người học sẽ giải quyết được điều gì?"
        value={course?.description ?? ''}></textarea>
    </label>
    {#if course?.published}
      <p>Thông tin khóa học sẽ thay đổi ngay trên trang công khai.</p>
    {:else if !course}
      <p>Chỉ bạn xem được khóa học cho tới khi xuất bản bài đầu tiên.</p>
    {/if}
    <button class="btn" name="intent" value="course">
      {course ? 'Lưu thông tin' : 'Tạo khóa học'}
      <ArrowRight size={17} />
    </button>
  </form>
{/snippet}

{#if !studio}
  <div class="panel guest">
    <div class="mascot"><Companion mood="wave" /></div>
    <h2>Tạo khóa học của bạn</h2>
    <p>
      Thiết kế bài tập, viết lời giải cho từng lỗi và chuẩn bị một câu mới để người học ôn sau 7
      ngày.
    </p>
    <a href="/account" class="btn">Đăng nhập để soạn bài <ArrowRight size={17} /></a>
  </div>
{:else}
  {#if course}
    <a class="back" href={studio.lessonId ? '/studio?course=' + course.id : '/studio'}>
      <ArrowLeft size={17} />
      {studio.lessonId ? course.title : 'Khóa học bạn soạn'}
    </a>
  {/if}
  {#if form?.message}
    <p class="notice warning" role="alert">{form.message}</p>
  {:else if !form && studio.saved}
    <div class="notice" role="status">
      <CheckCircle2 size={19} />
      {#if studio.saved === 'publish'}
        Đã xuất bản bài học.
        {#if course}<a href="/courses/{course.id}">Xem khóa học</a>{/if}
      {:else if studio.saved === 'draft'}
        Đã lưu bản nháp. Chỉ bạn có thể xem các thay đổi.
      {:else}
        Đã cập nhật thông tin khóa học.
      {/if}
    </div>
  {/if}
  {#if studio.editor && course}
    {#key studio.editor}
      <Editor
        initial={form?.preview ?? studio.editor.content}
        revision={studio.editor.revision}
        token={form?.token ?? studio.editor.token}
        invalidSource={form?.source}
        preview={Boolean(form?.preview)}
        isNew={studio.lessonId === 'new'}
      />
    {/key}
  {:else}
    <div class="grid">
      <section class="panel list">
        {#if course}
          <div class="heading">
            <h2>{course.title}</h2>
            <a class="btn" href="/studio?course={course.id}&lesson=new">
              <Plus size={17} /> Thêm bài
            </a>
          </div>
          <p>{course.published ? 'Đã xuất bản' : 'Bản nháp'} · {studio.lessons.length} bài học</p>
          {#each studio.lessons as lesson, index}
            <a class="row" href="/studio?course={course.id}&lesson={lesson.id}">
              <span class="icon">{index + 1}</span>
              <span>
                <strong>{lesson.title}</strong>
                <small>
                  {lesson.revision
                    ? 'Đã xuất bản · v' + lesson.revision
                    : 'Bản nháp'}{lesson.draft && lesson.revision
                    ? ' · Có thay đổi chưa xuất bản'
                    : ''}
                </small>
              </span>
              <ArrowRight size={18} />
            </a>
          {:else}
            <div class="empty">
              <BookOpen size={34} /><strong>Chưa có bài học</strong>
              <p>Thêm bài từ mẫu có sẵn hoặc nhập tệp JSON.</p>
            </div>
          {/each}
          {#if course.published}<a class="back" href="/courses/{course.id}">
              Xem trang khóa học <ArrowRight size={16} />
            </a>{/if}
        {:else}
          <h2>Khóa học bạn soạn</h2>
          {#each studio.courses as entry}
            <a class="row" href="/studio?course={entry.id}">
              <span class="icon"><BookOpen size={20} /></span>
              <span>
                <strong>{entry.title}</strong>
                <small>{entry.subject} · {entry.published ? 'Đã xuất bản' : 'Bản nháp'}</small>
              </span>
              <ArrowRight size={18} />
            </a>
          {:else}
            <div class="empty">
              <div class="mascot"><Companion mood="wave" /></div>
              <strong>Bắt đầu với một tình huống</strong>
              <p>
                Đặt tên khóa học, sau đó dùng mẫu 5 câu để soạn bài đầu tiên và xem thử từng nhánh.
              </p>
            </div>
          {/each}
        {/if}
      </section>
      <section class="panel settings">
        <h2>{course ? 'Thông tin khóa học' : 'Khóa học mới'}</h2>
        {@render courseFields()}
      </section>
    </div>
  {/if}
{/if}

<style>
  .panel {
    padding: clamp(18px, 3vw, 30px);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .guest,
  .empty {
    display: grid;
    justify-items: center;
    text-align: center;
    gap: 14px;
    padding-block: 42px;
  }
  .guest {
    margin: 0 auto;
    max-width: 650px;
  }
  .guest p,
  .empty p {
    max-width: 420px;
  }
  .mascot {
    width: 148px;
  }
  .grid {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: 22px;
    align-items: start;
  }
  h1 {
    margin-bottom: 22px;
  }
  h2 {
    margin: 0;
    font-size: 20px;
    letter-spacing: -0.5px;
  }
  .heading,
  .row,
  .notice,
  .back {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .heading {
    flex-wrap: wrap;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  .row {
    padding: 18px 0;
    border-top: 1px solid #e6e8ef;
    font-size: 15px;
  }
  .row:first-of-type {
    margin-top: 20px;
  }
  .row > span:nth-child(2) {
    flex: 1;
  }
  .row:hover,
  .back {
    color: #5541ca;
  }
  .back {
    width: fit-content;
    margin-bottom: 18px;
    font-size: 14px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .panel .back {
    margin: 15px 0 0;
  }
  .icon {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border-radius: 13px;
    color: #5a49d3;
    background: #f1eeff;
    font-weight: 700;
  }
  p,
  small {
    color: #5d677c;
    font-size: 14px;
    line-height: 1.7;
    margin: 0;
  }
  small {
    display: block;
    font-size: 12px;
    margin-top: 4px;
  }
  .metadata {
    display: grid;
    gap: 17px;
    margin-top: 22px;
  }
  label {
    display: grid;
    gap: 8px;
    min-width: 0;
    font-weight: 600;
    font-size: 14px;
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .field {
    min-width: 0;
    width: 100%;
    font-weight: 400;
  }
  textarea {
    resize: vertical;
    line-height: 1.6;
  }
  .notice {
    flex-wrap: wrap;
    margin-bottom: 18px;
    padding: 14px 18px;
    font-size: 14px;
    background: #e0f8ed;
    color: #146149;
    border-radius: 14px;
  }
  .notice a {
    text-decoration: underline;
  }
  .warning {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    background: #fff2e6;
    color: #8a3b15;
  }
  @media (max-width: 900px) {
    .grid {
      grid-template-columns: 1fr;
    }
    .empty {
      padding-block: 20px;
    }
  }
</style>
