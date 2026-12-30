import { z } from 'zod';

const key = z
  .string()
  .regex(
    /^[a-z][a-z0-9._-]{0,63}$/,
    'Dùng chữ thường không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang. Bắt đầu bằng chữ.'
  );
const text = (limit: number) =>
  z
    .string()
    .trim()
    .min(1, 'Cần điền nội dung.')
    .max(limit)
    .refine((s) => !s.includes('\0') && s.isWellFormed(), 'Văn bản có ký tự không hợp lệ.');

const skillSchema = z.strictObject({
  id: key,
  subject: text(60),
  goal: text(400),
  requires: z.array(key).max(20).optional()
});
const base = {
  key,
  revision: z.int().positive(),
  purpose: z.enum(['entry', 'probe', 'retry', 'review']),
  skill: key,
  prompt: text(1200),
  hint: text(600).optional()
};
const choiceSchema = z.strictObject({
  ...base,
  kind: z.literal('choice'),
  select: z.enum(['one', 'many']),
  options: z
    .array(z.strictObject({ id: key, label: text(400) }))
    .min(2)
    .max(8),
  solution: z.strictObject({
    accepted_ids: z.array(key).min(1).max(8),
    explanation: text(1600),
    feedback: z.record(key, text(600)).optional()
  })
});
const integerSchema = z.strictObject({
  ...base,
  kind: z.literal('integer'),
  unit: text(40),
  solution: z.strictObject({ value: z.int(), explanation: text(1600) })
});
export const itemSchema = z.discriminatedUnion('kind', [choiceSchema, integerSchema]);
export type ChoiceItem = z.infer<typeof choiceSchema>;
export type IntegerItem = z.infer<typeof integerSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type Item = z.infer<typeof itemSchema>;

const flowSchema = z.strictObject({
  start: key,
  if_incorrect: z.strictObject({ ask: key, if_correct_ask: key }),
  explain_entry: z.strictObject({
    on_correct: z.literal('immediate'),
    on_incorrect: z.literal('after_probes_or_skip'),
    allow_skip_probes: z.literal(true)
  }),
  after_explanation: key,
  review: z.strictObject({
    from: z.literal('first_entry_submission'),
    after_days: z.literal(7),
    reserved_item: key
  })
});

const distinct = (values: string[]) => new Set(values).size === values.length;
const normalize = (value: string) => value.normalize('NFC').replace(/\s+/g, ' ').toLowerCase();

export const scenarioSchema = z
  .strictObject({
    schema_version: z.literal(1),
    lesson_key: key,
    scenario_key: key,
    scenario_revision: z.int().positive(),
    title: text(120),
    locale: z.literal('vi'),
    skills: z.array(skillSchema).min(1).max(20),
    items: z.array(itemSchema).length(5, 'Cần đúng năm câu cho mỗi tình huống.'),
    flow: flowSchema
  })
  .superRefine(({ skills, items, flow }, ctx) => {
    const problem = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: 'custom', path, message });

    const edges = new Map(skills.map((s) => [s.id, s.requires ?? []]));
    if (edges.size !== skills.length) problem(['skills'], 'Các kỹ năng trùng mã.');
    const visited = new Set<string>();
    const visiting = new Set<string>();
    function visit(id: string): void {
      if (visited.has(id)) return;
      if (visiting.has(id)) return problem(['skills'], 'Có vòng lặp giữa các kỹ năng tiên quyết.');
      visiting.add(id);
      for (const prerequisite of edges.get(id) ?? []) {
        if (!edges.has(prerequisite))
          problem(['skills'], 'Thiếu kỹ năng tiên quyết ' + prerequisite);
        else visit(prerequisite);
      }
      visiting.delete(id);
      visited.add(id);
    }
    for (const id of edges.keys()) visit(id);

    const lookup = new Map(items.map((item) => [item.key, item]));
    if (lookup.size !== items.length) problem(['items'], 'Mỗi câu cần mã riêng.');
    if (!distinct(items.map((item) => normalize(item.prompt))))
      problem(['items'], 'Các câu trong tình huống cần đề khác nhau, kể cả câu ôn.');
    const stages: [string, Item['purpose']][] = [
      [flow.start, 'entry'],
      [flow.if_incorrect.ask, 'probe'],
      [flow.if_incorrect.if_correct_ask, 'probe'],
      [flow.after_explanation, 'retry'],
      [flow.review.reserved_item, 'review']
    ];
    if (!distinct(stages.map(([id]) => id))) problem(['flow'], 'Mỗi bước cần một câu riêng.');
    for (const [id, purpose] of stages) {
      const item = lookup.get(id);
      if (item?.purpose !== purpose)
        problem(['flow'], 'Thiếu câu ' + id + ' với vai trò ' + purpose);
      if (purpose !== 'probe' && item?.skill !== lookup.get(flow.start)?.skill)
        problem(['flow'], 'Câu đầu, câu thử lại và câu ôn phải cùng kỹ năng.');
    }
    items.forEach((item, i) => {
      const report = (message: string) => problem(['items', i], message);
      if (!edges.has(item.skill)) report('Thiếu kỹ năng ' + item.skill);
      if (item.kind !== 'choice') return;
      const options = item.options.map((o) => o.id);
      const answers = item.solution.accepted_ids;
      if (!distinct(options) || !distinct(item.options.map((o) => normalize(o.label))))
        report('Có phương án trùng mã hoặc nội dung.');
      if (item.select === 'one' && answers.length !== 1)
        report('Câu chọn một chỉ có một đáp án đúng.');
      if (!distinct(answers) || answers.some((a) => !options.includes(a)))
        report('Đáp án bị lặp hoặc không thuộc câu này.');
      if (Object.keys(item.solution.feedback ?? {}).some((id) => !options.includes(id)))
        report('Phản hồi không khớp với phương án nào.');
    });
  });

export type Scenario = z.infer<typeof scenarioSchema>;
