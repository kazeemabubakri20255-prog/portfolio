import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import http from "highlight.js/lib/languages/http";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import plaintext from "highlight.js/lib/languages/plaintext";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import yaml from "highlight.js/lib/languages/yaml";
import { Marked, type Tokens } from "marked";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("http", http);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("plaintext", plaintext);
hljs.registerLanguage("python", python);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("yaml", yaml);

export interface Heading {
  id: string;
  text: string;
  depth: number;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const decodeEntities = (s: string) =>
  s
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

/** Highlight code with class names only (no inline styles), so the site's CSP needs no 'unsafe-inline'. */
export function highlight(code: string, lang?: string): string {
  const language = lang && hljs.getLanguage(lang) ? lang : "plaintext";
  return hljs.highlight(code, { language, ignoreIllegals: true }).value;
}

/** Render trusted, author-written Markdown to HTML and collect h2/h3 headings for a table of contents. */
export function renderMarkdown(source: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Map<string, number>();
  const marked = new Marked({ gfm: true });

  marked.use({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens);
        let id = slugify(inner) || "section";
        const n = used.get(id) ?? 0;
        used.set(id, n + 1);
        if (n) id = `${id}-${n}`;
        if (depth === 2 || depth === 3) headings.push({ id, text: decodeEntities(inner.replace(/<[^>]+>/g, "")), depth });
        return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inner}</h${depth}>`;
      },
      code({ text, lang }: Tokens.Code) {
        const language = (lang ?? "").trim().split(/\s+/)[0];
        const label = language && language !== "plaintext" ? `<span class="code-lang">${escapeHtml(language)}</span>` : "";
        return `<figure class="code">${label}<pre tabindex="0"><code class="hljs">${highlight(text, language)}</code></pre></figure>`;
      },
      table(token: Tokens.Table) {
        const head = token.header.map((c) => `<th scope="col">${this.parser.parseInline(c.tokens)}</th>`).join("");
        const rows = token.rows
          .map((row) => `<tr>${row.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`)
          .join("");
        return `<div class="table-scroll" tabindex="0"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
      },
      link({ href, title, tokens }: Tokens.Link) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href);
        const t = title ? ` title="${escapeHtml(title)}"` : "";
        return `<a href="${escapeHtml(href)}"${t}${external ? ' rel="noopener"' : ""}>${text}</a>`;
      },
    },
  });

  const html = marked.parse(source, { async: false }) as string;
  return { html, headings };
}

export interface Doc<T> {
  slug: string;
  meta: T;
  html: string;
  headings: Heading[];
  words: number;
}

export function loadCollection<T>(dir: string): Doc<T>[] {
  const base = path.join(process.cwd(), "content", dir);
  return fs
    .readdirSync(base)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(base, file), "utf8");
      const { data, content } = matter(raw);
      const { html, headings } = renderMarkdown(content);
      return {
        slug: file.replace(/\.md$/, ""),
        meta: data as T,
        html,
        headings,
        words: content.split(/\s+/).filter(Boolean).length,
      };
    });
}
