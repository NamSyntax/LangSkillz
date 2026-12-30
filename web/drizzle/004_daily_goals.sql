-- A missing row uses the application default until the learner chooses a target.
CREATE TABLE daily_goals (
    user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    target smallint NOT NULL CHECK (target IN (3, 5, 10, 15, 20))
);
