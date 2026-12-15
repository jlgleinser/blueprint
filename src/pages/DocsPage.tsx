import { allDocs, docBySlug } from "./docs";
import { Markdown } from "./markdown";
import { SiteNav } from "./SiteNav";

export function DocsPage(props: { slug: string; embedded?: boolean }) {
  const docs = allDocs();
  const current = docBySlug(props.slug) ?? docs[0];
  const sections = [...new Set(docs.map((doc) => doc.section))];
  return (
    <div className={props.embedded ? "docs-embed" : "app"}>
      {props.embedded ? null : <SiteNav />}
      <div className="docs-layout">
        <aside className="docs-side">
          {sections.map((section) => (
            <div key={section}>
              <div className="kicker">{section}</div>
              {docs.filter((doc) => doc.section === section).map((doc) => (
                <a key={doc.slug} href={`/docs/${doc.slug}`} className={doc.slug === current?.slug ? "on" : ""}>{doc.title}</a>
              ))}
            </div>
          ))}
        </aside>
        <article className="panel docs-main">
          <h2>{current?.title}</h2>
          {current ? <Markdown source={current.body} /> : <p>That page is not written yet.</p>}
        </article>
      </div>
    </div>
  );
}
