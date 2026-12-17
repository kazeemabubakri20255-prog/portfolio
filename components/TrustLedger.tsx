"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import styles from "./TrustLedger.module.css";

// Every row is a request Kazeem actually sent in an authorized lab, taken from the linked report.
const rows = [
  {
    req: "GET /rest/basket/2",
    as: "user A",
    should: "403",
    did: "200, user B's basket",
    lab: "Juice Shop",
    href: "/research/juice-shop-dvwa/",
  },
  {
    req: "GET /rest/admin/application-configuration",
    as: "ordinary user",
    should: "403",
    did: "200, full config",
    lab: "Juice Shop",
    href: "/research/juice-shop-dvwa/",
  },
  {
    req: "PUT /users/v1/name2/password",
    as: "name1",
    should: "refused",
    did: "accepted, then logged in as name2",
    lab: "VAmPI",
    href: "/research/vampi-api-assessment/",
  },
  {
    req: "GET /books/v1/bookTitle34",
    as: "name1",
    should: "403 or 404",
    did: "name2's secret",
    lab: "VAmPI",
    href: "/research/vampi-api-assessment/",
  },
  {
    req: "GET /users/v1/_debug",
    as: "no token",
    should: "401",
    did: "every password, in plaintext",
    lab: "VAmPI",
    href: "/research/vampi-api-assessment/",
  },
];

type RowState = "wait" | "send" | "done";
const SEND_MS = 720;
const GAP_MS = 260;

// The page's one orchestrated moment: the requests are replayed one by one. Each is sent and checked; what
// the server leaked sits under a redaction bar that peels away, and when all five are in, the file is stamped. All text is in the DOM from the start; the replay only reveals it.
export function TrustLedger() {
  const [states, setStates] = useState<RowState[]>(() => rows.map(() => "done"));
  const [live, setLive] = useState(false);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);

  const play = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setLive(true);
    setRunning(true);
    setStates(rows.map(() => "wait"));
    let t = 350;
    rows.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setStates((s) => s.map((v, j) => (j === i ? "send" : v))), t));
      t += SEND_MS;
      timers.current.push(window.setTimeout(() => setStates((s) => s.map((v, j) => (j === i ? "done" : v))), t));
      t += GAP_MS;
    });
    timers.current.push(window.setTimeout(() => setRunning(false), t));
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    play();
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, [play]);

  const done = states.filter((s) => s === "done").length;

  return (
    <figure className={styles.ledger} data-live={live || undefined}>
      <div className={styles.bar}>
        <span className={styles.title}>Exhibit A · Lab requests</span>
        <span className={styles.progress} aria-hidden="true">
          {done}/{rows.length}
        </span>
        <button type="button" className={styles.replay} onClick={play} disabled={running}>
          Replay
        </button>
      </div>
      <div className={styles.head} aria-hidden="true">
        <span>request</span>
        <span>should</span>
        <span>did</span>
      </div>
      <ol className={styles.rows}>
        {rows.map((r, i) => (
          <li key={r.req} className={styles.row} data-state={states[i]}>
            <Link href={r.href} className={styles.link}>
              <span className={styles.req}>
                <code>{r.req}</code>
                <span className={styles.as}>
                  as {r.as}, {r.lab}
                </span>
              </span>
              <span className={styles.should}>
                <span className="visually-hidden">Should return </span>
                <span className={styles.checking} aria-hidden="true">
                  checking
                </span>
                <span className={styles.val}>{r.should}</span>
              </span>
              <span className={styles.did}>
                <span className="visually-hidden">Actually returned </span>
                <span className={styles.val}>
                  {r.did}
                  <span className={styles.redact} aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className={styles.stamp} data-show={!running || undefined} aria-hidden="true">
        Trusted too much
        <small>Verified in authorized labs</small>
      </p>
      <figcaption className={styles.caption}>
        Requests I sent in authorized labs, with what the server should have done and what it did. Each row links to
        its write-up.
      </figcaption>
    </figure>
  );
}
