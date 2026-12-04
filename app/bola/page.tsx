import type { Metadata } from "next";
import Link from "next/link";

import { BolaExplainer } from "@/components/bola/BolaExplainer";

import styles from "./bola.module.css";

export const metadata: Metadata = {
  title: "Broken object-level authorization, step by step",
  description:
    "An interactive walk-through of BOLA (IDOR) in a fictional invoice API: the same request with the authorization check missing and enforced.",
  alternates: { canonical: "/bola/" },
};

const principles = [
  {
    title: "Check ownership on the server, on every object",
    body: "Every read, update and delete compares the object's owner (or tenant, or permission) with the authenticated user before anything is returned or changed.",
  },
  {
    title: "Take identity from the session, never the request",
    body: "User IDs in paths, query strings and bodies are claims the client controls. The only trustworthy identity is the one resolved from the token.",
  },
  {
    title: "Scope the query, not just the result",
    body: "Querying WHERE id = ? AND owner_id = ? makes the check impossible to forget in a later code path.",
  },
  {
    title: "Answer 404 for objects that aren't yours",
    body: "A 403 confirms the object exists; a 404 reveals nothing. Either refuses the request, so pick one and use it consistently.",
  },
  {
    title: "Unguessable IDs are not a control",
    body: "UUIDs make enumeration harder, but IDs leak through links, logs and other responses. They supplement the check; they never replace it.",
  },
  {
    title: "Test with two users",
    body: "Add a regression test that signs in as user A, requests user B's object and expects a refusal. Scanners can't do this without knowing who owns what.",
  },
];

export default function BolaPage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Logged in is not the same as allowed</h1>
          <p className="lede">
            Broken object-level authorization, also called IDOR, is first on the OWASP API Security Top 10. Step through
            one request in a fictional invoice API, with the server&apos;s ownership check missing and then enforced.
          </p>
        </div>
      </header>

      <section className={`section ${styles.lab}`}>
        <div className="wrap">
          <p className={styles.disclaimer}>
            Simulated, fictional environment. Northfield, Ada, Ben and their invoices don&apos;t exist, and no request
            leaves your browser.
          </p>
          <BolaExplainer />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>How to prevent it</h2>
            <p>The fix is one comparison. Making sure it&apos;s never forgotten takes a few habits.</p>
          </div>
          <dl className={styles.principles}>
            {principles.map((p) => (
              <div key={p.title}>
                <dt>{p.title}</dt>
                <dd>{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${styles.next}`}>
          <h2>Where I&apos;ve met it</h2>
          <ul>
            <li>
              <Link href="/research/vampi-api-assessment/">VAmPI assessment</Link>: one user read another user&apos;s
              book secret and changed their password.
            </li>
            <li>
              <Link href="/research/juice-shop-dvwa/">Juice Shop assessment</Link>: changing a basket ID from 1 to 2
              returned someone else&apos;s basket.
            </li>
            <li>
              <Link href="/work/bola-probe/">bola-probe</Link>: the tool I built to test for it with real identities.
            </li>
            <li>
              <Link href="/writing/authenticated-is-not-authorized/">Authenticated is not authorized</Link>: the full
              article, with code and a testing procedure.
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
