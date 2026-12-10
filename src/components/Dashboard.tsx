import type { Dashboard as Dash } from "../domain/tasks";
import { Button } from "./ui";

function List(props: { title: string; items: Dash["today"]; empty: string; onToggle: (id: string, completed: boolean) => void }) {
  return (
    <section>
      <h3>{props.title}</h3>
      {props.items.length === 0 ? <p className="muted">{props.empty}</p> : null}
      <div className="stack">
        {props.items.map((item) => (
          <label key={`${item.task.id}:${item.periodKey}`} className="checkline">
            <input type="checkbox" checked={item.completed} onChange={() => props.onToggle(item.task.id, !item.completed)} aria-label={`${item.completed ? "Mark not done" : "Mark done"}: ${item.task.title}`} />
            <span className="grow">
              <span className="faint">{item.overdue ? "Overdue · " : ""}{item.task.category}{item.task.dueOn ? ` · due ${item.task.dueOn}` : ""}</span>
              <div>{item.task.title}</div>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}

export function Dashboard(props: {
  greeting: string;
  title: string;
  dash: Dash;
  explanation: string | null;
  notes: string[];
  hasPlan: boolean;
  onToggle: (id: string, completed: boolean) => void;
  onOpenPlan: () => void;
}) {
  const pct = props.dash.progress.total === 0 ? 0 : Math.round((100 * props.dash.progress.done) / props.dash.progress.total);
  return (
    <div className="stack">
      <div>
        <p className="kicker">Dashboard</p>
        <h2>{props.greeting}</h2>
        <p className="muted">{props.hasPlan ? `${props.title}. Here's what's left on the 2027 plan.` : "Finish the blueprint and save a year plan to start tracking."}</p>
      </div>
      {props.explanation ? <div className="note"><div className="kicker">What changed</div><p>{props.explanation}</p></div> : null}
      {props.notes.length > 0 ? <ul>{props.notes.map((note) => <li key={note}>{note}</li>)}</ul> : null}
      <div className="split">
        <div className="panel">
          <div className="faint">Plan progress</div>
          <div className="progress-num">{pct}%</div>
          <div className="bar"><span style={{ width: `${pct}%` }} /></div>
          <p className="faint">{props.dash.progress.done} of {props.dash.progress.total} goals, benchmarks, and monthly items done.</p>
        </div>
        <div className="panel">
          <div className="faint">Routines</div>
          <p>Today: {props.dash.routinesToday.done} of {props.dash.routinesToday.total}</p>
          <p>This week: {props.dash.routinesWeek.done} of {props.dash.routinesWeek.total}</p>
        </div>
      </div>
      {props.hasPlan ? (
        <>
          <List title="Due today" items={props.dash.today} empty="Nothing is due today." onToggle={props.onToggle} />
          <List title="Due this week" items={props.dash.week} empty="Nothing else is due this week." onToggle={props.onToggle} />
          <List title="Still ahead" items={props.dash.remaining} empty="No later items are waiting." onToggle={props.onToggle} />
          <Button onClick={props.onOpenPlan}>Edit the year plan</Button>
        </>
      ) : <Button variant="primary" onClick={props.onOpenPlan}>Continue the blueprint</Button>}
    </div>
  );
}
