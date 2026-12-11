export function Radar(props: { values: { label: string; v: number }[] }) {
  const n = props.values.length;
  const cx = 190;
  const cy = 150;
  const radius = 105;
  const point = (index: number, r: number): [number, number] => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / n;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };
  const ring = (step: number) => props.values.map((_, index) => point(index, (radius * step) / 5).join(",")).join(" ");
  const data = props.values.map((item, index) => point(index, (radius * item.v) / 5).join(",")).join(" ");
  return (
    <svg viewBox="0 0 380 300" role="img" aria-label="Character shape radar" style={{ width: "100%", maxWidth: 420 }}>
      {[1, 2, 3, 4, 5].map((step) => <polygon key={step} points={ring(step)} fill="none" stroke="rgba(228,196,140,0.25)" />)}
      <polygon points={data} fill="rgba(228,196,140,0.28)" stroke="#e4c48c" strokeWidth={2} />
      {props.values.map((item, index) => {
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / n;
        const [x, y] = point(index, radius + 18);
        const cos = Math.cos(angle);
        const anchor = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
        return <text key={item.label} x={x} y={y + 4} textAnchor={anchor} fill="#b7b0a2" fontSize={12}>{item.label}</text>;
      })}
    </svg>
  );
}
