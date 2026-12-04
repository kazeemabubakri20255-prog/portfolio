// The simulated, fictional environment behind the BOLA explainer. Pure data and logic, so the
// outcome of every combination is decided here, not hard-coded in the UI.

export type Mode = "missing" | "enforced";
export type NodeId = "browser" | "authn" | "authz" | "db";

export const SIGNED_IN = { id: 7, name: "Ada" } as const;

export const invoices = [
  { id: 1042, ownerId: 7, owner: "Ada", total: "₦240,000", client: "Lekki Bakery" },
  { id: 1043, ownerId: 9, owner: "Ben", total: "₦1,150,000", client: "Yaba Logistics" },
] as const;

export type InvoiceId = (typeof invoices)[number]["id"];

export interface Step {
  key: string;
  title: string;
  /** Plain-language explanation of this step. */
  body: string;
  /** Which part of the diagram is active. */
  active: NodeId[];
  /** Index of the arrow being travelled (0 browser→authn, 1 authn→authz, 2 authz→db), if any. */
  hop?: number;
  http?: { label: string; text: string };
  /** Line numbers to highlight in the handler code. */
  lines: number[];
  tone?: "ok" | "bad" | "warn";
}

export interface Outcome {
  status: number;
  leaked: boolean;
  verdict: string;
}

export function outcome(mode: Mode, target: InvoiceId): Outcome {
  const inv = invoices.find((i) => i.id === target)!;
  const owns = inv.ownerId === SIGNED_IN.id;
  if (mode === "enforced") {
    return owns
      ? { status: 200, leaked: false, verdict: "Ada sees her own invoice. The check ran and passed." }
      : { status: 404, leaked: false, verdict: "Refused. Ada is signed in, but invoice 1043 isn't hers, so the server answers as if it doesn't exist." };
  }
  return owns
    ? { status: 200, leaked: false, verdict: "The right answer, but only by luck: Ada asked for her own invoice. Nothing would have stopped her asking for someone else's. Try invoice 1043." }
    : { status: 200, leaked: true, verdict: "Data leak. Ada received Ben's invoice. Every check that exists passed; the one that matters was never written." };
}

const token = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjd9.…";

export function steps(mode: Mode, target: InvoiceId): Step[] {
  const inv = invoices.find((i) => i.id === target)!;
  const owns = inv.ownerId === SIGNED_IN.id;
  const out = outcome(mode, target);

  const authz: Step =
    mode === "missing"
      ? {
          key: "authz",
          title: "Authorize: skipped",
          body: "This is the vulnerability. The handler has a valid user and a valid invoice, and returns one to the other without asking whether they belong together. Nothing failed, so nothing looks wrong.",
          active: ["authz"],
          hop: 1,
          lines: [5],
          tone: "bad",
        }
      : {
          key: "authz",
          title: owns ? "Authorize: owner matches" : "Authorize: owner doesn't match",
          body: owns
            ? `The handler compares the invoice's owner (user ${inv.ownerId}) with the signed-in user (user ${SIGNED_IN.id}). They match, so the request may continue.`
            : `The handler compares the invoice's owner (user ${inv.ownerId}, ${inv.owner}) with the signed-in user (user ${SIGNED_IN.id}, Ada). They differ, so the request stops here.`,
          active: ["authz"],
          hop: 1,
          lines: [5, 6],
          tone: owns ? "ok" : "warn",
        };

  const body =
    out.status === 200
      ? `HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": ${inv.id},
  "owner_id": ${inv.ownerId},
  "client": "${inv.client}",
  "total": "${inv.total}"
}`
      : `HTTP/1.1 404 Not Found
Content-Type: application/json

{ "error": "not found" }`;

  return [
    {
      key: "signin",
      title: "Sign in",
      body: "Ada signs in. The server checks her password once and issues a token that says who she is (user 7). Every later request carries that token as proof of identity.",
      active: ["browser"],
      http: {
        label: "Sign-in response",
        text: `HTTP/1.1 200 OK
Content-Type: application/json

{ "token": "${token}" }   // sub: 7 (Ada)`,
      },
      lines: [],
    },
    {
      key: "request",
      title: "Request an object",
      body: `Ada's browser asks for invoice ${inv.id}. The number comes from the client: Ada can change it in the address bar or replay the request through a proxy. Everything on this side of the boundary is untrusted input.`,
      active: ["browser"],
      hop: 0,
      http: {
        label: "Request",
        text: `GET /api/invoices/${inv.id} HTTP/1.1
Host: api.northfield.example
Authorization: Bearer ${token}`,
      },
      lines: [1],
    },
    {
      key: "authn",
      title: "Authenticate: who are you?",
      body: "The token is valid and resolves to user 7, Ada. This check passes in both scenarios. It proves identity; it says nothing about which invoices Ada may see.",
      active: ["authn"],
      hop: 0,
      lines: [2, 3],
      tone: "ok",
    },
    {
      key: "load",
      title: "Load the object",
      body: `The handler loads invoice ${inv.id} from the database. Its row says it belongs to user ${inv.ownerId} (${inv.owner}).`,
      active: ["db"],
      hop: 2,
      http: { label: "Query", text: `SELECT * FROM invoices WHERE id = ${inv.id};\n-- owner_id = ${inv.ownerId}` },
      lines: [4],
    },
    authz,
    {
      key: "respond",
      title: out.leaked ? "Respond: data leak" : out.status === 404 ? "Respond: refused" : "Respond",
      body: out.verdict,
      active: out.status === 200 ? ["browser"] : ["authz"],
      http: { label: "Response", text: body },
      lines: mode === "missing" ? [6] : out.status === 404 ? [6] : [7],
      tone: out.leaked ? "bad" : out.status === 404 ? "ok" : out.status === 200 && mode === "missing" ? "warn" : "ok",
    },
  ];
}

/** The handler, as code lines. `{ t, c }` = text and a token class for colouring. */
export type Seg = { t: string; c?: "kw" | "fn" | "str" | "cm" | "num" | "dec" };

export const code: Record<Mode, Seg[][]> = {
  missing: [
    [{ t: "@app.get", c: "dec" }, { t: "(" }, { t: '"/api/invoices/{invoice_id}"', c: "str" }, { t: ")" }],
    [{ t: "def ", c: "kw" }, { t: "read_invoice", c: "fn" }, { t: "(invoice_id: int," }],
    [{ t: "                 user = " }, { t: "Depends", c: "fn" }, { t: "(current_user)):  " }, { t: "# who are you?", c: "cm" }],
    [{ t: "    invoice = db.get(Invoice, invoice_id)" }],
    [{ t: "    # no check that invoice.owner_id == user.id", c: "cm" }],
    [{ t: "    " }, { t: "return", c: "kw" }, { t: " invoice" }],
  ],
  enforced: [
    [{ t: "@app.get", c: "dec" }, { t: "(" }, { t: '"/api/invoices/{invoice_id}"', c: "str" }, { t: ")" }],
    [{ t: "def ", c: "kw" }, { t: "read_invoice", c: "fn" }, { t: "(invoice_id: int," }],
    [{ t: "                 user = " }, { t: "Depends", c: "fn" }, { t: "(current_user)):  " }, { t: "# who are you?", c: "cm" }],
    [{ t: "    invoice = db.get(Invoice, invoice_id)" }],
    [{ t: "    " }, { t: "if", c: "kw" }, { t: " invoice " }, { t: "is None or", c: "kw" }, { t: " invoice.owner_id != user.id:" }],
    [{ t: "        " }, { t: "raise", c: "kw" }, { t: " HTTPException(" }, { t: "404", c: "num" }, { t: ")  " }, { t: "# is it yours?", c: "cm" }],
    [{ t: "    " }, { t: "return", c: "kw" }, { t: " invoice" }],
  ],
};
