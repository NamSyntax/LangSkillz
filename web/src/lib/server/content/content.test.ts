import { describe, expect, it } from 'vitest';
import { courses } from './bank';
import { example, parseSource, snapshot, editToken } from './authoring';
import { scenarioSchema } from './schema';

describe('Course authoring', () => {
  it('validates the complete catalog and keeps lesson IDs globally unique', () => {
    const lessons = courses.flatMap((c) => c.lessons);
    expect(courses).toHaveLength(6);
    expect(courses.every((c) => c.lessons.length >= 2)).toBe(true);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    expect(new Set(lessons.map((l) => l.content.scenario_key)).size).toBe(lessons.length);
    for (const { content } of lessons) {
      const imported = parseSource(JSON.stringify(content));
      expect(imported.content).toEqual(content);
    }
    expect(lessons[0].id).toBe('discounts');
    expect(lessons[0].content.flow.review.reserved_item).toBe('pass');
  });

  it('does not give authors a catalog lesson as the editable template', () => {
    const prompts = new Set(
      courses.flatMap((c) => c.lessons.flatMap((l) => l.content.items.map((item) => item.prompt)))
    );
    for (const item of example('train').items) expect(prompts.has(item.prompt)).toBe(false);
  });

  it('rejects malformed imports, extra fields, blank explanations and broken branches', () => {
    const sample = example('train');
    expect(parseSource('{').message).toBeTruthy();
    expect(scenarioSchema.safeParse({ ...sample, extra: true }).success).toBe(false);
    const wrong = (change: (value: typeof sample) => void) => {
      const copy = structuredClone(sample);
      change(copy);
      expect(scenarioSchema.safeParse(copy).success).toBe(false);
    };
    wrong((s) => {
      s.items[0].solution.explanation = ' ';
    });
    wrong((s) => {
      s.flow.start = 'unknown';
    });
    wrong((s) => {
      s.flow.if_incorrect.ask = s.flow.if_incorrect.if_correct_ask;
    });
    wrong((s) => {
      s.flow.review.reserved_item = s.flow.after_explanation;
    });
    wrong((s) => {
      s.items[4].prompt = s.items[0].prompt;
    });
    wrong((s) => {
      s.items[4].skill = s.items[1].skill;
    });
    wrong((s) => {
      s.items[2].key = s.items[1].key;
    });
    wrong((s) => {
      s.title = 'Không hợp lệ\0';
    });
    wrong((s) => {
      s.skills[0].requires = [s.skills[2].id];
    });
    wrong((s) => {
      s.skills[2].requires = ['missing'];
    });
  });

  it('checks option membership, uniqueness, feedback and answer cardinality', () => {
    const sample = example('train');
    const choice = sample.items[0];
    if (choice.kind !== 'choice') throw new Error('Unexpected fixture.');
    const [a, b] = choice.options.map((o) => o.id);
    for (const ids of [[], [a, b], [a, a], ['missing']]) {
      choice.solution.accepted_ids = ids;
      expect(scenarioSchema.safeParse(sample).success).toBe(false);
    }
    choice.solution.accepted_ids = [a, b];
    choice.select = 'many';
    expect(scenarioSchema.safeParse(sample).success).toBe(true);
    choice.solution.feedback = { missing: 'Invalid feedback' };
    expect(scenarioSchema.safeParse(sample).success).toBe(false);
    delete choice.solution.feedback;
    // Language or programming lessons can ask specifically about capitalization.
    choice.options[0].label = 'Monday';
    choice.options[1].label = 'monday';
    expect(scenarioSchema.safeParse(sample).success).toBe(true);
    choice.options[1].label = choice.options[0].label;
    expect(scenarioSchema.safeParse(sample).success).toBe(false);
  });

  it('owns revision numbers and keeps the old answers intact', () => {
    const first = snapshot(example('train'), null);
    const changed = structuredClone(first);
    changed.scenario_revision = 40;
    changed.items[0].revision = 90;
    changed.items[1].solution.explanation = 'Một giờ bằng sáu mươi phút.';
    const next = snapshot(changed, first);
    expect(next.scenario_revision).toBe(2);
    expect(next.items.map((i) => i.revision)).toEqual([1, 2, 1, 1, 1]);
    expect(first.items[1].solution.explanation).not.toEqual(next.items[1].solution.explanation);
    expect(editToken(1, first)).not.toBe(editToken(1, next));
    expect(editToken(1, null)).not.toBe(editToken(2, null));
  });
});
