# Voice input and validator suggestions

Implemented for the local app at the owner's request, 10 December 2026.

## User flow

Record idea → Start recording → Stop and transcribe → review/edit → Use transcript → adjust suggested validators → save or prepare the council. A typed idea can use Suggest validators directly. Recording is capped at three minutes. The microphone stops before inference; cancel and hiding the recording page stop capture. Audio-file input is an alternative. Accepted text appends to existing question text and remains editable. Nothing automatically starts a council or saves a question.

## Options researched

| Option | Published cost / role | Decision |
|---|---|---|
| [Wispr Flow](https://docs.wisprflow.ai/articles/9559327591) | Limited free tier; US Pro list price $15/user/month or $144/year, with regional differences | A desktop dictation product. It can type into the question field; this app does not depend on its subscription or assume an embeddable API. |
| [Handy](https://github.com/cjpais/Handy) | Free, open-source offline desktop transcription | A relevant local alternative for system-wide dictation. No installation of the desktop app is required for our recorder. |
| [OpenWhispr](https://github.com/OpenWhispr/openwhispr) | Free local transcription options; optional hosted plans/BYOK have separate costs | Another likely GitHub alternative. Provider choice affects where audio is processed. |
| [Whisper.cpp](https://github.com/ggml-org/whisper.cpp) | Open-source local engine; no metered transcription fee, but uses local hardware | Selected for direct integration into this existing Node app. |

Sources accessed 10 December 2026. No claim is made that any option has universally better recognition accuracy. We have not conducted a comparative speech benchmark. Wispr pricing is a desktop subscription price, not an API quote. No hosted transcription was enabled.

## Setup on a Mac

Install the official [Homebrew package](https://formulae.brew.sh/formula/whisper.cpp):

```sh
brew install whisper.cpp
mkdir -p .local/models
curl --fail --location --output .local/models/ggml-small.bin.download https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin
mv .local/models/ggml-small.bin.download .local/models/ggml-small.bin
npm start
```

Run in the repository. The model URL comes from the upstream [download script](https://github.com/ggml-org/whisper.cpp/blob/master/models/download-ggml-model.sh). The multilingual small model is roughly 466 MiB on disk; upstream estimates about 852 MB runtime memory. Initial download requires the internet; transcription after setup stays on this Mac. The engine is MIT licensed; retain upstream notices when redistributing it. No model or binary is committed to this repository.

The current Mac has Whisper.cpp 1.9.6 and the model installed. Other machines need their own setup. Set WHISPER_BINARY and WHISPER_MODEL in the server environment or .env for alternative locations. Do not put keys or private data in these files on GitHub. Restart the server after changing environment configuration. A browser without microphone support can use an audio file or a separate dictation app.

## Data and limits

The app accepts up to 180 seconds of mono PCM audio and processes one recording at a time. Temporary audio and output are removed after success, failure or cancellation; an OS/process crash may leave temporary files. There is no cloud transmission or permanent audio library. A user-selected original file is not deleted. The transcript enters the normal private question record only when the user explicitly saves it.

Review names, numbers and meaning. Silence is rejected, but noise can still produce poor or invented text. Auto language detection is available; an explicit language can improve short-recording behavior. English generated-speech testing does not establish Hebrew, accent or microphone accuracy. Long transcripts must be shortened to the question's 4,000-character limit; they are not silently summarized.

## Suggested panels

Recommendations match the idea's topics against the built-in perspectives and custom-profile expertise. They return up to five members with explanations, or a labeled general panel when the topic is unclear. Rules cover English and a limited set of Hebrew topic words. They do not fully interpret negation, irony or specialized terminology; this is not an LLM or expert suitability assessment. Manual changes are authoritative. A recommendation makes no model call and starts no council.

Public multi-user hosting would require a separate access, consent, storage and capacity design; this release remains loopback-only.
