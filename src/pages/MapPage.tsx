import { useMemo, useState } from "react";
import { CATS, DECS, SRC, STAGES, categoryName, decisionAges, decisionById, decisionScope, unlocksOf } from "../domain/lifemap";
import type { Dec } from "../domain/lifemap";
import { SiteNav } from "./SiteNav";

export interface MapOverlay {
  focus: string[];
  suggested: string[];
  extra: { decisionId: string; title: string }[];
  hidden: string[];
  label: string;
}

export function MapPage(props: { overlay?: MapOverlay | null }) {
  const [category, setCategory] = useState("all");
  const [scope, setScope] = useState("all");
  const [selected, setSelected] = useState("e2");
  const visible = useMemo(() => DECS.filter((item) => {
    if (category !== "all" && item.cat !== category) return false;
    if (scope === "teen" && item.from > 1) return false;
    if (scope === "high" && item.stakes !== "High") return false;
    if (props.overlay?.hidden.includes(item.cat) && scope !== "all") return false;
    return true;
  }), [category, scope, props.overlay]);
  const decision = decisionById(selected) ?? DECS[0];
  const needs = decision?.needs ?? [];
  const unlocks = decision ? unlocksOf(decision.id).map((item) => item.id) : [];
  return (
    <div className="app">
      <SiteNav />
      <section className="panel">
        <p className="kicker">Life map</p>
        <h2>Decisions from 13 to 40+</h2>
        <p className="muted">{props.overlay ? props.overlay.label : "A public view. Sign in to see one child's plan on the map."} The written explanation lives in <a href="/docs/how-to-read">Docs</a>.</p>
        <div className="row">
          <select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All 14 categories</option>
            {CATS.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
          <button type="button" className={scope === "all" ? "btn primary" : "btn"} onClick={() => setScope("all")}>All decisions</button>
          <button type="button" className={scope === "teen" ? "btn primary" : "btn"} onClick={() => setScope("teen")}>Starts by 18</button>
          <button type="button" className={scope === "high" ? "btn primary" : "btn"} onClick={() => setScope("high")}>High stakes</button>
        </div>
        <div className="map-scroll">
          <div className="map-board">
            <div className="map-row map-head">
              <div>Category</div>
              <div className="map-cols">{STAGES.map((stage) => <span key={stage}>Ages {stage}</span>)}</div>
            </div>
            {CATS.map((cat) => {
              const items = visible.filter((item) => item.cat === cat.id);
              if (items.length === 0) return null;
              return (
                <div className="map-row" key={cat.id}>
                  <div><a href={`/docs/categories/${cat.id}`}>{cat.name}</a></div>
                  <div className="map-cols lanes">
                    {items.map((item) => {
                      const on = item.id === selected;
                      const related = on || needs.includes(item.id) || unlocks.includes(item.id);
                      const mine = props.overlay?.focus.includes(item.id) || props.overlay?.suggested.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={on ? "map-card on" : mine ? "map-card mine" : "map-card"}
                          style={{ gridColumn: `${item.from + 1} / ${item.to + 2}`, opacity: decision && !related && !mine ? 0.45 : 1 }}
                          onClick={() => setSelected(item.id)}
                        >
                          {item.title}{item.stakes === "High" ? " ◆" : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {decision ? <DecisionDetail decision={decision} /> : null}
      </section>
    </div>
  );
}

function DecisionDetail(props: { decision: Dec }) {
  const { decision } = props;
  const needs = decision.needs.map((id) => decisionById(id)?.title ?? id);
  const unlocks = unlocksOf(decision.id);
  return (
    <div className="note" style={{ marginTop: 16 }}>
      <h3>{decision.title}</h3>
      <p>{categoryName(decision.cat)} · {decision.minor}</p>
      <p>Ages {decisionAges(decision)}. {decisionScope(decision)}. Stakes: {decision.stakes}. {decision.undo}</p>
      <p>Paths: {decision.options}</p>
      <p>Needs first: {needs.length ? needs.join("; ") : "Nothing. This is a starting point."}</p>
      <p>Unlocks: {unlocks.length ? unlocks.map((item) => item.title).join("; ") : "An end point on this map."}</p>
      <p><a href={`/docs/categories/${decision.cat}#decision-${decision.id}`}>Read this decision in the docs</a></p>
      {decision.data.map((point) => {
        const source = SRC[point.s];
        return <p key={point.t} className="faint">{point.t} {source?.href ? <a href={source.href}>{source.site}</a> : source?.site}</p>;
      })}
    </div>
  );
}
