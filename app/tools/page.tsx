import type { Metadata } from "next";

import { ProjectRow } from "@/components/ProjectRow";
import { projects } from "@/content/projects";
import { languages, toolsUsed } from "@/content/record";

import styles from "./tools.module.css";

export const metadata: Metadata = {
  title: "Tools",
  description: "Security tools Kazeem Abubakri designed and built, kept separate from the third-party tools he uses.",
  alternates: { canonical: "/tools/" },
};

export default function ToolsPage() {
  const built = projects.filter((p) => p.kind === "tool");
  const published = built.filter((p) => p.evidence === "repository");
  const unpublished = built.filter((p) => p.evidence === "cv");

  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Tools</h1>
          <p className="lede">
            What I built, separated from what I use. The first list is my own code. The second is the standard
            toolkit I work with, none of which I wrote.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>Built by me</h2>
            <p>Source is public for each of these.</p>
          </div>
          <div className={styles.list}>
            {published.map((p) => (
              <ProjectRow key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>

      {unpublished.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2>Built, source not yet published</h2>
              <p>Described on my CV. I&apos;ll link the code here when it&apos;s public, so treat these as claims until then.</p>
            </div>
            <div className={styles.list}>
              {unpublished.map((p) => (
                <ProjectRow key={p.slug} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>Tools I use</h2>
            <p>Third-party tools from my assessments and labs.</p>
          </div>
          <dl className={styles.groups}>
            {[...toolsUsed, ...languages].map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>
                  <ul className="chips">
                    {g.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
