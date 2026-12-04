"use client";

import { useEffect, useMemo, useState } from "react";

import { code, invoices, outcome, SIGNED_IN, steps, type InvoiceId, type Mode, type NodeId } from "./model";
import styles from "./BolaExplainer.module.css";

const modes: { id: Mode; label: string; hint: string }[] = [
  { id: "missing", label: "A: check missing", hint: "Authenticates, never authorizes" },
  { id: "enforced", label: "B: check enforced", hint: "Compares owner with caller" },
];

export function BolaExplainer() {
  const [mode, setMode] = useState<Mode>("missing");
  const [target, setTarget] = useState<InvoiceId>(1043);
  const [i, setI] = useState(0);

  const list = useMemo(() => steps(mode, target), [mode, target]);
  const step = list[Math.min(i, list.length - 1)];
  const result = outcome(mode, target);
  const done = i === list.length - 1;

  // Changing the scenario keeps the reader on the same step, so A and B can be compared in place.
  useEffect(() => setI((n) => Math.min(n, list.length - 1)), [list.length]);

  const on = (n: NodeId) => step.active.includes(n);

  return (
    <div className={styles.root}>
      <div className={styles.controls}>
        <fieldset className={styles.group}>
          <legend>Server code</legend>
          <div className={styles.seg}>
            {modes.map((m) => (
              <label key={m.id} data-checked={mode === m.id}>
                <input type="radio" name="bola-mode" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} />
                <span className={styles.segLabel}>{m.label}</span>
                <span className={styles.segHint}>{m.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.group}>
          <legend>Ada (user {SIGNED_IN.id}) requests</legend>
          <div className={styles.seg}>
            {invoices.map((inv) => (
              <label key={inv.id} data-checked={target === inv.id}>
                <input type="radio" name="bola-target" value={inv.id} checked={target === inv.id} onChange={() => setTarget(inv.id)} />
                <span className={styles.segLabel}>Invoice {inv.id}</span>
                <span className={styles.segHint}>{inv.ownerId === SIGNED_IN.id ? "Her own" : `${inv.owner}'s (user ${inv.ownerId})`}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <ol className={styles.steps} aria-label="Steps">
        {list.map((s, n) => (
          <li key={s.key}>
            <button
              type="button"
              aria-current={n === i ? "step" : undefined}
              data-done={n < i}
              data-tone={n <= i ? s.tone : undefined}
              onClick={() => setI(n)}
            >
              <span className={styles.stepNum}>{n + 1}</span>
              <span>{s.title.split(":")[0]}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className={styles.stage}>
        <figure className={styles.diagram}>
          <svg
            viewBox="0 0 640 300"
            role="img"
            aria-label={`Request path from Ada's browser, across the trust boundary, through authentication and authorization, to the database. Current step: ${step.title}.`}
          >

            {/* Trust boundary */}
            <line x1="168" y1="18" x2="168" y2="282" className={styles.boundary} />
            <text x="176" y="34" className={styles.boundaryLabel}>trust boundary</text>
            <text x="20" y="34" className={styles.zone}>client (untrusted)</text>
            <rect x="196" y="56" width="268" height="196" rx="10" className={styles.server} />
            <text x="212" y="80" className={styles.zone}>API server</text>

            {/* Hops */}
            <path d="M138 160 H226" className={styles.hop} data-on={step.hop === 0} />
            <path d="M330 160 H354" className={styles.hop} data-on={step.hop === 1} />
            <path d="M452 160 H500" className={styles.hop} data-on={step.hop === 2} />

            {/* Nodes */}
            <g className={styles.node} data-on={on("browser")}>
              <rect x="20" y="122" width="118" height="76" rx="8" />
              <text x="79" y="154" textAnchor="middle" className={styles.nodeTitle}>Browser</text>
              <text x="79" y="176" textAnchor="middle" className={styles.nodeSub}>Ada, user 7</text>
            </g>
            <g className={styles.node} data-on={on("authn")} data-tone="ok">
              <rect x="226" y="122" width="104" height="76" rx="8" />
              <text x="278" y="154" textAnchor="middle" className={styles.nodeTitle}>AuthN</text>
              <text x="278" y="176" textAnchor="middle" className={styles.nodeSub}>who are you?</text>
            </g>
            <g
              className={styles.node}
              data-on={on("authz")}
              data-missing={mode === "missing"}
              data-tone={step.key === "authz" || step.key === "respond" ? step.tone : undefined}
            >
              <rect x="354" y="122" width="98" height="76" rx="8" />
              <text x="403" y="154" textAnchor="middle" className={styles.nodeTitle}>AuthZ</text>
              <text x="403" y="176" textAnchor="middle" className={styles.nodeSub}>
                {mode === "missing" ? "not written" : "is it yours?"}
              </text>
            </g>
            <g className={styles.node} data-on={on("db")}>
              <rect x="500" y="122" width="120" height="76" rx="8" />
              <text x="560" y="154" textAnchor="middle" className={styles.nodeTitle}>Database</text>
              <text x="560" y="176" textAnchor="middle" className={styles.nodeSub}>invoices</text>
            </g>

            <text x="403" y="232" textAnchor="middle" className={styles.note} data-show={mode === "missing"}>
              the missing check
            </text>
          </svg>
          <figcaption className="visually-hidden">Architecture of the simulated invoice API.</figcaption>
        </figure>

        <div className={styles.explain} aria-live="polite">
          <p className={styles.stepCount}>
            Step {i + 1} of {list.length}
          </p>
          <h3 data-tone={step.tone}>{step.title}</h3>
          <p>{step.body}</p>
          {done && (
            <p className={styles.verdict} data-leak={result.leaked} data-status={result.status}>
              <strong>{result.status === 200 ? "200 OK" : "404 Not Found"}</strong>
              {result.leaked ? "Ben's data was returned to Ada." : result.status === 404 ? "No data returned." : "Correct data returned."}
            </p>
          )}
          <div className={styles.nav}>
            <button type="button" className="btn ghost" onClick={() => setI((n) => n - 1)} disabled={i === 0}>
              Back
            </button>
            {done ? (
              <button type="button" className="btn" onClick={() => setI(0)}>
                Start again
              </button>
            ) : (
              <button type="button" className="btn" onClick={() => setI((n) => n + 1)}>
                Next step
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={styles.panes}>
        <section className={styles.pane} aria-labelledby="bola-http">
          <h4 id="bola-http">{step.http?.label ?? "Traffic"}</h4>
          {step.http ? (
            <pre tabIndex={0}>
              <code>{step.http.text}</code>
            </pre>
          ) : (
            <p className={styles.empty}>Nothing crosses the wire in this step; it happens inside the server.</p>
          )}
        </section>

        <section className={styles.pane} aria-labelledby="bola-code">
          <h4 id="bola-code">Handler ({mode === "missing" ? "scenario A" : "scenario B"})</h4>
          <pre tabIndex={0} className={styles.code}>
            <code>
              {code[mode].map((line, n) => (
                <span key={n} className={styles.line} data-hl={step.lines.includes(n + 1)} data-tone={step.tone}>
                  <span className={styles.ln} aria-hidden="true">{n + 1}</span>
                  {line.map((seg, k) => (
                    <span key={k} className={seg.c ? styles[seg.c] : undefined}>
                      {seg.t}
                    </span>
                  ))}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
        </section>
      </div>
    </div>
  );
}
