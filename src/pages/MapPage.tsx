import { useEffect, useMemo, useState } from "react";
import { decisionAges, decisionScope } from "../domain/lifemap";
import type { Cat, Dec } from "../domain/lifemap";
import { getLifeMap, type LifeMap, type MapId } from "../domain/maps";
import { SiteNav } from "./SiteNav";

export interface MapOverlay {
  focus: string[];
  suggested: string[];
  extra: { decisionId: string; title: string }[];
  hidden: string[];
  label: string;
}

export function MapPage(props: { overlay?: MapOverlay | null; initialMap?: MapId; ownMap?: MapId | null; embedded?: boolean }) {
  const [mapId, setMapId] = useState<MapId>(props.initialMap ?? "young-men");
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("for") === mapId) return;
    url.searchParams.set("for", mapId);
    window.history.replaceState({}, "", url);
  }, [mapId]);
  const map = getLifeMap(mapId);
  const overlay = props.ownMap && props.ownMap !== mapId ? null : props.overlay ?? null;
  const [category, setCategory] = useState("all");
  const [scope, setScope] = useState("all");
  const [selected, setSelected] = useState(map.decisions[0]?.id ?? "");
  const activeId = map.decisions.some((item) => item.id === selected) ? selected : map.decisions[0]?.id ?? "";
  const visible = useMemo(() => map.decisions.filter((item) => {
    if (category !== "all" && item.cat !== category) return false;
    if (scope === "teen" && item.from > 1) return false;
    if (scope === "high" && item.stakes !== "High") return false;
    if (overlay?.hidden.includes(item.cat) && scope !== "all") return false;
    return true;
  }), [category, scope, overlay, map]);
  const decision = map.decisions.find((item) => item.id === activeId) ?? map.decisions[0];
  const needs = decision?.needs ?? [];
  const unlocks = decision ? map.decisions.filter((item) => item.needs.includes(decision.id)).map((item) => item.id) : [];

  function choose(next: MapId) {
    const url = new URL(window.location.href);
    url.searchParams.set("for", next);
    window.history.pushState({}, "", url);
    setMapId(next);
    setCategory("all");
    const first = getLifeMap(next).decisions[0]?.id ?? "";
    setSelected(first);
  }

  return (
    <div className={props.embedded ? "map-embed" : "app map-page"}>
      {props.embedded ? null : <SiteNav />}
      <section className="panel">
        <div className="page-bar in-page">
          <div>
            <p className="kicker">{map.kicker}</p>
            <h2>{map.title}</h2>
          </div>
          <label className="field map-switch">
            <span className="label">Life map</span>
            <select aria-label="Life map" value={mapId} onChange={(event) => choose(event.target.value === "young-women" ? "young-women" : "young-men")}>
              <option value="young-men">Young man</option>
              <option value="young-women">Young woman</option>
            </select>
          </label>
        </div>
        <p className="muted">{overlay ? overlay.label : map.intro} The written explanation lives in <a href={mapId === "young-women" ? "/docs/two-maps" : "/docs/how-to-read"}>Docs</a>.</p>
        <div className="row">
          <select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All {map.categories.length} categories</option>
            {map.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
          <button type="button" className={scope === "all" ? "btn primary" : "btn"} onClick={() => setScope("all")}>All decisions</button>
          <button type="button" className={scope === "teen" ? "btn primary" : "btn"} onClick={() => setScope("teen")}>Starts by 18</button>
          <button type="button" className={scope === "high" ? "btn primary" : "btn"} onClick={() => setScope("high")}>High stakes</button>
        </div>
        <div className="map-scroll">
          <div className="map-board">
            <div className="map-row map-head">
              <div>Category</div>
              <div className="map-cols">{["13–15", "16–18", "19–22", "23–29", "30–39", "40+"].map((stage) => <span key={stage}>Ages {stage}</span>)}</div>
            </div>
            {map.categories.map((cat) => {
              const items = visible.filter((item) => item.cat === cat.id);
              if (items.length === 0) return null;
              return (
                <div className="map-row" key={cat.id}>
                  <div><a href={mapId === "young-women" ? `/docs/two-maps#cat-${cat.id}` : `/docs/categories/${cat.id}`}>{cat.name}</a></div>
                  <div className="map-cols lanes">
                    {items.map((item) => {
                      const on = item.id === activeId;
                      const related = on || needs.includes(item.id) || unlocks.includes(item.id);
                      const mine = overlay?.focus.includes(item.id) || overlay?.suggested.includes(item.id);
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
        {decision ? <DecisionDetail decision={decision} map={map} category={map.categories.find((cat) => cat.id === decision.cat)} /> : null}
      </section>
    </div>
  );
}

function DecisionDetail(props: { decision: Dec; map: LifeMap; category?: Cat }) {
  const { decision, map } = props;
  const needs = decision.needs.map((id) => map.decisions.find((item) => item.id === id)?.title ?? id);
  const unlocks = map.decisions.filter((item) => item.needs.includes(decision.id));
  const goals = map.goals[decision.cat] ?? [];
  return (
    <div className="note" style={{ marginTop: 16 }}>
      <h3>{decision.title}</h3>
      <p>{props.category?.name ?? decision.cat} · {decision.minor}</p>
      <p>{props.category?.why}</p>
      <p>Ages {decisionAges(decision)}. {decisionScope(decision)}. Stakes: {decision.stakes}. {decision.undo}</p>
      <p>Paths: {decision.options}</p>
      {decision.matters ? <p><strong>Why this matters.</strong> {decision.matters}</p> : null}
      <p>Needs first: {needs.length ? needs.join("; ") : "Nothing. This is a starting point."}</p>
      <p>Unlocks: {unlocks.length ? unlocks.map((item) => item.title).join("; ") : "An end point on this map."}</p>
      {goals.length > 0 ? (
        <>
          <p><strong>Goals by stage</strong></p>
          <ul>{goals.map((goal, index) => <li key={goal}>{["13–15", "16–18", "19–22", "23–29", "30–39", "40+"][index]}: {goal}</li>)}</ul>
        </>
      ) : null}
      {props.category?.research?.map((item) => {
        const source = map.sources[item.sourceId];
        return <p key={item.note} className="faint">{item.note} {source?.href ? <a href={source.href}>{source.site}</a> : null}</p>;
      })}
      <p><a href={map.id === "young-women" ? `/docs/two-maps#cat-${decision.cat}` : `/docs/categories/${decision.cat}#decision-${decision.id}`}>Read this decision in the docs</a></p>
      {decision.data.map((point) => {
        const source = map.sources[point.s];
        return <p key={point.t} className="faint">{point.t} {source?.href ? <a href={source.href}>{source.site}</a> : source?.site}</p>;
      })}
    </div>
  );
}
