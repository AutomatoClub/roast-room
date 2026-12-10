import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { SESSIONS_DIR, REPO_ROOT } from "../app/lib/env.mjs";
import { parseCard, cardErrors, loadRoster } from "../app/lib/seats.mjs";
import { optionScores, finalNumbers, save } from "../app/lib/council.mjs";
import { getLive } from "../app/lib/watch.mjs";
import { validateSession } from "../app/scripts/validate-session.mjs";

const sample = "2026-10-09-example-take-the-seed";
const sampleDir = path.join(SESSIONS_DIR, sample);
function fixture(t) {
  const name = `test-${randomUUID()}`;
  const dir = path.join(SESSIONS_DIR, name);
  fs.cpSync(sampleDir, dir, { recursive: true });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return { name, dir };
}

test("the shipped file-based council validates and replays all rounds", () => {
  assert.deepEqual(validateSession(sampleDir), []);
  const live = getLive(sample);
  assert.equal(live.status, "done");
  assert.equal(live.events.filter((e) => e.type === "seat_done").length, 21);
  const verdict = live.events.find((e) => e.type === "verdict").verdict;
  assert.equal(verdict.recommended, "B");
  assert.equal(verdict.votes.amend, 7);
  assert.equal(verdict.scores.B.score, 7.3);
});

test("missing scores cannot inflate a weighted average", () => {
  const st = structuredClone(getLive(sample).st);
  delete st.cards[3].buffett.parsed.optionScores.B;
  assert.equal(optionScores(st, 3).B.score, null);
  assert.throws(() => finalNumbers(st), /buffett: missing\/invalid option score B/);
});

test("a missing vote cannot become an endorsement", () => {
  const st = structuredClone(getLive(sample).st);
  st.cards[3].graham.parsed.vote = "";
  assert.throws(() => finalNumbers(st), /graham: missing\/invalid vote/);
});

test("out-of-range card values fail validation", () => {
  const card = parseCard("STANCE: YES\nOPTION SCORES: A 99 · B 8\nPILLAR SCORE: -2/10\nCONFIDENCE: 9/5\nRUIN RISK: none", ["A", "B"]);
  assert.deepEqual(cardErrors(card, ["A", "B"], 1), ["missing/invalid option score A", "missing/invalid pillar score", "missing/invalid confidence"]);
});

test("blank score numerators cannot become maximum scores", () => {
  const parsed = parseCard("VOTE: Endorse\nOPTION SCORES: A 8 · B 7\nFINAL SCORE: /10\nFINAL PILLAR SCORE: /10\nCONFIDENCE: /5", ["A", "B"]);
  assert.equal(parsed.finalScore, null);
  assert.equal(parsed.pillar, null);
  assert.equal(parsed.confidence, null);
  assert.ok(cardErrors(parsed, ["A", "B"], 3).includes("missing/invalid final score"));
});

test("only complete vote values are accepted, including pipe-separated cards", () => {
  for (const vote of ["I cannot endorse this", "Endorse with am", "Endorse | Dissent"]) {
    assert.equal(parseCard(`VOTE: ${vote}`, []).vote, "");
  }
  assert.equal(parseCard("VOTE: Dissent | FINAL SCORE: 2/10", []).vote, "dissent");
  assert.equal(parseCard("VOTE: Endorse with amendment", []).vote, "amend");
});

test("an early verdict cannot finish a partial round; repaired cards resume", (t) => {
  const { dir, name } = fixture(t);
  const round = fs.readFileSync(path.join(dir, "round-1.md"), "utf8");
  fs.writeFileSync(path.join(dir, "round-1.md"), round.replace(/OPTION SCORES:/, "INCOMPLETE SCORES:"));
  const live = getLive(name);
  assert.equal(live.status, "running");
  assert.equal(live.events.some((e) => e.type === "verdict"), false);
  assert.ok(validateSession(dir).some((e) => e.includes("option score")));
  fs.writeFileSync(path.join(dir, "round-1.md"), round);
  assert.equal(getLive(name).status, "done");
  assert.equal(live.events.filter((e) => e.type === "seat_done").length, 21);
});

test("full mode requires ratification; quick mode can skip it", (t) => {
  const { dir, name } = fixture(t);
  fs.rmSync(path.join(dir, "draft.json"));
  fs.rmSync(path.join(dir, "round-3.md"));
  assert.equal(getLive(name).status, "running");
  assert.ok(validateSession(dir).some((e) => e.startsWith("round-3.md")));
  const quick = fixture(t);
  for (const file of ["draft.json", "round-3.md"]) fs.rmSync(path.join(quick.dir, file));
  const c = JSON.parse(fs.readFileSync(path.join(quick.dir, "council.json")));
  c.mode = "quick";
  fs.writeFileSync(path.join(quick.dir, "council.json"), JSON.stringify(c));
  assert.deepEqual(validateSession(quick.dir), []);
  const live = getLive(quick.name);
  assert.equal(live.status, "done");
  assert.equal(live.events.find((e) => e.type === "verdict").verdict.votes, null);
});

test("stale sessions resume when their incomplete files are repaired", (t) => {
  const { dir, name } = fixture(t);
  const round = fs.readFileSync(path.join(dir, "round-1.md"), "utf8");
  fs.writeFileSync(path.join(dir, "round-1.md"), round.replace(/OPTION SCORES:/, "INCOMPLETE SCORES:"));
  const old = new Date(Date.now() - 4 * 60 * 60 * 1000);
  for (const file of fs.readdirSync(dir)) fs.utimesSync(path.join(dir, file), old, old);
  assert.equal(getLive(name).status, "stopped");
  fs.writeFileSync(path.join(dir, "round-1.md"), round);
  assert.equal(getLive(name).status, "done");
});

test("saving repeated decisions does not overwrite prior sessions", (t) => {
  const a = { id: `test-${randomUUID()}`, prompt: "Same title", mode: "quick", status: "done", events: [] };
  const b = { ...a, id: `test-${randomUUID()}` };
  save(a); save(b);
  t.after(() => { for (const s of [a, b]) fs.rmSync(s.dir, { recursive: true, force: true }); });
  assert.notEqual(a.dir, b.dir);
  assert.equal(JSON.parse(fs.readFileSync(path.join(a.dir, "events.json"))).id, a.id);
});

test("loopback viewer serves examples and rejects API execution without a key", { timeout: 15000 }, async (t) => {
  const child = spawn(process.execPath, ["app/server.mjs"], { cwd: REPO_ROOT, env: { ...process.env, PORT: "0", COUNCIL_RUNNER: "viewer", ANTHROPIC_API_KEY: "" }, stdio: ["ignore", "pipe", "pipe"] });
  t.after(() => child.kill());
  const port = await new Promise((resolve, reject) => {
    let output = "", stderr = "";
    child.stderr.on("data", (d) => { stderr += d; });
    child.stdout.on("data", (d) => { output += d; const m = output.match(/localhost:(\d+)/); if (m) resolve(m[1]); });
    child.on("error", reject);
    child.on("exit", (code) => reject(new Error(`Server exited ${code}: ${stderr}`)));
  });
  const base = `http://127.0.0.1:${port}`;
  const seats = await (await fetch(`${base}/api/seats`)).json();
  assert.equal(seats.runner, "viewer");
  assert.equal(seats.seats.length, loadRoster().length);
  assert.equal((await fetch(`${base}/api/council`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt: "Do not run a real council" }) })).status, 403);
  const sessions = await (await fetch(`${base}/api/sessions`)).json();
  assert.equal(sessions.sessions.filter((s) => s.id.includes("example")).length >= 1, true);
  const replay = await (await fetch(`${base}/api/sessions/${sample}`)).json();
  assert.equal(replay.status, "done");
  const reader = (await fetch(`${base}/api/stream/${sample}`)).body.getReader();
  let stream = "";
  while (!stream.includes('"type":"end"')) {
    const { value, done } = await reader.read();
    if (done) break;
    stream += new TextDecoder().decode(value);
  }
  await reader.cancel();
  assert.ok(stream.includes('"type":"verdict"'));
  assert.ok(stream.includes('"type":"end"'));
  assert.equal((await fetch(`${base}/api/sessions/missing-session`)).status, 404);
  assert.equal((await fetch(`${base}/.env`)).status, 404);
  const html = await (await fetch(base)).text();
  assert.ok(html.includes("The Validators"));
  assert.equal(html.includes("fonts.googleapis.com"), false);
  assert.equal((await fetch(`${base}/brand/fonts/Montserrat-Regular.ttf`)).status, 200);
});
