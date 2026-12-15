import type { Adjustments } from "./domain/analyze";
import type { Ranks } from "./domain/library";
import type { PlanSelections } from "./domain/plan";
import type { Profile } from "./domain/profile";
import type { RefineQuestion } from "./domain/refine";
import type { Dashboard, TrackedTask } from "./domain/tasks";

export interface FamilyState {
  children?: { id: string; name: string | null; kind: string; emailVerified: boolean; mapId?: "young-men" | "young-women" }[];
  notices?: { id: string; text: string }[];
  focus?: string[];
  suggested?: string[];
  extraGoals?: { id: string; title: string; decisionId: string; active: boolean }[];
  hidden?: { id: string }[];
  mapId?: "young-men" | "young-women";
}

export interface AppState {
  user: {
    id: string;
    username: string | null;
    email: string | null;
    displayName: string | null;
    age: number;
    onboarding: Profile | null;
    onboardingDone: boolean;
  };
  blueprint: { ranks: Ranks; position: number };
  adjustments: Adjustments;
  plan: { id: string; selections: PlanSelections; savedAt: string } | null;
  tasks: TrackedTask[];
  completions: { taskId: string; periodKey: string }[];
  dashboard: Dashboard;
  today: string;
  refinement: { pending: boolean; round: { id: string; questions: RefineQuestion[] } | null };
  history: { id: string; kind: string; question: { id?: string; prompt?: string; options?: string[] }; answer: unknown; createdAt: string }[];
  explanation: string | null;
  notes: string[];
  role?: "parent" | "child";
  family?: FamilyState;
}
