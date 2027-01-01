// Structured project data. Every claim is drawn from the project's own repository or, where
// marked `evidence: "cv"`, from Kazeem's CV only (no public source to inspect).
//
// To add a project: append an object below. Pages, the explorer, search and the sitemap pick it up.

export type Category =
  | "security-tools"
  | "application-security"
  | "vulnerability-research"
  | "security-operations"
  | "backend-engineering"
  | "labs";

export const categories: { id: Category; label: string; blurb: string }[] = [
  { id: "security-tools", label: "Security tools", blurb: "Open-source tools I designed and built." },
  { id: "application-security", label: "Application security", blurb: "Web, API and mobile application assessments." },
  { id: "vulnerability-research", label: "Vulnerability research", blurb: "Issues found outside a lab and reported to the owner." },
  { id: "security-operations", label: "Security operations", blurb: "Detection, logging and response." },
  { id: "backend-engineering", label: "Backend engineering", blurb: "Services, queues, storage and APIs." },
  { id: "labs", label: "Labs and experiments", blurb: "Hands-on work in deliberately vulnerable or isolated environments." },
];

export type Kind = "tool" | "assessment" | "disclosure" | "lab" | "notes";

export interface Decision {
  title: string;
  body: string;
  ref?: string;
}

export interface Project {
  slug: string;
  name: string;
  kind: Kind;
  /** One line: what it is. */
  tagline: string;
  categories: Category[];
  year: string;
  status: string;
  /** Where the facts on this page come from. */
  evidence: "repository" | "cv";
  summary: string;
  problem?: string;
  whyItMatters?: string;
  architecture?: { text: string; components: { name: string; role: string }[] };
  stack: string[];
  decisions?: Decision[];
  security?: string[];
  limitations?: string[];
  demo?:
    | { type: "image"; src: string; alt: string; caption: string }
    | { type: "output"; lang: string; code: string; caption: string };
  links: { repo?: string; live?: string; docs?: string; report?: string; article?: string };
  numbers?: { label: string; value: string }[];
}

const GH = "https://github.com/kazeemabubakri20255-prog";

export const projects: Project[] = [
  {
    slug: "bulwark",
    name: "Bulwark",
    kind: "tool",
    tagline: "Brute force detection and automated response",
    categories: ["security-operations", "security-tools", "backend-engineering"],
    year: "2026",
    status: "v1.0, tested in CI",
    evidence: "repository",
    summary:
      "Reads SSH, web and API login logs as they are written, scores each suspected brute force attack from 0 to 100, and then blocks the source at the firewall, asks a human or just logs it. Every point in the score comes with a reason.",
    problem:
      "Blocking on a failed-login count alone misses slow and distributed attacks, and it can lock out someone who only forgot their password.",
    whyItMatters:
      "An automatic ban is an access decision made without a person. It should be able to show its evidence, expire on its own and be easy to undo.",
    architecture: {
      text: `auth logs ──► collector ──► ingest ──► Redis
                                         │
                       engine (7 rules) ◄┘
                          │ detections
                          ▼
                       scorer ──signed decision──► responder (Go) ──► nftables ban
                                                       │
                       dashboard ◄── api ◄── Postgres ◄┘ cases + audit log`,
      components: [
        { name: "engine", role: "Seven rules mapped to MITRE ATT&CK: fast and slow brute force, password spray, distributed attack, credential stuffing, login after attack, username enumeration." },
        { name: "scorer", role: "Adds or removes points for evidence such as IP reputation, hosting networks, targeted usernames and a recent clean login. 80 or more blocks; 50 to 79 goes to a human." },
        { name: "responder", role: "Go binary on the firewall host. Bans are nftables entries that expire after 1 hour, then 24 hours, then 7 days for repeat offenders." },
        { name: "dashboard", role: "Next.js case view: timeline, score with reasons, active bans and controls. Its buttons send signed commands and never touch the firewall directly." },
      ],
    },
    stack: ["Python", "Go", "FastAPI", "Redis", "PostgreSQL", "Vector", "nftables", "Next.js", "Docker"],
    decisions: [
      { title: "Only signed decisions are acted on", body: "The responder runs a block only if the scorer signed it, and it never bans an allowlisted address." },
      { title: "Old evidence never bans", body: "After downtime, a backlog of old events raises no detection, and the responder refuses any decision whose evidence is over 10 minutes old.", ref: "ADR 0008" },
      { title: "Firewall and records are reconciled", body: "Every 2 minutes the responder compares the firewall's blocklist with its own records and repairs whichever side is wrong.", ref: "ADR 0009" },
    ],
    security: [
      "Passwords are never logged.",
      "The responder pauses itself if more than 30 bans happen in a minute.",
      "The dashboard listens on localhost only. The public demo replays a recorded session with its controls turned off.",
    ],
    limitations: [
      "Evaluated in a Docker lab with simulated attackers and simulated IP reputation, not on a production network.",
      "A distributed attack on one account is sent to a human rather than blocked automatically.",
    ],
    demo: {
      type: "output",
      lang: "plaintext",
      caption: "The first decision against the Hydra attacker in the lab.",
      code: `BLOCK src_ip=172.30.0.3 score 85: R1 fast-bruteforce
   +40  R1 fast-bruteforce fired: 10 matching attempts in 60s
   +25  reputation: abuse confidence 85%
   +10  source is a hosting/VPS network (LabHost VPS (simulated)), not a home ISP
   +10  targets common attack usernames: admin, root`,
    },
    links: { repo: `${GH}/bulwark`, live: "https://bulwark-eosin.vercel.app", docs: `${GH}/bulwark/blob/main/docs/DESIGN.md` },
    numbers: [
      { label: "Lab attacks detected", value: "5 of 5" },
      { label: "Normal users auto-blocked", value: "0" },
      { label: "Slowest detection", value: "0.5 s" },
    ],
  },
  {
    slug: "sentrix",
    name: "SENTRIX",
    kind: "tool",
    tagline: "Web security assessment platform",
    categories: ["security-tools", "backend-engineering"],
    year: "2026",
    status: "v0.1.2 released",
    evidence: "repository",
    summary:
      "Runs passive, non-destructive checks against websites whose ownership has been proven, records the evidence for every result, including the checks it could not run, and turns each run into a PDF report.",
    problem:
      "Automated scanners are easy to aim at sites you don't own, and most report a clean result for anything they never managed to check.",
    whyItMatters:
      "A scanner that can be pointed anywhere is an attack tool, and one that hides what it didn't test gives a false sense of safety. SENTRIX is built so that neither can happen.",
    architecture: {
      text: `browser ──► Caddy ──► web (Next.js)
                  └─► api (FastAPI) ──► PostgreSQL
                          │  publishes job
                          ▼
                       Valkey ──► scanner (engine, internet egress only, no DB)
                          ▲            │ results + progress
                          └────────────┘
                       internal worker ──► persists results, scores, renders PDFs`,
      components: [
        { name: "web", role: "Next.js frontend, built contract-first against the API's OpenAPI spec." },
        { name: "api", role: "FastAPI service: accounts, server-side sessions, CSRF protection, target verification, assessments." },
        { name: "scanner", role: "Celery worker running the engine. Internet egress only; holds no database credentials." },
        { name: "engine", role: "SSRF-safe network layer, collectors and 31 passive checks across two engines." },
        { name: "internal worker", role: "Persists results, computes the score with coverage, renders PDF reports." },
      ],
    },
    stack: ["Python", "FastAPI", "PostgreSQL", "Celery", "Valkey", "Next.js", "TypeScript", "Docker", "Caddy"],
    decisions: [
      {
        title: "Ownership before any request",
        body: "An external site is assessed only after a TXT record at _sentrix-verify.<host> proves control of it. An account alone never authorizes scanning a third-party site.",
        ref: "ADR D8",
      },
      {
        title: "Two-layer SSRF defence",
        body: "The engine validates and resolves every URL, allows only public addresses, pins the connection to the checked IP and re-validates each redirect; an egress firewall on the scanner network is the second layer. Either alone has known bypasses.",
        ref: "ADR D7",
      },
      {
        title: "Scanner workers hold no database credentials",
        body: "The process that talks to hostile websites can't read other users' data even if a parser bug is exploited. Results go to an internal worker that does the persisting.",
        ref: "ADR D3",
      },
      {
        title: "Six result statuses, never default to pass",
        body: "A check that produces nothing becomes ERROR; one that can't observe what it needs is NOT_TESTED. Neither is ever shown as success.",
        ref: "ADR D9",
      },
      {
        title: "The score counts what wasn't tested",
        body: "NOT_TESTED and ERROR stay in the denominator and the score is always shown with its coverage, so an incomplete assessment can't score 100.",
        ref: "ADR D10",
      },
    ],
    security: [
      "Passive only: no attack payloads, no credential attempts, no exploitation.",
      "At most 14 requests (engine A) and 40 requests (engine B) per run, at 2 requests per second.",
      "Server-side sessions rather than JWTs; passwords hashed with argon2id.",
    ],
    limitations: [
      "A PASS is narrow: it states what one check observed on a few requests, not that an application is secure.",
      "Cross-account access-control verification (APP-AC-001) is not implemented yet and is always reported as NOT_TESTED.",
      "Severities are provisional and not yet calibrated against a body of real targets.",
    ],
    links: {
      repo: `${GH}/sentrix`,
      docs: `${GH}/sentrix/blob/main/docs/methodology.md`,
      article: "/writing/never-default-to-pass/",
    },
    numbers: [
      { label: "Passive checks", value: "31" },
      { label: "Automated tests", value: "266" },
      { label: "Architecture decision records", value: "13" },
    ],
  },
  {
    slug: "bola-probe",
    name: "bola-probe",
    kind: "tool",
    tagline: "API authorization tester",
    categories: ["security-tools", "application-security"],
    year: "2026",
    status: "v0.4.0, tested in CI",
    evidence: "repository",
    summary:
      "A command-line tool that tests REST and GraphQL APIs for broken object-level authorization by requesting each object as its owner and as every other identity, then comparing the responses.",
    problem:
      "When an API checks who you are but not whether an object is yours, the leak arrives as a normal 200 OK with valid data. Scanners looking for errors walk straight past it.",
    whyItMatters:
      "Broken object-level authorization is first on the OWASP API Security Top 10 (2023). It can't be found without knowing who owns what, which is exactly the information bola-probe is given.",
    architecture: {
      text: `config.yaml ──► loader ──► scanner ──► comparator ──► report (table / JSON / SARIF)
   identities        ${"${ENV}"} tokens   owner baseline,    JSON normalised,
   objects + owners                 then every other    volatile fields
                                    identity            ignored`,
      components: [
        { name: "loader", role: "Validates the YAML config; tokens come from ${ENV} references so they're never committed." },
        { name: "scanner", role: "Sends each request as the owner, then as every other identity. Cookies go per request, so identities never share a jar." },
        { name: "comparator", role: "Looks for owner-only markers first, then normalises JSON, drops ignore_fields and measures similarity against the owner's response. Every verdict records why." },
        { name: "report", role: "Terminal table, JSON, SARIF for GitHub code scanning, or Markdown report drafts with credentials redacted. Exit codes let it gate a CI pipeline." },
      ],
    },
    stack: ["Python", "httpx", "PyYAML", "pytest", "Ruff", "GitHub Actions"],
    decisions: [
      { title: "Read-only by default", body: "POST, PUT, PATCH and DELETE can change other users' data, so a config using them is rejected unless --allow-unsafe-methods is passed." },
      { title: "A verdict for 'look at this'", body: "Many APIs answer forbidden requests with 200 and an error body. Calling those vulnerable creates false positives; calling them enforced hides partial leaks. They become review." },
      { title: "Redirects are not followed", body: "A 302 to a login page is a refusal, not a leak." },
      { title: "GraphQL refusals hide inside a 200", body: "GraphQL servers usually answer 200 even when they refuse. Since v0.4.0 a response whose data holds no values counts as enforced, with the server's error as the reason, and mutations need --allow-unsafe-methods. Against Ledgerline it flags the nested user { accounts } path and passes the direct account(id:) one." },
      { title: "Markers beat similarity", body: "An object can list values only its owner should see. Finding one in another identity's response is direct evidence of a leak, even when the body is shaped differently. A marker missing from the owner's own response makes the result no-baseline, so a typo can't hide leaks." },
    ],
    security: ["Tokens are read from the environment, never from the config file.", "A delay between requests and an authorized-use notice on every run."],
    limitations: [
      "Tests only the objects and identities it is given; it doesn't discover endpoints, guess IDs or read GraphQL schemas.",
      "Without a marker, similarity is textual, so the same object in a different shape may land in review rather than vulnerable.",
    ],
    demo: {
      type: "output",
      lang: "plaintext",
      caption: "Real output against the bundled demo API in its vulnerable mode.",
      code: `VERDICT     REQUEST               OWNER  AS         STATUS      WHY
vulnerable  GET /api/orders/1001  alice  bob        200 -> 200  marker '12 Akoka Rd' in response
vulnerable  GET /api/orders/1002  bob    alice      200 -> 200  marker '4 Yaba St' in response
enforced    GET /api/orders/1001  alice  anonymous  200 -> 401  status 401
enforced    GET /api/orders/1002  bob    anonymous  200 -> 401  status 401
enforced    GET /api/users/alice  alice  bob        200 -> 403  status 403
enforced    GET /api/users/alice  alice  anonymous  200 -> 401  status 401
enforced    GET /api/users/bob    bob    alice      200 -> 403  status 403
enforced    GET /api/users/bob    bob    anonymous  200 -> 401  status 401

vulnerable: 2  review: 0  no-baseline: 0  enforced: 6`,
    },
    links: { repo: `${GH}/bola-probe`, article: "/writing/authenticated-is-not-authorized/" },
  },
  {
    slug: "secheaders",
    name: "secheaders",
    kind: "tool",
    tagline: "Security header and cookie auditor",
    categories: ["security-tools", "application-security", "backend-engineering"],
    year: "2026",
    status: "Live",
    evidence: "repository",
    summary:
      "Grades a site's HTTP security headers and cookie flags from A to F, as a command-line tool that can fail a CI build and as a web app anyone can use.",
    problem:
      "Missing or weak response headers (HSTS, CSP, framing, cookie flags) are easy to ship and easy to miss in review.",
    whyItMatters:
      "The web version fetches URLs that visitors type in, which makes its server a classic SSRF target. Building it safely was the more interesting half of the project.",
    architecture: {
      text: `browser ──► static page ──► /api/scan (Netlify Function)
                                  │ parse URL · resolve DNS · check every address
                                  │ pin the socket to the checked IP
                                  ▼
                              target site  (headers only, ≤5 redirects, each re-validated)`,
      components: [
        { name: "CLI", role: "Python, one read-only request per site, exit codes for CI, bulk scans with CSV export." },
        { name: "guard", role: "Refuses private, loopback, link-local, metadata, CGNAT and reserved ranges, including IPv4-mapped, NAT64 and 6to4 forms." },
        { name: "fetcher", role: "Pins the connection to the checked address (closing DNS rebinding), follows redirects manually and reads headers only." },
        { name: "grader", role: "Same checks in Python and JavaScript, held together by shared test fixtures." },
      ],
    },
    stack: ["Python", "httpx", "JavaScript", "Netlify Functions", "pytest", "node:test", "GitHub Actions"],
    decisions: [
      { title: "Every resolved address must be public", body: "A hostname is refused if any of its DNS records is private, which stops mixed public/private answers." },
      { title: "Untrusted values are never HTML", body: "Header values come from arbitrary sites, so the page writes them with textContent only." },
      { title: "It passes its own audit", body: "The site ships a strict CSP with no inline script or style, and a test asserts it grades A on its own checks." },
      { title: "CSP graded by what scripts can do", body: "Since v0.2.0 the CSP check reads the effective script-src and object-src, as browsers do. Inline scripts without a hash or nonce, unsafe-eval and wildcard script hosts warn; inline styles, which can't run code, don't." },
      { title: "Many sites, ranked", body: "Since v0.4.0, --list scans a file of sites a few at a time and ranks them worst first, with a CSV export. Cells that start with =, +, - or @ are quoted so a hostile entry can't run as a spreadsheet formula." },
    ],
    security: ["No body is downloaded; requests time out after 8 seconds.", "Shared fixtures make the CLI and the website grade a site identically."],
    limitations: ["The CSP check covers scripts and objects. It doesn't judge whether every other directive is tight enough for a particular app.", "No per-visitor rate limiting beyond the hosting platform's own."],
    demo: {
      type: "image",
      src: "/images/secheaders-web.png",
      alt: "The secheaders web app showing grade F for a demo site, with fail and warn results for HSTS, CSP, framing and cookie flags.",
      caption: "The web interface rendering a deliberately weak demo response.",
    },
    links: { repo: `${GH}/secheaders`, live: "https://secheaders.netlify.app" },
  },
  {
    slug: "minisoc",
    name: "MiniSOC",
    kind: "tool",
    tagline: "Intrusion detection and response tool",
    categories: ["security-operations"],
    year: "2026",
    status: "Source not published",
    evidence: "cv",
    summary:
      "Python intrusion detection and response tool. Detects network activity with Scapy, stores events in SQLite, has a Rich terminal interface and blocks addresses automatically through iptables.",
    stack: ["Python", "Scapy", "SQLite", "Rich", "iptables"],
    links: {},
  },
  {
    slug: "log-correlation-engine",
    name: "Log Correlation Engine",
    kind: "tool",
    tagline: "Security event correlation",
    categories: ["security-operations"],
    year: "2026",
    status: "Source not published",
    evidence: "cv",
    summary: "Python tool on Kali Linux that links security events from several log sources.",
    stack: ["Python", "Kali Linux"],
    links: {},
  },
  {
    slug: "sentinel",
    name: "Sentinel",
    kind: "tool",
    tagline: "AI threat detection service (hackathon)",
    categories: ["security-operations", "backend-engineering"],
    year: "2026",
    status: "Hackathon project, source not published",
    evidence: "cv",
    summary: "AI threat detection service built with TypeScript and Express on 0G Compute and Storage for the 0G Labs Zero Cup hackathon.",
    stack: ["TypeScript", "Express", "0G Compute", "0G Storage"],
    links: {},
  },
  {
    slug: "reconcile",
    name: "Reconcile",
    kind: "tool",
    tagline: "Scanner output to one deduplicated, enriched report",
    categories: ["security-tools", "security-operations"],
    year: "2026",
    status: "v0.1.0, tested in CI",
    evidence: "repository",
    summary:
      "Takes Nmap, Nuclei, Burp Suite and ZAP output, merges findings that several tools reported, maps them to MITRE ATT&CK and writes one HTML, Markdown or SARIF report with a blue-team detection section for every finding.",
    problem:
      "After an engagement, testers stitch scanner output together by hand: the same issue reported twice in different words, CVE details looked up again, the same remediation advice rewritten.",
    whyItMatters:
      "A report that also says how a SOC would detect each issue is useful to both sides of the engagement: the team that fixes it and the team that watches for it.",
    architecture: {
      text: `nmap.xml ──┐
nuclei.json ┤
burp.xml    ├─▶ Go engine ──▶ findings.json ──▶ Python layer ──▶ report.html / .md
zap.json ───┘   ingest         (versioned         enrich, ATT&CK,
                normalise       JSON schema)       detection KB, render
                deduplicate`,
      components: [
        { name: "Go engine", role: "Parses Nmap XML, Nuclei JSON, Burp Suite issue XML and ZAP JSON, normalises them to one finding shape and merges duplicates. Ships as a single static binary." },
        { name: "JSON schema", role: "The only contract between the two halves, so each side can be built and tested on its own." },
        { name: "Python layer", role: "Adds ATT&CK techniques and severity from curated, versioned data files, then renders the report with Jinja2." },
      ],
    },
    stack: ["Go", "Python", "Pydantic", "Typer", "Jinja2", "pytest", "GitHub Actions"],
    decisions: [
      { title: "Dedupe is precise, not aggressive", body: "Findings merge only when they share a host and either a CVE or the identical check, so two different issues on one port are never collapsed into one." },
      { title: "Hosts are canonicalised", body: "A box one tool calls web.example.com and another calls 10.10.10.5 is shown as one host, using the hostname-to-IP links captured during the scan." },
      { title: "Deterministic enrichment", body: "ATT&CK mappings and detection guidance come from curated, versioned data files, not from a model guessing CVE numbers at report time." },
      { title: "SARIF for code scanning", body: "Findings also export as SARIF 2.1.0, validated against the official schema in CI, so they can appear as GitHub code scanning alerts with CVSS-based severity, CWE and ATT&CK tags, and stable fingerprints." },
      { title: "Scan text is untrusted", body: "Hostnames and banners are escaped in the HTML report, so a crafted banner can't inject markup. Burp exports are parsed without resolving external entities, and their request and response bodies, which often hold session tokens, are never read; nor are the evidence values in ZAP reports." },
    ],
    limitations: [
      "Reads Nmap, Nuclei, Burp Suite and ZAP output. Live CVSS/EPSS lookups are on the roadmap.",
      "The knowledge base has 10 curated entries. Findings that match none of them get general guidance rather than specific detection advice.",
    ],
    demo: {
      type: "image",
      src: "/images/reconcile-report.png",
      alt: "Reconcile HTML report: six findings across two hosts, a critical Apache path traversal merged from Nmap and Nuclei evidence, with CVSS, CVEs, ATT&CK technique T1190 and a detection section",
      caption: "Top of the report generated from the sample scans in the repository.",
    },
    links: { repo: `${GH}/reconcile` },
  },
  {
    slug: "ledgerline",
    name: "Ledgerline",
    kind: "lab",
    tagline: "Vulnerable API lab for the OWASP API Top 10",
    categories: ["application-security", "labs", "backend-engineering"],
    year: "2026",
    status: "v0.3.0, tested in CI",
    evidence: "repository",
    summary:
      "A fictional wallet API with one challenge for each OWASP API Security Top 10 (2023) risk plus three GraphQL challenges, and a secure mode that closes every one of them in the same codebase.",
    problem:
      "Practice APIs teach how to break things but rarely show the fix beside the flaw, or prove the fix holds.",
    whyItMatters:
      "Seeing the vulnerable and fixed versions of the same handler side by side is how the difference between authentication and authorization, or between trusting and verifying a webhook, becomes concrete.",
    stack: ["Python", "FastAPI", "GraphQL", "SQLite", "PyJWT", "Docker", "pytest", "GitHub Actions"],
    decisions: [
      { title: "One codebase, two modes", body: "Each fix sits next to the flaw it closes behind settings.vulnerable, with a comment naming the risk, so searching for API7 finds both halves." },
      { title: "Exploits are tests", body: "Every exploit runs against both modes in CI: it must succeed against vulnerable and be refused by secure. A Docker job also starts both containers and exploits them over real HTTP." },
      { title: "CORS proven in a real browser", body: "A wallet page signs in with an HttpOnly cookie, and an attacker page on another origin tries to read it. A CI job runs that attack in Chromium: stolen from the vulnerable build, blocked by the secure one, which also requires a CSRF token on cookie-authenticated writes." },
      { title: "GraphQL breaks REST assumptions", body: "A GraphQL API adds three challenges: introspection exposing a staff query with no role check, a voucher rate limit that counts HTTP requests and falls to 10,000 aliased guesses in one request, and an ownership check on account(id:) that user { accounts } walks around. Secure mode fixes each in the resolver and adds depth, field and batch limits." },
      { title: "Flags from a seed", body: "Flags are HMACs of a per-install seed, so they can be checked without a stored list and differ between installs." },
      { title: "Safe by default", body: "It binds to 127.0.0.1, compose publishes both modes on localhost only, and the container runs as a non-root user." },
    ],
    limitations: [
      "Each challenge shows one realistic form of its risk, not every variant.",
      "Secure mode fixes what the challenges exercise; it isn't a complete hardening guide.",
      "The SSRF fix checks resolved addresses but doesn't pin them for the connection, so DNS rebinding is out of scope.",
    ],
    links: { repo: `${GH}/ledgerline` },
  },
  {
    slug: "scope-check",
    name: "scope-check",
    kind: "tool",
    tagline: "Bug bounty scope checker",
    categories: ["security-tools", "application-security"],
    year: "2026",
    status: "v0.2.1, tested in CI",
    evidence: "repository",
    summary:
      "Reads a bug bounty program's scope (HackerOne's CSV or a plain list) and marks each URL, host or IP in scope, out of scope or not listed, naming the entry that decided it.",
    problem:
      "Testing an asset outside a program's scope breaks its rules. Scope lists mix wildcards, carve-outs, path-limited entries and IP ranges, and they're easy to misread at the end of a long recon list.",
    whyItMatters:
      "The check belongs before the first request, and in the pipeline: recon output can be filtered so out-of-scope hosts never reach a scanner.",
    stack: ["Python", "pytest", "Ruff", "GitHub Actions"],
    decisions: [
      { title: "Exclusions always win", body: "An out-of-scope entry is a carve-out, so a target matching both an inclusion and an exclusion is out, whatever order they're listed in." },
      { title: "A wildcard doesn't cover the apex", body: "Programs differ on whether *.example.com includes example.com, so the apex has to be listed on its own." },
      { title: "No DNS", body: "Hostnames are never resolved to match an IP range: being hosted inside a listed range doesn't put a domain in scope. The tool never contacts a target." },
      { title: "Paths match whole segments", body: "An entry for /v2 covers /v2/users but not /v20." },
      { title: "Built for pipelines", body: "It reads lines from recon tools as they are, checks each place once however it's spelled, keeps its summary on stderr so filtered output stays clean, and can keep only targets that pay a bounty." },
    ],
    limitations: [
      "It checks scope lists only. It doesn't read a program's policy, so allowed test types, excluded vulnerability classes and rate limits still have to be read by hand.",
      "Assets that aren't URLs (mobile apps, source code, free-text entries) are listed for manual checking, never matched.",
    ],
    demo: {
      type: "output",
      lang: "plaintext",
      caption: "Real output against the example scope in the repository.",
      code: `$ scope-check -s examples/scope.csv https://app.example.com/login shop.legacy.example.com \\
    https://api.example.org/v1/users 203.0.113.5
in-scope     https://app.example.com/login  (in-scope entry *.example.com) [bounty, max critical]
out-of-scope shop.legacy.example.com  (out-of-scope entry *.legacy.example.com)
not-listed   https://api.example.org/v1/users  (matches no scope entry)
in-scope     203.0.113.5  (in-scope entry 203.0.113.0/28) [no bounty, max medium]`,
    },
    links: { repo: `${GH}/scope-check` },
  },
  {
    slug: "wifi-scanner-logger",
    name: "wifi-scanner-logger",
    kind: "tool",
    tagline: "Passive Wi-Fi logger for unrooted Android",
    categories: ["security-tools", "labs"],
    year: "2026",
    status: "Early utility",
    evidence: "repository",
    summary:
      "Polls termux-wifi-scaninfo every 60 seconds, logs each network's SSID, BSSID, signal, frequency and security to SQLite, and flags networks that appear or disappear between scans.",
    problem: "Wireless tooling usually assumes root and monitor-mode hardware.",
    whyItMatters: "This works through Android's permitted APIs on a stock phone, so passive visibility needs nothing special.",
    stack: ["Python", "SQLite", "Termux:API"],
    security: ["Passive only: it records what any phone already sees and never connects to or attacks a network."],
    links: { repo: `${GH}/wifi-scanner-logger` },
  },
  {
    slug: "vampi-api-assessment",
    name: "VAmPI API assessment",
    kind: "assessment",
    tagline: "Authorization-focused REST API assessment",
    categories: ["application-security"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "Five findings in a deliberately vulnerable REST API, mapped to the OWASP API Security Top 10 (2023) and confirmed by hand with curl, including account takeover and mass assignment to admin.",
    stack: ["curl", "Docker"],
    links: { report: "/research/vampi-api-assessment/", repo: `${GH}/vampi-api-security-lab` },
  },
  {
    slug: "juice-shop-dvwa",
    name: "Juice Shop and DVWA assessment",
    kind: "assessment",
    tagline: "Web application assessment",
    categories: ["application-security"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "SQL injection login bypass found by hand after sqlmap missed it, DOM XSS, IDOR, an admin API with no server-side role check, and command injection and file upload to code execution.",
    stack: ["Burp Suite", "sqlmap", "Docker", "Kali Linux"],
    links: { report: "/research/juice-shop-dvwa/", repo: `${GH}/owasp-juice` },
  },
  {
    slug: "metasploitable-2",
    name: "Metasploitable 2 penetration test",
    kind: "assessment",
    tagline: "Internal network penetration test (PTES)",
    categories: ["labs"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "Fifteen findings rated by severity, each with proof of concept, impact, remediation and screenshot evidence, from service backdoors to default credentials.",
    stack: ["Nmap", "Metasploit", "Kali Linux", "VirtualBox"],
    links: { report: "/research/metasploitable-2/", repo: `${GH}/metasploitable2-pentest-report` },
  },
  {
    slug: "university-portal-disclosure",
    name: "Student portal disclosure",
    kind: "disclosure",
    tagline: "Passive checks, reported to the owner",
    categories: ["vulnerability-research"],
    year: "2026",
    status: "Reported and acknowledged",
    evidence: "cv",
    summary:
      "Noticed weaknesses on my university's student portal and checked it with passive methods only (curl and securityheaders.com): no redirect from HTTP to HTTPS, no HSTS, missing security headers and headers exposing software versions. Reported it to the university IT directorate, whose director acknowledged it. No further testing.",
    stack: ["curl", "securityheaders.com"],
    links: {},
  },
  {
    slug: "diva-mobsf",
    name: "DIVA Android static analysis",
    kind: "assessment",
    tagline: "Mobile application security assessment",
    categories: ["application-security", "labs"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "The DIVA app reviewed with MobSF: debuggable build, exported content provider and activities, raw SQL, insecure storage and v1-only debug signing. Each scanner result was checked against the evidence first.",
    stack: ["MobSF", "Android"],
    links: { repo: `${GH}/MobSF` },
  },
  {
    slug: "linux-post-exploitation",
    name: "Linux post-exploitation",
    kind: "lab",
    tagline: "What an attacker learns after access",
    categories: ["labs"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "After access through CVE-2011-2523 on Metasploitable 2: host and account enumeration, SUID/SGID review, credential-file permissions, and cron persistence demonstrated and cleaned up.",
    stack: ["Kali Linux", "Metasploitable 2"],
    links: { repo: `${GH}/post-exploit` },
  },
  {
    slug: "network-trace",
    name: "One request, packet by packet",
    kind: "lab",
    tagline: "Wireshark traffic analysis",
    categories: ["labs"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "A web request traced through DNS, TCP, plaintext HTTP and TLS 1.3 as it actually happened, including resolver failover, IPv6-to-IPv4 fallback and SNI visible before encryption.",
    stack: ["Wireshark", "curl", "Kali Linux"],
    links: { repo: `${GH}/wireshark`, article: "/writing/one-request-packet-by-packet/" },
  },
  {
    slug: "dvwa-practice",
    name: "DVWA read as code",
    kind: "notes",
    tagline: "Every security level, explained from the source",
    categories: ["application-security", "labs"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "Command injection, CSRF, file inclusion, SQL injection and blind SQL injection at every DVWA level: what each defence does, why the payload gets past it, and what the Impossible level does correctly.",
    stack: ["DVWA", "Burp Suite"],
    links: { repo: `${GH}/dvwa-practice` },
  },
  {
    slug: "social-engineering-lab",
    name: "Social engineering lab",
    kind: "lab",
    tagline: "Phishing simulation in an isolated lab",
    categories: ["labs"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary:
      "A GoPhish campaign against a fictional company through sandboxed SMTP, OSINT-based pretexting mapped to MITRE ATT&CK T1598, and awareness training material.",
    stack: ["GoPhish", "MITRE ATT&CK"],
    links: { repo: `${GH}/social-engineering-lab` },
  },
  {
    slug: "kali-tool-deep-dives",
    name: "Kali tool deep dives",
    kind: "notes",
    tagline: "How individual tools actually work",
    categories: ["labs"],
    year: "2026",
    status: "Ongoing",
    evidence: "repository",
    summary: "Origin, architecture, mechanism, failure modes and security assumptions of individual Kali Linux tools, starting with Nmap.",
    stack: ["Nmap", "Kali Linux"],
    links: { repo: `${GH}/kali-tool-deep-dives` },
  },
  {
    slug: "bandit-practice",
    name: "OverTheWire Bandit",
    kind: "notes",
    tagline: "Levels 0 to 34, written up as methods",
    categories: ["labs"],
    year: "2026",
    status: "Complete",
    evidence: "repository",
    summary: "Walkthroughs of the Bandit wargame that explain each method and leave the passwords out.",
    stack: ["Linux", "SSH", "Bash"],
    links: { repo: `${GH}/bandit-practice` },
  },
  {
    slug: "gbedu",
    name: "Gbedu",
    kind: "lab",
    tagline: "A ticketing app built to be broken, then assessed end to end",
    categories: ["application-security", "labs", "backend-engineering"],
    year: "2026",
    status: "Live, CTF running",
    evidence: "repository",
    summary:
      "A full-stack campus ticketing app — events, QR tickets, a wallet, reviews and an organizer dashboard — built to look and work like a real product, with deliberate flaws hidden inside. I then assessed it end to end and wrote the findings up as a formal report. A public leaderboard lets others attempt the same challenge.",
    problem:
      "Most practice targets look broken, so the bugs are obvious and the lesson is shallow. Real applications look finished; the flaw is the one request nobody checks.",
    whyItMatters:
      "Building a believable target and then attacking my own work is the closest thing to a real engagement. The same app that renders a clean booking flow also exposes, to a careful tester, a path that ends in full account takeover.",
    stack: ["React", "Vite", "Netlify Functions", "Netlify Blobs", "JWT", "bcrypt"],
    decisions: [
      {
        title: "Built to pass as real",
        body: "The app is fully functional — booking, QR entry, wallet top-ups and refunds, reviews, an organizer dashboard with gate check-in. The weaknesses live inside behaviour a working app would have, not bolted on, so finding them takes method rather than luck.",
      },
      {
        title: "OWASP Top 10, not toy bugs",
        body: "Seven findings spanning authentication, broken access control and information disclosure, mapped to the OWASP Top 10 (2021) and API Security Top 10 (2023), and scored with CVSS 3.1.",
      },
      {
        title: "The chain, not the checklist",
        body: "What matters is less each isolated issue than how they link into a single path to full account takeover. The report follows that chain from first foothold to administrative control.",
      },
      {
        title: "A report, not a brag",
        body: "Each finding carries severity, the affected endpoint, reproduction steps and a concrete fix — the shape of a real assessment deliverable, not a flag dump.",
      },
    ],
    security: [
      "Deliberately vulnerable: a learning target, never a template for production.",
      "The source is kept private while the challenge is live, so the flaws aren't a copy-paste answer key.",
    ],
    limitations: [
      "The flaws are chosen to teach specific risk classes, not to cover every variant of each.",
      "Severity scoring is indicative for a lab, not calibrated against production targets.",
    ],
    numbers: [
      { label: "Findings", value: "7" },
      { label: "Highest severity", value: "Critical" },
      { label: "OWASP categories", value: "5" },
    ],
    links: { live: "https://gbedu-ctf.netlify.app" },
  },
];

export const featuredTools = ["sentrix", "bola-probe", "secheaders"];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** Projects with enough public material for a full detail page. */
export const documented = (p: Project) => p.evidence === "repository" && (p.kind === "tool" || !p.links.report);
