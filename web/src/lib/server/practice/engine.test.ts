import { describe, expect, it } from 'vitest';
import sample from '../../../../../docs/vi-du/bai-giam-gia.json' with { type: 'json' };
import { scenarioSchema, type ChoiceItem } from '../content/schema';
import {
  command,
  grade,
  itemFor,
  nextKey,
  PracticeError,
  sameAnswer,
  state,
  type Answer,
  type Run,
  type Step
} from './engine';

const content = scenarioSchema.parse(sample);
const run: Run = {
  id: crypto.randomUUID(),
  lessonId: 'discounts',
  content,
  completed: false,
  dueAt: null,
  review: false
};
const step = (key: string, answer: Answer | null): Step => ({
  id: crypto.randomUUID(),
  key,
  answer,
  correct: answer === null ? null : grade(itemFor(content, key), answer)
});

describe('Scoring and input boundaries', () => {
  const entry = itemFor(content, 'jacket') as ChoiceItem;
  const many: ChoiceItem = {
    ...entry,
    select: 'many',
    options: entry.options.toReversed(),
    solution: { ...entry.solution, accepted_ids: ['j2', 'j4'] }
  };
  it('compares sets of option IDs independently of order', () => {
    expect(grade(many, ['j4', 'j2'])).toBe(true);
    expect(grade(many, ['j2'])).toBe(false);
    expect(sameAnswer(['j2', 'j4'], ['j4', 'j2'])).toBe(true);
    expect(sameAnswer(['j2', 'j4'], ['j4', 'j4'])).toBe(false);
  });
  it('rejects invalid or empty answers without treating them as incorrect', () => {
    for (const input of [[], ['j1', 'j2'], ['b1'], 'skip', 120] satisfies Answer[]) {
      expect(() => grade(entry, input)).toThrow(PracticeError);
    }
    expect(() => grade(many, ['j2', 'j2'])).toThrow(PracticeError);
    const integer = itemFor(content, 'bag');
    for (const input of [NaN, 60.01, Infinity, ['60'], 'skip'] satisfies Answer[]) {
      expect(() => grade(integer, input)).toThrow(PracticeError);
    }
    expect(grade(integer, 0)).toBe(false);
    expect(grade(integer, 60)).toBe(true);
  });
  it('accepts only known fields and refuses client-supplied grades or user IDs', () => {
    const submission = { runId: run.id, stepId: crypto.randomUUID(), answer: ['j1'] };
    expect(command.safeParse(submission).success).toBe(true);
    for (const extra of [
      { userId: 'other' },
      { correct: true },
      { answer: '60' },
      { answer: [] },
      { answer: 2.5 }
    ]) {
      expect(command.safeParse({ ...submission, ...extra }).success).toBe(false);
    }
  });
});

describe('Adaptive practice', () => {
  const wrong = step('jacket', ['j1']);
  it('withholds solutions and the reserved review, including after a wrong entry', () => {
    const question = step('jacket', null);
    const first = state(run, [question]);
    expect(first.item).toMatchObject({ kind: 'choice', purpose: 'entry' });
    expect(first.item).not.toHaveProperty('solution');
    expect(state(run, [question])).toEqual(first);
    const reply = state(run, [wrong]);
    expect(reply.feedback?.correct).toBe(false);
    expect(reply.feedback).not.toHaveProperty('answer');
    expect(reply.feedback).not.toHaveProperty('detail');
    expect(JSON.stringify(reply)).not.toContain('tiền được giảm');
    expect(JSON.stringify(reply)).not.toContain('monthly pass');
    expect(nextKey(content, wrong)).toBe('by');
  });
  it('explains the initial mistake after a failed or skipped first probe', () => {
    for (const given of [['b1'], 'skip'] satisfies Answer[]) {
      const probe = step('by', given);
      expect(nextKey(content, probe)).toBe('bag');
      const { feedback } = state(run, [wrong, probe]);
      expect(feedback?.explanation).toContain('Fell by');
      expect(feedback?.detail).toContain('30 USD');
      expect(feedback?.detail).toContain('120 USD');
      expect(feedback?.skipped).toBe(given === 'skip');
    }
  });
  it('retains the original explanation until the second probe if the first succeeds', () => {
    const probe = step('by', ['b2']);
    expect(nextKey(content, probe)).toBe('remaining');
    expect(state(run, [wrong, probe]).feedback?.detail).toBeUndefined();
    const second = step('remaining', 80);
    expect(state(run, [wrong, probe, second]).feedback?.detail).toContain('120 USD');
    expect(nextKey(content, second)).toBe('bag');
  });
  it('bypasses both probes on success, and never issues review in a regular run', () => {
    expect(nextKey(content, step('jacket', ['j2']))).toBe('bag');
    expect(nextKey(content, step('bag', 60))).toBeNull();
    expect(nextKey(content, step('pass', 51))).toBeNull();
  });
});
