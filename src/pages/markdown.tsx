import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (match[1] && match[2]) parts.push(<a key={match.index} href={match[2]}>{match[1]}</a>);
    else if (match[3]) parts.push(<strong key={match.index}>{match[3]}</strong>);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Markdown(props: { source: string }) {
  const blocks: ReactNode[] = [];
  const lines = props.source.split("\n");
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (!line.trim()) { i += 1; continue; }
    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (heading) {
      const id = heading[2].includes("{#") ? heading[2].replace(/.*\{#([^}]+)}.*/, "$1") : undefined;
      const label = heading[2].replace(/\s*\{#[^}]+\}\s*/, "");
      const Tag = heading[1].length === 1 ? "h2" : heading[1].length === 2 ? "h3" : "h4";
      blocks.push(<Tag key={key += 1} id={id}>{inline(label)}</Tag>);
      i += 1;
      continue;
    }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("- ")) {
        items.push((lines[i] ?? "").slice(2));
        i += 1;
      }
      blocks.push(<ul key={key += 1}>{items.map((item) => <li key={item}>{inline(item)}</li>)}</ul>);
      continue;
    }
    const para: string[] = [line];
    i += 1;
    while (i < lines.length && (lines[i] ?? "").trim() && !/^(#{1,3} |- )/.test(lines[i] ?? "")) {
      para.push(lines[i] ?? "");
      i += 1;
    }
    blocks.push(<p key={key += 1}>{inline(para.join(" "))}</p>);
  }
  return <div className="docs-body">{blocks}</div>;
}
