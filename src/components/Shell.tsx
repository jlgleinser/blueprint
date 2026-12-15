import { useState, type ReactNode } from "react";
import { PRODUCT_NAME } from "../domain/brand";

export interface ShellItem {
  id: string;
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}

export function Shell(props: {
  brand: string;
  items: ShellItem[];
  accountLabel: string;
  onLogout: () => void;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <a className="brand" href="/"><span>Ages 13 and up</span>{props.brand || PRODUCT_NAME}</a>
        <nav className="side-nav" aria-label="Account">
          {props.items.map((item) => item.href ? (
            <a key={item.id} href={item.href} className={item.active ? "on" : ""} onClick={() => setOpen(false)}>{item.label}</a>
          ) : (
            <button key={item.id} type="button" className={item.active ? "on" : ""} onClick={() => { item.onClick?.(); setOpen(false); }}>{item.label}</button>
          ))}
        </nav>
        <div className="side-account">
          <a className="profile-link" href="/profile">{props.accountLabel}</a>
          <button type="button" className="btn ghost" onClick={props.onLogout}>Log out</button>
        </div>
      </aside>
      {open ? <button type="button" className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} /> : null}
      <div className="shell-main">
        <div className="shell-mobilebar">
          <button type="button" className="menu-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>Menu</button>
          <span className="brand-mini">{props.brand}</span>
        </div>
        {props.title ? (
          <div className="page-bar">
            <h1>{props.title}</h1>
            {props.action}
          </div>
        ) : null}
        <div className="page">{props.children}</div>
      </div>
    </div>
  );
}
