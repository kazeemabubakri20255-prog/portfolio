import type { Metadata } from "next";
import Link from "next/link";

import { SeverityList, totalFindings } from "@/components/Severity";
import { projects } from "@/content/projects";
import { formatDate, getReports } from "@/lib/content";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Security assessment reports by Kazeem Abubakri: scope, methodology, verified findings, remediation and limitations.",
  alternates: { canonical: "/research/" },
};

export default function ResearchPage() {
  const reports = getReports();
  const disclosure = projects.find((p) => p.kind === "disclosure");

  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Research</h1>
          <p className="lede">
            Assessment reports from authorized labs. Each one states its scope, how I tested, what I found, how to fix
            it and what I didn&apos;t test. Severities are my own judgement; I give CVSS scores only where I calculated
            a full vector.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <ol className="entries">
            {reports.map((r) => (
              <li key={r.slug} className="entry">
                <time dateTime={r.meta.date}>{formatDate(r.meta.date)}</time>
                <div className="body">
                  <h3>
                    <Link href={`/research/${r.slug}/`}>{r.meta.title}</Link>
                  </h3>
                  <p>{r.meta.summary}</p>
                  <SeverityList s={r.meta.severity} />
                  <p className="facts">
                    {totalFindings(r.meta.severity)} findings. {r.meta.classification}.
                  </p>
                </div>
              </li>
            ))}
            {disclosure && (
              <li className="entry">
                <span className="when">{disclosure.year}</span>
                <div className="body">
                  <h3>{disclosure.name}</h3>
                  <p>{disclosure.summary}</p>
                  <p className="facts">{disclosure.status}. Reported privately; there is no public write-up.</p>
                </div>
              </li>
            )}
          </ol>
        </div>
      </section>
    </>
  );
}
