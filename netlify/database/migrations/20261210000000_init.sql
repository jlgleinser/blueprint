CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE,
  email TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  birthdate DATE,
  age_at_signup INTEGER NOT NULL CHECK (age_at_signup >= 13 AND age_at_signup <= 120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  display_name TEXT,
  onboarding JSONB,
  onboarding_done BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT users_login_present CHECK (username IS NOT NULL OR email IS NOT NULL)
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  refinement_pending BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX sessions_user_id ON sessions (user_id);

CREATE TABLE blueprints (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  ranks JSONB NOT NULL DEFAULT '{}'::jsonb,
  position INTEGER NOT NULL DEFAULT -1
);

CREATE TABLE adjustments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  round_id TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX adjustments_user_id ON adjustments (user_id, created_at);

CREATE TABLE plans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  selections JSONB NOT NULL,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  source_key TEXT NOT NULL,
  kind TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  due_on DATE,
  quarter INTEGER,
  month INTEGER,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (plan_id, source_key)
);
CREATE INDEX tasks_user_id ON tasks (user_id);

CREATE TABLE completions (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period_key TEXT NOT NULL DEFAULT '',
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (task_id, period_key)
);
CREATE INDEX completions_user_id ON completions (user_id);

CREATE TABLE qa_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  round_id TEXT,
  kind TEXT NOT NULL,
  question JSONB NOT NULL,
  answer JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX qa_history_user_id ON qa_history (user_id, created_at);

CREATE TABLE refinements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id TEXT,
  questions JSONB NOT NULL,
  answers JSONB,
  status TEXT NOT NULL,
  failure TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  answered_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX refinements_one_open ON refinements (user_id) WHERE status = 'open';
