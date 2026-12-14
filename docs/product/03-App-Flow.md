# App flow

## Current scope — 14 December 2026

The Boardroom is now hosted privately at https://boardroom.digital3x.com. The dated 14 December sections below supersede earlier local-only scope and roundtable decisions. Existing local council execution remains supported. The current online path uses a client-controlled ChatGPT/Claude brief and structured-result handoff, with no API credentials or automatic access to external chats.

Status: implemented local flow; 10 December 2026.

## Interfaces

- S-001: repository README and terminal (`npm start`, `npm test`, `validate:session`).
- S-002: Codex chat and repository skill, or existing Claude Code slash command.
- S-003: local browser room, progress bar, advisor cards, history and verdict.
- S-004: saved Markdown report and downloaded PDF.

## Journeys

**FLOW-001 / F-001: Preview.** Clone → start server → open localhost → Past sessions → choose a supplied example → replay or Skip ahead. No account or API key. An occupied port leads to checking that service and choosing another port, not killing an unknown process.

**FLOW-002 / F-002, F-003: Council.** Open repository in Codex → invoke `$validators` with decision, options and constraints → resolve material unknowns or label assumptions → select seats and weights → write brief/setup → independent opening cards where delegation is permitted → identify disagreements → debate → draft and vote (full mode) → validate → save report and final JSON. The room follows file updates through SSE. Quick mode may omit the draft/vote when the scoring rules permit it.

**FLOW-003 / F-004: Revisit.** Past sessions → selected saved result → inspect verdict, dissent and actions → Download PDF or read local `verdict.md`. Export is initiated by the user; no report is automatically uploaded.

**FLOW-004 / F-003, F-005: Recover and verify.** Interrupted card → room stays pending → validator identifies missing fields → repair file → watcher resumes. Full mode missing Round 3 stays pending. Unknown session returns 404. API execution in viewer mode returns 403. Run the offline suite before publishing code.

The local viewer has no user accounts or per-user authorization. Files are owned by the local OS user (E-001–E-004). Hosting it for others would change that boundary and is deferred.

## Question workspace journeys

- S-005: Questions workspace, saved-question list, prompt/mode form and searchable validator checkboxes.
- S-006: Validators dialog, custom profile form, built-in profile summary.
- FLOW-005 / F-007,F-009: Questions → New → title/context → select 1–9 → Save → select another question → reopen with its own selection. Dirty edits are marked; leaving for another question requires discarding them explicitly. A ninth selection disables unchecked seats until one is removed.
- FLOW-006 / F-008: Validators → New validator → required identity/expertise/core question/perspective → optional principles/notes/URLs/color → Save. Profile persists and joins the current panel if space remains. Existing custom profiles can be edited; bundled profiles offer a separately named variation.
- FLOW-007 / F-009: Prepare in Codex → save → show `$validators run saved question <id>` → paste into Codex → resolver loads exact prompt/mode/panel → existing FLOW-002. Empty or invalid input blocks preparation. Preparing alone makes no model call. API-configured users also see a separately labeled paid Run with API control.
- FLOW-008 / F-006,F-007: Preview room shows selected portraits/initial-based avatars. Questions returns to the workspace. A live or replayed session displays its own panel. Completed sessions retain report/PDF actions.

Persistence covers saved records on this Mac, not unsaved browser drafts. Search does not change selection. Missing local data produces an empty library. Custom source URLs are not a research or scraping workflow.

## Research and persona inspection

FLOW-009 / F-010: Questions → External research → Focused or Deep → save/prepare → run the generated Codex command → live Research phase → per-validator dossier published → openings/debate/verdict. Research evidence opens each seat's findings, citations, contrary evidence, unknowns and next test. Unavailable browsing is recorded as unavailable, not fabricated completion. Missing/malformed research holds the session pending repair. The direct API control is disabled for research selections with explanatory copy.

FLOW-010 / F-011: Validators → select a bundled persona → inspect its stored-word/source counts, research duties, eight expandable knowledge files and agent instructions. Counts are inventories, not quality scores. Custom profile information remains editable in its existing form.

## FLOW-011: record an idea / F-013 / S-005,S-007

Question editor → Record idea → local availability and browser check → language choice → Start recording → microphone permission → visible timer → Stop and transcribe → microphone off → local processing → editable transcript → Use transcript. Existing question text is appended to, never silently replaced. If combined text exceeds 4,000 characters, require editing; do not truncate. Permission denial, missing engine, silence, invalid input and processing failure have recovery messages. Cancel/Escape discards temporary draft audio and stops capture; hiding the page stops active recording. The audio-file path decodes locally before the same transcription step.

## FLOW-012: choose a suggested panel / F-014 / S-005

Use transcript or Suggest validators on a typed question → topic-based panel and visible reasons → adjust checkboxes → Save or Prepare in Codex. Accepting a transcript also supplies a draft title if empty. Suggestions are never a run action. Responses to an old question or an edited panel are not applied. Custom profiles participate through their expertise text.

## FLOW-013 / S-008 — Continue with a chat subscription

Write/record idea → review transcript → choose exact panel/research depth → Continue in my AI chat saves the question → download portable brief → select ChatGPT/Claude → open desktop draft or web chat → attach brief, review, Send → use that chat’s available research tools → return with JSON file/text → validate → inspect verdict, challenges, sources and next action → reopen through Chat results.

A blocked desktop protocol has a web alternative, not a claim that the desktop opened. Missing attachment is explicitly requested by the launch prompt. Clipboard denial leaves selectable instructions. Malformed JSON, changed question revision, unknown seats and invalid references produce visible errors and preserve the pasted result for correction. The page labels launch state as waiting for the user’s chat result; it never simulates live research.

FLOW-014: hosted voice records locally, provides WAV download, and accepts a reviewed pasted transcript. Audio support is model/plan dependent; no assumption that Claude supports uploaded audio. The existing Mac path continues automatic Whisper transcription.
