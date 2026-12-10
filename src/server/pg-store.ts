import { Pool, type PoolClient } from "pg";
import type { Ranks } from "../domain/library";
import type { PlanSelections } from "../domain/plan";
import type { Profile } from "../domain/profile";
import type { TaskDraft } from "../domain/tasks";
import type {
  AdjustmentRecord, CompletionRecord, PlanRecord, QaRecord, RefinementRecord, SessionRecord, Store, TaskRecord, UserRecord,
} from "./store";

export async function resolveDatabaseUrl(): Promise<string | null> {
  const direct = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;
  if (direct) return direct;
  try {
    const mod = await import("@netlify/database") as { getConnectionString?: () => string };
    return mod.getConnectionString?.() || null;
  } catch {
    return null;
  }
}

const pools = new Map<string, Pool>();
const stores = new Map<string, Store>();

function poolFor(url: string): Pool {
  let pool = pools.get(url);
  if (!pool) {
    const local = /localhost|127\.0\.0\.1/.test(url);
    pool = new Pool({
      connectionString: url,
      max: 2,
      ssl: local ? undefined : { rejectUnauthorized: false },
    });
    pools.set(url, pool);
  }
  return pool;
}

function day(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value);
  return text.length >= 10 ? text.slice(0, 10) : text;
}

function stamp(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function userFrom(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    username: row.username ? String(row.username) : null,
    email: row.email ? String(row.email) : null,
    passwordHash: String(row.password_hash),
    birthdate: day(row.birthdate),
    ageAtSignup: Number(row.age_at_signup),
    createdAt: stamp(row.created_at),
    displayName: row.display_name ? String(row.display_name) : null,
    onboarding: (row.onboarding as Profile | null) ?? null,
    onboardingDone: Boolean(row.onboarding_done),
  };
}

function taskFrom(row: Record<string, unknown>): TaskRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    planId: String(row.plan_id),
    sourceKey: String(row.source_key),
    kind: row.kind as TaskRecord["kind"],
    category: String(row.category),
    title: String(row.title),
    detail: String(row.detail ?? ""),
    dueOn: day(row.due_on),
    quarter: row.quarter === null || row.quarter === undefined ? null : Number(row.quarter),
    month: row.month === null || row.month === undefined ? null : Number(row.month),
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order),
  };
}

class PgStore implements Store {
  constructor(private pool: Pool) {}

  private async one(sql: string, params: unknown[]): Promise<Record<string, unknown> | null> {
    const result = await this.pool.query(sql, params);
    return (result.rows[0] as Record<string, unknown> | undefined) ?? null;
  }
  private async many(sql: string, params: unknown[]): Promise<Record<string, unknown>[]> {
    const result = await this.pool.query(sql, params);
    return result.rows as Record<string, unknown>[];
  }

  async findUserByLogin(login: string): Promise<UserRecord | null> {
    const key = login.trim().toLowerCase();
    const row = await this.one("SELECT * FROM users WHERE username = $1 OR email = $1", [key]);
    return row ? userFrom(row) : null;
  }
  async findUserById(id: string): Promise<UserRecord | null> {
    const row = await this.one("SELECT * FROM users WHERE id = $1", [id]);
    return row ? userFrom(row) : null;
  }
  async createUser(user: UserRecord): Promise<"ok" | "taken"> {
    try {
      await this.pool.query(
        `INSERT INTO users (id, username, email, password_hash, birthdate, age_at_signup, created_at, display_name, onboarding, onboarding_done)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)`,
        [user.id, user.username, user.email, user.passwordHash, user.birthdate, user.ageAtSignup, user.createdAt, user.displayName, user.onboarding ? JSON.stringify(user.onboarding) : null, user.onboardingDone],
      );
      return "ok";
    } catch (error) {
      if ((error as { code?: string }).code === "23505") return "taken";
      throw error;
    }
  }
  async updateUser(id: string, patch: Partial<Pick<UserRecord, "displayName" | "onboarding" | "onboardingDone">>): Promise<void> {
    await this.pool.query(
      `UPDATE users SET
         display_name = COALESCE($2, display_name),
         onboarding = CASE WHEN $3::jsonb IS NULL THEN onboarding ELSE $3::jsonb END,
         onboarding_done = COALESCE($4, onboarding_done)
       WHERE id = $1`,
      [
        id,
        patch.displayName === undefined ? null : patch.displayName,
        patch.onboarding === undefined ? null : JSON.stringify(patch.onboarding),
        patch.onboardingDone === undefined ? null : patch.onboardingDone,
      ],
    );
  }
  async createSession(session: SessionRecord): Promise<void> {
    await this.pool.query(
      `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, refinement_pending) VALUES ($1,$2,$3,$4,$5,$6)`,
      [session.id, session.userId, session.tokenHash, session.createdAt, session.expiresAt, session.refinementPending],
    );
  }
  async findSession(tokenHash: string): Promise<SessionRecord | null> {
    const row = await this.one("SELECT * FROM sessions WHERE token_hash = $1 AND expires_at > now()", [tokenHash]);
    if (!row) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      tokenHash: String(row.token_hash),
      createdAt: stamp(row.created_at),
      expiresAt: stamp(row.expires_at),
      refinementPending: Boolean(row.refinement_pending),
    };
  }
  async deleteSession(tokenHash: string): Promise<void> {
    await this.pool.query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
  }
  async setRefinementPending(sessionId: string, pending: boolean): Promise<void> {
    await this.pool.query("UPDATE sessions SET refinement_pending = $2 WHERE id = $1", [sessionId, pending]);
  }
  async getBlueprint(userId: string): Promise<{ ranks: Ranks; position: number }> {
    const row = await this.one("SELECT ranks, position FROM blueprints WHERE user_id = $1", [userId]);
    if (!row) return { ranks: {}, position: -1 };
    return { ranks: (row.ranks as Ranks) ?? {}, position: Number(row.position) };
  }
  async saveBlueprint(userId: string, ranks: Ranks, position: number): Promise<void> {
    await this.pool.query(
      `INSERT INTO blueprints (user_id, ranks, position) VALUES ($1, $2::jsonb, $3)
       ON CONFLICT (user_id) DO UPDATE SET ranks = EXCLUDED.ranks, position = EXCLUDED.position`,
      [userId, JSON.stringify(ranks), position],
    );
  }
  async listAdjustments(userId: string): Promise<AdjustmentRecord[]> {
    const rows = await this.many("SELECT * FROM adjustments WHERE user_id = $1 ORDER BY created_at", [userId]);
    return rows.map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      roundId: String(row.round_id),
      payload: row.payload as AdjustmentRecord["payload"],
      createdAt: stamp(row.created_at),
    }));
  }
  async addAdjustment(row: AdjustmentRecord): Promise<void> {
    await this.pool.query(
      "INSERT INTO adjustments (id, user_id, round_id, payload, created_at) VALUES ($1,$2,$3,$4::jsonb,$5)",
      [row.id, row.userId, row.roundId, JSON.stringify(row.payload), row.createdAt],
    );
  }
  async getPlan(userId: string): Promise<PlanRecord | null> {
    const row = await this.one("SELECT * FROM plans WHERE user_id = $1", [userId]);
    if (!row) return null;
    return { id: String(row.id), userId: String(row.user_id), selections: row.selections as PlanSelections, savedAt: stamp(row.saved_at) };
  }
  async savePlan(userId: string, selections: PlanSelections): Promise<PlanRecord> {
    const existing = await this.getPlan(userId);
    if (existing) {
      const savedAt = new Date().toISOString();
      await this.pool.query("UPDATE plans SET selections = $2::jsonb, saved_at = $3 WHERE id = $1", [existing.id, JSON.stringify(selections), savedAt]);
      return { ...existing, selections, savedAt };
    }
    const created: PlanRecord = { id: crypto.randomUUID(), userId, selections, savedAt: new Date().toISOString() };
    await this.pool.query("INSERT INTO plans (id, user_id, selections, saved_at) VALUES ($1,$2,$3::jsonb,$4)", [created.id, userId, JSON.stringify(selections), created.savedAt]);
    return created;
  }
  async listTasks(userId: string): Promise<TaskRecord[]> {
    const rows = await this.many("SELECT * FROM tasks WHERE user_id = $1 ORDER BY sort_order", [userId]);
    return rows.map(taskFrom);
  }
  async syncTasks(userId: string, planId: string, drafts: TaskDraft[]): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const current = await client.query("SELECT id, source_key FROM tasks WHERE user_id = $1 AND plan_id = $2", [userId, planId]);
      const byKey = new Map<string, string>(current.rows.map((row: { source_key: string; id: string }) => [row.source_key, row.id]));
      const keep: string[] = [];
      for (let index = 0; index < drafts.length; index++) {
        const draft = drafts[index];
        if (!draft) continue;
        const existingId = byKey.get(draft.sourceKey);
        if (existingId) {
          keep.push(existingId);
          await client.query(
            `UPDATE tasks SET kind=$2, category=$3, title=$4, detail=$5, due_on=$6, quarter=$7, month=$8, active=TRUE, sort_order=$9 WHERE id=$1`,
            [existingId, draft.kind, draft.category, draft.title, draft.detail, draft.dueOn, draft.quarter, draft.month, index],
          );
        } else {
          const id = crypto.randomUUID();
          keep.push(id);
          await client.query(
            `INSERT INTO tasks (id, user_id, plan_id, source_key, kind, category, title, detail, due_on, quarter, month, active, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,TRUE,$12)`,
            [id, userId, planId, draft.sourceKey, draft.kind, draft.category, draft.title, draft.detail, draft.dueOn, draft.quarter, draft.month, index],
          );
        }
      }
      if (keep.length === 0) {
        await client.query("UPDATE tasks SET active = FALSE WHERE user_id = $1 AND plan_id = $2", [userId, planId]);
      } else {
        await client.query("UPDATE tasks SET active = FALSE WHERE user_id = $1 AND plan_id = $2 AND NOT (id = ANY($3::text[]))", [userId, planId, keep]);
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
  async setCompletion(userId: string, taskId: string, periodKey: string, completed: boolean, at: string): Promise<boolean> {
    const task = await this.one("SELECT id FROM tasks WHERE id = $1 AND user_id = $2 AND active = TRUE", [taskId, userId]);
    if (!task) return false;
    if (completed) {
      await this.pool.query(
        `INSERT INTO completions (id, task_id, user_id, period_key, completed_at) VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (task_id, period_key) DO NOTHING`,
        [crypto.randomUUID(), taskId, userId, periodKey, at],
      );
    } else {
      await this.pool.query("DELETE FROM completions WHERE task_id = $1 AND period_key = $2", [taskId, periodKey]);
    }
    return true;
  }
  async listCompletions(userId: string): Promise<CompletionRecord[]> {
    const rows = await this.many("SELECT * FROM completions WHERE user_id = $1", [userId]);
    return rows.map((row) => ({
      id: String(row.id),
      taskId: String(row.task_id),
      userId: String(row.user_id),
      periodKey: String(row.period_key),
      completedAt: stamp(row.completed_at),
    }));
  }
  async addQa(rows: QaRecord[]): Promise<void> {
    for (const row of rows) {
      await this.pool.query(
        "INSERT INTO qa_history (id, user_id, round_id, kind, question, answer, created_at) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7)",
        [row.id, row.userId, row.roundId, row.kind, JSON.stringify(row.question), JSON.stringify(row.answer ?? null), row.createdAt],
      );
    }
  }
  async replaceBlueprint(userId: string, rows: QaRecord[]): Promise<void> {
    const client: PoolClient = await this.pool.connect();
    try {
      await client.query("BEGIN");
      for (const row of rows) {
        if (!row.question.id) continue;
        await client.query(
          "DELETE FROM qa_history WHERE user_id = $1 AND kind = 'blueprint' AND question->>'id' = $2",
          [userId, row.question.id],
        );
        await client.query(
          "INSERT INTO qa_history (id, user_id, round_id, kind, question, answer, created_at) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7)",
          [row.id, row.userId, row.roundId, row.kind, JSON.stringify(row.question), JSON.stringify(row.answer ?? null), row.createdAt],
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
  async listQa(userId: string, limit: number): Promise<QaRecord[]> {
    const rows = await this.many(
      "SELECT * FROM qa_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2",
      [userId, limit],
    );
    return rows.reverse().map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      roundId: row.round_id ? String(row.round_id) : null,
      kind: row.kind as QaRecord["kind"],
      question: (row.question as QaRecord["question"]) ?? {},
      answer: row.answer,
      createdAt: stamp(row.created_at),
    }));
  }
  async getOpenRefinement(userId: string): Promise<RefinementRecord | null> {
    const row = await this.one("SELECT * FROM refinements WHERE user_id = $1 AND status = 'open' ORDER BY created_at DESC LIMIT 1", [userId]);
    return row ? refinementFrom(row) : null;
  }
  async createRefinement(row: RefinementRecord): Promise<void> {
    try {
      await this.pool.query(
        `INSERT INTO refinements (id, user_id, session_id, questions, answers, status, failure, created_at)
         VALUES ($1,$2,$3,$4::jsonb,NULL,$5,$6,$7)`,
        [row.id, row.userId, row.sessionId, JSON.stringify(row.questions), row.status, row.failure, row.createdAt],
      );
    } catch (error) {
      if ((error as { code?: string }).code === "23505") return;
      throw error;
    }
  }
  async answerRefinement(id: string, userId: string, answers: unknown, at: string): Promise<void> {
    await this.pool.query(
      "UPDATE refinements SET answers = $3::jsonb, status = 'answered', answered_at = $4 WHERE id = $1 AND user_id = $2",
      [id, userId, JSON.stringify(answers), at],
    );
  }
  async failRefinement(id: string, userId: string, reason: string): Promise<void> {
    await this.pool.query(
      "UPDATE refinements SET status = 'failed', failure = $3 WHERE id = $1 AND user_id = $2",
      [id, userId, reason.slice(0, 300)],
    );
  }
}

function refinementFrom(row: Record<string, unknown>): RefinementRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    sessionId: row.session_id ? String(row.session_id) : null,
    questions: (row.questions as RefinementRecord["questions"]) ?? [],
    answers: row.answers,
    status: row.status as RefinementRecord["status"],
    failure: row.failure ? String(row.failure) : null,
    createdAt: stamp(row.created_at),
    answeredAt: row.answered_at ? stamp(row.answered_at) : null,
  };
}

export function getPgStore(url: string): Store {
  let store = stores.get(url);
  if (!store) {
    store = new PgStore(poolFor(url));
    stores.set(url, store);
  }
  return store;
}
