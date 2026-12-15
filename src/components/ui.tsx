import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) {
  const { variant, className, ...rest } = props;
  const kind = variant === "primary" ? "primary" : variant === "ghost" ? "ghost" : "";
  return <button className={`btn ${kind} ${className ?? ""}`} {...rest} />;
}

export function Segmented(props: { value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <div className="segmented" role="tablist">
      {props.options.map((option) => (
        <button key={option.value} type="button" role="tab" aria-selected={props.value === option.value} className={props.value === option.value ? "on" : ""} onClick={() => props.onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Bar(props: { pct: number; dim?: boolean }) {
  const width = Math.max(0, Math.min(100, props.pct));
  return <div className={props.dim ? "bar dim" : "bar"}><span style={{ width: `${width}%` }} /></div>;
}

export function Field(props: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="label">{props.label}</span>
      {props.children}
      {props.hint ? <span className="hint">{props.hint}</span> : null}
      {props.error ? <span className="error" role="alert">{props.error}</span> : null}
    </label>
  );
}

export function Modal(props: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") props.onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props.onClose]);
  return (
    <div className="modal-backdrop" onClick={props.onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={props.title} onClick={(event) => event.stopPropagation()}>
        {props.children}
      </div>
    </div>
  );
}
