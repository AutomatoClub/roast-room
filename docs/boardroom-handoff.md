# The Boardroom: client guide and acceptance record

Open https://boardroom.digital3x.com and sign in with the current Site owner account (`info@digital3x.com`). This first deployment is owner-only. Client invitations have not been enabled.

1. Open Questions. Write or record the decision; review the transcript.
2. Choose 1–9 validators and Focused, Deep or no external research. Suggestions remain editable.
3. Click **Continue in my AI chat**. Download the Markdown meeting brief.
4. Select ChatGPT or Claude. **Open desktop app** prepares a draft where supported. If it does not open, use **Open web app** and copy the displayed instructions.
5. Attach the brief in that chat. Check its content, select the appropriate model/tools, and press Send. Your existing plan and its limits apply. The Boardroom does not log in for you, borrow your credentials, or bill API usage.
6. Ask the chat to provide the requested `validators-result.json`. Return to the website and upload it, or paste its JSON.
7. Read the decision, individual challenges, evidence and next action. Reopen imported decisions from **Chat results**.

If you edit a question after downloading the brief, prepare a new brief; an old result will fail the revision check. Large panels include substantial persona notes and may exceed a chat’s context allowance; reduce the panel or follow the chat’s supported file workflow. A source link in a stored persona is not proof of fresh research.

## What the connection does

The link opens a draft composer. Sending, file attachment and returning the result are explicit user actions. The website has no automatic access to another app’s chat and does not display invented live progress. For this first version, the source of truth for the reasoning remains the client’s chat; the Boardroom stores a structured imported decision record.

Official documentation checked 14 December 2026:

- [ChatGPT desktop links](https://learn.chatgpt.com/docs/app/commands): `codex://new?prompt=...` prefills a new draft and does not send it.
- [Claude desktop links](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link): `claude://claude.ai/new?q=...` prefills a draft; the launch instruction is kept short, with persona material in an attachment.
- [ChatGPT file and audio support](https://help.openai.com/en/articles/8555545-uploading-files-audio-and-videos-to-chatgpt): text/Markdown files are supported subject to plan limits; audio transcription depends on model and plan.

## Recording

On this Mac, Whisper.cpp provides automatic transcription. In the hosted version, audio stays in browser memory and can be downloaded. Transcribe it in a supported chat or dictation app, then paste and review the transcript. No hosted speech API or automatic cross-app audio transfer is configured. Downloaded recordings remain on the client’s device until the client removes them.

## Hosting and privacy

The deployed Cloudflare Worker and D1 database run independently of the Mac. Sites handles account authentication and access policy; the application scopes questions, custom profiles and imported reports to the authenticated visitor ID. Recordings stay on the recording device; only reviewed transcript text is saved with a question. Brief attachments and the external conversation are handled by the selected chat provider. The Boardroom does not collect ChatGPT/Claude passwords, cookies or API keys. Provider research is a separate capability from model access and may be unavailable on a given plan.

The generated hosting source contains app code, bundled public persona notes and portrait assets. Existing local questions, recordings and credentials were excluded. The deployed source commit is `4f6cc9de9c5d195e4f5f8327c0af1cad2274e392`. DNS and HTTPS are active.

## Acceptance evidence

- 31 offline tests passed, including contract rejection cases, local HTTP protections, preserved research/voice/profile workflows, hosted per-user SQL filtering and real SQLite persistence after reopen.
- Browser walkthrough: exact one-person brief downloaded; 1, 5 and 9 seats rendered; 390px view had no page overflow; keyboard opened the persona card; synthetic JSON imported and remained available after reload.
- The first import fixture was synthetic and visibly labeled. A subsequent real ChatGPT subscription run used the downloaded 37 KB fictional reading-club brief, returned the correct Sinek panel and question revision, and imported successfully into the isolated local room. Its actual answer remained readable after reload and reopening Chat results. This proves the manual web-chat round trip; it does not evaluate recommendation quality or live research.
- External protocol launch was blocked by the browser automation security policy; no workaround was used. Desktop launch remains unverified. The web fallback and real ChatGPT response/import were verified separately; Claude response/import and external research quality were not tested.
- Production browser check: unauthenticated access showed the login gate; owner sign-in succeeded; a clearly labeled fictional question persisted after reload and was recovered at the custom domain. No production errors were exposed during that flow.
- Recovery regression fixed: saving/reopening an unchanged question preserves its brief revision; changing question content, panel, mode or research depth invalidates an older response. Both local and hosted adapters have regression checks.
- Hosted download-event waiting stalled in the automation tool. A later direct click downloaded the real 37,557-byte hosted Markdown file successfully. A clearly labeled synthetic report was then imported into production D1 and recovered through Chat results after reload. The hosted question revision remained unchanged after reopening.
- No independent participant usability test or second physical device test has been performed.

## Short participant test (not yet run)

Give an unfamiliar participant a fictional product decision. Without coaching, ask them to choose three validators, request focused research, move the brief into their preferred chat, import the result, identify the strongest objection and next action, then close/reopen the result. Record completion, errors, time, and whether they wrongly believe the website is operating the other chat. Acceptance: finish without help, find the objection/action, and correctly describe the manual handoff and research limits. Compare against the old local-command workflow using the same decision.
