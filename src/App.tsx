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
import { PRODUCT_NAME } from "./domain/brand";
import { isFemaleGender } from "./domain/gender";
import { parseMapQuery, type MapId } from "./domain/maps";
import { ProfilePage } from "./pages/ProfilePage";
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
  const [ranks, setRanks] = useState<Ranks>({});
  const [position, setPosition] = useState(-1);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const saveChain = useRef(Promise.resolve());

  const apply = useCallback((next: AppState) => {
    setState(next);
    setRanks(next.blueprint.ranks);
    setPosition(next.blueprint.position);
    if (!next.user.onboardingDone) setPhase("onboarding");
    else if (next.refinement.pending) setPhase("refine");
    else setPhase("app");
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

  if (path.startsWith("/invite/")) return <InvitePage code={decodeURIComponent(path.split("/")[2] ?? "")} />;
  if (path.startsWith("/reset")) return <TokenForm title="Choose a new password" path="/api/auth/reset" fields={["token", "password"]} />;
  if (path.startsWith("/verify")) return <TokenForm title="Confirm your email" path="/api/auth/verify" fields={["token"]} />;
  if (path.startsWith("/pause")) return <TokenForm title="Pause reminders" path="/api/auth/pause" fields={["token"]} />;

  const signedIn = Boolean(state) && phase !== "loading" && phase !== "auth";
  if (phase === "loading") {
    return <div className="app"><p className="muted">Loading…</p></div>;
  }
  if (!signedIn || !state) {
    if (path.startsWith("/docs")) return <DocsPage slug={path.replace(/^\/docs\/?/, "") || "index"} />;
    if (path === "/map") return <MapPage {...mapProps(state, false)} />;
    if (path === "/login" || path === "/profile") return <AuthScreen mode="login" onDone={enterApp} />;
    if (path === "/signup") return <AuthScreen mode="signup" onDone={enterApp} />;
    return <HomePage />;
  }
  if (phase === "onboarding" && path === "/") return <Onboarding username={state.user.username} onDone={(next) => { apply(next); go("/build"); }} />;
  if (phase === "refine" && (path === "/" || path === "/build")) {
    return <Refine onDone={(next, message) => { setNote(message); apply({ ...next, refinement: { ...next.refinement, pending: false } }); go(next.plan ? "/" : "/build"); }} />;
  }

  const voice = voiceFor(state.user.onboarding, { title: "", archeLabel: "", topCareer: undefined });
  const girl = state.role === "child" && (state.family?.mapId === "young-women" || (state.family?.mapId !== "young-men" && isFemaleGender(state.user.onboarding?.gender)));
  const snapshot = analyze(ranks, { adjustments: state.adjustments, profile: state.user.onboarding });
  const look = portraitLook(snapshot, progressOf(ranks, position));
  const parent = state.role === "parent";
  const accountLabel = state.user.displayName || state.user.username || state.user.email || "Profile";
  const nav = parent
    ? [
      { id: "children", label: "Children", href: "/", active: path === "/" },
      { id: "map", label: "Life map", href: "/map", active: path === "/map" },
      { id: "guide", label: "Parent guide", href: "/docs/parent-guide", active: path.startsWith("/docs") },
      { id: "profile", label: "Profile", href: "/profile", active: path === "/profile" },
    ]
    : [
      { id: "dash", label: "Dashboard", href: "/", active: path === "/" },
      { id: "build", label: "Blueprint", href: "/build", active: path === "/build" },
      { id: "map", label: "Life map", href: girl ? "/map?for=young-women" : "/map", active: path === "/map" },
      { id: "docs", label: "Docs", href: "/docs/index", active: path.startsWith("/docs") },
      { id: "profile", label: "Profile", href: "/profile", active: path === "/profile" },
    ];
  const title = path === "/map" ? "Life map" : path.startsWith("/docs") ? (parent ? "Parent guide" : "Docs") : path === "/profile" ? "Profile" : path === "/build" ? "Blueprint" : parent ? "Children" : "Dashboard";
  return (
    <Shell
      brand={PRODUCT_NAME}
      items={nav}
      accountLabel={accountLabel}
      onLogout={() => { void logout(); }}
      title={parent && path === "/" ? undefined : title}
    >
      {error ? <p className="error" role="alert">{error}</p> : null}
      {note ? <div className="note" style={{ marginBottom: 16 }}><div className="kicker">From your check-in</div><p>{note}</p></div> : null}
      {state.role === "child" && state.family?.notices && state.family.notices.length > 0 ? <div className="note">{state.family.notices[state.family.notices.length - 1]?.text}</div> : null}
      {path === "/map" ? <MapPage {...mapProps(state, true)} /> : null}
      {path.startsWith("/docs") ? <DocsPage embedded slug={path.replace(/^\/docs\/?/, "") || "index"} /> : null}
      {path === "/profile" ? (
        <ProfilePage
          name={state.user.displayName || ""}
          email={state.user.email || ""}
          onSaved={refresh}
          onLogout={() => { void logout(); }}
        />
      ) : null}
      {path === "/" && parent ? <ParentPortal children={state.family?.children ?? []} onOpenMap={() => { window.location.href = "/map"; }} /> : null}
      {path === "/" && !parent ? (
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
              onOpenPlan={() => { go("/build"); if (state.plan) saveBlueprint(ranks, N + 1); }}
            />
          </div>
        </div>
      ) : null}
      {path === "/build" && !parent ? (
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
      {path === "/profile" ? <QuestionHistory history={state.history} /> : null}
    </Shell>
  );
}

function mapProps(state: AppState | null, embedded: boolean) {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = parseMapQuery(params.get("for"));
  const family = state?.family;
  const ownMap: MapId | null = state?.role === "child"
    ? (family?.mapId ?? (isFemaleGender(state?.user.onboarding?.gender) ? "young-women" : "young-men"))
    : null;
  const named = family?.children?.find((child) => child.id === params.get("child"));
  const onlyChild = family?.children?.length === 1 ? family.children[0] : undefined;
  const parentDefault = named?.mapId ?? (fromQuery ? undefined : onlyChild?.mapId);
  const initialMap = fromQuery ?? (state?.role === "parent" ? parentDefault : ownMap) ?? ownMap ?? "young-men";
  const overlay = state?.role === "child" && family && initialMap === (ownMap ?? "young-men") ? {
    focus: family.focus ?? [],
    suggested: family.suggested ?? [],
    extra: (family.extraGoals ?? []).map((goal) => ({ decisionId: goal.decisionId, title: goal.title })),
    hidden: (family.hidden ?? []).map((item) => item.id),
    label: "Your plan is highlighted on the map.",
  } : null;
  return { overlay, initialMap, ownMap, embedded };
}

function QuestionHistory(props: { history: AppState["history"] }) {
  return (
    <section className="panel">
      <h3>Question history</h3>
      <div className="history">
        {props.history.length === 0 ? <p className="muted">Your answers will collect here.</p> : null}
        {props.history.map((item) => (
          <article key={item.id}>
            <div className="faint">{item.kind} · {new Date(item.createdAt).toLocaleDateString()}</div>
            <strong>{item.question.prompt || item.question.id}</strong>
            <p>{formatAnswer(item.answer)}</p>
          </article>
        ))}
      </div>
    </section>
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
