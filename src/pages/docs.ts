export interface DocPage {
  slug: string;
  title: string;
  section: string;
  order: number;
  body: string;
}

const files = import.meta.glob("../../content/docs/**/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

function parse(path: string, source: string): DocPage {
  const match = source.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta: Record<string, string> = {};
  if (match) {
    for (const line of match[1].split("\n")) {
      const cut = line.indexOf(":");
      if (cut > 0) meta[line.slice(0, cut).trim()] = line.slice(cut + 1).trim();
    }
  }
  const slug = path.replace("../../content/docs/", "").replace(/\.md$/, "");
  return {
    slug,
    title: meta.title || slug,
    section: meta.section || "Guide",
    order: Number(meta.order || 99),
    body: source.slice(match ? match[0].length : 0).trim(),
  };
}

export function allDocs(): DocPage[] {
  return Object.entries(files).map(([path, source]) => parse(path, source)).sort((a, b) => a.section.localeCompare(b.section) || a.order - b.order || a.title.localeCompare(b.title));
}

export function docBySlug(slug: string): DocPage | undefined {
  return allDocs().find((doc) => doc.slug === slug);
}
