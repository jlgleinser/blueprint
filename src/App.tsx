import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { analyze, portraitLook, progressOf } from "./domain/analyze";
import { Portrait } from "./components/Portrait";
import { AuthScreen } from "./components/AuthScreen";
import { Builder } from "./components/Builder";
import { Dashboard } from "./components/Dashboard";
import { Onboarding } from "./components/Onboarding";
import { Refine } from "./components/Refine";
import { Shell } from "./components/Shell";
import { Button, Field } from "./components/ui";
import { N } from "./domain/library";
import type { Ranks } from "./domain/library";
import type { PlanSelections } from "./domain/plan";
import { isFemaleGender } from "./domain/gender";
import { parseMapQuery, type MapId } from "./domain/maps";
import { voiceFor } from "./domain/profile";
import type { AppState } from "./types";
import { DocsPage } from "./pages/DocsPage";
import { HomePage } from "./pages/HomePage";
import { InvitePage } from "./pages/InvitePage";
import { MapPage } from "./pages/MapPage";
import { ParentPortal } from "./pages/ParentPortal";
import "./styles.css";

function usePath(): [string, (next: string) => void] {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const go = useCallback((next: string) => {
    window.history.replaceState({}, "", next);
    setPath((current) => (current === next ? current : next));
  }, []);
  return [path, go];
}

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
  const [path, go] = usePath();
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
      setTab(prefer ?? (next.role === "parent" ? "dash" : next.plan ? "dash" : "build"));
    }
  }, []);

  useEffect(() => {
    if (phase !== "loading" && phase !== "auth" && (path === "/login" || path === "/signup")) go("/");
  }, [phase, path, go]);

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
    go("/");
  }

  async function enterApp() {
    setPhase("loading");
    go("/");
    await refresh();
  }

  if (path.startsWith("/docs")) {
    const slug = path.replace(/^\/docs\/?/, "") || "index";
    return <DocsPage slug={slug} />;
  }
  if (path === "/map") {
    const family = state?.family;
    const ownMap: MapId | null = state?.role === "child"
      ? (family?.mapId ?? (isFemaleGender(state.user.onboarding?.gender) ? "young-women" : "young-men"))
      : null;
    const initialMap = parseMapQuery(new URLSearchParams(window.location.search).get("for")) ?? ownMap ?? "young-men";
    const overlay = state?.role === "child" && family && initialMap === (ownMap ?? "young-men") ? {
      focus: family.focus ?? [],
      suggested: family.suggested ?? [],
      extra: (family.extraGoals ?? []).map((goal) => ({ decisionId: goal.decisionId, title: goal.title })),
      hidden: (family.hidden ?? []).map((item) => item.id),
      label: "Your plan is highlighted on the map.",
    } : null;
    return <MapPage overlay={overlay} initialMap={initialMap} ownMap={ownMap} />;
  }
  if (path.startsWith("/invite/")) return <InvitePage code={decodeURIComponent(path.split("/")[2] ?? "")} />;
  if (path.startsWith("/reset")) return <TokenForm title="Choose a new password" path="/api/auth/reset" fields={["token", "password"]} />;
  if (path.startsWith("/verify")) return <TokenForm title="Confirm your email" path="/api/auth/verify" fields={["token"]} />;
  if (path.startsWith("/pause")) return <TokenForm title="Pause reminders" path="/api/auth/pause" fields={["token"]} />;

  if (phase === "loading") {
    return <div className="app"><p className="muted">{path === "/" || path === "/login" || path === "/signup" ? "Loading…" : "Loading your blueprint…"}</p></div>;
  }
  if (phase === "auth") {
    if (path === "/login") return <AuthScreen mode="login" onDone={enterApp} />;
    if (path === "/signup") return <AuthScreen mode="signup" onDone={enterApp} />;
    return <HomePage />;
  }
  if (!state) return <div className="app"><p className="error">{error || "Something went wrong."}</p></div>;
  if (phase === "onboarding") return <Onboarding username={state.user.username} onDone={(next) => apply(next, "build")} />;
  if (phase === "refine") {
    return <Refine onDone={(next, message) => { setNote(message); apply({ ...next, refinement: { ...next.refinement, pending: false } }, next.plan ? "dash" : "build"); }} />;
  }

  const voice = voiceFor(state.user.onboarding, { title: "", archeLabel: "", topCareer: undefined });
  const girl = state.role === "child" && (state.family?.mapId === "young-women" || (state.family?.mapId !== "young-men" && isFemaleGender(state.user.onboarding?.gender)));
  const brand = girl ? "Blueprint" : "Blueprint For a Man";
  const snapshot = analyze(ranks, { adjustments: state.adjustments, profile: state.user.onboarding });
  const look = portraitLook(snapshot, progressOf(ranks, position));
  const parent = state.role === "parent";
  const title = tab === "account" ? "Settings" : tab === "build" ? "Blueprint" : "Dashboard";
  const nav = parent
    ? [
      { id: "children", label: "Children", active: tab !== "account", onClick: () => setTab("dash") },
      { id: "map", label: "Life map", href: "/map" },
      { id: "guide", label: "Parent guide", href: "/docs/parent-guide" },
      { id: "settings", label: "Settings", active: tab === "account", onClick: () => setTab("account") },
    ]
    : [
      { id: "dash", label: "Dashboard", active: tab === "dash", onClick: () => setTab("dash") },
      { id: "build", label: "Blueprint", active: tab === "build", onClick: () => setTab("build") },
      { id: "map", label: "Life map", href: girl ? "/map?for=young-women" : "/map" },
      { id: "docs", label: "Docs", href: "/docs/index" },
      { id: "settings", label: "Settings", active: tab === "account", onClick: () => setTab("account") },
    ];
  return (
    <Shell
      brand={brand}
      items={nav}
      accountLabel={state.user.displayName || state.user.username || state.user.email || "Account"}
      onLogout={() => { void logout(); }}
      title={parent && tab !== "account" ? undefined : title}
    >
      {error ? <p className="error" role="alert">{error}</p> : null}
      {note ? <div className="note" style={{ marginBottom: 16 }}><div className="kicker">From your check-in</div><p>{note}</p></div> : null}
      {state.role === "child" && state.family?.notices && state.family.notices.length > 0 ? <div className="note">{state.family.notices[state.family.notices.length - 1]?.text}</div> : null}
      {parent && tab !== "account" ? <ParentPortal children={state.family?.children ?? []} onOpenMap={() => { window.location.href = "/map"; }} /> : null}
      {!parent && tab === "dash" ? (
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
      {!parent && tab === "build" ? (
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
    </Shell>
  );
}

function TokenForm(props: { title: string; path: string; fields: string[] }) {
  const token = new URLSearchParams(window.location.search).get("token") ?? "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  return (
    <div className="app">
      <section className="panel">
        <h2>{props.title}</h2>
        <form className="stack" onSubmit={(event) => {
          event.preventDefault();
          const body: Record<string, string> = {};
          if (props.fields.includes("token")) body.token = token;
          if (props.fields.includes("password")) body.password = password;
          void api(props.path, { method: "POST", body: JSON.stringify(body) })
            .then(() => setMessage("Done. You can return home."))
            .catch((err: Error) => setMessage(err.message));
        }}>
          {props.fields.includes("password") ? <Field label="New password"><input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field> : null}
          {message ? <p>{message}</p> : null}
          <Button variant="primary" type="submit">Continue</Button>
        </form>
      </section>
    </div>
  );
}
