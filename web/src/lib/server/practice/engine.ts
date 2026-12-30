import { z } from 'zod';
import type { PracticeState, PublicItem } from '../../contracts';
import type { Item, Scenario } from '../content/schema';

const reply = z.union([
  z.array(z.string().min(1).max(64)).min(1).max(8),
  z.int(),
  z.literal('skip')
]);

export const command = z.union([
  z.strictObject({
    lessonId: z
      .string()
      .min(1)
      .max(160)
      .refine((s) => !s.includes('\0') && s.isWellFormed()),
    mode: z.enum(['resume', 'replay', 'review'])
  }),
  z.strictObject({
    runId: z.uuid(),
    stepId: z.uuid(),
    answer: z.union([reply, z.literal('next')])
  })
]);
export type Command = z.infer<typeof command>;
export type Answer = z.infer<typeof reply>;
export type Step = {
  id: string;
  key: string;
  answer: Answer | null;
  correct: boolean | null;
};

export class PracticeError extends Error {
  constructor(
    public status: 404 | 409 | 422,
    message: string
  ) {
    super(message);
  }
}

export function itemFor(content: Scenario, key: string): Item {
  const item = content.items.find((i) => i.key === key);
  if (!item) throw new Error('Không tìm thấy câu hỏi trong phiên bản đã phát hành.');
  return item;
}

// Whitelist instead of removing known private fields. New authoring fields stay private.
function present(item: Item, stepId: string): PublicItem {
  const { key, purpose, prompt, kind } = item;
  if (kind === 'integer') return { key, purpose, prompt, kind, unit: item.unit };
  // The UUID and the published revision are immutable. A reload reproduces the
  // same order, while a new step gets a fresh shuffle without mutating the item.
  const options = item.options.map(({ id, label }) => ({ id, label }));
  const bytes = Buffer.from(stepId.replaceAll('-', ''), 'hex');
  for (let i = options.length - 1; i > 0; i--) {
    const j = bytes[i] % (i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { key, purpose, prompt, kind, select: item.select, options };
}

const skippable = (item: Item) => item.purpose === 'probe' || item.purpose === 'review';

export function sameAnswer(a: Answer, b: Answer): boolean {
  if (!Array.isArray(a) || !Array.isArray(b)) return a === b;
  const sorted = b.toSorted();
  return a.length === b.length && a.toSorted().every((id, i) => id === sorted[i]);
}

export function grade(item: Item, answer: Answer): boolean {
  if (answer === 'skip') {
    if (!skippable(item)) throw new PracticeError(422, 'Câu này cần một đáp án.');
    return false;
  }
  if (item.kind === 'integer') {
    if (typeof answer !== 'number' || !Number.isSafeInteger(answer))
      throw new PracticeError(422, 'Hãy nhập một số nguyên.');
    return answer === item.solution.value;
  }
  if (
    !Array.isArray(answer) ||
    !answer.length ||
    (item.select === 'one' && answer.length !== 1) ||
    new Set(answer).size !== answer.length ||
    answer.some((id) => !item.options.some((o) => o.id === id))
  )
    throw new PracticeError(422, 'Hãy chọn phương án hợp lệ của câu này.');
  return sameAnswer(answer, item.solution.accepted_ids);
}

export function nextKey(content: Scenario, step: Step): string | null {
  const { flow } = content;
  if (step.key === flow.start) return step.correct ? flow.after_explanation : flow.if_incorrect.ask;
  if (step.key === flow.if_incorrect.ask)
    return step.correct ? flow.if_incorrect.if_correct_ask : flow.after_explanation;
  if (step.key === flow.if_incorrect.if_correct_ask) return flow.after_explanation;
  return null;
}

export function describe(item: Item, given?: Answer): string {
  if (given === 'skip') return 'Đã bỏ qua';
  if (item.kind === 'integer') return `${given ?? item.solution.value} ${item.unit}`;
  const ids = Array.isArray(given) ? given : item.solution.accepted_ids;
  return item.options
    .filter((o) => ids.includes(o.id))
    .map((o) => o.label)
    .join(' · ');
}

export function specificFeedback(item: Item, answer: Answer | null): string {
  if (item.kind !== 'choice' || !Array.isArray(answer)) return '';
  const notes = item.solution.feedback ?? {};
  return answer
    .filter((id) => Object.hasOwn(notes, id))
    .map((id) => notes[id])
    .join(' ');
}

function feedback(content: Scenario, step: Step, first: Step): PracticeState['feedback'] {
  if (step.correct === null) return null;
  const item = itemFor(content, step.key);
  const { correct } = step;
  const skipped = step.answer === 'skip';
  const submission = {
    given: step.answer !== null && !skipped ? describe(item, step.answer) : undefined,
    selectedIds: Array.isArray(step.answer) ? step.answer : undefined
  };
  if (item.purpose === 'entry' && !correct) {
    return {
      correct,
      skipped,
      ...submission,
      explanation: 'Chưa chính xác. Thử trả lời một câu ngắn để tìm chỗ dễ nhầm.'
    };
  }

  const notes = [specificFeedback(item, step.answer)];
  // Keep the entry answer private until the final probe is answered or skipped.
  if (item.purpose === 'probe' && nextKey(content, step) === content.flow.after_explanation) {
    const entry = itemFor(content, first.key);
    notes.push(
      `Đáp án câu ban đầu là ${describe(entry)}.`,
      specificFeedback(entry, first.answer),
      entry.solution.explanation
    );
  }
  const detail = notes.filter(Boolean).join(' ');
  return {
    correct,
    skipped,
    ...submission,
    answer: describe(item),
    explanation: item.solution.explanation,
    ...(detail ? { detail } : {})
  };
}

export type Run = {
  id: string;
  lessonId: string;
  review: boolean;
  completed: boolean;
  dueAt: string | null;
  content: Scenario;
};

export function state(run: Run, steps: Step[]): PracticeState {
  const step = steps.at(-1);
  const first = steps[0];
  if (!step || !first) throw new Error('Lượt học thiếu câu hỏi.');
  const stage = run.completed ? 'complete' : step.correct === null ? 'question' : 'feedback';
  const item = itemFor(run.content, step.key);
  return {
    lessonId: run.lessonId,
    runId: run.id,
    stepId: step.id,
    mode: run.review ? 'review' : 'practice',
    stage,
    item: run.completed ? null : present(item, step.id),
    feedback: run.completed ? null : feedback(run.content, step, first),
    canSkip: stage === 'question' && skippable(item),
    correct: steps.filter((s) => s.correct).length,
    total: steps.filter((s) => s.correct !== null && s.answer !== 'skip').length,
    dueAt: run.dueAt
  };
}
