import type { Metadata } from "next";

import { kindLabel, projectHref } from "@/components/ProjectRow";
import { WorkExplorer, type ExplorerItem } from "@/components/WorkExplorer";
import { categories, projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Security tools, application security assessments, labs and research by Kazeem Abubakri, filterable by area.",
  alternates: { canonical: "/work/" },
};

export default function WorkPage() {
  const items: ExplorerItem[] = projects.map((p) => {
    const href = projectHref(p);
    return {
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      summary: p.summary,
      kind: kindLabel[p.kind],
      year: p.year,
      status: p.status,
      muted: p.evidence === "cv",
      live: Boolean(p.links.live),
      categories: p.categories,
      stack: p.stack,
      href,
      external: href ? undefined : p.links.repo ?? p.links.live,
    };
  });

  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Work</h1>
          <p className="lede">
            Everything I&apos;ve built, assessed or practised, with a status that says how much of it you can check.
            Items marked with a hollow dot are described on my CV but have no public source yet.
          </p>
        </div>
      </header>
      <section className="section">
        <div className="wrap">
          <WorkExplorer items={items} categories={categories} />
        </div>
      </section>
    </>
  );
}
