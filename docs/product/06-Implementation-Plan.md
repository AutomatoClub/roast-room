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
