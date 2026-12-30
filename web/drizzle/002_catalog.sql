CREATE TABLE courses (
  id text PRIMARY KEY,
  title text NOT NULL CHECK (length(trim(title)) > 0),
  subject text NOT NULL,
  description text NOT NULL,
  art text NOT NULL,
  author_id text REFERENCES "user"(id) ON DELETE RESTRICT,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX courses_author_idx ON courses(author_id);

CREATE TABLE lessons (
  id text PRIMARY KEY,
  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  position integer NOT NULL,
  published_revision integer,
  draft jsonb
);
CREATE INDEX lessons_by_course ON lessons(course_id, position);

CREATE TABLE revisions (
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  content jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (lesson_id,revision)
);
ALTER TABLE lessons ADD CONSTRAINT published_snapshot
  FOREIGN KEY (id, published_revision) REFERENCES revisions(lesson_id, revision)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE enrollments (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,course_id)
);
