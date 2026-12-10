import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { analyze, portraitLook, progressOf } from "./domain/analyze";
import { Portrait } from "./components/Portrait";
import { AuthScreen } from "./components/AuthScreen";
import { Builder } from "./components/Builder";
import { Dashboard } from "./components/Dashboard";
import { Onboarding } from "./components/Onboarding";
import { Refine } from "./components/Refine";
import { Button } from "./components/ui";
import { N } from "./domain/library";
import type { Ranks } from "./domain/library";
import type { PlanSelections } from "./domain/plan";
import { voiceFor } from "./domain/profile";
import type { AppState } from "./types";
import "./styles.css";

type Phase = "loading" | "auth" | "onboarding" | "refine" | "app";

function formatAnswer(answer: unknown): string {
  if (typeof answer === "string" || typeof answer === "number") return String(answer);
  if (Array.isArray(answer)) return answer.map((item) => String(item)).join(" · ");
  if (answer && typeof answer === "object") {
    const row = answer as { order?: number[]; text?: string; value?: number };
    if (typeof row.text === "string") return row.text;
    if (typeof row.value === "number") return `${row.value} of 5`;
    if (Array.isArray(row.order)) return row.order.join(", ");
  }
  return "";
}

export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [tab, setTab] = useState<"dash" | "build" | "account">("build");
  const [ranks, setRanks] = useState<Ranks>({});
  const [position, setPosition] = useState(-1);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const saveChain = useRef(Promise.resolve());

  const apply = useCallback((next: AppState, prefer?: "dash" | "build") => {
    setState(next);
    setRanks(next.blueprint.ranks);
    setPosition(next.blueprint.position);
    if (!next.user.onboardingDone) setPhase("onboarding");
    else if (next.refinement.pending) setPhase("refine");
    else {
      setPhase("app");
      setTab(prefer ?? (next.plan ? "dash" : "build"));
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const next = await api<AppState>("/api/state");
      apply(next);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) {
        setState(null);
        setPhase("auth");
      } else {
        setError(err instanceof Error ? err.message : "Couldn't load your blueprint.");
        setPhase("auth");
      }
    }
  }, [apply]);

  useEffect(() => { void refresh(); }, [refresh]);

  function saveBlueprint(nextRanks: Ranks, nextPosition: number) {
    setRanks(nextRanks);
    setPosition(nextPosition);
    saveChain.current = saveChain.current.then(async () => {
      try {
        await api("/api/blueprint", { method: "PUT", body: JSON.stringify({ ranks: nextRanks, position: nextPosition }) });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't save.");
      }
    });
  }

  async function savePlan(selections: PlanSelections) {
    const next = await api<AppState>("/api/plan", { method: "PUT", body: JSON.stringify({ selections }) });
    setState(next);
    setError("");
  }

  async function toggleTask(id: string, completed: boolean) {
    const next = await api<AppState>(`/api/tasks/${encodeURIComponent(id)}`, { method: "POST", body: JSON.stringify({ completed }) });
    setState(next);
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
    setState(null);
    setPhase("auth");
  }

  if (phase === "loading") return <div className="app"><p>Loading your blueprint…</p></div>;
  if (phase === "auth") return <AuthScreen onDone={refresh} />;
  if (!state) return <div className="app"><p className="error">{error || "Something went wrong."}</p></div>;
  if (phase === "onboarding") return <Onboarding username={state.user.username} onDone={(next) => apply(next, "build")} />;
  if (phase === "refine") {
    return <Refine onDone={(next, message) => { setNote(message); apply({ ...next, refinement: { ...next.refinement, pending: false } }, next.plan ? "dash" : "build"); }} />;
  }

  const voice = voiceFor(state.user.onboarding, { title: "", archeLabel: "", topCareer: undefined });
  const snapshot = analyze(ranks, { adjustments: state.adjustments, profile: state.user.onboarding });
  const look = portraitLook(snapshot, progressOf(ranks, position));
  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand"><span>Ages 13 and up</span>Blueprint For a Man</h1>
        <nav className="tabs">
          <Button variant={tab === "dash" ? "primary" : "ghost"} onClick={() => setTab("dash")}>Dashboard</Button>
          <Button variant={tab === "build" ? "primary" : "ghost"} onClick={() => setTab("build")}>Blueprint</Button>
          <Button variant={tab === "account" ? "primary" : "ghost"} onClick={() => setTab("account")}>Account</Button>
        </nav>
      </header>
      {error ? <p className="error" role="alert">{error}</p> : null}
      {note ? <div className="note" style={{ marginBottom: 16 }}><div className="kicker">From your check-in</div><p>{note}</p></div> : null}
      {tab === "dash" ? (
        <div className="layout">
          <aside className="portrait-col">
            <Portrait look={look} answered={snapshot.tally.answered} total={N} title={snapshot.title} build={snapshot.build} />
          </aside>
          <div className="main-col">
        <Dashboard
          greeting={voice.greeting}
          title={snapshot.title}
          dash={state.dashboard}
          explanation={state.explanation}
          notes={state.notes}
          hasPlan={Boolean(state.plan)}
          onToggle={(id, completed) => { void toggleTask(id, completed).catch((err: Error) => setError(err.message)); }}
          onOpenPlan={() => { setTab("build"); if (state.plan) saveBlueprint(ranks, N + 1); }}
        />
          </div>
        </div>
      ) : null}
      {tab === "build" ? (
        <Builder
          ranks={ranks}
          position={position}
          profile={state.user.onboarding}
          adjustments={state.adjustments}
          planSelections={state.plan?.selections ?? {}}
          tracking={Boolean(state.plan)}
          onChange={(nextRanks, nextPosition) => { void saveBlueprint(nextRanks, nextPosition); }}
          onSavePlan={savePlan}
        />
      ) : null}
      {tab === "account" ? (
        <section className="panel">
          <h2>{state.user.displayName || state.user.username || state.user.email}</h2>
          <p className="muted">Age {state.user.age}. {state.user.onboarding ? `${state.user.onboarding.schoolStage} · ${state.user.onboarding.region}` : ""}</p>
          <Button onClick={() => { void logout(); }}>Log out</Button>
          <h3>Question history</h3>
          <div className="history">
            {state.history.length === 0 ? <p className="muted">Your answers will collect here.</p> : null}
            {state.history.map((item) => (
              <article key={item.id}>
                <div className="faint">{item.kind} · {new Date(item.createdAt).toLocaleDateString()}</div>
                <strong>{item.question.prompt || item.question.id}</strong>
                <p>{formatAnswer(item.answer)}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
