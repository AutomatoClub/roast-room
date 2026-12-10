# The Validators

This is the AutomatoClub adaptation of nateherkai/roast-room. Preserve the MIT license and all third-party notices.

- For The Validators and saved-question requests, use `.agents/skills/validators/SKILL.md`. For an explicit Roastroom council request, use `.agents/skills/roastroom/SKILL.md`. If skill discovery has not refreshed, read that file directly. It adapts the shared advisor material in `.claude/` to Codex.
- Start the local viewer with `npm start` (Node 20+, no install required); offline checks are `npm test`. Do not run `npm run smoke` as an offline check: it calls the paid Anthropic API.
- Real sessions and secrets are local, ignored files. Do not add them to Git. Keep the server on loopback; a hosted multi-user app would need a separate authentication and storage design.
- Product documents are authoritative in `docs/product/`. Update the affected documents with material behavior changes.
- Keep scope narrow and preserve others' edits. Default viewer use must not require API credentials.

Custom validators and question panels live in ignored `.local/` files. Keep selected panels exact in both full and quick modes. The GitHub repository slug remains `AutomatoClub/roast-room`.
