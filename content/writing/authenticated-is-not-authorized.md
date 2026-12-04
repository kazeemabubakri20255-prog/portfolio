---
title: "Authenticated is not authorized"
summary: "Why broken object-level authorization survives scanners and code review, what the missing check looks like, and how to test for it deliberately."
date: "2026-12-04"
category: "API security"
related: ["bola-probe", "vampi-api-assessment", "juice-shop-dvwa"]
references:
  - { title: "OWASP API Security Top 10 (2023): API1 Broken Object Level Authorization", url: "https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/" }
  - { title: "OWASP Authorization Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" }
  - { title: "OWASP Top 10 (2021): A01 Broken Access Control", url: "https://owasp.org/Top10/A01_2021-Broken_Access_Control/" }
---

Two of the clearest findings in my lab work came from the same mistake. In OWASP Juice Shop, changing a basket ID from `1` to `2` returned someone else's basket. In VAmPI, a logged-in user could read another user's private book and change another user's password. In each case the server knew exactly who was asking. It just never asked whether that person was allowed.

## Two questions, often answered as one

Every request to a protected API has to answer two separate questions:

1. **Authentication: who are you?** The session cookie or bearer token is checked and resolves to a user.
2. **Authorization: are you allowed to do this to this object?** The object the request refers to is checked against that user.

Frameworks make the first question easy. A decorator or middleware rejects any request without a valid token, and every route behind it feels "protected". The second question can't be answered by middleware alone, because only the handler knows which object is being touched and who owns it. When that line is missing, the API is broken at the object level.

## What the missing check looks like

Here is the shape of a vulnerable handler, in Python with FastAPI:

```python
@app.get("/api/invoices/{invoice_id}")
def read_invoice(invoice_id: int, user: User = Depends(current_user)):
    invoice = db.get(Invoice, invoice_id)
    if invoice is None:
        raise HTTPException(404)
    return invoice  # authenticated, but never authorized
```

`Depends(current_user)` answers question one. Nothing answers question two. The fix is one comparison, made on the server, before anything is returned:

```python
@app.get("/api/invoices/{invoice_id}")
def read_invoice(invoice_id: int, user: User = Depends(current_user)):
    invoice = db.get(Invoice, invoice_id)
    if invoice is None or invoice.owner_id != user.id:
        raise HTTPException(404)  # same answer as "doesn't exist"
    return invoice
```

Returning `404` for both cases is a deliberate choice: a `403` would confirm the invoice exists, which is useful to someone enumerating IDs.

## Why scanners walk past it

A vulnerable response doesn't look like an error. It looks like success: `200 OK`, valid JSON, a well-formed object. The only thing wrong is *whose* object it is, and a scanner that doesn't know who owns what has no way to tell.

The same pattern hides from people. In Juice Shop, a regular user opening the admin page saw a proper `403`. The API behind that page, called directly with the same token, returned the full admin configuration. The `403` came from the frontend. Anyone testing only through the interface would have recorded the admin area as protected.

## Testing for it on purpose

Because the signal is "the right response delivered to the wrong person", the test has to know about at least two people:

1. Create two ordinary accounts, A and B, and note objects each one owns.
2. Request A's object as A. That's the baseline.
3. Request the same object as B, and as no one at all.
4. Compare. B getting A's data is a finding even though every status code says success.

That's the procedure I automated in [bola-probe](/work/bola-probe/). It replays each request as the owner and as every other identity, then compares the responses rather than the status codes, with a separate *review* verdict for the awkward middle case of a `200` with an error body. It's read-only by default, because the same mistake on a `PUT` or `DELETE` lets one user change or destroy another user's data.

## Prevention principles

- **Deny by default.** A handler that returns an object should have to prove the caller may see it.
- **Check on the server, every time.** Reads, updates and deletes, not only the routes that seem sensitive.
- **Take identity from the session, not the request.** VAmPI's password change trusted a username in the URL.
- **Don't rely on hard-to-guess IDs.** UUIDs slow enumeration down; they don't replace the check.
- **Test it like a regression.** A test that logs in as A, requests B's object and expects a refusal catches the next time someone forgets.

You can step through both versions of this request, with and without the check, in the [interactive explainer](/bola/).
