import { useState } from "react";
import { headerActions, PRODUCT_NAME } from "../domain/brand";

export function SiteNav(props: { accountName?: string | null }) {
  const [open, setOpen] = useState(false);
  const actions = headerActions(Boolean(props.accountName));
  return (
    <header className="topbar">
      <a className="brand" href="/"><span>Ages 13 and up</span>{PRODUCT_NAME}</a>
      <button type="button" className="menu-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>Menu</button>
      <nav className={open ? "tabs open" : "tabs"} aria-label="Site">
        <a className="btn ghost" href="/map">Life map</a>
        <a className="btn ghost" href="/docs/index">Docs</a>
        {actions === "profile" ? (
          <a className="btn primary" href="/profile">{props.accountName}</a>
        ) : (
          <>
            <a className="btn" href="/login">Log in</a>
            <a className="btn primary" href="/signup">Sign up</a>
          </>
        )}
      </nav>
    </header>
  );
}
