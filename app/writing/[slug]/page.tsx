import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { projectHref } from "@/components/ProjectRow";
import { ReadingProgress } from "@/components/ReadingProgress";
import { Toc } from "@/components/Toc";
import { getProject } from "@/content/projects";
import { site } from "@/content/site";
import { formatDate, getArticle, getArticles, readingMinutes } from "@/lib/content";

import styles from "../../doc.module.css";

export const dynamicParams = false;
export const generateStaticParams = () => getArticles().map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.meta.title,
    description: a.meta.summary,
    alternates: { canonical: `/writing/${a.slug}/` },
    openGraph: { type: "article", title: a.meta.title, description: a.meta.summary, url: `/writing/${a.slug}/` },
  };
}

export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const m = a.meta;
  const related = m.related.map((s) => getProject(s)).filter((p) => p !== undefined);

  const ld = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: m.title,
    description: m.summary,
    datePublished: m.date,
    author: { "@type": "Person", name: site.name, url: site.url },
    url: `${site.url}/writing/${a.slug}/`,
  };

  return (
    <article>
      <ReadingProgress target="doc" />
      <header className={styles.head}>
        <div className="wrap">
          <p className={styles.crumb}>
            <Link href="/writing/">Writing</Link> <span aria-hidden="true">/</span> {m.category}
          </p>
          <h1>{m.title}</h1>
          <p className={styles.summary}>{m.summary}</p>
          <p className={styles.byline}>
            <span>{site.name}</span>
            <time dateTime={m.date}>{formatDate(m.date)}</time>
            <span>{readingMinutes(a.words)} min read</span>
          </p>
        </div>
      </header>

      <div className={`wrap ${styles.layout}`}>
        <Toc headings={a.headings} extra={m.references.length ? [{ id: "references", text: "References" }] : []} />
        <div id="doc" className={styles.main}>
          <div className="prose" dangerouslySetInnerHTML={{ __html: a.html }} />

          {m.references.length > 0 && (
            <section id="references" className={styles.aside}>
              <h2>References</h2>
              <ol className={styles.refs}>
                {m.references.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} rel="noopener">
                      {r.title}
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {related.length > 0 && (
            <section className={styles.aside}>
              <h2>Related work</h2>
              <ul className={styles.related}>
                {related.map((p) => {
                  const href = projectHref(p) ?? p.links.repo ?? "/work/";
                  const inner = (
                    <>
                      <strong>{p.name}</strong>
                      <span>{p.tagline}</span>
                    </>
                  );
                  return (
                    <li key={p.slug}>
                      {href.startsWith("/") ? <Link href={href}>{inner}</Link> : <a href={href}>{inner}</a>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
