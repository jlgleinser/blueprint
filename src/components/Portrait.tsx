import { useState } from "react";
import type { PortraitLook } from "../domain/analyze";
import { ART_SRC, FINAL_FILES, HAS_BODY_ART, frameSrc } from "../domain/library";
import type { Emblem } from "../domain/library";

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function EmblemIcon(props: { kind: Emblem }) {
  const color = "#f4efe4";
  const common = { fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (props.kind) {
    case "hammer": return <g {...common}><path d="M-6 7 L2 -1" strokeWidth={2.6} /><path d="M-1 -5 L4 0 L8 -4 L3 -9 Z" fill={color} /></g>;
    case "laptop": return <g {...common}><rect x={-7} y={-6} width={14} height={9} rx={1} /><path d="M-9 6 L9 6" /></g>;
    case "compass": return <g {...common}><circle r={8} /><path d="M0 -6 L2.2 0 L0 6 L-2.2 0 Z" fill={color} /></g>;
    case "star": return <g {...common}><path d="M0 -8 L2.4 -2.5 L8 -2.5 L3.5 1.2 L5.2 7 L0 3.6 L-5.2 7 L-3.5 1.2 L-8 -2.5 L-2.4 -2.5 Z" fill={color} /></g>;
    case "flame": return <g {...common}><path d="M0 -9 C5 -3 7 2 3.5 6.5 C2 8.2 -2 8.2 -3.5 6.5 C-7 2 -3 -1 -1.5 -4 C-1 -1 1 0 1.5 -1 C2 -4 1 -6 0 -9 Z" fill={color} /></g>;
    case "wings": return <g {...common}><path d="M0 3 C-3 -3 -8 -4 -10 -2 C-7 -1 -4 1 0 5 C4 1 7 -1 10 -2 C8 -4 3 -3 0 3 Z" fill={color} /></g>;
    case "shield": return <g {...common}><path d="M0 -9 L8 -6 L7 3 C5 7 2 8 0 9 C-2 8 -5 7 -7 3 L-8 -6 Z" /><path d="M0 -5 L0 6 M-4 -1 L4 -1" /></g>;
    case "book": return <g {...common}><path d="M-9 -6 L0 -4 L9 -6 L9 7 L0 9 L-9 7 Z" /><path d="M0 -4 L0 9" /></g>;
    case "rings": return <g {...common}><circle cx={-3} cy={1} r={5} /><circle cx={3} cy={1} r={5} /></g>;
    case "gear": return <g {...common}><circle r={4.5} />{[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => { const r = (angle * Math.PI) / 180; return <path key={angle} d={`M${(5.5 * Math.cos(r)).toFixed(1)} ${(5.5 * Math.sin(r)).toFixed(1)} L${(8.5 * Math.cos(r)).toFixed(1)} ${(8.5 * Math.sin(r)).toFixed(1)}`} strokeWidth={2.4} />; })}</g>;
    case "cross": return <g {...common}><path d="M0 -9 L0 9 M-6 -3 L6 -3" strokeWidth={2.4} /></g>;
    case "horseshoe": return <g {...common}><path d="M-6 8 L-6 -1 A6 6 0 0 1 6 -1 L6 8" strokeWidth={3} /></g>;
    default: return null;
  }
}

function bodyTransform(body: number, amount: number): string {
  const sx = 1 + body * amount;
  const k = sx < 1 ? 1 / sx : 1;
  return `scale(${k.toFixed(4)}) scaleX(${sx.toFixed(4)})`;
}

export function Portrait(props: { look: PortraitLook; answered: number; total: number; title: string; build: string }) {
  const [reduced] = useState(reducedMotion);
  const duration = reduced ? "0ms" : "1300ms";
  const ease = "cubic-bezier(0.4, 0, 0.2, 1)";
  const p = Math.max(0, Math.min(1, props.answered / Math.max(1, props.total)));
  const filter = `sepia(${((1 - p) * 0.12).toFixed(3)}) saturate(${(0.9 + 0.18 * p).toFixed(3)}) contrast(${(0.97 + 0.07 * p).toFixed(3)}) brightness(${(0.99 + 0.03 * p).toFixed(3)})`;
  const zoom = 1.04 - 0.04 * p;
  const lift = (1 - p) * 5;
  const glow = Math.max(0, Math.min(1, props.look.glow));
  const tint = Math.max(0, Math.min(1, 0.1 + 0.6 * p * props.look.archeShare));
  const glowColor = `color-mix(in srgb, ${props.look.glowA} ${props.look.glowPct}%, ${props.look.glowB})`;
  const finalOpacity = props.look.opacities[props.look.opacities.length - 1] ?? 0;
  const finalTransform = HAS_BODY_ART.includes(props.look.arche) ? "none" : bodyTransform(props.look.body, 0.025);
  return (
    <div>
      <div className="portrait" style={{ boxShadow: `0 0 ${6 + glow * 42}px ${glow * 10}px color-mix(in srgb, ${glowColor} ${Math.round(15 + glow * 50)}%, transparent)`, transition: `box-shadow ${duration} ${ease}` }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${lift.toFixed(2)}px) scale(${zoom.toFixed(4)})`, transformOrigin: "50% 100%", filter, transition: `transform ${duration} ${ease}, filter ${duration} ${ease}` }}>
          {props.look.opacities.slice(0, -1).map((opacity, index) => (
            <img key={frameSrc(index)} src={frameSrc(index)} alt="" aria-hidden style={{ opacity, transform: bodyTransform(props.look.body, 0.04), transformOrigin: "50% 100%", transition: `opacity ${duration} ${ease}, transform ${duration} ${ease}` }} />
          ))}
          {FINAL_FILES.map((file) => (
            <img key={file} src={ART_SRC[file] ?? props.look.finalSrc} alt="" aria-hidden={file !== props.look.finalFile} style={{ opacity: file === props.look.finalFile ? finalOpacity : 0, transform: finalTransform, transformOrigin: "50% 100%", transition: `opacity ${duration} ${ease}, transform ${duration} ${ease}` }} />
          ))}
        </div>
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "soft-light", background: `radial-gradient(120% 85% at 50% 25%, transparent 35%, ${props.look.tint} 100%), linear-gradient(to bottom, ${props.look.tint} 0%, transparent 45%)`, opacity: tint, transition: `opacity ${duration} ${ease}` }} />
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen", background: `radial-gradient(45% 38% at 50% 42%, color-mix(in srgb, ${glowColor} 55%, transparent), transparent)`, opacity: glow * 0.45 }} />
        <div role="img" aria-label={`Your character, ${props.look.frameLabel}`} style={{ position: "absolute", inset: 0 }} />
        <div className="tag">{props.look.frameLabel}</div>
        {props.look.emblems.length > 0 ? (
          <div className="emblems">
            {props.look.emblems.map((emblem, index) => (
              <svg key={emblem.k} width={34} height={34} viewBox="-17 -17 34 34" aria-label={emblem.k} style={{ opacity: emblem.o, transform: `scale(${(0.8 + 0.2 * emblem.o).toFixed(3)})` }}>
                <circle r={15.5} fill="#0c1018" fillOpacity={0.9} stroke={index % 2 === 0 ? "#e4c48c" : "#7dcec2"} strokeWidth={2} />
                <EmblemIcon kind={emblem.k} />
              </svg>
            ))}
          </div>
        ) : null}
      </div>
      <div style={{ textAlign: "center", marginTop: 12 }}>
        <div className="h2" style={{ fontSize: "1.3rem" }}>{props.title}</div>
        <div className="faint">{props.answered} of {props.total} ranked{props.answered >= 3 ? ` · building ${props.build}` : ""}</div>
      </div>
    </div>
  );
}
