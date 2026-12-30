import { scenarioSchema, type ChoiceItem, type IntegerItem } from './schema.ts';

type Question =
  | Pick<IntegerItem, 'kind' | 'unit' | 'prompt' | 'solution'>
  | Pick<ChoiceItem, 'kind' | 'select' | 'options' | 'prompt' | 'solution'>;

export function numeric(
  prompt: string,
  unit: string,
  value: number,
  explanation: string
): Question {
  return { kind: 'integer', prompt, unit, solution: { value, explanation } };
}

// IDs are assigned in authoring order and remain independent of the displayed order.
export function choice(
  prompt: string,
  labels: string[],
  correct: number | number[],
  explanation: string,
  feedback?: Record<string, string>
): Question {
  const answers = Array.isArray(correct) ? correct : [correct];
  return {
    kind: 'choice',
    prompt,
    select: Array.isArray(correct) ? 'many' : 'one',
    options: labels.map((label, i) => ({ id: 'o' + (i + 1), label })),
    solution: { accepted_ids: answers.map((n) => 'o' + n), explanation, feedback }
  };
}

export function lesson(
  id: string,
  title: string,
  subject: string,
  goals: [string, string, string],
  [entry, probe1, probe2, retry, review]: [Question, Question, Question, Question, Question]
) {
  const content = scenarioSchema.parse({
    schema_version: 1,
    lesson_key: id,
    scenario_key: id,
    scenario_revision: 1,
    title,
    locale: 'vi',
    skills: [
      { id: id + '.a', subject, goal: goals[0] },
      { id: id + '.b', subject, goal: goals[1] },
      { id: id + '.apply', subject, goal: goals[2], requires: [id + '.a', id + '.b'] }
    ],
    items: [
      { key: 'start', purpose: 'entry', skill: id + '.apply', revision: 1, ...entry },
      { key: 'first', purpose: 'probe', skill: id + '.a', revision: 1, ...probe1 },
      { key: 'second', purpose: 'probe', skill: id + '.b', revision: 1, ...probe2 },
      { key: 'practice', purpose: 'retry', skill: id + '.apply', revision: 1, ...retry },
      { key: 'recall', purpose: 'review', skill: id + '.apply', revision: 1, ...review }
    ],
    flow: {
      start: 'start',
      if_incorrect: { ask: 'first', if_correct_ask: 'second' },
      explain_entry: {
        on_correct: 'immediate',
        on_incorrect: 'after_probes_or_skip',
        allow_skip_probes: true
      },
      after_explanation: 'practice',
      review: { from: 'first_entry_submission', after_days: 7, reserved_item: 'recall' }
    }
  });
  return { id, content };
}
