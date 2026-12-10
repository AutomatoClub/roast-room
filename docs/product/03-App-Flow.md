# App flow

Status: implemented local flow; 10 December 2026.

## Interfaces

- S-001: repository README and terminal (`npm start`, `npm test`, `validate:session`).
- S-002: Codex chat and repository skill, or existing Claude Code slash command.
- S-003: local browser room, progress bar, advisor cards, history and verdict.
- S-004: saved Markdown report and downloaded PDF.

## Journeys

**FLOW-001 / F-001: Preview.** Clone → start server → open localhost → Past sessions → choose a supplied example → replay or Skip ahead. No account or API key. An occupied port leads to checking that service and choosing another port, not killing an unknown process.

**FLOW-002 / F-002, F-003: Council.** Open repository in Codex → invoke `$roastroom` with decision, options and constraints → resolve material unknowns or label assumptions → select seats and weights → write brief/setup → independent opening cards where delegation is permitted → identify disagreements → debate → draft and vote (full mode) → validate → save report and final JSON. The room follows file updates through SSE. Quick mode may omit the draft/vote when the scoring rules permit it.

**FLOW-003 / F-004: Revisit.** Past sessions → selected saved result → inspect verdict, dissent and actions → Download PDF or read local `verdict.md`. Export is initiated by the user; no report is automatically uploaded.

**FLOW-004 / F-003, F-005: Recover and verify.** Interrupted card → room stays pending → validator identifies missing fields → repair file → watcher resumes. Full mode missing Round 3 stays pending. Unknown session returns 404. API execution in viewer mode returns 403. Run the offline suite before publishing code.

The local viewer has no user accounts or per-user authorization. Files are owned by the local OS user (E-001–E-004). Hosting it for others would change that boundary and is deferred.
