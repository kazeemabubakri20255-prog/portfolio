import type { Metadata } from "next";
import Link from "next/link";

import { formatDate, getArticles, readingMinutes } from "@/lib/content";

export const metadata: Metadata = {
  title: "Writing",
  description: "Articles by Kazeem Abubakri on API authorization, security tooling and network analysis.",
  alternates: { canonical: "/writing/" },
};

export default function WritingPage() {
  const articles = getArticles();
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Writing</h1>
          <p className="lede">
            A few long pieces, each built from something I tested or built myself, with the code and sources to check
            it.
          </p>
        </div>
      </header>
      <section className="section">
        <div className="wrap">
          <ol className="entries">
            {articles.map((a) => (
              <li key={a.slug} className="entry">
                <time dateTime={a.meta.date}>{formatDate(a.meta.date)}</time>
                <div className="body">
                  <h3>
                    <Link href={`/writing/${a.slug}/`}>{a.meta.title}</Link>
                  </h3>
                  <p>{a.meta.summary}</p>
                  <p className="facts">
                    {a.meta.category}, {readingMinutes(a.words)} min read
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
