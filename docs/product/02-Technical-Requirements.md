# Technical requirements

Status: implemented; 10 December 2026. Scope: [F-001–F-009](01-Product-Requirements.md).

## Architecture

Node ES modules with zero npm dependencies. `app/server.mjs` serves `app/public/` and JSON/SSE endpoints. `app/lib/watch.mjs` reads sequential session files and emits the same event format as the optional Anthropic runner. Advisor identities and content remain authoritative in `.claude/skills/roast-room/roster.json`, its brains, and `.claude/agents/`. Codex instructions live in `.agents/skills/validators/` with `.agents/skills/roastroom/` retained for compatibility.

The Chair writes files; the browser renders them. No database or hosted deployment is needed for this slice. Bundled Montserrat fonts avoid a Google Fonts request. Existing jsPDF and font license notices remain intact.

## Operating requirements

- NFR-001: `npm start` binds only `127.0.0.1`; default port 4730, override via `PORT`. Port 0 is supported for isolated tests.
- NFR-002: default viewer rejects `POST /api/council` with 403 and needs no API credential. Starting a Codex council consumes the active plan; the viewer itself does not.
- NFR-003: incomplete round cards remain pending and are retried on subsequent scans. Final scoring rejects missing votes and out-of-range or missing values. A full council cannot skip ratification because a verdict file appeared early.
- NFR-004: new sessions have unique folders; repeat API saves use the session ID and retain a stable directory. Real sessions and environment files are ignored by Git.
- NFR-005: offline tests run without model calls; meaningful server tests require loopback permission. Existing upstream `npm run smoke` is billable API testing and excluded.

## Deployment and recovery

Run locally in Codex or a persistent terminal. Restart the server to reload a corrected completed session. For an interrupted live session, finish the missing card before advancing; the watcher rereads incomplete cards and resumes a timed-out session when its files change. Completed cards are cached during a live run, so edit them only before publication or restart afterward. GitHub hosts the source, not a running Node service. No public hosting, account system or secret store is configured.

Optional Anthropic API mode remains inherited and requires separate provider/model checks (Q-002). It has not been exercised with paid calls. Skill validation is not proof of advisor quality or business outcomes.

See [schema](05-Backend-Schema.md) and [verification record](06-Implementation-Plan.md).

## Workspace implementation / F-006–F-009

`workspace.mjs` stores custom profiles and saved questions with atomic JSON replacement. `seats.mjs` merges custom profiles into the bundled catalog, invalidates prompt caches after edits, and supplies custom reference data to the optional API runner. `workspace.js` renders the question workspace and profile editor; `question.mjs` resolves a saved question for Codex. The council watcher accepts exact custom keys as well as profile names.

- NFR-006: reject invalid/duplicate/missing seat keys and panels outside 1–9. Manual selection overrides model seat suggestions in both modes. API profile edits are blocked while an API council runs.
- NFR-007: default private storage is ignored `.local/`; `VALIDATORS_DATA_DIR` optionally overrides it. Files use mode 0600; the storage directory is created with mode 0700. No user-authentication boundary is claimed.
- NFR-008: mutation endpoints require JSON and reject cross-site Origin/Fetch Metadata; Host must be localhost or 127.0.0.1. Request/profile sizes and counts are bounded. Source links allow HTTP(S) without credentials, are never fetched, and provide no filesystem access.
- NFR-009: custom JSON is reference material in prompts, not authority to change tools or formats. Custom notes cannot pass the bundled quotation verifier. Saved-question preparation does not run a model. Optional API execution remains separately billable.
- NFR-010: stable custom IDs and short names keep prior round headings readable when display names are edited. Future runs use the current profile content; there is no versioned profile archive or cross-device sync.

One local server should own a data directory at a time; atomic replacement prevents partial writes but does not provide multi-process edit conflict resolution. HTTP and store errors are shown to the user. UTF-8 data is retained. No npm dependencies were added.

## Research workflow / F-010–F-012

`config/research-lenses.json` defines all 13 built-in investigations. `research.mjs` validates dossier structure; `knowledge.mjs` exposes only known roster profiles and the eight allowed knowledge files. `GET /api/knowledge/:key` returns stored notes and metadata. Saved questions persist `researchMode` (focused/deep/none). New questions default to focused; legacy session files without researchMode remain unresearched and replay as before.

NFR-011: researched file sessions wait before Round 1 until research.json covers every selected seat with a structurally valid report. Complete/partial/unavailable are coverage states, not factual verification. Sources use session-local E### IDs, HTTP(S) links without credentials, access dates and known publication dates (or null). External facts must reference existing IDs. Browser rendering escapes all text.

NFR-012: public research executes in the Codex or tool-enabled Claude workflow, using available permissions. The direct API runner has no search tools and rejects focused/deep requests; its prompts now include sources.md without claiming fresh verification. Private business facts must not be sent to public searches. Research and profiles stay untracked. No new API credentials or dependencies are introduced.
