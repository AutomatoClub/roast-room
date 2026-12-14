# Technical requirements

## Current scope — 14 December 2026

The Boardroom is now hosted privately at https://boardroom.digital3x.com. The dated 14 December sections below supersede earlier local-only scope and roundtable decisions. Existing local council execution remains supported. The current online path uses a client-controlled ChatGPT/Claude brief and structured-result handoff, with no API credentials or automatic access to external chats.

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

## Local voice capture and panel suggestions

F-013 uses getUserMedia plus AudioWorklet to capture mono audio, encodes canonical 16 kHz/16-bit PCM WAV locally, and posts it to loopback POST /api/transcribe. Whisper.cpp's whisper-cli loads a separately installed local model. No paid API or transcription account is required. GET /api/voice reports availability without exposing filesystem paths. WHISPER_BINARY and WHISPER_MODEL are server-side overrides; requests cannot choose executables or paths. Defaults locate whisper-cli and .local/models/ggml-small.bin. Language selection supports auto detection and common explicit choices.

NFR-013: maximum 180 seconds and 5,760,044 WAV bytes; header/rate/channel/length and silence checks; one concurrent inference; subprocess timeout 180 seconds; bounded output; shell-free arguments; temporary files cleaned on success, error or cancellation. Stop, cancel and hiding/unloading the recording page release microphone tracks. Origin/Host protections apply to audio and recommendation endpoints. Input is transcribed, not translated or silently summarized. No transcript is automatically saved.

F-014 uses local, explainable topic rules plus matching of custom expertise. POST /api/recommendations accepts only a bounded question and returns keys, names, reasons and method. It can miss negation, unusual wording or languages not covered by the rules; ambiguous ideas get a labeled general panel. NFR-014: suggestions never launch a council, save a question or override later manual selections. Preview/testing can use VALIDATORS_DATA_DIR and VALIDATORS_SESSIONS_DIR to isolate user records.

## Boardroom hosted adapter — 14 December 2026

The active product name is The Boardroom; repository slug and local $validators command remain compatible. The local Node viewer stays bound to loopback. `hosted/worker.mjs` provides an independent edge adapter; `hosted/build.mjs` generates a self-contained Worker from public assets and bundled persona notes only. It never includes .local, real sessions, audio or credentials.

NFR-015: Sites supplies authenticated visitor identity; every workspace query and write is scoped by that identity. Hosted POSTs require same-origin JSON, bounded bodies and validated fields. D1 stores questions, custom validators and imported reports; no AI API keys or chat cookies are collected. Owner-private publication is the initial audience.

NFR-016: provider configuration is separate from room rendering. Official desktop schemes open draft composers, never auto-send. HTTPS web links contain no private question text. Portable Markdown contains the selected reference material; users intentionally attach it. No arbitrary callback URL or bearer access link is created. The site cannot monitor the external chat or silently import its answer.

NFR-017: imports bind question ID, revision and exact unique panel; validate bounded text, evidence labels and source IDs/URLs before persistence. Structural checks are not claim verification. Reports remain readable after reload; hosted storage is tested locally with real SQLite and identity isolation. Production D1 and cross-device behavior require deployment verification.

Hosted transcription is explicitly different: capture/encoding stays in the browser, audio is available as a local download, then the user pastes the transcript from a supported chat/dictation app. No hosted audio upload or paid speech API exists. Local Whisper behavior remains available on the Mac.
