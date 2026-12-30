<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import CodeXml from '@lucide/svelte/icons/code-xml';
  import Eye from '@lucide/svelte/icons/eye';
  import FileUp from '@lucide/svelte/icons/file-up';
  import ListChecks from '@lucide/svelte/icons/list-checks';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Plus from '@lucide/svelte/icons/plus';
  import Save from '@lucide/svelte/icons/save';
  import Send from '@lucide/svelte/icons/send';
  import X from '@lucide/svelte/icons/x';
  import type { Scenario, ChoiceItem, Item } from '../../lib/server/content/schema';

  let {
    initial,
    isNew,
    token,
    revision,
    invalidSource,
    preview
  }: {
    initial: Scenario;
    isNew: boolean;
    token: string;
    revision: number | null;
    invalidSource?: string;
    preview: boolean;
  } = $props();

  // The visual controls serialize into one JSON field. Do not accept edits before hydration.
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });

  let content = $state<Scenario>(untrack(() => structuredClone(initial)));
  let mode = $state<'form' | 'json' | 'preview'>(
    untrack(() => (invalidSource !== undefined ? 'json' : preview ? 'preview' : 'form'))
  );
  let source = $state(untrack(() => invalidSource ?? ''));
  let error = $state('');
  let step = $state(0);
  let path = $state('long');
  const labels = ['Câu mở đầu', 'Câu phụ 1', 'Câu phụ 2', 'Thử lại', 'Ôn sau 7 ngày'];
  const notes = [
    'Đặt một vấn đề thực tế. Nếu trả lời đúng, người học chuyển thẳng sang câu thử lại.',
    'Hỏi khi câu mở đầu sai. Nếu sai tiếp, chuyển đến lời giải và bài thử lại.',
    'Chỉ hỏi khi người học đã trả lời đúng câu phụ đầu tiên.',
    'Đổi bối cảnh để người học thử lại sau khi xem lời giải.',
    'Giữ riêng một câu mới cùng kỹ năng. Người học chỉ thấy câu này khi đến hạn ôn.'
  ];

  let flow = $derived(content.flow);
  let order = $derived([
    flow.start,
    flow.if_incorrect.ask,
    flow.if_incorrect.if_correct_ask,
    flow.after_explanation,
    flow.review.reserved_item
  ]);
  let ordered = $derived(order.map((key) => content.items.find((q) => q.key === key)!));
  let item = $derived(ordered[step]);
  let rendered = $derived(mode === 'json' ? source : JSON.stringify(content, null, 2));

  function openJson() {
    source = rendered;
    mode = 'json';
  }

  async function upload(file?: File) {
    if (!file) return;
    if (file.size > 128 * 1024) {
      error = 'Tệp vượt quá 128 KB. Hãy chọn một tệp nhỏ hơn.';
      return;
    }
    try {
      source = await file.text();
      error = '';
    } catch {
      error = 'Không đọc được tệp. Bạn có thể dán JSON vào ô bên dưới.';
    }
  }

  function changeKind(current: Item, kind: string) {
    const next = kind === 'many' ? 'many' : 'one';
    if (kind !== 'integer' && current.kind === 'choice') {
      current.select = next;
      if (next === 'one') current.solution.accepted_ids = current.solution.accepted_ids.slice(0, 1);
      return;
    }
    const { key, skill, prompt, revision, purpose } = current;
    const base = { key, skill, prompt, revision, purpose };
    const explanation = current.solution.explanation;
    content.items[content.items.findIndex((q) => q.key === key)] =
      kind === 'integer'
        ? { ...base, kind, unit: 'đơn vị', solution: { value: 0, explanation } }
        : {
            ...base,
            kind: 'choice',
            select: next,
            options: [
              { id: 'a', label: '' },
              { id: 'b', label: '' }
            ],
            solution: { accepted_ids: ['a'], explanation }
          };
  }

  function answer(question: ChoiceItem, id: string, checked: boolean) {
    let ids = question.solution.accepted_ids.filter((a) => a !== id);
    if (checked) ids = question.select === 'one' ? [id] : [...ids, id];
    question.solution.accepted_ids = ids;
  }

  function remove(question: ChoiceItem, id: string) {
    question.options = question.options.filter((o) => o.id !== id);
    answer(question, id, false);
    if (question.solution.feedback) delete question.solution.feedback[id];
  }

  function feedback(question: ChoiceItem, id: string, note: string) {
    question.solution.feedback ??= {};
    if (note.trim()) question.solution.feedback[id] = note;
    else delete question.solution.feedback[id];
  }
</script>

<noscript><p>Vui lòng bật JavaScript để sử dụng biểu mẫu soạn bài.</p></noscript>
<form method="POST" class="panel" inert={!ready}>
  <input type="hidden" name="token" value={token} />
  <header>
    <div>
      <h2>
        {mode === 'preview' ? 'Xem trước bài học' : isNew ? 'Bài học mới' : 'Chỉnh sửa bài học'}
      </h2>
      <p>
        {#if revision}
          Bản công khai v{revision}. Lượt học cũ vẫn dùng đề cũ sau lần cập nhật kế tiếp.
        {:else if isNew && !preview}
          Đây là mẫu minh họa. Thay nội dung từng bước hoặc nhập bài của bạn bằng JSON.
        {:else}
          Bài chưa xuất bản. Chỉ bạn có thể xem nội dung này.
        {/if}
      </p>
    </div>
    {#if mode !== 'json'}
      <button class="btn secondary" type="button" onclick={openJson}>
        <CodeXml size={17} /> Nhập JSON
      </button>
    {/if}
  </header>

  {#if mode === 'json'}
    <div class="upload">
      <label class="file">
        <FileUp size={18} /> Chọn tệp JSON
        <input
          type="file"
          accept=".json,application/json"
          onchange={(e) => upload(e.currentTarget.files?.[0])}
        />
      </label>
      <p>
        Tối đa 128 KB. Tệp được chọn sẽ thay nội dung bên dưới. Bấm “Xem trước” để kiểm tra rồi trở
        về biểu mẫu.
      </p>
    </div>
    {#if error}<p role="alert">{error}</p>{/if}
    <textarea
      class="field json"
      name="source"
      aria-label="Nội dung JSON"
      spellcheck="false"
      bind:value={source}></textarea>
  {:else}
    <input type="hidden" name="source" value={rendered} />
    {#if mode === 'preview'}
      <div class="preview">
        <h3>{content.title}</h3>
        <label>
          Chọn đường đi của người học
          <select class="field" bind:value={path}>
            <option value="long">Sai câu đầu, đúng câu phụ 1</option>
            <option value="short">Sai cả câu đầu và câu phụ 1</option>
            <option value="direct">Đúng câu đầu hoặc bỏ qua câu phụ</option>
          </select>
        </label>
        {#each ordered as q, i}
          {#if (i !== 1 || path !== 'direct') && (i !== 2 || path === 'long')}
            <article>
              <small>{labels[i]}</small>
              <strong>{q.prompt}</strong>
              {#if q.kind === 'choice'}
                <p>{q.select === 'many' ? 'Chọn tất cả đáp án đúng' : 'Chọn một đáp án'}</p>
                <ol type="A">
                  {#each q.options as opt}<li>{opt.label}</li>{/each}
                </ol>
              {:else}
                <p>Nhập số nguyên · {q.unit}</p>
              {/if}
              <details>
                <summary>Đáp án và lời giải</summary>
                <strong>
                  {q.kind === 'integer'
                    ? q.solution.value + ' ' + q.unit
                    : q.options
                        .filter((o) => q.solution.accepted_ids.includes(o.id))
                        .map((o) => o.label)
                        .join(' · ')}
                </strong>
                <p>{q.solution.explanation}</p>
                {#if q.kind === 'choice'}
                  {#each q.options as opt}
                    {#if q.solution.feedback?.[opt.id]}<p>
                        {opt.label} → {q.solution.feedback[opt.id]}
                      </p>{/if}
                  {/each}
                {/if}
              </details>
            </article>
          {/if}
        {/each}
      </div>
    {:else}
      <label>
        Tên bài học<input class="field" maxlength="120" required bind:value={content.title} />
      </label>
      <details>
        <summary>Môn học và mục tiêu</summary>
        {#each content.skills as skill}
          <div class="line">
            <label>
              Môn học<input class="field" required maxlength="60" bind:value={skill.subject} />
            </label>
            <label>
              Mục tiêu<input class="field" required maxlength="400" bind:value={skill.goal} />
            </label>
          </div>
        {/each}
      </details>
      <div class="steps">
        {#each labels as label, i}
          <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
            <span>{i + 1}</span>{label}
          </button>
        {/each}
      </div>
      {#key item.key}
        <div class="question">
          <p>{notes[step]}</p>
          <label>
            Đề bài<textarea
              class="field"
              maxlength="1200"
              rows="3"
              required
              bind:value={item.prompt}></textarea>
          </label>
          <label>
            Kiểu trả lời
            <select
              class="field"
              value={item.kind === 'integer' ? 'integer' : item.select}
              onchange={(e) => changeKind(item, e.currentTarget.value)}
            >
              <option value="one">Chọn một đáp án</option>
              <option value="many">Chọn nhiều đáp án</option>
              <option value="integer">Nhập số nguyên</option>
            </select>
          </label>
          {#if item.kind === 'integer'}
            <div class="line">
              <label>
                Đáp án<input
                  class="field"
                  type="number"
                  step="1"
                  required
                  bind:value={item.solution.value}
                />
              </label>
              <label>
                Đơn vị<input class="field" required maxlength="40" bind:value={item.unit} />
              </label>
            </div>
          {:else}
            {const q = $derived(item)}
            <fieldset>
              <legend>Đánh dấu {q.select === 'one' ? 'một đáp án đúng' : 'các đáp án đúng'}</legend>
              {#each q.options as opt, i (opt.id)}
                <div class="option">
                  <input
                    type={q.select === 'one' ? 'radio' : 'checkbox'}
                    aria-label="Đáp án đúng {i + 1}"
                    checked={q.solution.accepted_ids.includes(opt.id)}
                    name="choice"
                    value={opt.id}
                    onchange={(e) => answer(q, opt.id, e.currentTarget.checked)}
                  />
                  <input
                    class="field"
                    required
                    maxlength="400"
                    aria-label="Phương án {i + 1}"
                    bind:value={opt.label}
                  />
                  {#if q.options.length > 2}
                    <button
                      type="button"
                      aria-label="Xóa phương án {i + 1}"
                      onclick={() => remove(q, opt.id)}
                    >
                      <X size={18} />
                    </button>
                  {/if}
                </div>
              {/each}
              {#if q.options.length < 8}
                <button
                  class="add"
                  type="button"
                  onclick={() => q.options.push({ id: 'o-' + crypto.randomUUID(), label: '' })}
                >
                  <Plus size={16} /> Thêm phương án
                </button>
              {/if}
              <details>
                <summary>Phản hồi riêng cho từng lựa chọn</summary>
                {#each q.options as opt, i (opt.id)}
                  <label>
                    {opt.label || 'Phương án ' + (i + 1)}
                    <input
                      class="field"
                      placeholder="Không bắt buộc"
                      maxlength="600"
                      value={q.solution.feedback?.[opt.id] ?? ''}
                      oninput={(e) => feedback(q, opt.id, e.currentTarget.value)}
                    />
                  </label>
                {/each}
              </details>
            </fieldset>
          {/if}
          <label>
            Lời giải<textarea
              class="field"
              maxlength="1600"
              rows="3"
              required
              bind:value={item.solution.explanation}></textarea>
          </label>
        </div>
      {/key}
    {/if}
  {/if}

  <footer>
    {#if mode === 'preview'}
      <button class="btn secondary" type="button" onclick={() => (mode = 'form')}>
        <Pencil size={16} /> Chỉnh sửa
      </button>
    {:else}
      <button class="btn secondary" name="intent" value="preview">
        <Eye size={17} /> Xem trước
      </button>
    {/if}
    <button class="btn secondary" name="intent" value="draft"><Save size={16} /> Lưu nháp</button>
    {#if mode === 'preview'}
      <button class="btn" name="intent" value="publish">
        <Send size={16} /> Xuất bản v{(revision ?? 0) + 1}
      </button>
    {:else}
      <p><ListChecks size={17} /> Kiểm tra trong bản xem trước để xuất bản.</p>
    {/if}
  </footer>
</form>

<style>
  .panel {
    max-width: 960px;
    padding: clamp(16px, 3vw, 32px);
    overflow-wrap: anywhere;
  }
  form,
  .question,
  .preview,
  label,
  fieldset,
  article {
    display: grid;
    gap: 18px;
    min-width: 0;
  }
  form,
  .question,
  .preview {
    grid-template-columns: minmax(0, 1fr);
  }
  header,
  footer,
  .upload,
  .option,
  .steps,
  .add,
  .file,
  .steps button {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  header,
  footer,
  .upload,
  .steps {
    flex-wrap: wrap;
  }
  header {
    justify-content: space-between;
  }
  header > div {
    flex: 1 1 340px;
  }
  header,
  footer {
    padding-block: 0 18px;
    border-bottom: 1px solid #e6e8ef;
  }
  footer {
    padding-block: 18px 0;
    border: 0;
    border-top: 1px solid #e6e8ef;
  }
  h2,
  h3,
  p,
  ol {
    margin: 0;
  }
  p {
    font-size: 14px;
    color: #606c82;
    line-height: 1.7;
    font-weight: 400;
  }
  header p {
    margin-top: 6px;
  }
  footer p {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }
  footer .btn:not(.secondary) {
    margin-left: auto;
  }
  label,
  legend,
  .file,
  summary {
    font-size: 14px;
    font-weight: 600;
    gap: 7px;
  }
  details label {
    margin-top: 14px;
  }
  .field {
    font-weight: 400;
    min-width: 0;
    width: 100%;
  }
  .line {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 12px;
  }
  textarea {
    resize: vertical;
    line-height: 1.6;
  }
  .steps {
    gap: 6px;
  }
  .steps button,
  .add,
  .option button {
    border: 0;
    background: none;
    font: inherit;
    font-weight: 600;
    font-size: 13px;
    color: #565e75;
    border-radius: 12px;
    padding: 10px;
    cursor: pointer;
  }
  .steps button {
    background: #f5f6fb;
    flex: auto;
    justify-content: center;
  }
  .steps span {
    display: grid;
    place-items: center;
    width: 23px;
    height: 23px;
    border-radius: 9px;
    background: white;
  }
  .steps [aria-pressed='true'],
  .steps button:hover,
  .add:hover {
    color: #5140c8;
    background: #ece9ff;
  }
  .steps [aria-pressed='true'] span {
    background: #6654e8;
    color: white;
  }
  .add {
    width: fit-content;
    color: #5442c9;
  }
  .option input:first-child {
    accent-color: #6554e8;
    flex-shrink: 0;
    width: 19px;
    height: 19px;
    cursor: pointer;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
    gap: 10px;
  }
  legend {
    margin-bottom: 8px;
  }
  .file,
  summary {
    cursor: pointer;
    color: #5340c5;
  }
  .file input {
    max-width: 220px;
    font: inherit;
  }
  .json {
    min-height: 440px;
    font:
      13px/1.6 ui-monospace,
      monospace;
  }
  article {
    border: 1px solid #e6e8ef;
    border-radius: 16px;
    padding: 18px;
    line-height: 1.6;
    gap: 10px;
  }
  article small {
    font-weight: 600;
    color: #5543c7;
  }
  article details strong {
    display: block;
    margin-top: 12px;
  }
  @media (max-width: 540px) {
    .line {
      grid-template-columns: 1fr;
    }
    footer .btn {
      flex: auto;
    }
    .file {
      flex-wrap: wrap;
    }
  }
</style>
