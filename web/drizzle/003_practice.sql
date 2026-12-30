-- A run always uses the revision it started with, even after a new publication.
CREATE TABLE practice_runs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id text NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
    lesson_id text NOT NULL,
    revision integer NOT NULL,
    is_review boolean NOT NULL DEFAULT false,
    started_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    FOREIGN KEY (lesson_id, revision) REFERENCES revisions (lesson_id, revision)
);

CREATE UNIQUE INDEX practice_one_open_run
    ON practice_runs (user_id, lesson_id, is_review) WHERE completed_at IS NULL;
CREATE INDEX practice_runs_history ON practice_runs (user_id, lesson_id, started_at DESC);
CREATE INDEX practice_runs_revision ON practice_runs (lesson_id, revision);

-- Issuing a step persists its opaque token. Only this token can be submitted.
CREATE TABLE practice_steps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id uuid NOT NULL REFERENCES practice_runs (id) ON DELETE CASCADE,
    position smallint NOT NULL CHECK (position > 0),
    item_key text NOT NULL,
    issued_at timestamptz NOT NULL DEFAULT now(),
    assisted_at timestamptz,
    UNIQUE (run_id, position),
    UNIQUE (run_id, item_key)
);

CREATE TABLE practice_attempts (
    step_id uuid PRIMARY KEY REFERENCES practice_steps (id) ON DELETE CASCADE,
    answer jsonb NOT NULL,
    correct boolean NOT NULL,
    submitted_at timestamptz NOT NULL DEFAULT now()
);

-- The first entry submission owns the schedule. Free replays cannot move it.
CREATE TABLE practice_reviews (
    user_id text NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
    lesson_id text NOT NULL REFERENCES lessons (id),
    first_run_id uuid NOT NULL UNIQUE REFERENCES practice_runs (id) ON DELETE CASCADE,
    review_run_id uuid UNIQUE REFERENCES practice_runs (id) ON DELETE CASCADE,
    due_at timestamptz NOT NULL,
    PRIMARY KEY (user_id, lesson_id)
);
CREATE INDEX practice_reviews_due ON practice_reviews (user_id, due_at);
