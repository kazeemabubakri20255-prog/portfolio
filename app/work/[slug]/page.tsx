import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { documented, getProject, projects } from "@/content/projects";
import { highlight } from "@/lib/markdown";

import styles from "../case.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.filter(documented).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name}: ${p.tagline}`,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}/` },
    openGraph: { title: `${p.name}: ${p.tagline}`, description: p.summary, url: `/work/${p.slug}/` },
  };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p || !documented(p)) notFound();

  const sections = [
    p.problem && { id: "problem", label: "Problem" },
    p.architecture && { id: "architecture", label: "Architecture" },
    p.decisions && { id: "decisions", label: "Decisions" },
    p.security && { id: "security", label: "Security" },
    p.demo && { id: "demo", label: "In use" },
    p.limitations && { id: "limitations", label: "Limitations" },
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <article>
      <header className="page-head">
        <div className="wrap">
          <p className={styles.crumb}>
            <Link href="/work/">Work</Link> <span aria-hidden="true">/</span> {p.tagline}
          </p>
          <h1>{p.name}</h1>
          <p className="lede">{p.summary}</p>
          <div className={styles.headMeta}>
            <span className="status" data-tone={p.links.live ? "live" : undefined}>
              {p.status}
            </span>
            <span>{p.year}</span>
            <ul className="chips" aria-label="Stack">
              {p.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className={styles.actions}>
            {p.links.live && (
              <a className="btn" href={p.links.live}>
                Open the live tool
              </a>
            )}
            {p.links.repo && (
              <a className={p.links.live ? "btn ghost" : "btn"} href={p.links.repo}>
                Source on GitHub
              </a>
            )}
            {p.links.article && (
              <Link className="btn ghost" href={p.links.article}>
                Related article
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className={`wrap ${styles.layout}`}>
        {sections.length > 1 && (
          <nav className={styles.toc} aria-label="On this page">
            <p>On this page</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.label}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className={styles.body}>
          {p.numbers && (
            <dl className={styles.numbers}>
              {p.numbers.map((n) => (
                <div key={n.label}>
                  <dt>{n.label}</dt>
                  <dd>{n.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {p.problem && (
            <section id="problem" className={styles.block}>
              <h2>Problem</h2>
              <p>{p.problem}</p>
              {p.whyItMatters && <p>{p.whyItMatters}</p>}
            </section>
          )}

          {p.architecture && (
            <section id="architecture" className={styles.block}>
              <h2>Architecture</h2>
              <figure className="code">
                <pre tabIndex={0} aria-label={`${p.name} architecture diagram`}>
                  <code>{p.architecture.text}</code>
                </pre>
              </figure>
              <dl className={styles.components}>
                {p.architecture.components.map((c) => (
                  <div key={c.name}>
                    <dt>{c.name}</dt>
                    <dd>{c.role}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {p.decisions && (
            <section id="decisions" className={styles.block}>
              <h2>Decisions</h2>
              <div className={styles.decisions}>
                {p.decisions.map((d) => (
                  <div key={d.title}>
                    <h3>
                      {d.title}
                      {d.ref && <span className={styles.ref}>{d.ref}</span>}
                    </h3>
                    <p>{d.body}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {p.security && (
            <section id="security" className={styles.block}>
              <h2>Security of the tool itself</h2>
              <ul className={styles.bullets}>
                {p.security.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          )}

          {p.demo && (
            <section id="demo" className={styles.block}>
              <h2>In use</h2>
              {p.demo.type === "image" ? (
                <figure className={styles.shot}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.demo.src} alt={p.demo.alt} width={1440} height={900} loading="lazy" />
                  <figcaption>{p.demo.caption}</figcaption>
                </figure>
              ) : (
                <figure className={styles.output}>
                  <div className="code">
                    <pre tabIndex={0}>
                      <code className="hljs" dangerouslySetInnerHTML={{ __html: highlight(p.demo.code, p.demo.lang) }} />
                    </pre>
                  </div>
                  <figcaption>{p.demo.caption}</figcaption>
                </figure>
              )}
            </section>
          )}

          {p.limitations && (
            <section id="limitations" className={styles.block}>
              <h2>Limitations</h2>
              <ul className={styles.bullets}>
                {p.limitations.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
