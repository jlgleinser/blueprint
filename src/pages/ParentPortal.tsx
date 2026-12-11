import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";
import { CONCERNS, PRIORITY_OPTIONS, SCHOOL_TYPES } from "../domain/family";
import { GENDERS, INTERESTS, ABILITIES, SCHOOL_STAGES, US_STATES } from "../domain/profile";
import { Ranker } from "../components/Ranker";
import { Button } from "../components/ui";

interface ChildCard { id: string; name: string | null; kind: string; emailVerified: boolean }
interface Detail {
  child: { id: string; name: string | null; age: number; email: string | null; emailVerified: boolean; timezone: string };
  enrollment: { firstName: string; schoolStage: string; region: string; healthNotes?: string } | null;
  diffs: { field: string; parent: string; child: string }[];
  survey: { hope: string; worries: string; strengths: string; avoid: string; concerns: string[] } | null;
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

export function ParentPortal(props: { children: ChildCard[]; onOpenMap: (childId: string) => void }) {
  const [childId, setChildId] = useState(props.children[0]?.id ?? "");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [proposal, setProposal] = useState<{ id: string; summary: string; notice?: string } | null>(null);
  const [priorities, setPriorities] = useState<number[]>([]);
  const [concerns, setConcerns] = useState<string[]>([]);
  const [urgency, setUrgency] = useState(3);
  const [hope, setHope] = useState("");
  const [worries, setWorries] = useState("");
  const [strengths, setStrengths] = useState("");
  const [avoid, setAvoid] = useState("");
  const [form, setForm] = useState({ firstName: "", age: "14", gender: "young-man", schoolStage: "high", schoolType: "public", region: "Texas", timezone: "America/Chicago", email: "", interests: [] as string[], abilities: [] as string[], healthNotes: "" });

  useEffect(() => {
    if (!childId) { setDetail(null); return; }
    api<Detail>(`/api/children/${childId}`).then(setDetail).catch((err: Error) => setError(err.message));
  }, [childId]);

  async function enroll(event: FormEvent) {
    event.preventDefault();
    setError("");
    const result = await api<{ code: string; link: string }>("/api/children/invites", {
      method: "POST",
      body: JSON.stringify({ ...form, age: Number(form.age) }),
    });
    setError(`Invite ready: ${result.link}`);
  }

  async function saveSurvey() {
    const ranked = priorities.map((index) => PRIORITY_OPTIONS[index]).filter(Boolean);
    await api(`/api/children/${childId}/survey`, {
      method: "POST",
      body: JSON.stringify({ priorities: ranked, concerns, urgency, hope, worries, strengths, avoid }),
    });
    const next = await api<Detail>(`/api/children/${childId}`);
    setDetail(next);
  }

  return (
    <div className="stack">
      <section className="panel">
        <p className="kicker">Parent home</p>
        <h2>Your children</h2>
        <div className="row">
          {props.children.map((child) => (
            <Button key={child.id} variant={child.id === childId ? "primary" : "ghost"} onClick={() => setChildId(child.id)}>{child.name || "Child"}</Button>
          ))}
          <a className="btn" href="/map">Open the life map</a>
          <a className="btn" href="/docs/parent-guide">Parent guide</a>
        </div>
        {error ? <p className="faint">{error}</p> : null}
      </section>
      <section className="panel">
        <h3>Invite a child</h3>
        <p className="faint">A child must be 13 or older. Health notes stay private from the child.</p>
        <form className="stack" onSubmit={(event) => { void enroll(event); }}>
          <input placeholder="First name" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required />
          <input placeholder="Age" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value.replace(/\D/g, "") })} required />
          <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>{GENDERS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
          <select value={form.schoolStage} onChange={(event) => setForm({ ...form, schoolStage: event.target.value })}>{SCHOOL_STAGES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
          <select value={form.schoolType} onChange={(event) => setForm({ ...form, schoolType: event.target.value })}>{SCHOOL_TYPES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
          <select value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })}>{US_STATES.map((item) => <option key={item}>{item}</option>)}</select>
          <input placeholder="Time zone" value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })} />
          <input placeholder="Child's email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          <div className="row">{INTERESTS.slice(0, 6).map((item) => <button type="button" key={item.id} className={form.interests.includes(item.id) ? "choice on" : "choice"} onClick={() => setForm({ ...form, interests: form.interests.includes(item.id) ? form.interests.filter((id) => id !== item.id) : [...form.interests, item.id].slice(0, 3) })}>{item.label}</button>)}</div>
          <div className="row">{ABILITIES.slice(0, 4).map((item) => <button type="button" key={item.id} className={form.abilities.includes(item.id) ? "choice on" : "choice"} onClick={() => setForm({ ...form, abilities: form.abilities.includes(item.id) ? form.abilities.filter((id) => id !== item.id) : [...form.abilities, item.id].slice(0, 3) })}>{item.label}</button>)}</div>
          <textarea placeholder="Private health or learning notes. He will not see this." value={form.healthNotes} onChange={(event) => setForm({ ...form, healthNotes: event.target.value })} />
          <Button variant="primary" type="submit">Send invite</Button>
        </form>
      </section>
      {detail ? (
        <>
          <section className="panel">
            <h3>{detail.child.name}</h3>
            <p>{detail.analysis.title} · {detail.analysis.archetype}</p>
            <p className="faint">{detail.analysis.traits.join(", ")}</p>
            <ul>{detail.analysis.careers.map((career) => <li key={career.name}>{career.name} · {career.pct}% fit</li>)}</ul>
            <h3>Goals and tasks</h3>
            <ul>{detail.tasks.slice(0, 12).map((task) => <li key={task.id}>{task.category}: {task.title}</li>)}</ul>
            <a className="btn" href={`/map?for=${detail.mapId ?? "young-men"}`}>See this map</a>
            <label className="field">Life map
              <select aria-label="Life map" value={detail.mapId ?? "young-men"} onChange={(event) => {
                const mapChoice = event.target.value === "young-women" ? "young-women" : "young-men";
                void api(`/api/children/${childId}/map`, { method: "PUT", body: JSON.stringify({ mapChoice }) }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail);
              }}>
                <option value="young-men">Young Men</option>
                <option value="young-women">Young Women</option>
              </select>
            </label>
            <p className="faint">{detail.mapChoice ? "You chose this map." : "This follows gender. If gender is missing or other, the young men's map is used until you choose."}</p>
            {detail.mapChoice ? <Button onClick={() => { void api(`/api/children/${childId}/map`, { method: "PUT", body: JSON.stringify({ mapChoice: null }) }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail); }}>Follow gender instead</Button> : null}
            {detail.diffs.length > 0 ? (
              <>
                <h3>Where you and he differ</h3>
                <ul>{detail.diffs.map((diff) => <li key={diff.field}>{diff.field}: you said {diff.parent}; he said {diff.child}</li>)}</ul>
              </>
            ) : null}
            <h3>Recent check-ins</h3>
            <ul>{detail.history.slice(-5).map((item) => <li key={item.id}>{item.question.prompt}</li>)}</ul>
          </section>
          <section className="panel">
            <h3>Your guidance</h3>
            <p>{detail.summary}</p>
            <p className="faint">{detail.privateNote}</p>
            <p>Rank what matters most. 1 is the top priority.</p>
            <Ranker options={[...PRIORITY_OPTIONS]} order={priorities} onOrder={setPriorities} />
            <div className="row" style={{ marginTop: 8 }}>{CONCERNS.map((item) => <button type="button" key={item.id} className={concerns.includes(item.id) ? "choice on" : "choice"} onClick={() => setConcerns(concerns.includes(item.id) ? concerns.filter((id) => id !== item.id) : [...concerns, item.id])}>{item.label}</button>)}</div>
            <label className="field">How urgent does this feel? {urgency}
              <input type="range" min={1} max={5} value={urgency} onChange={(event) => setUrgency(Number(event.target.value))} />
            </label>
            <textarea placeholder="What are you most hoping for him this year?" value={hope} onChange={(event) => setHope(event.target.value)} />
            <textarea placeholder="What worries you?" value={worries} onChange={(event) => setWorries(event.target.value)} />
            <textarea placeholder="What strengths should we build on?" value={strengths} onChange={(event) => setStrengths(event.target.value)} />
            <textarea placeholder="Anything we should avoid or be sensitive about?" value={avoid} onChange={(event) => setAvoid(event.target.value)} />
            <Button variant="primary" onClick={() => { void saveSurvey(); }}>Save guidance</Button>
          </section>
          <section className="panel">
            <h3>Edit his plan in plain language</h3>
            <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Add a goal for getting his pilot ground school done by summer" />
            <Button onClick={() => { void api<{ edit: { id: string; proposal: { summary: string } }; notice?: string }>(`/api/children/${childId}/edits`, { method: "POST", body: JSON.stringify({ text }) }).then((result) => setProposal({ id: result.edit.id, summary: result.edit.proposal.summary, notice: result.notice })); }}>Preview change</Button>
            {proposal ? (
              <div className="note">
                {proposal.notice ? <p className="faint">{proposal.notice}</p> : null}
                <p>{proposal.summary}</p>
                <Button variant="primary" onClick={() => { void api(`/api/children/${childId}/edits/${proposal.id}/confirm`, { method: "POST", body: "{}" }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail); }}>Confirm</Button>
                <Button onClick={() => { void api(`/api/children/${childId}/edits/${proposal.id}/undo`, { method: "POST", body: "{}" }); }}>Undo</Button>
              </div>
            ) : null}
            <ul>{detail.edits.map((edit) => <li key={edit.id}>{edit.status}: {edit.proposal.summary}</li>)}</ul>
          </section>
          <section className="panel">
            <h3>Accountability</h3>
            <p className="faint">{detail.child.emailVerified ? "His email is confirmed." : "Reminders wait until he confirms his email."}</p>
            <Button onClick={() => { void api(`/api/children/${childId}/accountability`, { method: "PUT", body: JSON.stringify({ daily: true, weekly: true, sendTime: "07:30", timezone: detail.child.timezone || "America/Chicago", parentSummary: false }) }).then(() => api<Detail>(`/api/children/${childId}`)).then(setDetail); }}>
              Daily and weekly at 7:30 {detail.accountability?.timezone || "America/Chicago"}
            </Button>
            {detail.accountability ? <p>{detail.accountability.paused ? "Paused." : `Daily ${detail.accountability.daily ? "on" : "off"}, weekly ${detail.accountability.weekly ? "on" : "off"}, ${detail.accountability.sendTime}.`}</p> : null}
          </section>
        </>
      ) : null}
    </div>
  );
}
