import Link from "next/link";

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

export function TrustLedger() {
  return (
    <figure className={styles.ledger}>
      <div className={styles.head} aria-hidden="true">
        <span>request</span>
        <span>should</span>
        <span>did</span>
      </div>
      <ol className={styles.rows}>
        {rows.map((r) => (
          <li key={r.req} className={styles.row}>
            <Link href={r.href} className={styles.link}>
              <span className={styles.req}>
                <code>{r.req}</code>
                <span className={styles.as}>
                  as {r.as}, {r.lab}
                </span>
              </span>
              <span className={styles.should}>
                <span className="visually-hidden">Should return </span>
                {r.should}
              </span>
              <span className={styles.did}>
                <span className="visually-hidden">Actually returned </span>
                {r.did}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>
        Requests I sent in authorized labs, with what the server should have done and what it did. Each row links to
        its write-up.
      </figcaption>
    </figure>
  );
}
