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
