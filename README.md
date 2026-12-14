# The Boardroom · AutomatoClub

An online and local boardroom where simulated advisors help examine a business decision, challenge assumptions and produce an actionable report. Thirteen advisor profiles ship with the project; the default board seats eight, including Simon Sinek.

This is an MIT-licensed adaptation of [nateherkai/roast-room](https://github.com/nateherkai/roast-room), with a Codex entry point, offline tests and stricter handling of incomplete votes. The illustrated council, advisor material and attribution are retained beneath a new question workspace and brand. [Original setup guide](UPSTREAM-README.md).

## Online version

[Open The Boardroom](https://boardroom.digital3x.com). The initial deployment is owner-only; sign in with the Site owner’s ChatGPT account (`info@digital3x.com`). No API key is needed. The website stores your questions, custom profiles and imported results separately for each signed-in user. It runs independently of the Mac.

Use **Continue in my AI chat** to download a meeting brief, open ChatGPT or Claude, attach/review/send it, then return the structured result. The website cannot read or control the external chat. Your subscription’s tools and limits apply. See the [operating guide and acceptance evidence](docs/boardroom-handoff.md).

## Step 1 — Get your local copy

Requires Node.js 20 or newer. No npm dependencies to install.

```sh
gh repo clone AutomatoClub/roast-room
cd roast-room
```

Without the GitHub CLI:

```sh
git clone https://github.com/AutomatoClub/roast-room.git
cd roast-room
```

## Step 2 — Start the room

```sh
npm start
```

Open [localhost:4730](http://localhost:4730). Keep the terminal running. If the port is occupied by a different service, use `PORT=4731 npm start` and open that port.

Click **Past sessions** or **Watch a past council** to replay a supplied example, then **Skip ahead** and **Download PDF**. This works without an API key or a model call.

## Step 3 — Choose a panel for each question

1. In **Questions**, add a title and describe the decision, options, constraints and evidence.
2. Select **1–9 validators**. Search by name or expertise; Simon Sinek is included.
3. Use **Validators → New validator** to add your own character, with expertise, perspective, attributes, principles, reference notes and source links. You can edit custom profiles later. Links are saved as pointers; their contents are not downloaded.
4. Click **Save question** to keep it. Each question remembers its own panel and mode.
5. Click **Continue in my AI chat**. Download the brief, choose ChatGPT or Claude, then attach/review/send it in that chat. Paste or upload its returned JSON to view the decision. For the optional live local council, use `$validators run saved question q-…` in Codex with this repository open.

Full and quick modes both honor **every selected validator**. Full has three rounds; quick has two, with a vote when disagreement or risk warrants it. **Preview room** shows the selected people around the table. **Past sessions** replays finished reports.

In local mode, custom profiles and questions are stored in ignored `.local/validators.json` and `.local/questions.json`. They persist across restarts on this Mac and are not synced to GitHub. `VALIDATORS_DATA_DIR` can point to another private local directory. Built-in source profiles are unchanged by editing your custom library.

If the skill picker has not refreshed, tell Codex to read `.agents/skills/validators/SKILL.md` and run the saved question ID. Claude Code can follow the same saved-question instructions with its existing council protocol.

### Direct council commands (optional)

Open this repository folder in Codex and start a chat. Use:

```text
Use $validators --quick to debate this decision:
Should I launch a paid workshop, test one free session first, or wait?
I have 20 interested subscribers but no purchases yet.
My limit is 10 hours and €200. Success is 5 paid bookings in 30 days.
Just run it with stated assumptions for anything missing.
```

If the skill picker has not refreshed, say: **Read `.agents/skills/roastroom/SKILL.md` and run the council.** The app watches the files Codex writes and animates the debate. Run the chat in this repository, not a separate unrelated folder.

- Full without an explicit panel: 5–7 relevant seats, opening arguments, debate and a vote.
- `--quick` without an explicit panel: four seats, two rounds; a vote is added if disagreement or downside risk warrants it.
- `--seats hormozi,buffett,graham,bezos`: select specific seats.
- `ask hormozi <question>`: one advisor, no scored council.
- `board`: view or change the shared default board.
- `ask sinek <question>`: consult Simon Sinek on purpose, trust and long-term leadership. [Profile and sources](docs/advisors/simon-sinek.md).

The viewer makes no model calls. The council uses your Codex plan and its limits. If independent agents are unavailable, the skill can run the perspectives sequentially and says so.

## Step 4 — Read and revisit the result

Imported chat reports include the recommendation, each perspective’s challenge, evidence, uncertainty, next action and stop condition. Reopen these from **Chat results**.

Local live council reports additionally include weighted scores and PDF export. Sessions live in `sessions/<date>-<decision>-<unique-id>/`; reopen them from **Past sessions** and export the verdict as PDF.

These are simulated perspectives, not statements or endorsements by the named people. Scores are model judgments, not evidence that customers will buy. Quote checks compare against bundled source notes; they do not independently authenticate the original sources.

## Step 5 — Verify changes

```sh
npm test
npm run validate:session -- sessions/2026-10-09-example-take-the-seed
```

The tests are offline and require a local loopback port. To check a live council before advancing a round:

```sh
npm run validate:session -- sessions/<your-folder> --through 1
```

Missing advisor scores or votes block completion rather than becoming an endorsement. Finish each card before writing the next stage. Write `verdict.json` last.

## Claude Code and optional API mode

The original Claude Code workflow remains available: open this folder and use `/roast-room <decision>`. Its skills and advisor brains remain in `.claude/`.

A separate Anthropic API runner is included upstream. It is **optional, billable and not validated by the offline suite**. See [the original guide](UPSTREAM-README.md) if you intentionally want it, and verify model availability for your account. `npm run smoke` calls that API; it is not the offline test command. No API credentials are needed for the default viewer.

## Files and ownership

- [Codex skill](.agents/skills/validators/SKILL.md) and [repository instructions](AGENTS.md)
- [Six connected product documents](docs/product/06-Implementation-Plan.md)
- [Reference evidence and adaptation notes](docs/reference-analysis.md)
- [License](LICENSE), including third-party content limitations

Keep private records and secrets out of the source repository. Local sessions and exports stay on your machine; hosted questions, custom personas and imported reports are stored in the Site’s per-user database. New session folders and `.env*` are ignored, with only the three shipped example folders allowed in Git. Ignore rules do not protect files already tracked or deliberately force-added. This repository is public; review `git status` before publishing. The local server binds to `127.0.0.1`. The separate `hosted/` adapter runs behind Sites authentication with owner-only access and per-user SQL records. `node hosted/build.mjs /path/to/private-site-checkout` builds a deployable Worker with bundled public persona notes; it excludes local records and credentials.

## Persona knowledge and external research

In **Validators**, open a built-in person to read the actual stored brief, frameworks, principles, positions, voice, stories, books and source index, plus the new research assignment. [The persona audit](docs/persona-knowledge-audit.md) explains the logic, inventories every profile and identifies enrichment priorities.

Each question now chooses **Focused** or **Deep** research. Focused checks the facts most likely to change the decision; Deep explores each validator's angle, alternatives and conflicting evidence more thoroughly. **Continue in my AI chat** preserves this choice. The selected chat must have suitable research tools; missing or partial research must be reported honestly. The website displays imported evidence and coverage, not live external-chat progress. The optional local council workflow still supports live research events and its **Research evidence** view.

The separate API runner still has no browsing tools, so researched questions must use Codex. Its optional unresearched mode is explicitly labeled. A source index, model confidence or agreement between personas is not fresh evidence or proof of customer demand. Research reports stay in ignored local sessions. Answers should lead with the recommendation, supporting evidence, uncertainty and next action.

## Voice ideas and suggested validators

Choose **Record idea**, start the microphone, then **Stop and transcribe**. Review the text and use it to populate the question and suggest a panel. Existing question text is preserved. You can edit the transcript, change the panel and choose research depth before saving or running. **Suggest validators** also works for typed questions. Suggestions use local topic matching and custom-profile expertise; they are editable starting points, not a guarantee of the best panel.

In local mode, transcription runs with Whisper.cpp. Online, capture stays in browser memory: download the audio, transcribe it in a supported chat/dictation app, and paste/review the transcript. No hosted transcription API is connected. Setup, alternatives, retention and current limitations: [Voice input](docs/voice-input.md). No paid transcription or LLM call is used by these two steps. Existing council execution options are unchanged.
