/** Only public, stage-appropriate data crosses the server boundary. */
export type PublicItem = {
  key: string;
  purpose: 'entry' | 'probe' | 'retry' | 'review';
  prompt: string;
} & (
  | { kind: 'integer'; unit: string }
  | { kind: 'choice'; select: 'one' | 'many'; options: { id: string; label: string }[] }
);

export type PracticeState = {
  runId: string;
  lessonId: string;
  stepId: string;
  mode: 'practice' | 'review';
  stage: 'question' | 'feedback' | 'complete';
  item: PublicItem | null;
  feedback: null | {
    correct: boolean;
    skipped: boolean;
    /** What the learner submitted, restored after reload. */
    given?: string;
    selectedIds?: string[];
    explanation: string;
    /** Omit answer until it's OK to show it. */
    answer?: string;
    detail?: string;
  };
  canSkip: boolean;
  correct: number;
  total: number;
  dueAt: string | null;
};
export type LessonProgress = {
  lessonId: string;
  started: boolean;
  completed: boolean;
  /** Unfinished run, if any */
  inProgress: boolean;
  dueAt: string | null;
  reviewed: boolean;
  correct: number;
  total: number;
  lastAt: string;
};
export type Mistake = {
  recovery: 'review' | 'retry' | null;
  lessonId: string;
  prompt: string;
  /** Null when hidden during active assessment. */
  answer: string | null;
  explanation: string | null;
  given: string;
  at: string;
};

export type Lesson = { id: string; title: string; progress?: LessonProgress };
export type Course = {
  id: string;
  title: string;
  description: string;
  subject: string;
  art: string;
  joined: boolean;
  lessons: Lesson[];
};
export type Activity = { date: string; total: number; correct: number };
