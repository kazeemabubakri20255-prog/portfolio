---
title: "One request, packet by packet"
summary: "Tracing a single web request through DNS, TCP, plaintext HTTP and TLS 1.3 in Wireshark, as it actually happened rather than as the textbook draws it."
date: "2026-12-04"
category: "Networking"
related: ["network-trace"]
references:
  - { title: "RFC 8305: Happy Eyeballs Version 2", url: "https://www.rfc-editor.org/rfc/rfc8305" }
  - { title: "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3", url: "https://www.rfc-editor.org/rfc/rfc8446" }
  - { title: "Full capture write-up and screenshots", url: "https://github.com/kazeemabubakri20255-prog/wireshark" }
---

Textbook diagrams show a web request as four tidy steps: resolve the name, open a connection, send the request, get the response. I captured one request to `example.com` in Wireshark on a Kali Linux VM to see what really goes over the wire. It was messier than the diagram, and every bit of mess was explainable.

## DNS: two questions at once, and a retry

```bash
ping -c 4 example.com
```

The host sent **two queries at the same time**: an `A` record for IPv4 and an `AAAA` record for IPv6. Modern dual-stack systems resolve both in parallel so they can use whichever works first.

The first round went to `8.8.8.8` and didn't come back in time. The resolver retried against `1.1.1.1`, which answered, and the address matched what `ping` printed. With retries and parallel queries interleaved, Wireshark's `[Request In]` and `[Response In]` fields and the DNS transaction ID are how you pair each answer with its question.

## TCP: a failed attempt before the handshake

```bash
curl http://example.com
```

Before the handshake there was a failed connection attempt over **IPv6**, flagged red by Wireshark, then a fallback to **IPv4**. That's the connection-level half of the same dual-stack behaviour. The successful handshake was the classic three packets:

| Packet | Direction | Flags | Detail |
|---|---|---|---|
| 1 | Client → server | `SYN` | Seq=0, proposes MSS 1460 |
| 2 | Server → client | `SYN, ACK` | Seq=0, Ack=1 |
| 3 | Client → server | `ACK` | Handshake complete |

The connection also closed deliberately with a four-way `FIN`/`ACK` exchange, the mirror image of the handshake.

## HTTP: everything in the clear

Following the TCP stream showed the whole exchange as plain text:

```http
GET / HTTP/1.1
Host: example.com
User-Agent: curl/8.17.0
Accept: */*

HTTP/1.1 200 OK
Server: cloudflare
Content-Type: text/html
```

The method, path, client version, server software and the full HTML body are readable by anyone on the network path: shared Wi-Fi, a compromised router, an ISP. Any credentials or session tokens sent this way are exposed in full.

## TLS 1.3: encrypted, but not invisible

The same request over HTTPS negotiated **TLS 1.3**. Following the stream showed almost nothing readable, with two exceptions that are worth understanding:

- **The server name.** The Client Hello carries SNI (`server_name: example.com`) in plaintext, because the server has to know which certificate to present before encryption starts. Without Encrypted Client Hello, an observer still learns which site you visited.
- **Protocol negotiation.** A fragment of the ALPN list (`h2`, `http/1.1`) survives for the same reason.

Unlike TLS 1.2, the certificate itself travels inside the encrypted part of a TLS 1.3 handshake, so it no longer leaks.

| | HTTP | HTTPS (TLS 1.3) |
|---|---|---|
| Request and response content | Readable | Encrypted |
| Page body | Recoverable in full | Unrecoverable |
| Destination domain | Visible in `Host` | Visible in SNI |
| Certificate | Not applicable | Encrypted |

## A failure has a signature too

Finally I looked up a domain that doesn't exist. The response wasn't silence: it carried the flags `0x8183` ("No such name"), zero answers, and an SOA record in the authority section proving the negative answer was authoritative. NXDOMAIN is a recognisable signature, and large volumes of it are a known sign of typosquatting, misconfiguration or DNS-based malware beaconing.

## What I took from it

The tidy diagram isn't wrong, it's just the happy path. The real capture showed parallel lookups, a resolver failover, a protocol fallback and exactly which metadata TLS can't hide, and that's the level of detail you need when you're investigating something that didn't go to plan.
