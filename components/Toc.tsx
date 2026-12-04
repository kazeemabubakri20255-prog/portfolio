import type { Heading } from "@/lib/markdown";

import styles from "./Toc.module.css";

export function Toc({ headings, extra = [] }: { headings: Heading[]; extra?: { id: string; text: string }[] }) {
  const items = [...headings, ...extra.map((e) => ({ ...e, depth: 2 }))];
  if (items.length < 2) return null;
  return (
    <nav className={styles.toc} aria-label="Contents">
      <p>Contents</p>
      <ol>
        {items.map((h) => (
          <li key={h.id} data-depth={h.depth}>
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
