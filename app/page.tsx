import Link from "next/link";

import { ProjectRow } from "@/components/ProjectRow";
import { FindingGrid, SeverityList, totalFindings } from "@/components/Severity";
import { TrustLedger } from "@/components/TrustLedger";
import { TrustField } from "@/components/motion/TrustField";
import { featuredTools, getProject } from "@/content/projects";
import { recognition } from "@/content/record";
import { site } from "@/content/site";
import { formatDate, getArticles, getReports, readingMinutes } from "@/lib/content";

import styles from "./home.module.css";

export default function Home() {
  const tools = featuredTools.map((s) => getProject(s)!);
  const reports = getReports();
  const articles = getArticles();

  return (
    <>
      <section className={styles.hero}>
        <TrustField />
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.intro}>
            <p className={styles.who}>
              <span className={styles.prompt} aria-hidden="true">
                kazeem@lagos:~$ whoami
              </span>
              <span className={styles.whoText}>
                {site.name}, application and API security, {site.location}
                <span className={styles.caret} aria-hidden="true" />
              </span>
            </p>
            <h1>{site.headline}</h1>
            <p className={styles.lede}>{site.intro}</p>
            <div className={styles.actions}>
              <Link className="btn" href="/research/">
                Read the research
              </Link>
              <a className="btn ghost" href={site.cv}>
                CV <span className="meta">PDF</span>
              </a>
            </div>
            <p className={styles.avail}>{site.availability}</p>
            <p className={styles.links}>
              <a href={site.github}>GitHub</a>
              <a href={site.linkedin}>LinkedIn</a>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
          <TrustLedger />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-title">
              <span className="kicker" data-scramble aria-hidden="true">
                01 / Tools
              </span>
              <h2>Tools I built</h2>
            </div>
            <p>Open source, tested in CI, with the design decisions and limits written down.</p>
            <Link className="more" href="/tools/">
              Tool archive
            </Link>
          </div>
          <div className={styles.list} data-reveal>
            {tools.map((p) => (
              <ProjectRow key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-title">
              <span className="kicker" data-scramble aria-hidden="true">
                02 / Assessments
              </span>
              <h2>Assessments</h2>
            </div>
            <p>Full write-ups of authorized lab assessments: scope, method, evidence, fixes and what I couldn't test.</p>
            <Link className="more" href="/research/">
              All research
            </Link>
          </div>
          <ol className="entries">
            {reports.map((r) => (
              <li key={r.slug} className="entry" data-reveal>
                <span className="when">{r.meta.classification.split(" (")[0]}</span>
                <div className="body">
                  <h3>
                    <Link href={`/research/${r.slug}/`}>{r.meta.title}</Link>
                  </h3>
                  <p>{r.meta.summary}</p>
                  <FindingGrid s={r.meta.severity} />
                  <SeverityList s={r.meta.severity} />
                  <p className="facts">{totalFindings(r.meta.severity)} findings, {r.meta.tools.slice(0, 4).join(", ")}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`section ${styles.bola}`}>
        <div className={`wrap ${styles.bolaGrid}`} data-reveal>
          <div>
            <span className="kicker" data-scramble aria-hidden="true">
              03 / The bug
            </span>
            <h2>Logged in is not the same as allowed</h2>
            <p>
              Most of my findings share one root cause: the server knew who was asking and never asked whether they
              were allowed. I built an interactive walk-through of that mistake, and its fix, in a fictional invoice API.
            </p>
            <Link className="btn" href="/bola/">
              Step through it
            </Link>
          </div>
          <div className={styles.demo}>
            <div className={styles.lane} aria-hidden="true">
              <span className={styles.who2}>bob</span>
              <span className={styles.track}>
                <span className={styles.packet} />
              </span>
              <code className={styles.reqLine}>GET /invoices/1001</code>
              <span className={styles.results}>
                <span className={styles.leak}>200 · alice&apos;s invoice</span>
                <span className={styles.fixed}>404 · not yours</span>
              </span>
            </div>
            <p className={styles.phase} aria-hidden="true">
              <span className={styles.before}>before the fix</span>
              <span className={styles.after}>after the fix</span>
            </p>
            <pre className={styles.diff} aria-label="The one line that separates the two versions">
              <code>
                <span className={styles.ctx}>invoice = db.get(Invoice, invoice_id){"\n"}</span>
                <span className={styles.add}>+ if invoice is None or invoice.owner_id != user.id:{"\n"}</span>
                <span className={styles.add}>+     raise HTTPException(404){"\n"}</span>
                <span className={styles.ctx}>return invoice</span>
              </code>
            </pre>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-title">
              <span className="kicker" data-scramble aria-hidden="true">
                04 / Writing
              </span>
              <h2>Writing</h2>
            </div>
            <p>Longer explanations of things I learned the hard way.</p>
            <Link className="more" href="/writing/">
              All writing
            </Link>
          </div>
          <ol className="entries">
            {articles.map((a) => (
              <li key={a.slug} className="entry" data-reveal>
                <span className="when">{a.meta.category}</span>
                <div className="body">
                  <h3>
                    <Link href={`/writing/${a.slug}/`}>{a.meta.title}</Link>
                  </h3>
                  <p>{a.meta.summary}</p>
                  <p className="facts">
                    {formatDate(a.meta.date)}, {readingMinutes(a.words)} min read
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.record}`} data-reveal>
          <div className="section-title">
            <span className="kicker" data-scramble aria-hidden="true">
              05 / Record
            </span>
            <h2>Recently</h2>
          </div>
          <ul>
            {recognition.map((r) => (
              <li key={r.title}>
                <span className={styles.recDate}>{r.date}</span>
                <span>
                  <strong>{r.title}</strong>
                  <span className={styles.recNote}>{r.note}</span>
                </span>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/about/">Training, community work and background</Link>
          </p>
        </div>
      </section>
    </>
  );
}
