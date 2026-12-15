import { useEffect, useMemo, useState, type FormEvent } from "react";
import { api } from "../api";
import { Button, Field, Modal } from "../components/ui";
import { Ranker } from "../components/Ranker";
import { CONCERNS, PRIORITY_OPTIONS, SCHOOL_TYPES } from "../domain/family";
import { enjoyChips, splitEnjoyment } from "../domain/enjoy";
import { GENDERS, SCHOOL_STAGES, US_STATES } from "../domain/profile";

interface ChildCard { id: string; name: string | null; kind: string; emailVerified: boolean }
interface Detail {
  child: { id: string; name: string | null; age: number; email: string | null; emailVerified: boolean; timezone: string };
  enrollment: { firstName: string; schoolStage: string; region: string; healthNotes?: string } | null;
  diffs: { field: string; parent: string; child: string }[];
  survey: { hope: string; worries: string; strengths: string; avoid: string; concerns: string[]; priorities?: string[] } | null;
  summary: string;
  privateNote: string;
  analysis: { title: string; archetype: string; traits: string[]; careers: { name: string; pct: number }[] };
  tasks: { id: string; title: string; category: string; kind: string }[];
  history: { id: string; question: { prompt?: string }; answer: unknown }[];
  accountability: { daily: boolean; weekly: boolean; sendTime: string; timezone: string; parentSummary: boolean; paused: boolean } | null;
  edits: { id: string; status: string; proposal: { summary: string }; prompt: string }[];
  mapId?: "young-men" | "young-women";
  mapChoice?: "young-men" | "young-women" | null;
}

const CHIPS = enjoyChips();
const URGENCY = [
  { value: 1, label: "Low" },
  { value: 2, label: "Mild" },
  { value: 3, label: "Steady" },
  { value: 4, label: "Pressing" },
  { value: 5, label: "Urgent" },
];
const SURVEY_STEPS = ["Priorities", "Concerns", "How urgent", "In your words"];

function browserZone(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return zone;
  } catch {
    return "America/Chicago";
  }
}

function emptyForm() {
  return {
    firstName: "",
    age: "14",
    gender: "young-man",
    schoolStage: "high",
    schoolType: "public",
    region: "Texas",
    timezone: browserZone(),
    email: "",
    enjoy: [] as string[],
    healthNotes: "",
  };
}

export function ParentPortal(props: { children: ChildCard[]; onOpenMap: (childId: string) => void }) {
  const [childId, setChildId] = useState("");
  const [cards, setCards] = useState<Detail[]>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [zoneOpen, setZoneOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [proposal, setProposal] = useState<{ id: string; summary: string; notice?: string } | null>(null);
  const [priorities, setPriorities] = useState<number[]>([]);
  const [concerns, setConcerns] = useState<string[]>([]);
  const [urgency, setUrgency] = useState(3);
  const [hope, setHope] = useState("");
  const [worries, setWorries] = useState("");
  const [strengths, setStrengths] = useState("");
  const [avoid, setAvoid] = useState("");
  const [surveyStep, setSurveyStep] = useState(0);

  useEffect(() => {
    let cancel = false;
    Promise.all(props.children.map((child) => api<Detail>(`/api/children/${child.id}`).catch(() => null))).then((rows) => {
      if (!cancel) setCards(rows.filter((row): row is Detail => Boolean(row)));
    });
    return () => { cancel = true; };
  }, [props.children]);

  useEffect(() => {
    if (!childId) { setDetail(null); return; }
    api<Detail>(`/api/children/${childId}`).then((next) => {
      setDetail(next);
      const survey = next.survey;
      setPriorities((survey?.priorities ?? []).map((label) => PRIORITY_OPTIONS.indexOf(label)).filter((index) => index >= 0));
      setConcerns(survey?.concerns ?? []);
      setHope(survey?.hope ?? "");
      setWorries(survey?.worries ?? "");
      setStrengths(survey?.strengths ?? "");
      setAvoid(survey?.avoid ?? "");
      setSurveyStep(0);
    }).catch((err: Error) => setError(err.message));
  }, [childId]);

  const girl = detail?.mapId === "young-women";
  const childName = detail?.child.name || detail?.enrollment?.firstName || "Your child";

  function validate(): Record<string, string> {
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Add a first name.";
    const age = Number(form.age);
    if (!Number.isInteger(age) || age < 13 || age > 120) next.age = "Use a whole age of 13 or older.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Add the child's email.";
    if (form.enjoy.length > 3) next.enjoy = "Choose up to three.";
    return next;
  }

  async function enroll(event: FormEvent) {
    event.preventDefault();
    const next = validate();
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;
    setError("");
    const enjoyment = splitEnjoyment(form.enjoy);
    try {
      const result = await api<{ code: string; link: string }>("/api/children/invites", {
        method: "POST",
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          age: Number(form.age),
          gender: form.gender,
          schoolStage: form.schoolStage,
          schoolType: form.schoolType,
          region: form.region,
          timezone: form.timezone,
          email: form.email.trim(),
          interests: enjoyment.interests,
          abilities: enjoyment.abilities,
          healthNotes: form.healthNotes,
        }),
      });
      setNotice(`Invite ready. Send this link: ${result.link}`);
      setInviteOpen(false);
      setForm(emptyForm());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the invite.");
    }
  }

  async function saveSurvey() {
    const ranked = priorities.map((index) => PRIORITY_OPTIONS[index]).filter(Boolean);
    await api(`/api/children/${childId}/survey`, {
      method: "POST",
      body: JSON.stringify({ priorities: ranked, concerns, urgency, hope, worries, strengths, avoid }),
    });
    const next = await api<Detail>(`/api/children/${childId}`);
    setDetail(next);
    setNotice("Guidance saved. Your child does not see what you wrote.");
  }

  const activeTasks = detail?.tasks.length ?? 0;
  const mapLabel = useMemo(() => (detail?.mapId === "young-women" ? "Young women" : "Young men"), [detail?.mapId]);

  return (
    <div className="stack">
      <div className="page-bar in-page">
        <div>
          <p className="kicker">Parent home</p>
          <h1>{childId ? childName : "Children"}</h1>
        </div>
        <div className="row">
          {childId ? <Button onClick={() => setChildId("")}>All children</Button> : null}
          <Button variant="primary" onClick={() => { setInviteOpen(true); setFieldErrors({}); setError(""); }}>Invite a child</Button>
        </div>
      </div>
      {notice ? <p className="toast" role="status">{notice}</p> : null}
      {error && !inviteOpen ? <p className="error" role="alert">{error}</p> : null}

      {!childId ? (
        props.children.length === 0 ? (
          <section className="panel empty-state">
            <h2>No children on this account yet</h2>
            <p className="muted">Invite a child who is 13 or older. They choose their own password, and your private notes stay on your side of the screen.</p>
            <Button variant="primary" onClick={() => setInviteOpen(true)}>Invite a child</Button>
          </section>
        ) : (
          <div className="card-grid">
            {props.children.map((child) => {
              const card = cards.find((item) => item.child.id === child.id);
              const label = card?.mapId === "young-women" ? "Young women" : "Young men";
              return (
                <article className="panel child-card" key={child.id}>
                  <p className="kicker">{child.kind === "guardian" ? "Guardian" : "Your child"}</p>
                  <h2>{child.name || card?.enrollment?.firstName || "Child"}</h2>
                  <dl className="meta">
                    <div><dt>Age</dt><dd>{card ? card.child.age : "…"}</dd></div>
                    <div><dt>Map</dt><dd>{card ? label : "…"}</dd></div>
                    <div><dt>Tasks</dt><dd>{card ? card.tasks.length : "…"}</dd></div>
                    <div><dt>Email</dt><dd>{child.emailVerified ? "Confirmed" : "Not confirmed"}</dd></div>
                  </dl>
                  <p className="muted">{card ? `${card.analysis.title} · ${card.analysis.archetype}` : "Opening their plan…"}</p>
                  <div className="row">
                    <Button variant="primary" onClick={() => setChildId(child.id)}>Open</Button>
                    <a className="btn" href={`/map?for=${card?.mapId ?? "young-men"}&child=${child.id}`}>Life map</a>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : detail ? (
        <div className="panes">
          <section className="panel stack">
            <p className="kicker">{mapLabel}</p>
            <h2>{detail.analysis.title}</h2>
            <p>{detail.analysis.archetype}</p>
            <p className="muted">{detail.analysis.traits.join(" · ")}</p>
            <h3>Careers in view</h3>
            <table className="data">
              <thead><tr><th>Path</th><th>Fit</th></tr></thead>
              <tbody>
                {detail.analysis.careers.map((career) => (
                  <tr key={career.name}><td>{career.name}</td><td>{career.pct}%</td></tr>
                ))}
              </tbody>
            </table>
            <h3>Goals and tasks</h3>
            {detail.tasks.length === 0 ? <p className="muted">No saved tasks yet.</p> : (
              <ul className="plain">{detail.tasks.slice(0, 8).map((task) => <li key={task.id}><span className="faint">{task.category}</span> {task.title}</li>)}</ul>
            )}
            <p className="faint">{activeTasks} active {activeTasks === 1 ? "task" : "tasks"}.</p>
            <Field label="Life map" hint={detail.mapChoice ? "You chose this map." : "This follows gender until you choose."}>
              <select value={detail.mapId ?? "young-men"} onChange={(event) => {
                const mapChoice = event.target.value === "young-women" ? "young-women" : "young-men";
                void api(`/api/children/${childId}/map`, { method: "PUT", body: JSON.stringify({ mapChoice }) }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail);
              }}>
                <option value="young-men">Young men</option>
                <option value="young-women">Young women</option>
              </select>
            </Field>
            {detail.mapChoice ? <Button onClick={() => { void api(`/api/children/${childId}/map`, { method: "PUT", body: JSON.stringify({ mapChoice: null }) }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail); }}>Follow gender instead</Button> : null}
            <a className="btn" href={`/map?for=${detail.mapId ?? "young-men"}&child=${childId}`}>Open the full map</a>
            {detail.diffs.length > 0 ? (
              <>
                <h3>Where your answers differ</h3>
                <ul className="plain">{detail.diffs.map((diff) => <li key={diff.field}>{diff.field}: you said {diff.parent}; {childName} said {diff.child}</li>)}</ul>
              </>
            ) : null}
            <h3>Recent check-ins</h3>
            {detail.history.length === 0 ? <p className="muted">None yet.</p> : <ul className="plain">{detail.history.slice(-5).map((item) => <li key={item.id}>{item.question.prompt}</li>)}</ul>}
          </section>
          <div className="stack">
            <section className="panel">
              <h3>Your guidance</h3>
              <p>{detail.summary}</p>
              <p className="callout">{detail.privateNote}</p>
              <div className="stepper" role="tablist" aria-label="Guidance steps">
                {SURVEY_STEPS.map((step, index) => (
                  <button key={step} type="button" role="tab" aria-selected={surveyStep === index} className={surveyStep === index ? "on" : ""} onClick={() => setSurveyStep(index)}>{index + 1}. {step}</button>
                ))}
              </div>
              {surveyStep === 0 ? (
                <>
                  <p>Rank what matters most. Use the arrows. 1 is the top priority.</p>
                  <Ranker options={[...PRIORITY_OPTIONS]} order={priorities} onOrder={setPriorities} />
                </>
              ) : null}
              {surveyStep === 1 ? (
                <div className="chips" role="group" aria-label="Concerns">
                  {CONCERNS.map((item) => {
                    const on = concerns.includes(item.id);
                    return <button type="button" key={item.id} className={on ? "chip on" : "chip"} aria-pressed={on} onClick={() => setConcerns(on ? concerns.filter((id) => id !== item.id) : [...concerns, item.id])}>{on ? "✓ " : ""}{item.label}</button>;
                  })}
                </div>
              ) : null}
              {surveyStep === 2 ? (
                <div className="chips" role="group" aria-label="How urgent this feels">
                  {URGENCY.map((item) => (
                    <button type="button" key={item.value} className={urgency === item.value ? "chip on" : "chip"} aria-pressed={urgency === item.value} onClick={() => setUrgency(item.value)}>{item.label}</button>
                  ))}
                </div>
              ) : null}
              {surveyStep === 3 ? (
                <div className="stack">
                  <Field label="What are you hoping for this year?"><textarea value={hope} onChange={(event) => setHope(event.target.value)} /></Field>
                  <Field label="What worries you?"><textarea value={worries} onChange={(event) => setWorries(event.target.value)} /></Field>
                  <Field label="What strengths should we build on?"><textarea value={strengths} onChange={(event) => setStrengths(event.target.value)} /></Field>
                  <Field label="What should we avoid or be sensitive about?" hint="This stays private."><textarea value={avoid} onChange={(event) => setAvoid(event.target.value)} /></Field>
                </div>
              ) : null}
              <div className="row modal-actions">
                <Button disabled={surveyStep === 0} onClick={() => setSurveyStep((step) => Math.max(0, step - 1))}>Back</Button>
                {surveyStep < SURVEY_STEPS.length - 1 ? <Button variant="primary" onClick={() => setSurveyStep((step) => step + 1)}>Next</Button> : <Button variant="primary" onClick={() => { void saveSurvey(); }}>Save guidance</Button>}
              </div>
            </section>
            <section className="panel">
              <h3>Edit the plan in plain language</h3>
              <Field label="What should change?" hint="You will preview the change before it is saved. You can undo it.">
                <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder={`Add a goal for ${childName} to finish ground school by summer`} />
              </Field>
              <div className="row">
                <Button onClick={() => { void api<{ edit: { id: string; proposal: { summary: string } }; notice?: string }>(`/api/children/${childId}/edits`, { method: "POST", body: JSON.stringify({ text }) }).then((result) => setProposal({ id: result.edit.id, summary: result.edit.proposal.summary, notice: result.notice })); }}>Preview change</Button>
              </div>
              {proposal ? (
                <div className="note">
                  {proposal.notice ? <p className="faint">{proposal.notice}</p> : null}
                  <p>{proposal.summary}</p>
                  <div className="row">
                    <Button variant="primary" onClick={() => { void api(`/api/children/${childId}/edits/${proposal.id}/confirm`, { method: "POST", body: "{}" }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail); }}>Confirm</Button>
                    <Button onClick={() => { void api(`/api/children/${childId}/edits/${proposal.id}/undo`, { method: "POST", body: "{}" }); }}>Undo</Button>
                  </div>
                </div>
              ) : null}
              {detail.edits.length > 0 ? <ul className="plain">{detail.edits.map((edit) => <li key={edit.id}>{edit.status}: {edit.proposal.summary}</li>)}</ul> : null}
            </section>
            <section className="panel">
              <h3>Accountability</h3>
              <p className="muted">{detail.child.emailVerified ? "Email is confirmed." : "Reminders wait until the email is confirmed."}</p>
              <Button onClick={() => { void api(`/api/children/${childId}/accountability`, { method: "PUT", body: JSON.stringify({ daily: true, weekly: true, sendTime: "07:30", timezone: detail.child.timezone || "America/Chicago", parentSummary: false }) }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail); }}>
                Daily and weekly at 7:30 {detail.accountability?.timezone || detail.child.timezone || "America/Chicago"}
              </Button>
              {detail.accountability ? <p>{detail.accountability.paused ? "Paused." : `Daily ${detail.accountability.daily ? "on" : "off"}, weekly ${detail.accountability.weekly ? "on" : "off"}, ${detail.accountability.sendTime}.`}</p> : null}
            </section>
          </div>
        </div>
      ) : <p className="muted">Loading {childName}…</p>}

      {inviteOpen ? (
        <Modal title="Invite a child" onClose={() => setInviteOpen(false)}>
          <div className="page-bar in-page">
            <h2>Invite a child</h2>
          </div>
          <p className="muted">A child must be 13 or older. They set their own password from the link.</p>
          <form onSubmit={(event) => { void enroll(event); }}>
            <fieldset className="form-section">
              <legend>About your child</legend>
              <div className="form-grid">
                <Field label="First name" error={fieldErrors.firstName}>
                  <input autoComplete="given-name" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} />
                </Field>
                <Field label="Age" hint="13 or older." error={fieldErrors.age}>
                  <input inputMode="numeric" autoComplete="off" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value.replace(/\D/g, "").slice(0, 3) })} />
                </Field>
                <Field label="This child is" hint="This chooses the life map. You can change the map later.">
                  <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
                    {GENDERS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </Field>
              </div>
            </fieldset>
            <fieldset className="form-section">
              <legend>School</legend>
              <div className="form-grid">
                <Field label="School level">
                  <select value={form.schoolStage} onChange={(event) => setForm({ ...form, schoolStage: event.target.value })}>
                    {SCHOOL_STAGES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </Field>
                <Field label="School type">
                  <select value={form.schoolType} onChange={(event) => setForm({ ...form, schoolType: event.target.value })}>
                    {SCHOOL_TYPES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </Field>
              </div>
            </fieldset>
            <fieldset className="form-section">
              <legend>Location</legend>
              <div className="form-grid">
                <Field label="State or region">
                  <select value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })}>
                    {US_STATES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Field>
                <div className="field">
                  <span className="label">Time zone</span>
                  <p className="muted">{form.timezone}</p>
                  {zoneOpen ? (
                    <input aria-label="Time zone" value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })} />
                  ) : (
                    <button type="button" className="btn ghost" onClick={() => setZoneOpen(true)}>Change</button>
                  )}
                  <span className="hint">Defaulted from this browser.</span>
                </div>
              </div>
            </fieldset>
            <fieldset className="form-section">
              <legend>Child's email</legend>
              <Field label="Email" hint="The invite and reminders go here." error={fieldErrors.email}>
                <input type="email" autoComplete="email" inputMode="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </Field>
            </fieldset>
            <fieldset className="form-section">
              <legend>What does your child enjoy?</legend>
              <p className="hint">Choose up to three. {fieldErrors.enjoy ?? ""}</p>
              <div className="chips" role="group" aria-label="Interests">
                {CHIPS.map((chip) => {
                  const on = form.enjoy.includes(chip.key);
                  return (
                    <button
                      type="button"
                      key={chip.key}
                      className={on ? "chip on" : "chip"}
                      aria-pressed={on}
                      onClick={() => setForm({
                        ...form,
                        enjoy: on ? form.enjoy.filter((id) => id !== chip.key) : form.enjoy.length >= 3 ? form.enjoy : [...form.enjoy, chip.key],
                      })}
                    >{on ? "✓ " : ""}{chip.label}</button>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className="form-section callout">
              <legend>Private</legend>
              <Field label="Health or learning notes" hint="Only you see this. Your child never sees these notes.">
                <textarea value={form.healthNotes} onChange={(event) => setForm({ ...form, healthNotes: event.target.value })} />
              </Field>
            </fieldset>
            {error ? <p className="error" role="alert">{error}</p> : null}
            <div className="row modal-actions">
              <Button type="button" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button variant="primary" type="submit">Send invite</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
