import { useState } from "react";

export function SiteNav(props: { brand?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="topbar">
      <a className="brand" href="/"><span>Ages 13 and up</span>{props.brand ?? "Blueprint For a Man"}</a>
      <button type="button" className="menu-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>Menu</button>
      <nav className={open ? "tabs open" : "tabs"} aria-label="Site">
        <a className="btn ghost" href="/map">Life map</a>
        <a className="btn ghost" href="/docs/index">Docs</a>
        <a className="btn" href="/login">Log in</a>
        <a className="btn primary" href="/signup">Sign up</a>
      </nav>
    </header>
  );
}
