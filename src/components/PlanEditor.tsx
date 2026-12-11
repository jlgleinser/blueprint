import { useMemo, useRef, useState } from "react";
import type { Analysis } from "../domain/analyze";
import { MONTHS, PILLARS, QLABEL } from "../domain/library";
import { cycleCategory, planCounts, planPdf, planText, resolvePlan, type PlanSelections, type ResolvedLine, type ResolvedRow } from "../domain/plan";
import type { Profile } from "../domain/profile";
import { isGirlProfile } from "../domain/audience";
import { voiceFor } from "../domain/profile";
import { Button, Segmented } from "./ui";

function EditLine(props: { line: ResolvedLine; checked: boolean; onToggle: () => void; onCycle: (direction: number) => void }) {
  const { line } = props;
  return (
    <div className={line.included ? "checkline" : "checkline off"}>
      <input type="checkbox" checked={props.checked} onChange={props.onToggle} aria-label={`Include in my plan: ${line.text}`} />
      <div className="grow">
        {line.tag ? <div className="faint">{line.tag}</div> : null}
        <div>{line.text}</div>
      </div>
      <span className="faint">{line.index + 1} of {line.count}</span>
      <button type="button" className="icon-btn" aria-label="Previous suggestion" onClick={() => props.onCycle(-1)}>‹</button>
      <button type="button" className="icon-btn" aria-label="Next suggestion" onClick={() => props.onCycle(1)}>›</button>
    </div>
  );
}

export function PlanEditor(props: {
  analysis: Analysis;
  profile: Profile | null;
  initial: PlanSelections;
  tracking: boolean;
  onSave: (selections: PlanSelections) => Promise<void>;
}) {
  const [selections, setSelections] = useState<PlanSelections>(props.initial);
  const [view, setView] = useState("year");
  const [quarter, setQuarter] = useState("0");
  const [month, setMonth] = useState(0);
  const [pdfMsg, setPdfMsg] = useState("");
  const [status, setStatus] = useState("");
  const pending = useRef<PlanSelections | null>(null);
  const flight = useRef(false);
  const rows = useMemo(() => resolvePlan(props.analysis, selections, props.profile), [props.analysis, selections, props.profile]);
  const counts = planCounts(rows);
  const voice = voiceFor(props.profile, { title: props.analysis.title, archeLabel: props.analysis.archeLabel, topCareer: props.analysis.careers[0]?.career.name });
  const text = planText(props.analysis, rows, props.profile);

  async function saveLatest(next: PlanSelections) {
    pending.current = next;
    if (flight.current) return;
    flight.current = true;
    setStatus("Saving…");
    try {
      while (pending.current) {
        const batch = pending.current;
        pending.current = null;
        await props.onSave(batch);
      }
      setStatus("Saved");
    } catch {
      setStatus("Couldn't save.");
    } finally {
      flight.current = false;
    }
  }
  function patch(next: PlanSelections, autosave: boolean) {
    setSelections(next);
    if (autosave && props.tracking) void saveLatest(next);
  }
  const toggle = (key: string) => patch({ ...selections, off: { ...selections.off, [key]: !selections.off?.[key] } }, true);
  const cycleLine = (key: string, direction: number) => patch({ ...selections, alts: { ...selections.alts, [key]: (selections.alts?.[key] ?? 0) + direction } }, true);
  const cycleGoal = (pillar: string, direction: number) => patch({ ...selections, goalIdx: { ...selections.goalIdx, [pillar]: (selections.goalIdx?.[pillar] ?? 0) + direction } }, true);

  function pdfBytes(): Blob {
    const bytes = planPdf(props.analysis, rows, `Built from my answers on ${new Date().toDateString()}`, props.profile);
    return new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], { type: "application/pdf" });
  }
  function downloadPdf() {
    const url = URL.createObjectURL(pdfBytes());
    const link = document.createElement("a");
    link.href = url;
    link.download = isGirlProfile(props.profile) ? "Blueprint-2027-Plan.pdf" : "Blueprint-For-A-Man-2027-Plan.pdf";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
    setPdfMsg("PDF built. If it didn't download, use Open in new tab, or Copy.");
  }
  function openPdf() {
    const url = URL.createObjectURL(pdfBytes());
    const opened = window.open(url, "_blank");
    setPdfMsg(opened ? "Opened the PDF in a new tab. Save it from there." : "The browser blocked the new tab. Allow pop-ups, or use Copy.");
  }
  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setPdfMsg("Copied.");
    } catch {
      setPdfMsg("Select the text and copy it yourself.");
    }
  }

  const head = (row: ResolvedRow) => (
    <div style={{ marginTop: 18 }}>
      <div className={row.categoryIncluded ? "checkline" : "checkline off"}>
        <input type="checkbox" checked={row.categoryIncluded} onChange={() => toggle(`cat:${row.pillarId}`)} aria-label={`Include the ${row.pillarLabel} category`} />
        <div className="grow kicker">{row.pillarLabel}</div>
        <span className="faint">Category {PILLARS.findIndex((pillar) => pillar.id === row.pillarId) + 1} of {PILLARS.length}</span>
        <button type="button" className="icon-btn" aria-label={`Previous category for slot ${row.slot + 1}`} onClick={() => patch(cycleCategory(selections, row.slot, -1), true)}>‹</button>
        <button type="button" className="icon-btn" aria-label={`Next category for slot ${row.slot + 1}`} onClick={() => patch(cycleCategory(selections, row.slot, 1), true)}>›</button>
      </div>
      <div className={row.goalIncluded ? "checkline" : "checkline off"}>
        <input type="checkbox" checked={row.goalIncluded} onChange={() => toggle(`goal:${row.goal.id}`)} aria-label={`Include the goal ${row.goal.title}`} />
        <div className="grow">
          <strong>{row.goal.title}</strong>
          <div className="faint">{row.goal.why}</div>
        </div>
        <span className="faint">Goal {row.goalIndex + 1} of {row.goalCount}</span>
        <button type="button" className="icon-btn" aria-label={`Previous ${row.pillarLabel} goal`} onClick={() => cycleGoal(row.pillarId, -1)}>‹</button>
        <button type="button" className="icon-btn" aria-label={`Next ${row.pillarLabel} goal`} onClick={() => cycleGoal(row.pillarId, 1)}>›</button>
      </div>
    </div>
  );

  const qi = Number(quarter);
  return (
    <div>
      <p className="kicker">Your Year · 2027</p>
      <h2>The Blueprint</h2>
      <p>{voice.plan}</p>
      <div className="row" style={{ marginTop: 12 }}>
        <Button variant="primary" disabled={counts.lines === 0} onClick={downloadPdf}>Download PDF</Button>
        <Button disabled={counts.lines === 0} onClick={openPdf}>Open in new tab</Button>
        <Button onClick={() => patch({ ...selections, off: {} }, true)}>Select all</Button>
        {!props.tracking ? <Button variant="primary" onClick={() => props.onSave(selections)}>Save plan and start tracking</Button> : null}
        <span className="faint">Selected: {counts.categories} of {counts.categoryTotal} categories · {counts.goals} of {counts.categoryTotal} goals · {counts.lines} of {counts.lineTotal} activities {status}</span>
      </div>
      {pdfMsg ? <p className="faint">{pdfMsg}</p> : null}
      <div style={{ marginTop: 12 }}>
        <Segmented value={view} onChange={setView} options={[{ value: "year", label: "Year" }, { value: "quarters", label: "Quarters" }, { value: "months", label: "Months" }, { value: "routine", label: "Routine" }, { value: "print", label: "Copy" }]} />
      </div>
      {view === "year" ? rows.map((row) => (
        <div key={row.slot}>
          {head(row)}
          {row.benchmarks.map((line) => <EditLine key={line.key} line={line} checked={!selections.off?.[`line:${line.key}`]} onToggle={() => toggle(`line:${line.key}`)} onCycle={(direction) => cycleLine(line.key, direction)} />)}
        </div>
      )) : null}
      {view === "quarters" ? (
        <div>
          <Segmented value={quarter} onChange={setQuarter} options={[{ value: "0", label: "Q1" }, { value: "1", label: "Q2" }, { value: "2", label: "Q3" }, { value: "3", label: "Q4" }]} />
          {rows.map((row) => (
            <div key={row.slot}>
              <div className={row.goalIncluded ? "checkline" : "checkline off"}>
                <input type="checkbox" checked={row.categoryIncluded} onChange={() => toggle(`cat:${row.pillarId}`)} aria-label={`Include ${row.pillarLabel}`} />
                <div className="kicker">{row.pillarLabel} · {row.goal.title}</div>
              </div>
              <EditLine line={row.benchmarks[qi]!} checked={!selections.off?.[`line:${row.benchmarks[qi]!.key}`]} onToggle={() => toggle(`line:${row.benchmarks[qi]!.key}`)} onCycle={(direction) => cycleLine(row.benchmarks[qi]!.key, direction)} />
              {row.months.slice(qi * 3, qi * 3 + 3).map((line) => <EditLine key={line.key} line={line} checked={!selections.off?.[`line:${line.key}`]} onToggle={() => toggle(`line:${line.key}`)} onCycle={(direction) => cycleLine(line.key, direction)} />)}
            </div>
          ))}
        </div>
      ) : null}
      {view === "months" ? (
        <div>
          <div className="row">
            <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => setMonth((month + 11) % 12)}>‹</button>
            <strong>{MONTHS[month]} 2027</strong>
            <button type="button" className="icon-btn" aria-label="Next month" onClick={() => setMonth((month + 1) % 12)}>›</button>
          </div>
          {rows.map((row) => (
            <div key={row.slot}>
              <div className="kicker">{row.pillarLabel}</div>
              <EditLine line={row.months[month]!} checked={!selections.off?.[`line:${row.months[month]!.key}`]} onToggle={() => toggle(`line:${row.months[month]!.key}`)} onCycle={(direction) => cycleLine(row.months[month]!.key, direction)} />
              <p className="faint">Aiming for: {row.benchmarks[Math.floor(month / 3)]?.text} (by end of {QLABEL[Math.floor(month / 3)]})</p>
            </div>
          ))}
        </div>
      ) : null}
      {view === "routine" ? (
        <div>
          <h3>Every day</h3>
          <p className="faint">Small and doable. Stack them onto things you already do.</p>
          {rows.flatMap((row) => row.daily.map((line) => <EditLine key={line.key} line={line} checked={!selections.off?.[`line:${line.key}`]} onToggle={() => toggle(`line:${line.key}`)} onCycle={(direction) => cycleLine(line.key, direction)} />))}
          <h3>Every week</h3>
          {rows.flatMap((row) => row.weekly.map((line) => <EditLine key={line.key} line={line} checked={!selections.off?.[`line:${line.key}`]} onToggle={() => toggle(`line:${line.key}`)} onCycle={(direction) => cycleLine(line.key, direction)} />))}
        </div>
      ) : null}
      {view === "print" ? (
        <div>
          <p className="faint">Your selected plan as text. Copy it, or download the PDF. A saved plan stays on your account.</p>
          <Button onClick={copyText}>Copy</Button>
          <textarea className="copybox" readOnly value={text} />
        </div>
      ) : null}
    </div>
  );
}
