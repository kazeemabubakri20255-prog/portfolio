import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ReadingProgress } from "@/components/ReadingProgress";
import { SeverityList, totalFindings } from "@/components/Severity";
import { Toc } from "@/components/Toc";
import { site } from "@/content/site";
import { formatDate, getReport, getReports, readingMinutes } from "@/lib/content";

import styles from "../../doc.module.css";

export const dynamicParams = false;
export const generateStaticParams = () => getReports().map((r) => ({ slug: r.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = getReport((await params).slug);
  if (!r) return {};
  return {
    title: r.meta.title,
    description: r.meta.summary,
    alternates: { canonical: `/research/${r.slug}/` },
    openGraph: { type: "article", title: r.meta.title, description: r.meta.summary, url: `/research/${r.slug}/` },
  };
}

export default async function Report({ params }: { params: Promise<{ slug: string }> }) {
  const r = getReport((await params).slug);
  if (!r) notFound();
  const m = r.meta;

  const ld = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: m.title,
    description: m.summary,
    datePublished: m.date,
    author: { "@type": "Person", name: site.name, url: site.url },
    url: `${site.url}/research/${r.slug}/`,
  };

  return (
    <article>
      <ReadingProgress target="doc" />
      <header className={styles.head}>
        <div className="wrap">
          <p className={styles.crumb}>
            <Link href="/research/">Research</Link> <span aria-hidden="true">/</span> Assessment report
          </p>
          <h1>{m.title}</h1>
          <p className={styles.summary}>{m.summary}</p>
          <p className={styles.byline}>
            <span>{site.name}</span>
            <time dateTime={m.date}>{formatDate(m.date)}</time>
            <span>{readingMinutes(r.words)} min read</span>
          </p>
        </div>
      </header>

      <div className={`wrap ${styles.layout}`}>
        <Toc
          headings={[{ id: "scope", text: "Scope and method", depth: 2 }, ...r.headings]}
          extra={[
            { id: "limitations", text: "Limitations" },
            { id: "evidence", text: "Evidence" },
          ]}
        />

        <div id="doc" className={styles.main}>
          <section id="scope" className={styles.aside}>
            <h2>Scope and method</h2>
            <dl className={styles.facts}>
              <div className={styles.wide}>
                <dt>Target</dt>
                <dd>{m.target}</dd>
              </div>
              <div className={styles.wide}>
                <dt>Scope</dt>
                <dd>{m.scope}</dd>
              </div>
              <div className={styles.wide}>
                <dt>Methodology</dt>
                <dd>{m.methodology}</dd>
              </div>
              <div className={styles.split}>
                <dt>Tools</dt>
                <dd>{m.tools.join(", ")}</dd>
              </div>
              <div>
                <dt>Classification</dt>
                <dd>{m.classification}</dd>
              </div>
              <div className={styles.wide}>
                <dt>{totalFindings(m.severity)} findings</dt>
                <dd>
                  <SeverityList s={m.severity} />
                </dd>
              </div>
            </dl>
          </section>

          <div className="prose" dangerouslySetInnerHTML={{ __html: r.html }} />

          <section id="limitations" className={styles.aside}>
            <h2>Limitations</h2>
            <ul>
              {m.limitations.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>

          <section id="evidence" className={styles.aside}>
            <h2>Evidence</h2>
            <p>The full report, with every request, response and screenshot, is in the lab repository.</p>
            <div className={styles.links}>
              <a className="btn" href={m.fullReport}>
                Full report
              </a>
              <a className="btn ghost" href={m.repo}>
                Lab repository
              </a>
            </div>
          </section>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
