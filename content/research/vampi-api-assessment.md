---
title: "Authorization failures in the VAmPI REST API"
summary: "Five findings in a deliberately vulnerable API, from account takeover to plaintext password exposure, all rooted in the gap between being logged in and being allowed."
date: "2026-12-04"
target: "VAmPI, a deliberately vulnerable REST API (erev0s/vampi), run in a local Docker container"
scope: "One local container at http://localhost:5000, seeded with the application's own test users and books. No other systems."
methodology: "Manual testing with curl. I logged in as different seeded users and replayed requests across identities, comparing each response with what the caller should have been allowed to see. Findings were confirmed against the vulnerable build only."
tools: ["curl", "Docker"]
classification: "OWASP API Security Top 10 (2023)"
severity: { critical: 2, high: 2, medium: 0, low: 1, unrated: 0 }
limitations:
  - "Testing was manual. VAmPI's secure mode was not tested, so the fixes are recommendations, not verified changes."
  - "Severities are my own judgement for this lab; no CVSS scores are given because I didn't calculate full vectors."
  - "Admin-only functions reachable through the mass-assignment finding were not explored further."
repo: "https://github.com/kazeemabubakri20255-prog/vampi-api-security-lab"
fullReport: "https://github.com/kazeemabubakri20255-prog/vampi-api-security-lab/blob/main/REPORT.md"
---

## Summary

VAmPI repeatedly confirms that a caller is *authenticated* without checking that they are *allowed* to act on a particular object or function. That single gap explains four of the five findings below. The fifth, a login message that reveals whether a username exists, makes the others easier to aim.

| Finding | OWASP API Top 10 (2023) | Severity |
|---|---|---|
| Account takeover through an unauthorized password change | API1 / API5 | Critical |
| Mass assignment: registering as an administrator | API3 | Critical |
| BOLA: reading another user's book secret | API1 | High |
| Unauthenticated debug endpoint exposes every password | API3 | High |
| Username enumeration through login errors | API2 | Low |

## Account takeover through an unauthorized password change

`PUT /users/v1/{username}/password` takes the target username from the URL and never compares it with the identity in the token. Logged in as the ordinary user `name1`, I set `name2`'s password, then logged in as `name2` with it and received a valid token.

```bash
curl -X PUT http://localhost:5000/users/v1/name2/password \
  -H "Authorization: Bearer $T1" -H "Content-Type: application/json" \
  -d '{"password":"<new password>"}'

curl -X POST http://localhost:5000/users/v1/login \
  -H "Content-Type: application/json" \
  -d '{"username":"name2","password":"<new password>"}'
```

```json
{ "auth_token": "eyJhbGciOiJIUzI1NiIs…", "message": "Successfully logged in.", "status": "success" }
```

**Why it happens.** The handler authorizes on *authentication* (a valid token) but not on *ownership* (the token's user equals `{username}`).

**Fix.** Take the target user from the authenticated session rather than the URL, require the current password for a self-service change, and allow changing someone else's password only for an admin role checked on the server.

## Mass assignment: registering as an administrator

`POST /users/v1/register` binds the whole request body to the user object, including `admin`, a field only the server should set. Adding `"admin": true` to a normal registration created an account that the debug listing showed with administrator rights.

```json
{ "username": "hacker", "email": "h@h.com", "admin": true }
```

**Fix.** Accept an explicit allow-list of fields (`username`, `email`, `password`) and set `admin = false` on the server. Role changes belong in a separate, admin-only, audited action.

## BOLA: reading another user's object

`GET /books/v1` lists every book with its owner, and `GET /books/v1/{title}` returns a book and its `secret` to any logged-in user. As `name1`, I requested a book owned by `name2`:

```json
{ "book_title": "bookTitle34", "owner": "name2", "secret": "secret for bookTitle34" }
```

**Fix.** On every object read, update and delete, compare the object's owner with the authenticated user before returning anything, and answer `403` or `404` otherwise. Unpredictable identifiers make enumeration harder but don't replace the check.

## Unauthenticated debug endpoint

`GET /users/v1/_debug` needs no login and returns the full user table, including every password in plaintext and each account's admin flag. With plaintext storage there is nothing to crack: the credentials are usable as they are.

**Fix.** Remove debug routes from any build clients can reach, store passwords only as argon2id or bcrypt hashes, and never return a password field in any response.

## Username enumeration

A real username with a wrong password returns *"Password is not correct for the given username"*, while an unknown one returns *"Username does not exist"*. Two different messages let anyone confirm which accounts exist, which makes credential stuffing and targeted takeovers more efficient.

**Fix.** Return one generic failure for every unsuccessful login, with the same status code and similar timing.
