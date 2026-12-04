import type { MetadataRoute } from "next";

import { documented, projects } from "@/content/projects";
import { site } from "@/content/site";
import { getArticles, getReports } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/work/", "/tools/", "/research/", "/writing/", "/bola/", "/about/"];
  const work = projects.filter(documented).map((p) => `/work/${p.slug}/`);
  const research = getReports().map((r) => `/research/${r.slug}/`);
  const writing = getArticles().map((a) => `/writing/${a.slug}/`);
  return [...pages, ...work, ...research, ...writing].map((path) => ({ url: `${site.url}${path}` }));
}
