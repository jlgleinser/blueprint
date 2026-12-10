import { useEffect, useState } from "react";
import { api } from "../api";
import type { RefineAnswer, RefineQuestion } from "../domain/refine";
import type { AppState } from "../types";
import { Ranker } from "./Ranker";
import { Button } from "./ui";

export function Refine(props: { onDone: (state: AppState, note: string) => void }) {
  const [questions, setQuestions] = useState<RefineQuestion[] | null>(null);
  const [roundId, setRoundId] = useState("");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, RefineAnswer>>({});
  const [message, setMessage] = useState("");
  const [fallback, setFallback] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let cancel = false;
    api<{ ok: boolean; fallback?: boolean; message?: string; roundId?: string; questions?: RefineQuestion[] }>("/api/refine/questions", { method: "POST", body: "{}" })
      .then(async (result) => {
        if (cancel) return;
        if (!result.ok || !result.questions) {
          setFallback(result.message || "New questions couldn't be prepared just now.");
          setBusy(false);
          return;
        }
        setRoundId(result.roundId || "");
        setQuestions(result.questions);
        setBusy(false);
      })
      .catch((error: Error) => {
        if (!cancel) {
          setFallback(error.message);
          setBusy(false);
        }
      });
    return () => { cancel = true; };
  }, []);

  async function skip() {
    await api("/api/refine/skip", { method: "POST", body: "{}" });
    const state = await api<AppState>("/api/state");
    props.onDone(state, fallback);
  }

  const question = questions?.[index];
  const current = question ? answers[question.id] : undefined;
  const ready = question
    ? question.format === "rank" ? current?.format === "rank" && current.order.length === 4
      : question.format === "short" ? current?.format === "short" && current.text.trim().length > 0
        : current?.format === "scale"
    : false;

  async function next() {
    if (!questions || !question) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ state: AppState; explanation?: string; message?: string; crisis?: boolean }>("/api/refine/answers", {
        method: "POST",
        body: JSON.stringify({ roundId, answers }),
      });
      const note = result.crisis ? (result.message || "") : (result.explanation || result.message || "Your answers are saved.");
      props.onDone(result.state, note);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Try that again.");
      setBusy(false);
    }
  }

  if (busy && !questions && !fallback) return <div className="app"><p>Preparing questions that fit where you are…</p></div>;
  if (fallback && !questions) {
    return (
      <div className="app">
        <section className="panel">
          <h2>Check-in unavailable</h2>
          <p>{fallback}</p>
          <Button variant="primary" onClick={skip}>Continue</Button>
        </section>
      </div>
    );
  }
  if (!question || !questions) return null;
  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand"><span>Return check-in</span>Five fresh questions</h1>
        <p className="faint">Question {index + 1} of {questions.length}</p>
      </header>
      <section className="panel">
        <p className="kicker">{question.format === "rank" ? "Rank these" : question.format === "scale" ? "Scale" : "Short answer"}</p>
        <h2>{question.prompt}</h2>
        {question.format === "rank" && question.options ? (
          <>
            <p className="faint">Tap in order. 1 is most you, 4 is least.</p>
            <Ranker options={question.options} order={current?.format === "rank" ? current.order : []} onOrder={(order) => setAnswers({ ...answers, [question.id]: { format: "rank", order } })} />
          </>
        ) : null}
        {question.format === "short" ? (
          <textarea value={current?.format === "short" ? current.text : ""} maxLength={280} onChange={(event) => setAnswers({ ...answers, [question.id]: { format: "short", text: event.target.value } })} />
        ) : null}
        {question.format === "scale" ? (
          <div className="segmented" aria-label={`${question.low ?? "Not really"} to ${question.high ?? "Very much"}`}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button type="button" key={value} className={current?.format === "scale" && current.value === value ? "on" : ""} onClick={() => setAnswers({ ...answers, [question.id]: { format: "scale", value } })}>{value}</button>
            ))}
          </div>
        ) : null}
        {current ? <div className="reveal"><div className="kicker">What this reveals</div><p>{question.why}</p></div> : null}
        {message ? <p className="error">{message}</p> : null}
        <div className="row" style={{ marginTop: 16 }}>
          <Button type="button" disabled={index === 0 || busy} onClick={() => setIndex(index - 1)}>Back</Button>
          <Button variant="primary" type="button" disabled={!ready || busy} onClick={next}>{index === questions.length - 1 ? "Save answers" : "Next"}</Button>
        </div>
      </section>
    </div>
  );
}
