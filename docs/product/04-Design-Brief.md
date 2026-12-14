# Design brief

## Current scope — 14 December 2026

The Boardroom is now hosted privately at https://boardroom.digital3x.com. The dated 14 December sections below supersede earlier local-only scope and roundtable decisions. Existing local council execution remains supported. The current online path uses a client-controlled ChatGPT/Claude brief and structured-result handoff, with no API credentials or automatic access to external chats.

Status: The Validators brand and workspace added; 10 December 2026.

## Direction

Retain the illustrated roundtable, advisor portraits, progress phases, debate arrows, readable cards and verdict. The owner now requested The Validators name, new logo and panel controls. The new landing workspace sits alongside the retained room. Original AI Automation Society artwork remains in the source for attribution but is replaced in active app and PDF branding.

## Content and components

S-003 includes the empty state, example/history dialog, table, advisor cards, progress indicator, waiting state and final report. Setup copy explains selecting a question panel and preparing an explicit `$validators` saved-question command. The copied example targets Codex. Waiting copy does not promise that every advisor runs simultaneously. An absent vote must never display as an endorsement.

Use the bundled Montserrat regular, semibold and bold fonts. Preserve the existing semantic buttons, dialogs, headings and focus controls. Status and votes have text labels, not color alone. Full accessibility conformance and a mobile redesign are not claimed. Existing responsive styling is retained; observed browser checks are recorded in the implementation plan.

## States and handoff

- Empty: show how to bring a decision and how to replay examples.
- Active: show available cards; incomplete cards stay pending.
- Complete: expose scores, objection, action steps and PDF.
- Interrupted/error: guide back to the AI chat or session validator; do not invent a successful vote.

The new vector logo is drawn in SVG; no image-generation service or paid asset is used. Exact TikTok visual comparison remains Q-001.

## New workspace / F-006–F-009

A mint (#55d6be) checkmark and two small dots form a compact V symbol. A stacked “The Validators” wordmark replaces the old logo; the PDF draws the same mark as vectors. The interface uses dark slate surfaces, mint selected states and local Montserrat typography.

Desktop: saved questions at left, decision form in the middle, searchable validator cards at right. Smaller widths collapse to two columns and then one. Selection has a checkmark and count, not color alone. Cards show existing portraits or custom initials; the room retains its animated fallback busts. Custom library editing uses a native dialog, visible labels and focus outlines. Feedback distinguishes unsaved, saved, prepared and running states.

Full accessibility certification is not claimed. Verification covers keyboard-addressable form controls and browser inspection at available viewport sizes. The logo source is `app/public/brand/validators-logo.svg`; the favicon/table mark is `validators-symbol.svg`.

## Research interface

S-005 adds a labeled research selector, independent of the debate mode, with an explanation of effort and runtime. S-006 shows knowledge in expandable sections with readable wrapped text and bounded scrolling. The live room adds a Research phase and Research evidence dialog. Sources are explicit links; fact/inference/assumption/provided and coverage statuses are text labels. Missing evidence is visible. The interface does not claim research has begun merely because a question was prepared.

## S-007 Voice idea dialog / F-013

Use the existing dark surface, mint actions and native accessible dialog. Show an explicit start button, microphone permission state, a conspicuous elapsed-time counter and Stop and transcribe. The status distinguishes recording from local transcription, and confirms that the microphone is off during processing. Provide Cancel and keyboard Escape. The review textarea uses automatic text direction for multilingual input, explains possible recognition errors and gives an explicit Use transcript action. Keep model/setup details in the README; show concise setup guidance only when unavailable.

F-014 extends the existing validator picker with Suggest validators and a compact reasons panel. Describe these as topic-based suggestions, without confidence percentages or claims of optimal matching. Keep all existing selection controls available.

## Directors’ room — supersedes roundtable direction, 14 December 2026

The Boardroom uses an elongated walnut conference table viewed from the near end, with a far head seat and balanced side seats. Cool daylight and an open window with a layered city silhouette contrast with charcoal chairs. Reuse existing licensed persona portraits. The full reading area lives outside the perspective scene.

The status strip names phase, research coverage, current speaker/challenge and next action. Completed local councils no longer force a verdict overlay; the user opens it. Imported reports are clearly labeled imported, not live. Mobile turns seats into a three-column grid with full names and retains the reading panel below. One-to-nine seats are supported. Motion respects reduced-motion preference.

S-008 gives three sequential actions: download brief, open chosen chat, import result. Desktop and web are separate explicit controls. No API billing controls are introduced. The visible brand is The Boardroom; internal validator/profile identifiers remain stable.
