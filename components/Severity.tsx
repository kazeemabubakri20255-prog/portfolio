import type { Severity } from "@/lib/content";

const order: (keyof Severity)[] = ["critical", "high", "medium", "low", "unrated"];
const label: Record<keyof Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  unrated: "Not rated",
};

export function SeverityList({ s, className }: { s: Severity; className?: string }) {
  const present = order.filter((k) => s[k] > 0);
  return (
    <ul className={`sev-list ${className ?? ""}`} aria-label="Findings by severity">
      {present.map((k) => (
        <li key={k} className="sev" data-sev={k}>
          {s[k]} {label[k]}
        </li>
      ))}
    </ul>
  );
}

export const totalFindings = (s: Severity) => order.reduce((n, k) => n + s[k], 0);

/** One square per finding, coloured by severity: the report's results at a glance. Decorative; the list carries the text. */
export function FindingGrid({ s }: { s: Severity }) {
  const cells = order.flatMap((k) => Array.from({ length: s[k] }, () => k));
  return (
    <span className="finding-grid" aria-hidden="true">
      {cells.map((k, i) => (
        <i key={i} data-sev={k} />
      ))}
    </span>
  );
}
