# Product requirements

Status: The Validators workspace implemented; 10 December 2026.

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

Retain the illustrated council and Claude Code support. The owner has authorized the new The Validators brand and question workspace. Codex is the proposed convenient entry point, not a user-confirmed exclusive provider. A hosted multi-user app, authentication, payment, new advisor research, paid imagery and live API billing are deferred. User-supplied business ideas are not published as sample data. Named advisors are simulations; customer validation still requires evidence outside the council.

Open questions: Q-001 and Q-002 in the [implementation plan](06-Implementation-Plan.md).

## Advisor update — 10 December 2026

The owner requested Simon Sinek. F-002 now includes a sourced Simon Sinek seat, available by key `sinek` and added to the default board as an eighth member. Other advisors remain available. His eight-file profile was subsequently enriched to 17 indexed sources, with distinct source notes, practical applications and limits. [Advisor handoff](../advisors/simon-sinek.md).

## The Validators workspace — 10 December 2026

The owner requested a new name/logo, custom characters defined by attributes and information, and a different validator selection for each question.

| Feature | Observable acceptance |
|---|---|
| F-006 Brand | AC-006: The Validators name and original mint checkmark logo appear in the browser, room and PDF. Repository slug and upstream notices remain. |
| F-007 Question panels | AC-007: create/edit/reopen local questions; each saves title, prompt, mode and 1–9 unique validators. Full and quick runs honor the exact panel. |
| F-008 Custom validators | AC-008: add/edit name, expertise, core question, attributes, principles, reference notes, links and color; profiles persist across server restarts and participate in councils. |
| F-009 Saved-question handoff | AC-009: Prepare in Codex saves a question and provides an exact command; preparation does not imply execution. Existing optional API mode uses the saved panel. |

Custom profiles are simulations. Supplied links are stored but not fetched. User notes are not verified quotation evidence. Local records are excluded from Git. No automatic external research, API billing, remote sync, custom portrait generation or public hosting is part of this feature.

## Researching validators — 10 December 2026

F-010 / AC-010: the owner chooses Focused or Deep research per question. Tool-enabled councils give every selected validator a relevant investigation, save current evidence and show source links, contrary evidence, gaps and next tests. F-011 / AC-011: opening a bundled persona reveals its actual stored notes, source inventory and research assignment. F-012 / AC-012: answers lead with a clear recommendation, evidence, uncertainty and action; persona style cannot override accuracy. No claim is made that additional notes or agreement between simulations proves demand. See [persona audit](../persona-knowledge-audit.md).

## Voice ideas and suggested panels — 10 December 2026

The owner requested recording an idea, automatic transcription and a suggested validator panel that remains editable. F-013 / AC-013: an explicit microphone action records up to three minutes; stop turns the microphone off before local transcription; the user reviews and edits the transcript before appending it to the question. Cancel discards the draft audio; existing question text is preserved. An audio-file alternative supports browsers without microphone access. F-014 / AC-014: accepting a transcript suggests up to five validators with reasons; typed questions can request the same suggestion. The user can change any seat before saving or running, and the final exact selection is preserved. The initial recommender uses local topic matching, not an LLM or an assertion of optimal expertise. Recording and suggestions do not start a council.

Assumption: the initial release remains a local Mac app. The user mentioned clients, but this request does not establish a public multi-user deployment or consent to send client recordings to a cloud transcription service.
