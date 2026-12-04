import Link from "next/link";

import { documented, type Project } from "@/content/projects";

import styles from "./ProjectRow.module.css";

export const kindLabel: Record<Project["kind"], string> = {
  tool: "Tool",
  assessment: "Assessment",
  disclosure: "Disclosure",
  lab: "Lab",
  notes: "Notes",
};

/** Where a project's own page lives: case study, report, or (for CV-only items) nowhere. */
export function projectHref(p: Project): string | undefined {
  if (p.links.report) return p.links.report;
  if (documented(p)) return `/work/${p.slug}/`;
  return undefined;
}

export function ProjectRow({ p }: { p: Project }) {
  const href = projectHref(p);
  const external = !href ? p.links.repo ?? p.links.live : undefined;
  const title = <span className={styles.name}>{p.name}</span>;

  return (
    <article className={styles.row}>
      <div className={styles.main}>
        <h3>
          {href ? (
            <Link href={href}>{title}</Link>
          ) : external ? (
            <a href={external}>{title}</a>
          ) : (
            title
          )}
        </h3>
        <p className={styles.tagline}>{p.tagline}</p>
        <p className={styles.summary}>{p.summary}</p>
      </div>
      <div className={styles.meta}>
        <span className={styles.kind}>
          {kindLabel[p.kind]}, {p.year}
        </span>
        <span className="status" data-tone={p.evidence === "cv" ? "muted" : p.links.live ? "live" : undefined}>
          {p.status}
        </span>
        <ul className="chips" aria-label="Stack">
          {p.stack.slice(0, 4).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
