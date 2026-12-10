# The Validators · AutomatoClub

A local boardroom where simulated advisors debate a business decision, challenge each other, vote and produce an actionable report. Thirteen advisor profiles ship with the project; the default board seats eight, including Simon Sinek.

This is an MIT-licensed adaptation of [nateherkai/roast-room](https://github.com/nateherkai/roast-room), with a Codex entry point, offline tests and stricter handling of incomplete votes. The illustrated council, advisor material and attribution are retained beneath a new question workspace and brand. [Original setup guide](UPSTREAM-README.md).

## Step 1 — Get your copy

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
5. Click **Prepare in Codex** and paste the displayed `$validators run saved question q-…` command into Codex with this repository open. Preparation saves the request; it does not start a model call.

Full and quick modes both honor **every selected validator**. Full has three rounds; quick has two, with a vote when disagreement or risk warrants it. **Preview room** shows the selected people around the table. **Past sessions** replays finished reports.

Custom profiles and questions are stored in ignored `.local/validators.json` and `.local/questions.json`. They persist across restarts on this Mac and are not synced to GitHub. `VALIDATORS_DATA_DIR` can point to another private local directory. Built-in source profiles are unchanged by editing your custom library.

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

The report includes the recommended option, weighted scores, dissent, conditions, a cheap test and stop criteria. Sessions live in `sessions/<date>-<decision>-<unique-id>/`; reopen them from **Past sessions** and export the verdict as PDF.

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

Real sessions, exported reports and secrets should stay on your machine. New session folders and `.env*` are ignored, with only the three shipped example folders allowed in Git. Ignore rules do not protect files already tracked or deliberately force-added. This repository is public; review `git status` before publishing. The server binds to `127.0.0.1`; it is not an authenticated public SaaS deployment.

## Persona knowledge and external research

In **Validators**, open a built-in person to read the actual stored brief, frameworks, principles, positions, voice, stories, books and source index, plus the new research assignment. [The persona audit](docs/persona-knowledge-audit.md) explains the logic, inventories every profile and identifies enrichment priorities.

Each question now chooses **Focused** or **Deep** research. Focused checks the facts most likely to change the decision; Deep explores each validator's angle, alternatives and conflicting evidence more thoroughly. **Prepare in Codex** preserves this choice. Research runs through the tool-enabled Codex/Claude workflow before opening arguments; the room displays its progress and a **Research evidence** view with links, findings and gaps. Preparation alone does not run research.

The separate API runner still has no browsing tools, so researched questions must use Codex. Its optional unresearched mode is explicitly labeled. A source index, model confidence or agreement between personas is not fresh evidence or proof of customer demand. Research reports stay in ignored local sessions. Answers should lead with the recommendation, supporting evidence, uncertainty and next action.

## Voice ideas and suggested validators

Choose **Record idea**, start the microphone, then **Stop and transcribe**. Review the text and use it to populate the question and suggest a panel. Existing question text is preserved. You can edit the transcript, change the panel and choose research depth before saving or running. **Suggest validators** also works for typed questions. Suggestions use local topic matching and custom-profile expertise; they are editable starting points, not a guarantee of the best panel.

Transcription runs locally with Whisper.cpp. Setup, alternatives, retention and current limitations: [Voice input](docs/voice-input.md). No paid transcription or LLM call is used by these two steps. Existing council execution options are unchanged.
