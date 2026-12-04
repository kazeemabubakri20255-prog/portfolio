"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { Category } from "@/content/projects";

import styles from "./WorkExplorer.module.css";

export interface ExplorerItem {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  kind: string;
  year: string;
  status: string;
  muted: boolean;
  live: boolean;
  categories: Category[];
  stack: string[];
  href?: string;
  external?: string;
}

export function WorkExplorer({
  items,
  categories,
}: {
  items: ExplorerItem[];
  categories: { id: Category; label: string; blurb: string }[];
}) {
  const [cat, setCat] = useState<Category | "all">("all");
  const [q, setQ] = useState("");

  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const it of items) for (const k of it.categories) c.set(k, (c.get(k) ?? 0) + 1);
    return c;
  }, [items]);

  const shown = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((it) => {
      if (cat !== "all" && !it.categories.includes(cat)) return false;
      if (!terms.length) return true;
      const hay = [it.name, it.tagline, it.summary, it.kind, ...it.stack].join(" ").toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [items, cat, q]);

  const active = categories.find((c) => c.id === cat);

  return (
    <div className={styles.root}>
      <div className={styles.filters}>
        <div className={styles.search}>
          <label htmlFor="work-search">Search</label>
          <input
            id="work-search"
            type="search"
            placeholder="Try: FastAPI, BOLA, Wireshark"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <fieldset className={styles.cats}>
          <legend className="visually-hidden">Category</legend>
          <label data-checked={cat === "all"}>
            <input type="radio" name="work-cat" checked={cat === "all"} onChange={() => setCat("all")} />
            All <span>{items.length}</span>
          </label>
          {categories.map((c) => (
            <label key={c.id} data-checked={cat === c.id}>
              <input type="radio" name="work-cat" checked={cat === c.id} onChange={() => setCat(c.id)} />
              {c.label} <span>{counts.get(c.id) ?? 0}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <p className={styles.result} aria-live="polite">
        {active ? `${active.blurb} ` : ""}
        {shown.length === items.length ? `${shown.length} entries.` : `${shown.length} of ${items.length} entries.`}
      </p>

      {shown.length ? (
        <ul className={styles.grid}>
          {shown.map((it) => {
            const title = it.href ? (
              <Link href={it.href}>{it.name}</Link>
            ) : it.external ? (
              <a href={it.external}>{it.name}</a>
            ) : (
              it.name
            );
            return (
              <li key={it.slug} className={styles.card} data-linked={Boolean(it.href || it.external)}>
                <p className={styles.kind}>
                  {it.kind}, {it.year}
                </p>
                <h3>{title}</h3>
                <p className={styles.tagline}>{it.tagline}</p>
                <p className={styles.summary}>{it.summary}</p>
                <div className={styles.foot}>
                  <span className="status" data-tone={it.muted ? "muted" : it.live ? "live" : undefined}>
                    {it.status}
                  </span>
                  <ul className="chips" aria-label="Stack">
                    {it.stack.slice(0, 3).map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>Nothing matches “{q}”{active ? ` in ${active.label.toLowerCase()}` : ""}.</p>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setQ("");
              setCat("all");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
