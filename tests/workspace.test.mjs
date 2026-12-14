import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'validators-test-'));
process.env.VALIDATORS_DATA_DIR = dataDir;
const { saveValidator, saveQuestion, listQuestions, chooseSeats, validateSeats } = await import('../app/lib/workspace.mjs');
const { loadRoster, systemFor, checkQuotes } = await import('../app/lib/seats.mjs');
const { resolveQuestion } = await import('../app/scripts/question.mjs');
const { REPO_ROOT, SESSIONS_DIR } = await import('../app/lib/env.mjs');
const { validateSession } = await import('../app/scripts/validate-session.mjs');
const { getLive } = await import('../app/lib/watch.mjs');
after(() => fs.rmSync(dataDir, { recursive: true, force: true }));
const profile = name => ({ name, pillar: 'Education and learning', question: 'Does this help a child learn independently?', perspective: 'Patient, evidence-seeking and attentive to family constraints.', principles: 'Observe, test and adapt.', knowledge: 'User-provided notes only.', sources: ['https://example.com/research'], color: '#55d6be' });
const question = (title, seats) => ({ title, prompt: 'Should we test a small learning workshop before building a platform?', seats, mode: 'quick' });

test('custom profiles persist, update in place and resolve safely into a council', () => {
  const created = saveValidator(profile('Learning guide'), loadRoster());
  const catalog = loadRoster();
  assert.ok(catalog.some(s => s.key === created.key));
  const saved = saveQuestion(question('Learning pilot', ['sinek', created.key]), catalog);
  const resolved = resolveQuestion(saved.id);
  assert.deepEqual(resolved.question.seats, ['sinek', created.key]);
  assert.equal(resolved.validators[1].perspective, created.perspective);
  assert.match(resolved.validators[0].agentPath, /council-sinek/);
  const system = systemFor(created.key)[0].text;
  assert.ok(system.includes(created.perspective));
  assert.match(system, /NOT been fetched or verified/);
  assert.equal(checkQuotes(created.key, '"User provided notes do not prove a real quotation" (S001)')[0].verified, false);
  const updated = saveValidator({ ...created, name: 'Learning guide updated', perspective: 'Careful and focused on teacher feedback from pilots.' }, catalog);
  loadRoster();
  assert.equal(updated.key, created.key);
  assert.equal(updated.short, created.short, 'old round headings retain their identity');
  assert.ok(systemFor(created.key)[0].text.includes(updated.perspective));
  const fromAnotherProcess = JSON.parse(execFileSync(process.execPath, ['app/scripts/question.mjs', saved.id], { cwd: REPO_ROOT, env: process.env, encoding: 'utf8' }));
  assert.equal(fromAnotherProcess.validators[1].name, updated.name);
});

test('question panels remain separate across edits and invalid panels cannot be saved', () => {
  const catalog = loadRoster();
  const a = saveQuestion({ ...question('Leadership decision', ['sinek', 'buffett']), researchMode: 'deep' }, catalog);
  const b = saveQuestion(question('Marketing decision', ['garyvee', 'hormozi']), catalog);
  assert.equal(saveQuestion(a, catalog).updatedAt, a.updatedAt, 'unchanged save preserves the exported brief revision');
  assert.notEqual(saveQuestion({ ...a, title: 'Changed decision' }, catalog).updatedAt, a.updatedAt);
  saveQuestion({ ...a, seats: ['sinek'], title: 'Leadership revised' }, catalog);
  assert.deepEqual(listQuestions().find(q => q.id === b.id).seats, ['garyvee', 'hormozi']);
  assert.deepEqual(resolveQuestion(a.id).question.seats, ['sinek']);
  assert.equal(resolveQuestion(a.id).question.researchMode, 'deep');
  assert.equal(resolveQuestion(b.id).question.researchMode, 'focused');
  assert.throws(() => saveQuestion({ ...a, researchMode: 'fake' }, catalog), /research/);
  for (const seats of [[], ['missing'], ['sinek','sinek'], catalog.slice(0, 10).map(s => s.key)]) {
    assert.throws(() => saveQuestion(question('Invalid panel', seats), catalog), /1–9/);
  }
  assert.throws(() => validateSeats('sinek', catalog), /1–9/);
  assert.throws(() => saveQuestion({ ...a, prompt: 123 }, catalog), /Question/);
  assert.throws(() => resolveQuestion('../../.env'), /saved question ID/);
});

test('explicit panels override automatic and quick-mode seat suggestions', () => {
  const board = loadRoster().slice(0, 9).map(s => s.key);
  for (const mode of ['full', 'quick']) for (const manual of [board, ['sinek']]) {
    assert.deepEqual(chooseSeats({ manual, board, picked: ['bezos'], quick: ['bezos'], mode, auto: true }), manual);
  }
});

test('custom profile validation blocks unsafe links, duplicate identities and bundled profile edits', () => {
  const catalog = loadRoster();
  for (const sources of [['file:///etc/passwd'], ['javascript:alert(1)'], ['https://user:secret@example.com'], [null]]) {
    assert.throws(() => saveValidator({ ...profile('Unsafe profile'), sources }, catalog), /HTTP or HTTPS/);
  }
  assert.throws(() => saveValidator(profile('Simon Sinek'), catalog), /already exists/);
  assert.throws(() => saveValidator({ ...profile('Other'), key: 'sinek' }, catalog), /custom validators/);
  assert.throws(() => saveValidator({ ...profile('Oversized'), knowledge: 'a'.repeat(16001) }, catalog), /Reference notes/);
});

test('a file-based council with a custom validator validates and replays', t => {
  const custom = saveValidator(profile('Risk examiner'), loadRoster()); loadRoster();
  const id = `test-custom-${Date.now()}`; const dir = path.join(SESSIONS_DIR, id);
  fs.cpSync(path.join(SESSIONS_DIR, '2026-10-09-example-take-the-seed'), dir, { recursive: true });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (/\.(json|md)$/.test(name)) fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('Warren Buffett', custom.name).replaceAll('Buffett', custom.short).replaceAll('buffett', custom.key));
  }
  assert.deepEqual(validateSession(dir), []);
  const live = getLive(id);
  assert.equal(live.status, 'done');
  assert.equal(live.events.filter(e => e.type === 'seat_done' && e.seat === custom.key).length, 3);
});

async function server(t) {
  const child = spawn(process.execPath, ['app/server.mjs'], { cwd: REPO_ROOT, env: { ...process.env, PORT: '0', COUNCIL_RUNNER: 'viewer' }, stdio: ['ignore','pipe','pipe'] });
  t.after(() => child.kill());
  const port = await new Promise((resolve, reject) => {
    let output = '', err = '';
    child.stdout.on('data', d => { output += d; const m = output.match(/localhost:(\d+)/); if (m) resolve(m[1]); });
    child.stderr.on('data', d => { err += d; }); child.on('error', reject); child.on('exit', c => reject(new Error(`${c}: ${err}`)));
  });
  return `http://127.0.0.1:${port}`;
}
test('HTTP saves and reloads panels while rejecting cross-site and malformed writes', { timeout: 15000 }, async t => {
  const base = await server(t);
  const post = (route, body, extra = {}) => fetch(base + route, { method: 'POST', headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(body) });
  let response = await post('/api/validators', profile('HTTP guide'), { origin: 'https://unrelated.example' });
  assert.equal(response.status, 403);
  assert.equal((await fetch(base + '/api/questions', { method: 'POST', body: 'x' })).status, 415);
  assert.equal((await fetch(base + '/api/questions', { method: 'POST', headers: {'content-type':'application/json'}, body: '{broken' })).status, 400);
  response = await post('/api/validators', profile('HTTP guide'), { origin: base });
  assert.equal(response.status, 200);
  const custom = (await response.json()).validator;
  assert.ok((await (await fetch(base + '/api/seats')).json()).seats.some(s => s.key === custom.key));
  response = await post('/api/questions', question('HTTP question', [custom.key, 'sinek']));
  assert.equal(response.status, 200);
  const saved = (await response.json()).question;
  const restartedBase = await server(t);
  const savedAfterRestart = (await (await fetch(restartedBase + '/api/questions')).json()).questions.find(q => q.id === saved.id);
  assert.deepEqual(savedAfterRestart.seats, [custom.key, 'sinek']);
  assert.equal((await post('/api/council', { questionId: saved.id })).status, 403);
  assert.equal((await post('/api/questions', question('Bad seat', ['nope']))).status, 400);
  assert.equal((await fetch(base + '/.local/questions.json')).status, 404);
  assert.equal((await fetch(base + '/brand/validators-symbol.svg')).status, 200);
  const knowledge = await (await fetch(base + '/api/knowledge/sinek')).json();
  assert.equal(knowledge.files.length, 8);
  assert.equal(knowledge.sourceCount, 17);
  assert.equal((await fetch(base + '/api/knowledge/no-such-key')).status, 404);
});
