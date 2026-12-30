<script lang="ts">
  import { onMount, tick } from 'svelte';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Check from '@lucide/svelte/icons/check';
  import CheckCircle2 from '@lucide/svelte/icons/circle-check';
  import X from '@lucide/svelte/icons/x';
  import XCircle from '@lucide/svelte/icons/circle-x';
  import Lightbulb from '@lucide/svelte/icons/lightbulb';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import CalendarDays from '@lucide/svelte/icons/calendar-days';
  import MoveRight from '@lucide/svelte/icons/move-right';
  import Trophy from '@lucide/svelte/icons/trophy';
  import Sparkles from '@lucide/svelte/icons/sparkles';
  import type { PageProps } from './$types';
  import type { PracticeState } from '../../../lib/contracts';
  import { dateLabel, lessonUrl } from '../../../lib/study';
  import Companion from '../../../lib/ui/Companion.svelte';
  import Confetti from '../../../lib/ui/Confetti.svelte';
  import Sound from '../../../lib/ui/Sound.svelte';

  let { data }: PageProps = $props();
  let run = $state<PracticeState | null>(null);
  let sound: Sound;
  let busy = $state(false),
    message = $state(''),
    number = $state('');
  let selected = $state<string[]>([]);
  let item = $derived(run?.item);
  let feedback = $derived(run?.feedback);
  let courseLink = $derived('/courses/' + data.course.id);
  let next = $derived(
    data.course.lessons.find((l) => l.id !== data.lesson.id && !l.progress?.completed)
  );
  let canCheck = $derived(
    item?.kind === 'integer'
      ? /^-?\d+$/.test(number.trim()) && Number.isSafeInteger(Number(number))
      : selected.length > 0
  );
  let character: 'idle' | 'wave' | 'yes' | 'no' = $derived(
    feedback ? (feedback.skipped ? 'wave' : feedback.correct ? 'yes' : 'no') : 'idle'
  );
  let progress = $derived(
    !item
      ? run
        ? 100
        : 0
      : item.purpose === 'review'
        ? feedback
          ? 100
          : 50
        : item.purpose === 'retry'
          ? feedback
            ? 100
            : 80
          : item.purpose === 'probe'
            ? Math.min(72, 35 + (run?.total ?? 0) * 10)
            : feedback
              ? 32
              : 12
  );
  let prompt = $derived(item?.prompt.split(/(?<=\.) (?=[A-ZÀ-Ỵ][^.!?]*\?$)/u) ?? []);
  const labels = {
    entry: 'Khởi động',
    probe: 'Tìm chỗ dễ nhầm',
    retry: 'Thử sức lần nữa',
    review: 'Ôn tập'
  };
  const cheers = ['Chính xác!', 'Làm tốt lắm!', 'Chuẩn rồi!', 'Bạn làm được rồi!'];
  const session = new AbortController();
  onMount(() => {
    void request({ lessonId: data.lesson.id, mode: data.mode });
    return () => session.abort();
  });
  async function request(command: Record<string, unknown>) {
    if (busy) return;
    busy = true;
    message = '';
    try {
      const res = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(command),
        signal: session.signal
      });
      const body = await res.json();
      if (!res.ok) {
        message = body.message ?? 'Có lỗi khi mở bài. Vui lòng thử lại.';
        return;
      }
      const prev = run;
      run = body;
      if (!prev || prev.stepId !== body.stepId) {
        selected = [];
        number = '';
      }
      if (prev && body.feedback && !body.feedback.skipped) sound.play(body.feedback.correct);
      if (prev && body.stage === 'complete') sound.play(true);
      await tick();
      if (prev) {
        if (body.feedback)
          document.querySelector('.response')?.scrollIntoView({ block: 'nearest' });
        else window.scrollTo({ top: 0 });
      }
    } catch {
      if (!session.signal.aborted)
        message = 'Chưa kết nối được máy chủ. Tải lại để khôi phục lượt học.';
    } finally {
      busy = false;
    }
  }
  function select(id: string) {
    if (busy || feedback || item?.kind !== 'choice') return;
    selected =
      item.select === 'one'
        ? [id]
        : selected.includes(id)
          ? selected.filter((v) => v !== id)
          : [...selected, id];
  }
  function submit(action?: 'skip' | 'next') {
    if (!run || busy || (!action && !canCheck)) return;
    sound.unlock();
    void request({
      runId: run.runId,
      stepId: run.stepId,
      answer: action ?? (item?.kind === 'integer' ? Number(number) : selected)
    });
  }
  function keypress(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.repeat || !item || busy) return;
    const target = e.target;
    const selectedButton =
      target instanceof HTMLButtonElement && target.matches('.option[aria-pressed="true"]');
    if (
      e.key === 'Enter' &&
      (selectedButton ||
        !(target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement))
    ) {
      e.preventDefault();
      submit(feedback ? 'next' : undefined);
    }
    if (item.kind === 'choice' && /^[1-8]$/.test(e.key)) {
      const opt = item.options[Number(e.key) - 1];
      if (opt) select(opt.id);
    }
  }
  function selectedOption(id: string) {
    return feedback ? !!feedback.selectedIds?.includes(id) : selected.includes(id);
  }
</script>

<svelte:window onkeydown={keypress} />
<svelte:head><title>{data.lesson.title} · LearnSkillz</title></svelte:head>
<div class="player">
  <header>
    <a href={courseLink} class="icon" aria-label="Thoát bài học" title="Tiến độ được lưu tự động">
      <X size={21} />
    </a>
    <div class="track" aria-hidden="true"><div style:width={progress + '%'}></div></div>
    <Sound bind:this={sound} />
  </header>
  <main>
    {#if message}
      <div class="panel empty" role="alert">
        <h2>Chưa thể tiếp tục</h2>
        <p>{message}</p>
        <div class="row">
          <a class="btn secondary" href={courseLink}>Về khóa học</a>
          {#if !run && data.mode === 'review'}
            <a class="btn" data-sveltekit-reload href={'/learn/' + data.lesson.id + '?mode=replay'}>
              Luyện lại
            </a>
          {:else}<button class="btn" onclick={() => location.reload()}>Tải lại</button>{/if}
        </div>
      </div>
    {:else if !run}
      <div role="status" class="empty">
        <div style="width:132px"><Companion /></div>
        <h3>Đang chuẩn bị bài học…</h3>
      </div>
    {:else if run.stage === 'complete'}
      <Confetti />
      <section class="finish">
        <div class="medal"><Companion mood="yes" /></div>
        <span class="tag"><Trophy size={17} /> {data.course.title}</span>
        <h1>{run.mode === 'review' ? 'Hoàn thành ôn tập' : 'Hoàn thành bài học'}</h1>
        <p class="muted">{data.lesson.title}</p>
        <div class="panel report">
          <div>
            <CheckCircle2 color="#13986b" /><span>
              {run.total ? run.correct + ' / ' + run.total : 'Đã xem lời giải'}
            </span>
            <p>{run.total ? 'Câu trả lời đúng' : 'Có trợ giúp'}</p>
          </div>
          {#if run.dueAt}
            <div>
              <CalendarDays color="#6952e7" /><span>{dateLabel(run.dueAt)}</span>
              <p>Ngày ôn tập</p>
            </div>
          {/if}
        </div>
        <div class="end-actions">
          <a class="btn secondary" href="/">Về hôm nay</a>
          {#if next}<a class="btn" href={lessonUrl(next, data.now)}>
              Bài tiếp theo <ArrowRight size={18} />
            </a>
          {:else}<a class="btn" href="/progress">Xem tiến độ <ArrowRight size={18} /></a>{/if}
        </div>
        <a class="link" href={'/learn/' + data.lesson.id + '?mode=replay'} data-sveltekit-reload>
          <RotateCcw size={16} /> Luyện lại
        </a>
      </section>
    {:else if item}
      {#key run.stepId}
        <article class="question">
          <div class="breadcrumb">
            <span class="tag"><Sparkles size={15} />{labels[item.purpose]}</span>
            <span>{data.course.title}</span>
          </div>
          <div class="intro">
            <div class="mascot">
              {#key feedback}<Companion mood={character} />{/key}
            </div>
            <div class="speech panel">
              <h1>{prompt.slice(0, -1).join(' ') || item.prompt}</h1>
              {#if prompt.length > 1}<p>{prompt.at(-1)}</p>{/if}
            </div>
          </div>
          {#if item.kind === 'choice'}
            <div class="hint">
              {item.select === 'many' ? 'Chọn tất cả đáp án đúng' : 'Chọn một đáp án'}
            </div>
            <div
              class={[
                'options',
                {
                  stack: item.options.some((o) => o.label.length > 50),
                  shake: feedback && !feedback.correct && !feedback.skipped
                }
              ]}
            >
              {#each item.options as option, index}
                <button
                  class={[
                    'option',
                    {
                      selected: selectedOption(option.id),
                      good: feedback?.correct && selectedOption(option.id),
                      wrong: feedback && !feedback.correct && selectedOption(option.id)
                    }
                  ]}
                  aria-pressed={selectedOption(option.id)}
                  disabled={!!feedback || busy}
                  onclick={() => select(option.id)}
                >
                  <span class="letter">{String.fromCharCode(65 + index)}</span>
                  <span>{option.label}</span>
                  {#if selectedOption(option.id)}
                    {#if feedback && !feedback.correct}<XCircle size={21} />{:else}<CheckCircle2
                        size={21}
                      />{/if}
                  {/if}
                </button>
              {/each}
            </div>
          {:else}
            <label class="hint" for="answer">Nhập đáp án bằng số nguyên</label>
            <div class={['value', { shake: feedback && !feedback.correct && !feedback.skipped }]}>
              {#if feedback}
                <div class="written">{feedback.given ?? 'Đã bỏ qua'}</div>
              {:else}
                <input
                  id="answer"
                  name="answer"
                  type="text"
                  enterkeyhint="done"
                  inputmode="numeric"
                  autocomplete="off"
                  maxlength="17"
                  placeholder="Nhập số"
                  bind:value={number}
                />
                <div class="unit">{item.unit}</div>
              {/if}
            </div>
            {#if number && !canCheck}<div role="alert" class="warning">
                Hãy nhập số nguyên hợp lệ.
              </div>{/if}
          {/if}
        </article>
      {/key}
      <div aria-live="polite">
        {#if feedback}
          {#if feedback.correct}<Confetti />{/if}
          <section
            class={['response', feedback.skipped ? 'neutral' : feedback.correct ? 'right' : 'oops']}
          >
            <div class="row">
              {#if feedback.skipped}<Lightbulb />{:else if feedback.correct}<CheckCircle2
                />{:else}<XCircle />{/if}
              <h2>
                {feedback.skipped
                  ? 'Cùng xem lời giải'
                  : feedback.correct
                    ? cheers[(run.correct - 1) % cheers.length]
                    : 'Thử nhìn lại nhé!'}
              </h2>
            </div>
            {#if !feedback.correct && feedback.answer}<b>Đáp án đúng · {feedback.answer}</b>{/if}
            <p>{feedback.explanation}</p>
            {#if feedback.detail}<p class="detail">{feedback.detail}</p>{/if}
            <div class="after">
              <button class="btn" disabled={busy} onclick={() => submit('next')}>
                Tiếp tục <ArrowRight size={19} />
              </button>
            </div>
          </section>
        {:else}
          <div class="actions">
            {#if run.canSkip}
              <button class="link" disabled={busy} onclick={() => submit('skip')}>
                <Lightbulb size={18} /> Xem lời giải
              </button>
            {:else}
              <span class="muted desktop">Chọn xong, nhấn Enter <MoveRight size={16} /></span>
            {/if}
            <button class="btn" disabled={!canCheck || busy} onclick={() => submit()}>
              Kiểm tra <Check size={19} />
            </button>
          </div>
        {/if}
      </div>
    {/if}
  </main>
</div>

<style>
  .player {
    width: min(100%, 980px);
    margin: auto;
    padding: 28px 32px 60px;
  }
  header {
    display: flex;
    align-items: center;
    gap: 26px;
  }
  .track {
    border-radius: 20px;
    height: 15px;
    flex: 1;
    overflow: hidden;
    background: #e6e7f4;
  }
  .track > div {
    position: relative;
    background: linear-gradient(90deg, #7b5af4, #9982ff);
    border-radius: inherit;
    height: 100%;
    transition: width 0.5s ease;
  }
  .track > div:after {
    content: '';
    position: absolute;
    background: #fff4;
    inset: 3px 6px auto;
    height: 4px;
    border-radius: 6px;
  }
  main {
    max-width: 760px;
    margin: clamp(30px, 7vh, 80px) auto 0;
  }
  .breadcrumb {
    overflow-wrap: anywhere;
    display: flex;
    align-items: center;
    gap: 13px;
    font-size: 13px;
    color: var(--sub);
  }
  .breadcrumb .tag {
    flex-shrink: 0;
  }
  .intro {
    display: flex;
    align-items: center;
    gap: 20px;
    margin: 28px 0;
  }
  .mascot {
    width: 150px;
    flex-shrink: 0;
  }
  .speech {
    min-width: 0;
    padding: 24px 27px;
    flex: 1;
    position: relative;
    box-shadow: 0 4px 0 #e8e8f5;
    z-index: 0;
  }
  .speech:before {
    content: '';
    position: absolute;
    left: -10px;
    top: 44%;
    width: 18px;
    height: 18px;
    background: white;
    border-left: 1px solid var(--edge);
    border-bottom: 1px solid var(--edge);
    transform: rotate(45deg);
    z-index: -1;
  }
  .speech h1 {
    text-wrap: balance;
    overflow-wrap: anywhere;
    font-size: clamp(21px, 2.3vw, 28px);
    font-weight: 820;
    line-height: 1.32;
    letter-spacing: -0.016em;
    white-space: pre-line;
  }
  .speech p {
    margin-top: 9px;
    font-size: 16px;
    overflow-wrap: anywhere;
  }
  .question {
    animation: enter 0.28s ease;
  }
  .hint {
    display: block;
    color: var(--sub);
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 12px;
  }
  .options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .options.stack {
    grid-template-columns: 1fr;
  }
  .option,
  .value {
    border-radius: 18px;
    border: 2px solid #e2e4f1;
    background: white;
    box-shadow: 0 3px 0 #e2e4f1;
    min-height: 80px;
    display: flex;
    align-items: center;
    padding: 16px;
    gap: 16px;
    font: 800 20px/1.35 var(--display);
    text-align: left;
    overflow-wrap: anywhere;
  }
  .letter {
    background: #f1f3f9;
    color: #737998;
    width: 36px;
    height: 36px;
    border-radius: 11px;
    font-size: 16px;
    display: grid;
    place-items: center;
    flex: none;
  }
  .option > span + span {
    flex: 1;
  }
  .option:not(:disabled):hover {
    border-color: #b4a8ff;
    transform: translateY(-2px);
  }
  .option.selected {
    background: #f0ecff;
    color: #5236cc;
    border-color: #7b64f4;
    box-shadow: 0 3px 0 #6755d4;
  }
  .selected .letter {
    color: white;
    background: var(--primary);
  }
  .option:disabled {
    opacity: 1;
  }
  .option.good {
    background: #dcfaee;
    color: #006940;
    border-color: #44be90;
    box-shadow: 0 3px 0 #21a779;
    animation: pop 0.42s ease;
  }
  .option.wrong {
    background: #fff0f1;
    color: #b63651;
    border-color: #fc8898;
    box-shadow: 0 3px 0 #ec6d80;
  }
  .good .letter {
    background: #1caf78;
  }
  .wrong .letter {
    background: #ed647c;
  }
  .shake {
    animation: shake 0.4s ease;
  }
  @keyframes shake {
    20%,
    60% {
      transform: translateX(-5px);
    }
    40%,
    80% {
      transform: translateX(5px);
    }
  }
  @keyframes pop {
    45% {
      transform: scale(1.04);
    }
  }
  .value {
    padding: 0 21px;
    font-size: 22px;
    gap: 10px;
  }
  .value:focus-within {
    border-color: #8c74ff;
    box-shadow: 0 3px 0 #7665dd;
  }
  input {
    margin: 0;
    padding: 16px 0;
    flex: 1;
    width: 100%;
    min-width: 0;
    border: none;
    background: transparent;
    outline: 0;
  }
  .unit {
    color: var(--sub);
    min-width: 32px;
    max-width: 55%;
    font-size: 17px;
  }
  .actions,
  .after {
    display: flex;
    align-items: center;
    gap: 16px;
    justify-content: space-between;
    margin-top: 32px;
  }
  .actions {
    padding: 24px 0;
    border-top: 1px solid var(--edge);
  }
  .actions .btn,
  .after .btn {
    margin-left: auto;
    min-width: 155px;
  }
  .response {
    animation: enter 0.25s ease;
    border-radius: 21px;
    margin-top: 26px;
    padding: 22px 26px 25px;
    overflow-wrap: anywhere;
  }
  .response h2 {
    font-size: 23px;
  }
  .response p,
  .response b {
    display: block;
    margin-top: 8px;
  }
  .response .detail {
    border-top: 1px solid #23264420;
    padding-top: 11px;
  }
  .after {
    margin-top: 17px;
  }
  .right {
    background: #dcf9ed;
    color: #056743;
  }
  .right button {
    background: #11865c;
    box-shadow: 0 3px 0 #04603f;
  }
  .oops {
    background: #ffe9ea;
    color: #9c2840;
  }
  .oops button {
    background: #d84863;
    box-shadow: 0 3px 0 #a72d48;
  }
  .neutral {
    background: #ece9ff;
    color: #5942ae;
  }
  .finish {
    display: grid;
    justify-items: center;
    gap: 12px;
    text-align: center;
    animation: enter 0.42s ease;
  }
  .medal {
    width: min(228px, 60vw);
  }
  .report {
    display: flex;
    width: min(100%, 460px);
    padding: 21px 5px;
    margin: 12px 0;
  }
  .report div {
    flex: 1;
    display: grid;
    justify-items: center;
    gap: 7px;
  }
  .report div + div {
    border-left: 1px solid var(--edge);
  }
  .report span {
    font: 900 22px var(--display);
  }
  .report p {
    color: var(--sub);
    font-size: 13px;
  }
  .end-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 15px;
    margin-bottom: 12px;
  }
  @media (max-width: 660px) {
    .player {
      padding: 16px 16px 38px;
    }
    header {
      gap: 14px;
    }
    main {
      margin-top: 24px;
    }
    .intro {
      gap: 12px;
      margin: 21px 0;
    }
    .mascot {
      width: 21%;
      max-width: 120px;
    }
    .speech {
      padding: 16px;
    }
    .speech h1 {
      font-size: 19px;
    }
    .speech p {
      font-size: 14px;
    }
    .options {
      grid-template-columns: 1fr;
      gap: 11px;
    }
    .option,
    .value {
      padding: 11px 14px;
      min-height: 58px;
      font-size: 18px;
      gap: 12px;
      border-radius: 14px;
    }
    .value {
      padding: 0 13px;
    }
    .letter {
      width: 32px;
      height: 32px;
    }
    .desktop {
      display: none;
    }
    .actions {
      margin-top: 24px;
      padding: 17px 0;
    }
    .actions .btn {
      min-width: 116px;
    }
    .actions .btn:only-child,
    .after .btn {
      width: 100%;
    }
    .response {
      padding: 16px 18px 22px;
    }
    .response h2 {
      font-size: 20px;
    }
    .end-actions .btn {
      padding: 11px 14px;
      font-size: 13px;
    }
  }
</style>
