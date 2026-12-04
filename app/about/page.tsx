import type { Metadata } from "next";

import { community, recognition, training } from "@/content/record";
import { site } from "@/content/site";

import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "Background, recognition, community work and training of Kazeem Abubakri, application security, Lagos.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>About</h1>
          <p className="lede">
            I&apos;m a Computer Science student at the University of Lagos working towards a career in application
            security. Most of what I do sits at one question: once a server knows who you are, does it check what
            you&apos;re allowed to touch?
          </p>
        </div>
      </header>

      <section className="section">
        <div className={`wrap ${styles.cols}`}>
          <h2>How I work</h2>
          <div className={styles.text}>
            <p>
              I test only systems I&apos;m authorized to test: deliberately vulnerable labs, isolated virtual networks,
              and my own projects. The one real system I&apos;ve looked at, my university&apos;s student portal, I
              checked with passive methods only and reported to its owners.
            </p>
            <p>
              I write up what I find, including what I couldn&apos;t confirm. When a tool I build can&apos;t run a
              check, it says so rather than reporting a pass.
            </p>
            <dl className={styles.facts}>
              <div>
                <dt>Education</dt>
                <dd>{site.education}</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{site.location}</dd>
              </div>
              <div>
                <dt>Looking for</dt>
                <dd>{site.availability}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.cols}`}>
          <h2>Recognition</h2>
          <ul className={styles.timeline}>
            {recognition.map((r) => (
              <li key={r.title}>
                <span className={styles.date}>{r.date}</span>
                <div>
                  <h3>{r.title}</h3>
                  <p className={styles.org}>{r.org}</p>
                  <p>{r.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.cols}`}>
          <h2>Community</h2>
          <ul className={styles.timeline}>
            {community.map((c) => (
              <li key={c.title}>
                <span className={styles.date}>{c.date}</span>
                <div>
                  <h3>{c.title}</h3>
                  {c.points.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.cols}`}>
          <h2>Training</h2>
          <div className="table-scroll" tabIndex={0}>
            <table className="data-table">
              <caption className="visually-hidden">Courses and certifications with their current status</caption>
              <thead>
                <tr>
                  <th scope="col">Course or certification</th>
                  <th scope="col">Provider</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {training.map((t) => (
                  <tr key={t.title}>
                    <td>{t.title}</td>
                    <td>{t.detail}</td>
                    <td className={styles.state}>{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.cols}`}>
          <h2>Get in touch</h2>
          <div className={styles.text}>
            <p>The quickest way to reach me is email. My CV has the full record.</p>
            <div className={styles.actions}>
              <a className="btn" href={`mailto:${site.email}`}>
                Email me
              </a>
              <a className="btn ghost" href={site.cv}>
                CV <span className="meta">PDF</span>
              </a>
              <a className="btn ghost" href={site.linkedin}>
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
