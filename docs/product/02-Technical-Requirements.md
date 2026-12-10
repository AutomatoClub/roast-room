# Technical requirements

Status: implemented; 10 December 2026. Scope: [F-001–F-005](01-Product-Requirements.md).

## Architecture

Node ES modules with zero npm dependencies. `app/server.mjs` serves `app/public/` and JSON/SSE endpoints. `app/lib/watch.mjs` reads sequential session files and emits the same event format as the optional Anthropic runner. Advisor identities and content remain authoritative in `.claude/skills/roast-room/roster.json`, its brains, and `.claude/agents/`. Codex instructions live in `.agents/skills/roastroom/`.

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
