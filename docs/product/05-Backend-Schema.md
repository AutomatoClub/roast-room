# Backend schema and data ownership

## Current scope — 14 December 2026

The Boardroom is now hosted privately at https://boardroom.digital3x.com. The dated 14 December sections below supersede earlier local-only scope and roundtable decisions. Existing local council execution remains supported. The current online path uses a client-controlled ChatGPT/Claude brief and structured-result handoff, with no API credentials or automatic access to external chats.

Status: existing local file model retained; 10 December 2026.

A relational database is not applicable: this release is a single-user local viewer. Persistent data is filesystem-based. The authoritative interchange contract is [.claude/skills/roast-room/references/live-room.md](../../.claude/skills/roast-room/references/live-room.md), reused rather than duplicated.

| Entity | Location and relationships | Access/operations |
|---|---|---|
| E-001 Advisor | Shared roster → agent file → brain folder | Bundled public source material, read by both runtimes. Board edits are local explicit requests. |
| E-002 Session | `sessions/<date>-<slug>-<unique>/council.json` plus brief | Owns selected seats, options, weights and assumptions. Chair creates a new unique folder. |
| E-003 Round | Session → round-1/2/3 Markdown; cruxes and draft JSON | One card per selected advisor, valid numeric scores and required vote fields. Incomplete writes are retried. |
| E-004 Verdict | Session → verdict Markdown and JSON; optional downloaded PDF | Final JSON written last and atomically. Scores computed from cards, not supplied in verdict JSON. |
| E-005 API replay | `events.json` inside API-created session | Legacy replay format remains supported; optional paid runner writes it. |

## Permissions, retention and migration

The OS user and local AI workspace can read/write local session files. The loopback server can expose reports to local clients; there is no separate application account boundary. Do not bind it publicly. Keep credentials in an ignored local environment file only when choosing API mode. Git commits contain code and exactly the three shipped example sessions; new business sessions remain ignored by default.

No automatic retention or deletion policy is imposed. Users can archive their own local reports. No remote storage, third-party analytics or session sync is added. A source publication does not authorize publishing real business session data.

Old `events.json` examples remain readable. File-based sessions are checked by `validate:session`; missing recommended options in old verdict JSON fall back to computed scores. Newly generated councils supply explicit seat weights and unique IDs. Full mode now requires all three rounds; an incomplete old session may require repair rather than being treated as complete.

## Private workspace entities / F-007–F-009

| Entity | Fields and relationships | Operations |
|---|---|---|
| E-006 Custom validator | `.local/validators.json`: key/slug, custom flag, name, stable short, initials, pillar, question, perspective, principles, knowledge, sources[], color, createdAt/updatedAt | POST `/api/validators` creates or edits custom records; GET `/api/seats` merges them with E-001. No tracked agent/brain file is generated. |
| E-007 Saved question | `.local/questions.json`: id (`q-UUID`), title, prompt, mode, seats[] of E-001/E-006 keys, createdAt/updatedAt | GET/POST `/api/questions`; explicit save and prepare. No implicit execution. |
| E-008 Run association | Optional `questionId` in E-002 setup/event | Links a run to its saved question. Runs still use unique session folders; editing a question does not rewrite an old result. |

No destructive delete UI is added. A new clone starts with an empty private workspace. Maximums: 100 custom profiles, 500 questions, 9 selected seats, 12 source URLs, 4,000 question characters and 16,000 reference-note characters. Invalid records produce a 400 response; cross-site writes 403; non-JSON writes 415. Custom names/keys are stable for round parsing after edits. Current profile content is loaded at run time, so editing a profile affects future runs of saved questions.

`VALIDATORS_DATA_DIR` is a server-side override for isolated tests or a private directory. It is not a request parameter. Atomic writes do not implement shared-database concurrency. Retention remains user-controlled; no upload or backup service is enabled.

## Research entities

E-007 adds researchMode (focused/deep/none). E-002 setup records researchMode and questionId. E-009 is the private session's research.json: mode, overall status, checkedAt, up to 100 sources (E###, title, URL, kind, publication/access dates), and exactly one report per selected seat. Reports contain investigation, direct answer, status, up to 12 typed findings and source IDs, counterevidence, unknowns and nextTest. The full contract is `references/research.md` under the shared skill.

The watcher emits a research event before Round 1. Legacy sessions without the field do not require a dossier. Source records are evidence pointers, not verified-page caches. Additional material findings after publication go in research-followup.md and the final Markdown report; the published replay snapshot remains stable. Persona inventory is read-only and does not expose arbitrary file paths. No corpus migration or automatic permanent learning occurs.

## E-010 Ephemeral voice input / F-013

Audio exists in browser memory during capture and in an isolated temporary directory for local inference. POST /api/transcribe accepts canonical audio/wav plus a language query; returns text, approximate seconds and provider=local-whisper. The server deletes the temporary audio/output in a finally block; it does not log or persist the recording or transcript. A process/OS crash can leave a temporary directory, so deletion is a normal completion guarantee rather than secure erasure. The selected file in an upload remains the user's original file. Models are stored under ignored .local/models, not committed.

Accepted text becomes the ordinary E-007 prompt only after review; saving is still explicit. No audio column or new durable transcript entity is added. POST /api/recommendations returns ephemeral seat keys/reasons/method/fallback/note. Only the user's final seats[] are persisted through the existing question route. No external audio provider or account is configured.

## E-011 Imported chat report and hosted ownership — 14 December 2026

Local reports live in ignored `.local/chat-reports.json` with atomic replacement and 0600 permissions. Each record contains id, questionId, title, exact seat keys, importedAt and a sanitized report. The report carries version=1, questionRevision, researchStatus/limitations, sources, one position per selected seat, and verdict/call/nextAction/stopIf. Source URLs are displayed safely but never fetched by the import route. No external chat session tokens are stored.

Hosted D1 uses `records(user_id,kind,id,body,updated_at)` with compound primary key (user_id,kind,id); kind is question, validator or report. Identity comes only from the hosting authentication boundary, never the request body. Every SELECT and write includes user_id. No cross-user record lookup, shared client workspace or public sharing is implemented. Bundled profiles are application reference data; custom profiles belong to their signed-in creator.

Record limits: 500 questions, 100 custom profiles and 1000 imports per workspace. Saved records persist until an explicit future deletion workflow; no automatic deletion policy is claimed. Hosted audio remains browser memory until discarded/downloaded; it is not stored in D1. Downloaded files remain under the client’s control. Local records are not automatically migrated online.

Question revisions advance only when normalized title, prompt, mode, research depth or exact ordered panel changes. Reopening or saving identical content preserves the revision so a previously exported brief remains importable after a reload.
