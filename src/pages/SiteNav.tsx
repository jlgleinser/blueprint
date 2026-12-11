export function SiteNav(props: { brand?: string }) {
  return (
    <header className="topbar">
      <a className="brand" href="/"><span>Ages 13 and up</span>{props.brand ?? "Blueprint For a Man"}</a>
      <nav className="tabs">
        <a className="btn ghost" href="/">Home</a>
        <a className="btn ghost" href="/map">Life map</a>
        <a className="btn ghost" href="/docs/index">Docs</a>
      </nav>
    </header>
  );
}
