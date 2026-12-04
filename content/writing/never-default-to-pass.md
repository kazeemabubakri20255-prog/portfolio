---
title: "A scanner should never report a pass it didn't earn"
summary: "The design decisions behind SENTRIX's results: six statuses instead of two, a score that counts what wasn't tested, and why that matters more than the number of checks."
date: "2026-12-04"
category: "Security engineering"
related: ["sentrix"]
references:
  - { title: "SENTRIX ADR D9: Six result statuses, never default to PASS", url: "https://github.com/kazeemabubakri20255-prog/sentrix/blob/main/docs/adr/0009-six-result-statuses-never-default-to-pass.md" }
  - { title: "SENTRIX ADR D10: Score counts untested checks", url: "https://github.com/kazeemabubakri20255-prog/sentrix/blob/main/docs/adr/0010-score-counts-untested-checks.md" }
  - { title: "SENTRIX known limitations", url: "https://github.com/kazeemabubakri20255-prog/sentrix/blob/main/docs/limitations.md" }
---

The most dangerous output a security scanner can produce isn't a false positive. It's a green tick for something it never looked at. Early in designing SENTRIX, my web security assessment platform, I decided the whole result model would be built around preventing that.

## The problem with pass and fail

Most checks are written as a function that returns true or false. That works until the check can't do its job: the target times out, a TLS library can't offer an old protocol version, a page needs a login the scanner doesn't have. In a two-state model, those cases have to land somewhere, and "nothing found" quietly turns into "pass".

The person reading the report can't tell the difference between "we checked and it's fine" and "we couldn't check". Only the first is evidence.

## Six statuses

SENTRIX records one of six results for every check:

| Status | Meaning |
|---|---|
| `PASS` | The check observed what it needed, and it was acceptable |
| `FAIL` | The check observed a problem |
| `WARNING` | A weakness that isn't a clear failure |
| `INFO` | Something worth knowing, not graded as a weakness |
| `NOT_TESTED` | The check couldn't observe what it needs, with a reason |
| `ERROR` | The check produced nothing usable |

The rule in the design record is short: a check that produces nothing becomes `ERROR`. There's no code path where silence becomes `PASS`. The interface draws `NOT_TESTED` and `ERROR` with hollow markers and never hides them, so the gaps are as visible as the findings.

A concrete case: legacy TLS detection depends on the OpenSSL build the scanner runs on. If that build can't offer TLS 1.0 or 1.1, the check can't tell whether the server would accept them. It reports `NOT_TESTED` with that reason instead of `PASS`.

## A score that counts what wasn't tested

The second decision follows from the first. If untested checks were left out of the score, a scan that could only run half its checks could still score 100. So `NOT_TESTED` and `ERROR` stay in the denominator and score zero, and the score is always shown next to its **coverage**.

```text
score   = points earned / points available for every check in the run
coverage = checks that produced an observation / all checks
```

The result is called "an assessment score for the checks performed" on purpose. It isn't a rating or a certification, and an incomplete assessment can't look like a perfect one.

## Being honest in public

The same principle shapes the documentation. SENTRIX ships a limitations page that says plainly what a result can't tell you: a `PASS` is narrow, the checks are passive, the severities are still provisional, and the cross-account access-control check isn't implemented yet, so it's reported as `NOT_TESTED` in every run and lowers coverage accordingly.

Writing that page was uncomfortable, because it lists what the tool doesn't do. But a security tool is only useful if its users know where its evidence stops, and that's true of my own testing too: a scanner's "not injectable" is a statement about the scanner.
