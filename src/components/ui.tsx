import type { ButtonHTMLAttributes, ReactNode } from "react";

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

export function Field(props: { label: string; children: ReactNode }) {
  return <label className="field"><span className="kicker">{props.label}</span>{props.children}</label>;
}
