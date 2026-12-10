# Persona knowledge and research audit

Reviewed 10 December 2026. Scope: all 13 bundled persona directories, agent instruction patterns, runtime context loading, custom profiles and the council/replay contracts. This is a structure and provenance audit with selected primary-source spot checks, not independent verification of every inherited source or quote.

## What is actually stored

Each bundled persona has one agent instruction file and eight Markdown knowledge files. The checkout contains **182,179 words across these 104 knowledge files**, including **1,163 persona-local source IDs**. The same source can occur under more than one persona; these are not counts of unique or newly verified documents. Some inherited source indexes describe millions of words of upstream transcripts, but those full corpora are not the notes shipped here.

| File | Function | What it does not establish |
|---|---|---|
| Agent instructions | Expertise, core question, speaking behavior, tensions and limits | A real person's endorsement or a genuinely separate human judgment |
| `_hot.md` | Compact worldview and first-choice rules | Complete coverage of the person's work |
| `frameworks.md` | Reusable decision models and examples | Evidence that the present proposal will work |
| `principles.md` | Priorities and tradeoffs | Current market or technical facts |
| `positions.md` | Topic-specific views, sometimes dated changes | A universal rule independent of context |
| `voice.md` | Wording style and quotation anchors | Permission to invent autobiographical stories |
| `stories.md` | Illustrative historical cases | A representative outcome or a forecast |
| `books.md` | Book context, recommendations and extracted concepts | A complete licensed book text |
| `sources.md` | S### references, URLs and provenance notes | Independent confirmation that a URL supports a particular generated claim |

## Every persona

| Persona | Stored words | Indexed source IDs | New research responsibility |
|---|---:|---:|---|
| Jeff Bezos | 10,703 | 68 | Customer value, strategic fit and reversibility |
| Paul Graham | 12,778 | 246 | Demand, user problems and a narrow first product |
| Alex Hormozi | 15,238 | 124 | Offer, pricing and acquisition economics |
| Gary Vaynerchuk | 13,442 | 153 | Audience, channels and distribution |
| Dan Martell | 11,810 | 128 | Founder workload, delegation and capacity |
| Gino Wickman | 12,585 | 128 | Execution, ownership and operational dependencies |
| Warren Buffett | 12,221 | 103 | Cash exposure, durability and downside |
| Naval Ravikant | 16,592 | 35 | Ownership, scalability and reusable assets |
| Codie Sanchez | 17,322 | 41 | Build versus buy and verified cash flow |
| Sara Blakely | 16,603 | 33 | Customer experience, differentiation and trial |
| Leila Hormozi | 19,107 | 48 | Team capability, accountability and incentives |
| Elon Musk | 18,894 | 39 | Technical feasibility, constraints and execution speed |
| Simon Sinek | 4,884 | 17 | Purpose, trust and stakeholder impact |

Counts are inventory metrics, not ratings of persona fidelity. Simon Sinek was subsequently enriched from 1,791 to 4,884 words and from 8 to 17 indexed sources, including four original-host interviews and two attributable excerpts. The profile separates source notes from original council applications. The original profiles contain roughly 10,700–19,100 words of condensed material each. Many cite auto-captioned videos; several source indexes warn about duplicate uploads, upload dates versus event dates, or company material that is not the person's own words.

## How an answer is produced

A persona prompt supplies a lens, the brief supplies the decision and known facts, and the language model generates the recommendation. In a full council, opening arguments are followed by debate and a vote; the Chair weights scores by relevance and summarizes the recommendation, objections and next test. Quick mode can omit the vote when the existing convergence/downside rules allow it. Scores and confidence are model judgments; agreement is not independent validation.

Previously, Claude persona tool lists allowed local reads only. The optional API runner loaded five knowledge files and no source index; it still has no browsing tools. Codex could research when asked, but the skill did not require a separate evidenced investigation for each seat. Voice instructions such as story-first delivery could also compete with the user's need for a direct answer.

## Changes implemented from this audit

1. Each saved question chooses Focused or Deep research, independently of Full/Quick debate rounds. None remains available for an intentionally unresearched council. Focused is the default for new questions.
2. All 13 personas now have distinct investigation duties, preferred source types and limits in `config/research-lenses.json`. Custom profiles receive duties based on their expertise and question.
3. The tool-enabled Codex/Claude workflow researches before Round 1, records sources, differentiates fact/inference/assumption/user-provided information, seeks conflicting evidence, and names the missing real-world test.
4. A session research dossier must cover every selected validator. Missing/malformed dossiers hold the researched session before Round 1. Partial/unavailable evidence may proceed with that status disclosed; it cannot masquerade as complete research. Structural checks cannot verify factual support.
5. The app exposes the actual stored knowledge and research assignment when a bundled validator is opened. A Research evidence control shows each investigator's findings, uncertainty and source links during session replay.
6. Answer instructions prioritize a clear recommendation, evidence, uncertainty and next action over imitation or a forced confident stance. The API runtime now includes source indexes but explicitly labels its lack of browsing and rejects researched runs.

Research selection authorizes public read-only investigation. It does not authorize public disclosure of internal business information, contacting customers, purchases, or unrequested external actions. Local research stays with the ignored session; it does not silently rewrite persona beliefs.

## What enrichment should come next

- **Simon Sinek:** the first enrichment is complete. Future refreshes should verify frequently used claims against additional independent evidence; preserve the distinction between direct statements, editorial accounts and simulation applications. See [the enrichment record](advisors/simon-sinek.md).
- **Gary V and technical/market claims across seats:** prioritize fresh platform documentation, prices and specifications at question time; old channel advice is especially time-sensitive.
- **Hormozi, Martell and Leila:** distinguish autobiographical examples from measurable evidence for this company's offer, delivery workload and team. Ask for the founder's actual numbers.
- **Buffett and Sanchez:** label seller claims, verified financial records and hypothetical scenarios separately. Do not convert headline margins, listing prices or a general investment rule into evidence about a private business.
- **Bezos, Graham, Naval, Wickman, Blakely and Musk:** record where a framework applies, where it fails, and what observable result would change the recommendation. Large-company anecdotes and vendor promises need context.
- **All personas:** review high-use framework citations against originals, normalize dates and duplicate sources, preserve changed positions, and add worked examples with counterexamples. More copied text alone does not ensure better answers.

## Primary-source spot checks and design evidence

- [Paul Graham, Do Things that Don't Scale](https://www.paulgraham.com/ds.html), July 2013, accessed 10 December 2026: supports the stored emphasis on manually recruiting and serving early users. It does not establish demand for any of the owner's current ideas.
- [Simon Sinek, The Golden Circle](https://simonsinek.com/golden-circle/), undated, accessed 10 December 2026: supports the purpose/behavior/offering framework. Treat broader efficacy statements as the source's claims, not independently established outcomes.
- [Anthropic engineering, How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system), June 2025, accessed 10 December 2026: supports bounded task decomposition and attention to source/citation quality. Its internal results are not performance guarantees for this app.
- [Claude Code subagents documentation](https://code.claude.com/docs/en/sub-agents), accessed 10 December 2026: subagents have explicit tool access and inherit runtime permissions. Adding a research instruction alone does not grant unavailable tools or credentials.

## Validation and limits

23 offline tests pass, including all 13 knowledge inventories, research duties, per-question settings, missing/invalid evidence gates, honest unavailable status, recovery, citation references and safe rendering. Existing examples remain compatible and no paid API calls were made. Browser checks and GitHub CI are recorded in the implementation plan. This release adds and verifies the workflow and data contract; it does not claim that every persona's full original source library has been re-researched or that a live multi-agent business council has passed an accuracy evaluation.
