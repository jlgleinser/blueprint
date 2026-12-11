import { useMemo, useState } from "react";
import { analyze, callsFor, portraitLook, progressOf } from "../domain/analyze";
import type { Adjustments } from "../domain/analyze";
import { N, QUESTIONS, ROUTE_LABEL, SECTIONS, S_PLAN, S_REVEAL, nameOf, statOf, topStat } from "../domain/library";
import type { Ranks } from "../domain/library";
import type { PlanSelections } from "../domain/plan";
import { isGirlProfile, presentText } from "../domain/audience";
import { displayPrompt, voiceFor, type Profile } from "../domain/profile";
import { PlanEditor } from "./PlanEditor";
import { Portrait } from "./Portrait";
import { Radar } from "./Radar";
import { Ranker } from "./Ranker";
import { Bar, Button } from "./ui";

export function Builder(props: {
  ranks: Ranks;
  position: number;
  profile: Profile | null;
  adjustments: Adjustments;
  planSelections: PlanSelections;
  tracking: boolean;
  onChange: (ranks: Ranks, position: number) => void;
  onSavePlan: (selections: PlanSelections) => Promise<void>;
}) {
  const { ranks, position } = props;
  const analysis = useMemo(() => analyze(ranks, { adjustments: props.adjustments, profile: props.profile }), [ranks, props.adjustments, props.profile]);
  const prog = progressOf(ranks, position);
  const look = portraitLook(analysis, prog);
  const voice = voiceFor(props.profile, { title: analysis.title, archeLabel: analysis.archeLabel, topCareer: analysis.careers[0]?.career.name });
  const girl = isGirlProfile(props.profile);
  const say = (text: string | undefined) => presentText(text ?? "", girl);
  const [careerShow, setCareerShow] = useState(6);
  const isPlan = position > N;
  const isReveal = position === N;
  const question = position >= 0 && position < N ? QUESTIONS[position] : undefined;
  const order = question ? (ranks[question.id] ?? []) : [];
  const complete = question ? order.length === question.options.length : false;
  const section = isPlan ? S_PLAN : isReveal ? S_REVEAL : position < 0 ? 0 : (question?.section ?? 1);
  const firstOf = (target: number): number => {
    if (target === 0) return -1;
    if (target === S_REVEAL) return N;
    if (target === S_PLAN) return N + 1;
    const index = QUESTIONS.findIndex((item) => item.section === target);
    return index < 0 ? -1 : index;
  };
  const sectionOpen = (target: number): boolean => target === 0 || (target >= S_REVEAL ? analysis.tally.answered >= N : firstOf(target) <= analysis.tally.answered);
  const setOrder = (id: string, next: number[]) => props.onChange({ ...ranks, [id]: next }, position);
  const first = order.length > 0 ? question?.options[order[0]!] : undefined;
  const last = complete ? question?.options[order[order.length - 1]!] : undefined;
  const lastStat = last ? topStat(last.w) : undefined;

  let content = null;
  if (position < 0) {
    content = (
      <div>
        <h2>Who do you want to become?</h2>
        {voice.start.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className="faint">Answer like nobody's watching. About 7 minutes.</p>
      </div>
    );
  } else if (question) {
    content = (
      <div>
        <div className="kicker">{question.kind}</div>
        <h2>{displayPrompt(question, props.profile)}</h2>
        <p className="faint">Tap in order: 1 is most you, 4 is least. Tap a ranked answer to undo, or use the arrows to reorder.</p>
        <Ranker options={question.options.map((option) => say(option.text))} order={order} onOrder={(next) => setOrder(question.id, next)} />
        {first ? (
          <div className="reveal">
            <div className="kicker">What this reveals</div>
            <p><strong>First: {say(first.text)}.</strong> {say(first.note)}</p>
            <p className="faint">{callsFor(first)}</p>
            {last ? <p><strong>Last: {last.text}.</strong> That's what you'd let go of first{lastStat ? `, so ${nameOf(lastStat)} will take extra effort.` : "."}</p> : null}
          </div>
        ) : null}
      </div>
    );
  } else if (isPlan) {
    content = (
      <PlanEditor
        analysis={analysis}
        profile={props.profile}
        initial={props.planSelections}
        tracking={props.tracking}
        onSave={props.onSavePlan}
      />
    );
  } else {
    content = (
      <div>
        <div className="kicker">{say("Your Man")} · {analysis.archeLabel}</div>
        <h2>{analysis.title}</h2>
        <p>{voice.reveal}</p>
        <h3>Your priority profile</h3>
        <div className="split">
          <div>
            <div className="kicker">What you put first</div>
            {analysis.putFirst.map((id) => (
              <div key={id} style={{ marginTop: 8 }}>
                <div>{nameOf(id)}</div>
                <Bar pct={(100 * analysis.net[id]) / analysis.netMax} />
              </div>
            ))}
          </div>
          {analysis.putLast.length > 0 ? (
            <div>
              <div className="kicker">What you'd let slide first</div>
              {analysis.putLast.map((id) => (
                <div key={id} style={{ marginTop: 8 }}>
                  <div>{nameOf(id)}</div>
                  <Bar dim pct={(100 * -analysis.net[id]) / analysis.netMax} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <p className="faint">Everything on this list is worth having. The last ones are simply where you'd spend the least effort unless you decide otherwise.</p>
        <h3>Top 5 traits you'll need</h3>
        {analysis.top5.map((id, index) => (
          <div className="trait" key={id}>
            <strong style={{ color: "var(--gold)" }}>{index + 1}</strong>
            <div><strong>{nameOf(id)}</strong><div className="faint">{say(statOf(id)?.why)}</div></div>
          </div>
        ))}
        <h3>Careers that fit you</h3>
        <p className="faint">
          Ranked from all your answers. Your top path: {ROUTE_LABEL[analysis.routeOrder[0] ?? "college"].toLowerCase()}, then {ROUTE_LABEL[analysis.routeOrder[1] ?? "trade"].toLowerCase()}. You pictured {analysis.famLine}, so {analysis.famHome > 0.3 ? "careers that keep you close to home got a boost" : analysis.famHome < -0.2 ? "careers with travel and adventure weren't held back" : "schedule mattered less"}. {voice.careers}
        </p>
        {analysis.careers.slice(0, careerShow).map((item, index) => (
          <div className="trait" key={item.career.id}>
            <strong style={{ color: index < 3 ? "var(--gold)" : "var(--faint)" }}>{index + 1}</strong>
            <div>
              <div className="row"><strong className="grow">{item.career.name}</strong><span className="faint">{item.pct}% fit</span></div>
              <Bar dim={index >= 3} pct={item.pct} />
              <p>{say(item.why)}</p>
              <p className="faint">{say(item.career.blurb)} Route: {ROUTE_LABEL[item.career.routes[0] ?? "college"]} · {item.career.route}</p>
            </div>
          </div>
        ))}
        <div className="row">
          {careerShow < analysis.careers.length ? <Button onClick={() => setCareerShow(Math.min(analysis.careers.length, careerShow + 6))}>Show more matches</Button> : null}
          {careerShow > 6 ? <Button onClick={() => setCareerShow(6)}>Show fewer</Button> : null}
          <span className="faint">Showing {Math.min(careerShow, analysis.careers.length)} of {analysis.careers.length}. Fit is relative to this list, not a prediction.</span>
        </div>
        <h3>Tensions to watch</h3>
        <div className="split">
          {analysis.tensions.map((item) => (
            <div key={item.label}><strong>{say(item.label)}</strong><p className="faint">{say(item.note)}</p></div>
          ))}
        </div>
        <h3>The virtue to grow most</h3>
        <p><strong>{nameOf(analysis.growV)}.</strong> {say(statOf(analysis.growV)?.why)}</p>
        <h3>{voice.quests}</h3>
        <div className="split">
          {analysis.quests.map((id, index) => (
            <div className="quest" key={id}><div className="kicker">Quest {index + 1} · {nameOf(id)}</div><p>{say(statOf(id)?.quest)}</p></div>
          ))}
        </div>
        <h3>Character shape</h3>
        <Radar values={analysis.radar} />
        <div className="row" style={{ marginTop: 12 }}>
          <Button variant="primary" onClick={() => props.onChange(ranks, N + 1)}>Build my year</Button>
          <span className="faint">Turn this into a 12-month plan.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="portrait-col">
        <Portrait look={look} answered={analysis.tally.answered} total={N} title={analysis.title} build={analysis.build} />
        {analysis.ranked.length > 0 ? (
          <div style={{ marginTop: 16 }}>
            <div className="kicker">Traits you'll need</div>
            {analysis.ranked.slice(0, 6).map((id, index) => (
              <div key={id} style={{ marginTop: 8 }}>
                <div>{nameOf(id)}</div>
                <Bar dim={index !== 0} pct={(100 * analysis.scores[id]) / analysis.topMax} />
              </div>
            ))}
          </div>
        ) : null}
      </aside>
      <section className="main-col panel">
        <div className="row">
          <span className="kicker grow">{say(SECTIONS[section])}{question ? ` · Question ${position + 1} of ${N}` : ""}</span>
          {question ? <span className="faint">{complete ? "Ranked" : `${order.length} of ${question.options.length} ranked`}</span> : null}
        </div>
        <div className="section-bars" style={{ marginTop: 10 }}>
          {SECTIONS.map((label, index) => (
            <button key={label} type="button" aria-label={`Go to ${say(label)}`} className={index <= section ? "on" : ""} disabled={!sectionOpen(index)} onClick={() => props.onChange(ranks, firstOf(index))} />
          ))}
        </div>
        <div className="section-labels">{SECTIONS.map((label) => <span key={label}>{say(label)}</span>)}</div>
        <div className="q-bars" style={{ margin: "8px 0 18px" }}>
          {QUESTIONS.map((item, index) => <span key={item.id} className={(ranks[item.id] ?? []).length === item.options.length ? "on" : ""} style={index === position ? { background: "#8d867a" } : undefined} />)}
        </div>
        {content}
        <div className="row" style={{ marginTop: 22, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
          <Button disabled={position < 0} onClick={() => props.onChange(ranks, Math.max(-1, position - 1))}>Back</Button>
          {analysis.tally.answered > 0 && !isReveal && !isPlan ? <Button onClick={() => { if (window.confirm("Start the questions over? Your saved year plan stays until you replace it.")) props.onChange({}, -1); }}>Start over</Button> : null}
          <span className="grow" />
          {isPlan || isReveal ? (
            <Button onClick={() => { if (window.confirm("Retake the questions? Your saved year plan stays until you replace it.")) props.onChange({}, -1); }}>Retake</Button>
          ) : (
            <Button variant="primary" disabled={!(position < 0 || complete)} onClick={() => props.onChange(ranks, Math.min(N, position + 1))}>{position < 0 ? "Start" : position === N - 1 ? say("See your man") : "Next"}</Button>
          )}
        </div>
      </section>
    </div>
  );
}
