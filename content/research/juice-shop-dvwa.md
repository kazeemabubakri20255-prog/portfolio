---
title: "Web application assessment: OWASP Juice Shop and DVWA"
summary: "A login bypass that sqlmap missed, an admin API protected only by the frontend, IDOR on baskets, and command injection to code execution."
date: "2026-09-23"
target: "OWASP Juice Shop and DVWA, each in a local Docker container inside a Kali Linux VM"
scope: "My own self-hosted, isolated lab instances (Juice Shop on localhost:3000, DVWA on localhost:8081). Lab data only. Command execution was limited to harmless proof such as printing whoami; no web shell was left behind."
methodology: "Manual testing through Burp Suite, with sqlmap run afterwards at deliberately limited settings to compare manual and automated results. Completed as a practical assignment in the CyberProwess Ethical Hacking Bootcamp."
tools: ["Burp Suite", "sqlmap", "Docker", "Kali Linux", "FoxyProxy"]
classification: "OWASP Top 10 (2021)"
severity: { critical: 2, high: 0, medium: 0, low: 0, unrated: 3 }
limitations:
  - "Only findings I rated in the original report carry a severity; the others are marked not rated rather than guessed."
  - "Stored XSS attempts in product reviews and the address field were correctly encoded by the application, so no stored XSS is reported."
repo: "https://github.com/kazeemabubakri20255-prog/owasp-juice"
fullReport: "https://github.com/kazeemabubakri20255-prog/owasp-juice/blob/main/REPORT.md"
---

## Summary

| Finding | Target | OWASP Top 10 (2021) | Severity |
|---|---|---|---|
| SQL injection authentication bypass | Juice Shop | A03 Injection | Critical |
| OS command injection and file upload to code execution | DVWA | A03 Injection | Critical |
| DOM-based cross-site scripting | Juice Shop | A03 Injection | Not rated |
| IDOR on shopping baskets | Juice Shop | A01 Broken Access Control | Not rated |
| Admin API with no server-side role check | Juice Shop | A01 Broken Access Control | Not rated |

## SQL injection login bypass

Entering `' OR 1=1--` as the email on `POST /rest/user/login` logged me in as the administrator with any password. The behaviour only makes sense if the query is built by concatenating strings:

```sql
SELECT * FROM Users WHERE email = '' OR 1=1--' AND password = '1234'
```

The quote closes the string early, `OR 1=1` matches every row, and `--` comments out the password check.

### Where automation fell short

I then pointed sqlmap at the saved request, first at low settings and then at `--level=5 --risk=2`. Both runs concluded the parameter was not injectable. My reading is that sqlmap's boolean-based detection compares small differences between true and false responses, while this login returns either a full `200` with a token or a flat `401`, with nothing in between to measure. Had I trusted the tool alone, I would have missed a critical finding I proved by hand in one attempt.

**Fix.** Parameterised queries, a least-privilege database account for the login service, and generic login errors.

## Broken access control: IDOR and a frontend-only admin check

Logged in with my own token, I changed the basket ID in `GET /rest/basket/1` to `2`. The response was `200 OK` with another user's basket, and the IDs are sequential, so every basket can be enumerated.

As a newly registered ordinary user, the `/administration` page showed a proper `403`. But the API behind that page, `GET /rest/admin/application-configuration`, returned `200 OK` with the full configuration to the same ordinary token. The `403` was cosmetic: it stopped clicking around in the interface, while the API never checked the role.

**Fix.** Check ownership on the server for every request that returns or changes an object, put a real role check on every `/rest/admin/*` route, and add a regression test that logs in as user A, requests user B's object and expects `403`.

## Command injection and file upload to code execution

DVWA's ping utility passed its input to the shell, so `127.0.0.1 && whoami` ran a second command. Its file upload accepted a PHP file with no server-side validation, which then executed when requested. In both cases I stopped at proof of execution.

**Fix.** Never pass user input to a shell (call the binary with an argument list, or validate strictly against an allow-list), and for uploads check type on the server, rename files, store them outside the web root and never execute them.

## What I took from it

The most useful lessons were about the limits of what I see. A scanner reporting "not injectable" is a statement about its own detection logic, not about the application. A `403` page is a statement about the frontend, not about the API.
