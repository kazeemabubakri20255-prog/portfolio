import { loadCollection, type Doc } from "./markdown";

export interface Severity {
  critical: number;
  high: number;
  medium: number;
  low: number;
  unrated: number;
}

export interface ReportMeta {
  title: string;
  summary: string;
  date: string;
  target: string;
  scope: string;
  methodology: string;
  tools: string[];
  classification: string;
  severity: Severity;
  limitations: string[];
  repo: string;
  fullReport: string;
}

export interface ArticleMeta {
  title: string;
  summary: string;
  date: string;
  category: string;
  related: string[];
  references: { title: string; url: string }[];
}

const byDate = <T extends { meta: { date: string } }>(a: T, b: T) => b.meta.date.localeCompare(a.meta.date);

let reports: Doc<ReportMeta>[] | undefined;
let articles: Doc<ArticleMeta>[] | undefined;

export const getReports = () => (reports ??= loadCollection<ReportMeta>("research").sort(byDate));
export const getArticles = () => (articles ??= loadCollection<ArticleMeta>("writing").sort(byDate));
export const getReport = (slug: string) => getReports().find((r) => r.slug === slug);
export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug);

export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 220));

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
