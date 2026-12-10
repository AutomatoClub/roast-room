# Implementation plan and verification

Status: implemented and locally verified; 10 December 2026. Target: `AutomatoClub/roast-room`.

## Authoritative documents

1. [Product requirements](01-Product-Requirements.md)
2. [Technical requirements](02-Technical-Requirements.md)
3. [App flow](03-App-Flow.md)
4. [Design brief](04-Design-Brief.md)
5. [Backend schema](05-Backend-Schema.md)
6. This implementation plan

Existing source protocol stays authoritative under `.claude/skills/roast-room/references/`. See [reference analysis](../reference-analysis.md) for what was and was not observed.

## Tasks and traceability

| Task | Feature/acceptance | Flow/interface | Data/rules | Delivery |
|---|---|---|---|---|
| T-001 Preserve source and connect fork | F-001 / AC-001 | FLOW-001 / S-001,S-003 | E-001; NFR-001,002 | Original source, license and examples retained. |
| T-002 Add Codex entry point | F-002 / AC-002 | FLOW-002 / S-002 | E-001–004; NFR-002,004 | Repository skill, AGENTS.md and step-by-step README. |
| T-003 Validate complete rounds | F-003 / AC-003 | FLOW-002,004 / S-001,S-003 | E-003,004; NFR-003 | Card checks, session validator, strict completion and vote handling. |
| T-004 Preserve reports and local data | F-004 / AC-004 | FLOW-003 / S-003,S-004 | E-002–005; NFR-004 | Unique save directories, explicit sample exceptions, PDF flow. |
| T-005 Verify and publish | F-005 / AC-005 | FLOW-004 / S-001 | NFR-005; no new entity | Offline tests, CI and six documents. |

## Verification record

Verified on 10 December 2026:

- `npm test`: 11 passing offline tests, including incomplete/malformed votes, blank numerators, missing scores, interrupted and stale-session recovery, unique saves, HTTP replay and SSE completion.
- `npm run validate:session -- sessions/2026-10-09-example-take-the-seed`: passed.
- Codex skill `quick_validate.py`: passed using a temporary Python environment with PyYAML.
- Browser at localhost:4731: empty state, three history entries, example replay, Skip ahead, 7.3/B verdict with seven amendment votes, report detail and PDF download observed.
- Exported two-page example PDF rendered and visually inspected. Corrected the first numeric cell overlap and the 0–10 scale caption, then regenerated and checked both pages.
- JavaScript syntax checks, `git diff --check`, and ignore checks for `.env.local` and a new session folder passed.
- No paid AI/API calls were made. GitHub CI is supplied as a workflow; its remote run status is checked after publication.

The local viewer runs on 4731 because an existing process already occupied 4730; that process was left alone.

A new real business council has not been run as part of setup; advisor judgment quality, subscription availability and empirical market validation are not established by code tests.

## Open questions and deferred scope

| ID | Decision/evidence needed | Owner | Affected work |
|---|---|---|---|
| Q-001 | Exact TikTok clip UI could not be viewed; accessible clip/transcript would permit precise comparison. | User if exact clip fidelity matters | Optional visual refinements; does not block source-based recreation. |
| Q-002 | Codex, Claude Code or optional API preference; user supplied the GitHub target instead of a provider selection. Default adaptation supports Codex and retains Claude Code. | User | Optional paid API model/account test only. |

Release is source on GitHub plus a local runnable viewer. Public SaaS hosting, database/authentication, payments and new paid assets are deferred. Next substantive use: run a real decision with the user's current constraints, then validate the recommendation through actual customer evidence.

## Simon Sinek addition — 10 December 2026

F-002 / AC-002: added `council-sinek`, eight brain files, roster/default-board entry and four transparent portrait frames. The original seven default members remain. Shared behavior and file protocols are unchanged. See [advisor handoff](../advisors/simon-sinek.md) for sources, scope and portrait provenance. Verification: three short quotes matched their source excerpts; all 11 offline checks passed, a read-only consult exercised the new seat, and the browser showed his portrait and profile on the eight-person table.

## The Validators workspace — 10 December 2026

| Task | Traceability | Implementation |
|---|---|---|
| T-006 Rebrand | F-006 / AC-006; FLOW-008; S-003–006 | SVG symbol/wordmark, browser title, UI copy and vector PDF header/footer. |
| T-007 Persist question panels | F-007 / AC-007; FLOW-005; S-005; E-007; NFR-006–008 | Local store, HTTP routes, selection/search/editor and exact-panel runner wiring. |
| T-008 Custom library | F-008 / AC-008; FLOW-006; S-006; E-006; NFR-007–010 | Profile editor, runtime catalog/system data, stable-key watcher parsing. |
| T-009 Saved-question execution | F-009 / AC-009; FLOW-007; S-002,S-005; E-008 | New `$validators` skill and resolver script; backward-compatible original skill; optional API saved-question input. |

Verification: 17 offline tests pass, including persistence across processes/server restarts, independent question selections, exact manual panels in both modes, rejected invalid/cross-site writes, and a full custom-validator file-based replay. Browser checks confirmed custom profile creation, selection limits, two independently saved panels, reload persistence, the prepared command and a three-person room preview. The updated PDF export function was run with local fonts and a file-save adapter; both rendered pages were visually inspected. The browser download-event automation timed out, so the final download handshake was not reverified. Task-created UI records were archived under ignored build/ after testing. No paid model calls have been used for implementation verification.

## Persona knowledge and external research — 10 December 2026

T-010 / F-010 / AC-010 / FLOW-009 / E-009: focused/deep settings, research protocol, per-seat investigation assignments, evidence schema, watcher gate and evidence view. T-011 / F-011 / AC-011 / FLOW-010: actual persona knowledge browser and audit of all 13 profiles. T-012 / F-012 / AC-012: direct-answer instructions, honest uncertainty, source index in API context and explicit rejection of research in the tool-less API runner.

Validation: 23 offline tests pass; original examples still validate. Research tests cover per-seat completeness, missing and malformed evidence, partial/unavailable honesty, source reference checks, recovery and safe HTML/link rendering. No paid model calls. Persona source claims were not exhaustively reverified; selected primary sources were spot-checked, with evidence and limitations in [the audit](../persona-knowledge-audit.md). Browser checks confirmed that Deep research persists after save/reload, Simon Sinek’s eight stored files and research assignment are readable, and an unavailable-research fixture displays explicit coverage, uncertainty and next action without invented citations. No browser console errors were observed. UI fixtures were archived under ignored build/. The live quality of generated research remains unevaluated; GitHub CI is checked after publication.

## Voice capture and panel suggestions — 10 December 2026

| Task | Traceability | Implementation |
|---|---|---|
| T-013 Voice input | F-013 / AC-013 / FLOW-011 / S-005,S-007 / E-010 / NFR-013 | AudioWorklet, bounded WAV route, local Whisper adapter, transcript review, cancellation and upload fallback. |
| T-014 Suggested panel | F-014 / AC-014 / FLOW-012 / S-005 / E-007 / NFR-014 | Topic rules, custom-expertise matching, visible reasons and editable final selection. |

Decision: local Whisper.cpp with the multilingual small model. Alternatives and current published costs are recorded in [voice setup](../voice-input.md). The machine has Whisper.cpp 1.9.6 and a separately downloaded model. A generated 11-second English test sentence was transcribed correctly without microphone access or cloud calls. The browser flow and complete isolated test suite are checked before publication; final evidence is recorded below. Real microphone hardware quality, accented speech and Hebrew accuracy require user testing. A public client-facing deployment remains outside this local release.

## Simon Sinek enrichment — 10 December 2026

F-002 / F-011: expanded the existing eight knowledge files to 4,884 words and 17 indexed sources. All references resolve and the three retained quote anchors match the existing corpus. Read-only inspection confirmed enriched content in the knowledge reader and runtime prompt. See [advisor handoff](../advisors/simon-sinek.md). This is source enrichment and original application design, not an accuracy evaluation of generated councils.

Verification completed: 26 offline tests passed using isolated session copies. The browser accepted a generated WAV, displayed the exact 11-second English transcript, automatically selected Graham/Blakely/Sinek, and preserved a manually added Buffett after save/reload. No browser console errors were observed. The microphone was not opened for automated testing. Test records remain only under ignored build/voice-verification. GitHub CI is checked after publication.
