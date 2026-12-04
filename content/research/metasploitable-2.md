---
title: "Internal penetration test of Metasploitable 2"
summary: "Fifteen findings on a deliberately vulnerable Linux host, structured on PTES, with proof of concept, impact, remediation and screenshot evidence for each."
date: "2026-09-05"
target: "Metasploitable 2 (192.168.56.101), a deliberately vulnerable Linux virtual machine"
scope: "One host on an isolated VirtualBox host-only network, all TCP and UDP ports and services. Third-party services, external networks and physical security were out of scope."
methodology: "PTES phases: host discovery, port and service scanning, vulnerability analysis, exploitation with Metasploit and by hand, post-exploitation, and reporting."
tools: ["arp-scan", "Nmap", "Masscan", "Metasploit Framework", "Burp Suite", "OWASP ZAP", "sqlmap", "Hashcat"]
classification: "Severity (Critical, High, Medium, Low)"
severity: { critical: 6, high: 4, medium: 4, low: 1, unrated: 0 }
limitations:
  - "The target is intentionally vulnerable, so the volume and severity of findings say nothing about a real system."
  - "The host's kernel crashed during testing; on a production system that would call for agreed limits on intrusive actions and a way to restore service."
repo: "https://github.com/kazeemabubakri20255-prog/metasploitable2-pentest-report"
fullReport: "https://github.com/kazeemabubakri20255-prog/metasploitable2-pentest-report"
---

## Summary

| Severity | Findings | Examples |
|---|---|---|
| Critical | 6 | vsftpd 2.3.4 and UnrealIRCd backdoors, an open root shell on port 1524, default SSH and MySQL credentials, plaintext password storage |
| High | 4 | Samba `usermap_script`, distcc remote code execution, default Tomcat and VNC credentials |
| Medium | 4 | SQL and command injection in the hosted DVWA, sensitive data exposure, Telnet |
| Low | 1 | An exposed NFS export |

Every finding in the full report has proof of concept, impact, remediation and screenshot evidence.

## Two backdoors, two root shells

The FTP service runs vsftpd 2.3.4, a release that was distributed with a backdoor (CVE-2011-2523): a username containing `:)` opens a root shell on port 6200. The IRC service runs a backdoored UnrealIRCd build that executes commands sent with a specific prefix. Both gave root access without any credentials, and both are fixed the same way: remove the compromised software and install a trusted release from a verified source.

## Credentials as the weakest layer

Four of the critical and high findings needed no exploit at all, only default credentials on SSH, MySQL, Tomcat Manager and VNC. They take seconds to check and are among the most common ways in, which is why the report recommends changing every default before anything else.

## What the target's own logs recorded

The report includes the defender's view: Nmap probes visible in the Apache access log, and the log files available under `/var/log`. Reading an attack from that side is a reminder that this kind of scanning is loud.

## Remediation priorities

1. Change every default password and disable remote root login.
2. Remove the backdoored vsftpd and UnrealIRCd builds; patch Samba and disable distcc.
3. Hash stored passwords with a modern algorithm and replace Telnet with SSH.
4. Restrict the NFS export and close every service the host doesn't need.
