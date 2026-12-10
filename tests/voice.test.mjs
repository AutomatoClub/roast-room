import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { encodeWav } from '../app/public/audio-wav.js';
import { inspectWav, MAX_AUDIO_BYTES } from '../app/lib/voice.mjs';
import { recommendValidators } from '../app/lib/recommend.mjs';
import { loadRoster } from '../app/lib/seats.mjs';
import { REPO_ROOT } from '../app/lib/env.mjs';

const recording = () => Buffer.from(encodeWav(Float32Array.from({ length: 48000 }, (_, i) => Math.sin(i / 12) * 0.1), 48000));
test('recorded WAV preserves duration and rejects silence, malformed headers and excessive audio', () => {
  const wav = recording(); assert.equal(inspectWav(wav).seconds, 1);
  assert.throws(() => inspectWav(Buffer.from(encodeWav(new Float32Array(16000), 16000))), /silent/);
  const broken = Buffer.from(wav); broken.writeUInt32LE(44100, 24);
  assert.throws(() => inspectWav(broken), /Unsupported/);
  const short = Buffer.from(encodeWav(new Float32Array(8000), 16000));
  assert.throws(() => inspectWav(short), /too short/);
  assert.throws(() => inspectWav(Buffer.alloc(MAX_AUDIO_BYTES + 1)), /three minutes/);
});

test('panel suggestions reflect topic, custom expertise and uncertainty without changing the catalog', () => {
  const catalog = loadRoster(); const before = JSON.stringify(catalog);
  const school = recommendValidators('A homeschooling application for parents to plan curriculum and learning.', catalog);
  assert.ok(recommendValidators('I want to create a homeschooling guide.', catalog).seats.includes('sinek'));
  assert.ok(school.seats.includes('sinek')); assert.ok(school.seats.includes('graham'));
  const finance = recommendValidators('Should we raise equity funding or borrow debt to extend our runway?', catalog);
  assert.ok(finance.seats.includes('buffett')); assert.notDeepEqual(school.seats, finance.seats);
  const custom = { key: 'custom-fixture', name: 'Education specialist', custom: true, pillar: 'Homeschooling curriculum', question: 'Does learning help parents?', perspective: 'Education and curriculum planning' };
  assert.ok(recommendValidators('Homeschooling curriculum and learning for parents needs better planning.', [...catalog, custom]).seats.includes(custom.key));
  assert.equal(recommendValidators('Could this work in practice for us?', catalog).fallback, true);
  assert.throws(() => recommendValidators('short', catalog), /sentence/);
  assert.throws(() => recommendValidators('x'.repeat(4001), catalog), /4,000/);
  assert.equal(JSON.stringify(catalog), before);
  assert.equal(new Set(school.seats).size, school.seats.length);
});

test('voice HTTP boundaries, local subprocess output and temporary audio cleanup', { timeout: 15000 }, async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'validators-voice-http-'));
  const executable = path.join(temp, 'fake-whisper'), model = path.join(temp, 'model.bin');
  await fs.writeFile(model, 'offline fixture');
  await fs.writeFile(executable, `#!${process.execPath}\nconst fs=require('node:fs');const a=process.argv; const output=a[a.indexOf('-of')+1];fs.writeFileSync(output+'.txt','A homeschooling app for parents to plan learning.');`, { mode: 0o700 });
  const child = spawn(process.execPath, ['app/server.mjs'], { cwd: REPO_ROOT, env: { ...process.env, PORT: '0', COUNCIL_RUNNER: 'viewer', VALIDATORS_DATA_DIR: path.join(temp, 'data'), WHISPER_BINARY: executable, WHISPER_MODEL: model, TMPDIR: temp }, stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(async () => { child.kill(); await fs.rm(temp, { recursive: true, force: true }); });
  const port = await new Promise((resolve, reject) => {
    let output = ''; child.stdout.on('data', data => { output += data; const m = output.match(/localhost:(\d+)/); if (m) resolve(m[1]); }); child.once('error', reject); child.once('exit', code => reject(new Error('Server exited: ' + code)));
  });
  const base = `http://127.0.0.1:${port}`;
  assert.equal((await (await fetch(base + '/api/voice')).json()).ready, true);
  const send = (suffix = '', extra = {}) => fetch(base + '/api/transcribe' + suffix, { method: 'POST', headers: { 'content-type': 'audio/wav', ...extra }, body: recording() });
  assert.equal((await send('', { origin: 'https://other.example' })).status, 403);
  assert.equal((await send('', { 'content-type': 'application/json' })).status, 415);
  assert.equal((await send('?language=not-a-language')).status, 400);
  const response = await send('?language=en'); assert.equal(response.status, 200); assert.match((await response.json()).text, /homeschooling/);
  assert.equal((await fs.readdir(temp)).some(n => n.startsWith('validators-voice-')), false);
  const suggested = await fetch(base + '/api/recommendations', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: 'A homeschooling app for parents and learning.' }) });
  assert.equal(suggested.status, 200); assert.ok((await suggested.json()).seats.includes('sinek'));
  assert.equal((await (await fetch(base + '/api/questions')).json()).questions.length, 0);
  assert.equal((await (await fetch(base + '/api/usage')).json()).calls, 0);
});
