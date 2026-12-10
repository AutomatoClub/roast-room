import fs from 'node:fs/promises';
import { constants, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { env, REPO_ROOT } from './env.mjs';

export const MAX_SECONDS = 180;
export const MAX_AUDIO_BYTES = 44 + 16000 * 2 * MAX_SECONDS;
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const languages = new Set(['auto', 'en', 'he', 'el', 'ru', 'es', 'fr', 'de', 'ar']);
let active = false;
function config() {
  const found = (process.env.PATH || '').split(path.delimiter).map(p => path.join(p, 'whisper-cli')).find(existsSync);
  return {
    binary: env('WHISPER_BINARY') || found || '/opt/homebrew/bin/whisper-cli',
    model: env('WHISPER_MODEL') || path.join(REPO_ROOT, '.local/models/ggml-small.bin'),
  };
}
export async function voiceStatus() {
  const { binary, model } = config();
  let ready = true;
  try { await fs.access(binary, constants.X_OK); await fs.access(model, constants.R_OK); }
  catch { ready = false; }
  return { ready, provider: 'local-whisper', maxSeconds: MAX_SECONDS, languages: [...languages],
    message: ready ? 'Transcribed on this Mac. No subscription or cloud upload.' : 'Local transcription needs Whisper.cpp and a model. See Voice setup in the README. You can still type or use a desktop dictation app.' };
}

// Accept only the canonical PCM WAV emitted by our recorder, not arbitrary media or paths.
export function inspectWav(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 44 || buffer.length > MAX_AUDIO_BYTES) throw fail('Record between one second and three minutes.', 413);
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE' ||
      buffer.toString('ascii', 12, 16) !== 'fmt ' || buffer.readUInt32LE(16) !== 16 ||
      buffer.readUInt16LE(20) !== 1 || buffer.readUInt16LE(22) !== 1 ||
      buffer.readUInt32LE(24) !== 16000 || buffer.readUInt32LE(28) !== 32000 ||
      buffer.readUInt16LE(32) !== 2 || buffer.readUInt16LE(34) !== 16 ||
      buffer.toString('ascii', 36, 40) !== 'data' || buffer.readUInt32LE(40) !== buffer.length - 44 ||
      buffer.readUInt32LE(4) !== buffer.length - 8 || (buffer.length - 44) % 2) throw fail('Unsupported recording. Please record again in this app.');
  const samples = (buffer.length - 44) / 2;
  if (samples < 16000) throw fail('The recording is too short. Speak for at least one second.');
  let energy = 0;
  for (let i = 44; i < buffer.length; i += 2) energy += (buffer.readInt16LE(i) / 32768) ** 2;
  if (Math.sqrt(energy / samples) < 0.0005) throw fail('The recording was silent. Check your microphone and try again.');
  return { seconds: samples / 16000 };
}

export async function transcribeAudio(buffer, language = 'auto', signal) {
  if (!languages.has(language)) throw fail('Unsupported transcription language.');
  const { seconds } = inspectWav(buffer);
  if (active) throw fail('Another recording is being transcribed. Try again shortly.', 409);
  if (!(await voiceStatus()).ready) throw fail('Local transcription is not configured. See Voice setup in the README.', 503);
  if (signal?.aborted) throw fail('Transcription cancelled.', 499);
  // Recheck after the asynchronous setup probe so concurrent requests cannot both enter.
  if (active) throw fail('Another recording is being transcribed. Try again shortly.', 409);
  active = true;
  let dir;
  try {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), 'validators-voice-'));
    const audio = path.join(dir, 'input.wav'), output = path.join(dir, 'transcript');
    await fs.writeFile(audio, buffer, { mode: 0o600 });
    const { binary, model } = config();
    await new Promise((resolve, reject) => {
      execFile(binary, ['-m', model, '-f', audio, '-l', language, '-otxt', '-of', output, '-nt', '-np'],
        { timeout: 180000, maxBuffer: 1024 * 1024, signal, killSignal: 'SIGKILL' }, error => {
          if (error) reject(fail(signal?.aborted ? 'Transcription cancelled.' : error.killed ? 'Transcription took too long. Try a shorter recording.' : 'Local transcription failed. Check the model setup or try a shorter recording.', signal?.aborted ? 499 : 502));
          else resolve();
        });
    });
    const text = (await fs.readFile(output + '.txt', 'utf8')).trim();
    if (!text || /^\s*\[(?:blank_audio|silence|music)\]\s*$/i.test(text)) throw fail('No clear speech was detected. Please try again.');
    if (text.length > 12000) throw fail('The transcript is too long. Record a shorter idea.');
    return { text, seconds: Math.round(seconds), provider: 'local-whisper' };
  } finally {
    try { if (dir) await fs.rm(dir, { recursive: true, force: true }); }
    finally { active = false; }
  }
}
