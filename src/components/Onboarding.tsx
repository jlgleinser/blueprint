import { useState } from "react";
import { api } from "../api";
import { ABILITIES, FAITHS, GENDERS, GROWTH, INTERESTS, SCHOOL_STAGES, SETTINGS, US_STATES, type Profile } from "../domain/profile";
import type { AppState } from "../types";
import { Button } from "./ui";

const STEPS = ["name", "gender", "school", "region", "setting", "interests", "abilities", "growth", "faith"] as const;

export function Onboarding(props: { username: string | null; onDone: (state: AppState) => void }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Profile>({
    displayName: "",
    gender: "young-man",
    schoolStage: "high",
    region: "Prefer not to say",
    setting: "town",
    interests: [],
    abilities: [],
    growth: [],
    faith: "curious",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const id = STEPS[step] ?? "name";

  function toggle(list: string[], value: string, max: number): string[] {
    if (list.includes(value)) return list.filter((item) => item !== value);
    if (list.length >= max) return list;
    return [...list, value];
  }

  function canNext(): boolean {
    if (id === "interests") return draft.interests.length > 0;
    if (id === "abilities") return draft.abilities.length > 0;
    return true;
  }

  async function finish() {
    setBusy(true);
    setError("");
    try {
      const state = await api<AppState>("/api/onboarding", { method: "PUT", body: JSON.stringify(draft) });
      props.onDone(state);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Try that again.");
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand"><span>First time</span>A few questions</h1>
        <p className="faint">Question {step + 1} of {STEPS.length}</p>
      </header>
      <section className="panel">
        {id === "name" ? (
          <>
            <h2>What should we call you?</h2>
            <input value={draft.displayName} maxLength={40} onChange={(event) => setDraft({ ...draft, displayName: event.target.value })} placeholder={props.username ?? "Your name"} />
            <p className="faint">You can skip this and we'll use your username.</p>
          </>
        ) : null}
        {id === "gender" ? (
          <>
            <h2>How should we talk about you?</h2>
            <div className="choices">{GENDERS.map((item) => <button type="button" key={item.id} className={draft.gender === item.id ? "choice on" : "choice"} onClick={() => setDraft({ ...draft, gender: item.id })}>{item.label}</button>)}</div>
          </>
        ) : null}
        {id === "school" ? (
          <>
            <h2>What stage of school or work are you in?</h2>
            <div className="choices">{SCHOOL_STAGES.map((item) => <button type="button" key={item.id} className={draft.schoolStage === item.id ? "choice on" : "choice"} onClick={() => setDraft({ ...draft, schoolStage: item.id })}>{item.label}</button>)}</div>
          </>
        ) : null}
        {id === "region" ? (
          <>
            <h2>What state or region are you in?</h2>
            <select value={draft.region} onChange={(event) => setDraft({ ...draft, region: event.target.value })}>
              {US_STATES.map((state) => <option key={state}>{state}</option>)}
            </select>
          </>
        ) : null}
        {id === "setting" ? (
          <>
            <h2>Where do you live?</h2>
            <div className="choices">{SETTINGS.map((item) => <button type="button" key={item.id} className={draft.setting === item.id ? "choice on" : "choice"} onClick={() => setDraft({ ...draft, setting: item.id })}>{item.label}</button>)}</div>
          </>
        ) : null}
        {id === "interests" ? (
          <>
            <h2>What are you into?</h2>
            <p className="muted">Pick up to 3. These tune the careers and the year plan.</p>
            <div className="choices">{INTERESTS.map((item) => <button type="button" key={item.id} className={draft.interests.includes(item.id) ? "choice on" : "choice"} onClick={() => setDraft({ ...draft, interests: toggle(draft.interests, item.id, 3) })}>{item.label}</button>)}</div>
          </>
        ) : null}
        {id === "abilities" ? (
          <>
            <h2>What are you already good at?</h2>
            <p className="muted">Pick up to 3.</p>
            <div className="choices">{ABILITIES.map((item) => <button type="button" key={item.id} className={draft.abilities.includes(item.id) ? "choice on" : "choice"} onClick={() => setDraft({ ...draft, abilities: toggle(draft.abilities, item.id, 3) })}>{item.label}</button>)}</div>
          </>
        ) : null}
        {id === "growth" ? (
          <>
            <h2>What do you most want to grow?</h2>
            <p className="muted">Pick up to 2. Optional, but it steers the quests.</p>
            <div className="choices">{GROWTH.map((item) => <button type="button" key={item.id} className={draft.growth.includes(item.id) ? "choice on" : "choice"} onClick={() => setDraft({ ...draft, growth: toggle(draft.growth, item.id, 2) })}>{item.label}</button>)}</div>
          </>
        ) : null}
        {id === "faith" ? (
          <>
            <h2>How should faith show up in your plan?</h2>
            <div className="choices">{FAITHS.map((item) => <button type="button" key={item.id} className={draft.faith === item.id ? "choice on" : "choice"} onClick={() => setDraft({ ...draft, faith: item.id })}>{item.label}</button>)}</div>
          </>
        ) : null}
        {error ? <p className="error" role="alert">{error}</p> : null}
        <div className="row" style={{ marginTop: 16 }}>
          <Button type="button" disabled={step === 0 || busy} onClick={() => setStep(step - 1)}>Back</Button>
          {step < STEPS.length - 1 ? (
            <Button variant="primary" type="button" disabled={!canNext()} onClick={() => setStep(step + 1)}>Next</Button>
          ) : (
            <Button variant="primary" type="button" disabled={busy || !canNext()} onClick={finish}>{busy ? "Saving…" : "Start building"}</Button>
          )}
        </div>
      </section>
    </div>
  );
}
