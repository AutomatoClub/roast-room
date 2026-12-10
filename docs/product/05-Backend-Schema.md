# Backend schema and data ownership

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
