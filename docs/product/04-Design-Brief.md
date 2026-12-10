# Design brief

Status: existing upstream interface retained with setup copy and PDF numeric alignment corrected; 10 December 2026.

## Direction

Retain the illustrated roundtable, advisor portraits, progress phases, debate arrows, readable cards and verdict. The owner asked to recreate the referenced product; a redesign is outside this slice. Browser title identifies the AutomatoClub adaptation. AI Automation Society artwork and attribution remain with the source and license notices.

## Content and components

S-003 includes the empty state, example/history dialog, table, advisor cards, progress indicator, waiting state and final report. Setup copy explicitly shows `$roastroom` for Codex and `/roast-room` for Claude Code. The copied example targets Codex. Waiting copy does not promise that every advisor runs simultaneously. An absent vote must never display as an endorsement.

Use the bundled Montserrat regular, semibold and bold fonts. Preserve the existing semantic buttons, dialogs, headings and focus controls. Status and votes have text labels, not color alone. Full accessibility conformance and a mobile redesign are not claimed. Existing responsive styling is retained; observed browser checks are recorded in the implementation plan.

## States and handoff

- Empty: show how to bring a decision and how to replay examples.
- Active: show available cards; incomplete cards stay pending.
- Complete: expose scores, objection, action steps and PDF.
- Interrupted/error: guide back to the AI chat or session validator; do not invent a successful vote.

No new image generation, logos or paid assets are required. Exact TikTok visual comparison remains Q-001.
