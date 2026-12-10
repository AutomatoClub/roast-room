# Product requirements

Status: implemented fork adaptation; 10 December 2026.

## Intent and evidence

The owner requested a step-by-step recreation of Roastroom on GitHub and supplied `AutomatoClub/roast-room` as the target. The original MIT project was available at commit `e40f40652d5690c4d9f928c4794c673a99f2cd0e`. Both supplied TikTok pages were inaccessible behind login/age gating; exact clip fidelity is unverified. See [reference analysis](../reference-analysis.md). No user research or commercial demand is claimed.

Audience: a founder comparing a concrete business decision and alternatives. Outcome: inspect differing simulated perspectives, preserve objections and select a real-world test.

## Release scope

| Feature | Observable acceptance |
|---|---|
| F-001 Local room and examples | AC-001: Node 20+ runs the loopback viewer; sample sessions replay without credentials or AI calls. |
| F-002 Codex council entry point | AC-002: a repository skill routes full, quick, named-seat and consult requests to shared advisor material and the existing file protocol. |
| F-003 Trustworthy completion | AC-003: all seated advisors need valid scores; missing votes cannot become endorsements; interrupted cards can resume. |
| F-004 Saved report and PDF | AC-004: completed examples can be reopened and exported using the existing PDF control; real sessions stay untracked by default. |
| F-005 Reproducible handoff | AC-005: README documents clone, launch, council and tests; six connected documents and offline CI are supplied. |

## Boundaries

Retain the existing visual product and Claude Code support. Codex is the proposed convenient entry point, not a user-confirmed exclusive provider. A hosted multi-user app, authentication, payment, new advisor research, paid imagery and live API billing are deferred. User-supplied business ideas are not published as sample data. Named advisors are simulations; customer validation still requires evidence outside the council.

Open questions: Q-001 and Q-002 in the [implementation plan](06-Implementation-Plan.md).

## Advisor update — 10 December 2026

The owner requested Simon Sinek. F-002 now includes a sourced Simon Sinek seat, available by key `sinek` and added to the default board as an eighth member. Other advisors remain available. His eight-page curated profile is explicitly smaller than the original seats’ long-form corpora. [Advisor handoff](../advisors/simon-sinek.md).
