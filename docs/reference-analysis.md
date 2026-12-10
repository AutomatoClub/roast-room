# Roastroom reference analysis

Research date: 10 December 2026.

## Evidence

The user supplied [Ray Fu's TikTok](https://www.tiktok.com/@ray_fu/video/7713409193604140319) and [Valeri's TikTok](https://www.tiktok.com/@valeridoesai/video/7703697338266651926). Login/age gating prevented viewing the clips. No transcript or pixel-level recreation of those clips is claimed.

The inspected primary source is [nateherkai/roast-room](https://github.com/nateherkai/roast-room), pinned at `e40f40652d5690c4d9f928c4794c673a99f2cd0e`. The user identified their fork as [AutomatoClub/roast-room](https://github.com/AutomatoClub/roast-room). It initially matched that source commit.

## Observed source behavior

Twelve simulated advisor profiles, default board of seven; a Chair orchestrates openings, disagreement, debate, a draft resolution and votes. Quick mode can omit the vote. The browser animates cards, tracks phases, replays saved sessions and exports PDFs. File-based councils can run through an AI coding workspace. A separate Anthropic API runner is optional.

This product supplies structured simulated perspectives, not independent customer validation or proof of demand. Brain quote matching checks the local corpus and does not authenticate every attributed original source.

## Adaptation

Reuse licensed code and assets, preserving notices. Add a Codex repository skill and startup guide, local fonts, explicit session ignore rules, strict incomplete-card handling, session validation and offline tests. Keep the existing Claude Code route. No external API key, public web deployment or paid image service is configured.

The source allowed missing votes to default to endorse and partial rounds to complete if later files existed. The adaptation requires complete valid cards and tests recovery after interrupted writes. Repeated API saves now include the session ID to avoid same-title collisions.
