import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-head">
      <div className="wrap">
        <p className="lede">404</p>
        <h1>Nothing lives at this address</h1>
        <p className="lede">
          The page may have moved, or the link was mistyped. Every project, report and article is listed on the work page.
        </p>
        <p className="lede">
          <Link className="btn" href="/work/">Browse all work</Link>{" "}
          <Link className="btn ghost" href="/">Go to the home page</Link>
        </p>
      </div>
    </section>
  );
}
