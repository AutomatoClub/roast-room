import {listChatReports, saveChatReport} from "./lib/chat-reports.mjs";
import { personaKnowledge } from "./lib/knowledge.mjs";
import { RESEARCH_MODES } from "./lib/research.mjs";
import { voiceStatus, transcribeAudio, MAX_AUDIO_BYTES } from './lib/voice.mjs';
import { recommendValidators } from './lib/recommend.mjs';
import { listQuestions, saveQuestion, saveValidator, invalid } from "./lib/workspace.mjs";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { APP_ROOT, env } from "./lib/env.mjs";
import { loadRoster, BOARD } from "./lib/seats.mjs";
import { startCouncil, getSession, subscribe, listSaved, loadSaved, MODELS } from "./lib/council.mjs";
import { usage } from "./lib/anthropic.mjs";
import * as watch from "./lib/watch.mjs";

const PORT = process.env.PORT === undefined ? 4730 : Number(process.env.PORT);
if (!Number.isInteger(PORT) || PORT < 0 || PORT > 65535) throw new Error("PORT must be an integer from 0 to 65535");
const PUBLIC = path.join(APP_ROOT, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".json": "application/json", ".ttf": "font/ttf", ".txt": "text/plain; charset=utf-8" };

let running = null; // one council at a time (API runner)

// "viewer" (default): the room plays councils that /roast-room runs in Claude Code.
// "api": the room can also run councils itself on ANTHROPIC_API_KEY (COUNCIL_RUNNER=api in .env).
const RUNNER = (process.env.COUNCIL_RUNNER || env("COUNCIL_RUNNER") || "viewer").toLowerCase() === "api" ? "api" : "viewer";
watch.startWatching();

function send(res, code, body, type = "application/json") {
  res.writeHead(code, { "content-type": type, "cache-control": "no-store" });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
}

async function readJson(req) {
  let raw = "";
  for await (const c of req) { raw += c; if (raw.length > 2e5) throw Object.assign(new Error("Request is too large."), { status: 413 }); }
  try { return raw ? JSON.parse(raw) : {}; } catch { throw invalid("Request must be valid JSON."); }
}

async function readAudio(req) {
  if (Number(req.headers['content-length']) > MAX_AUDIO_BYTES) throw Object.assign(new Error('Recording is too large. Limit it to three minutes.'), { status: 413 });
  const chunks = []; let size = 0;
  for await (const chunk of req) { size += chunk.length; if (size > MAX_AUDIO_BYTES) throw Object.assign(new Error('Recording is too large.'), { status: 413 }); chunks.push(chunk); }
  return Buffer.concat(chunks);
}

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || '';
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return send(res, 403, { error: 'Use the local app address.' });
    const url = new URL(req.url, `http://${host}`);
    const p = url.pathname;
    if (!['GET', 'HEAD', 'POST'].includes(req.method)) return send(res, 405, { error: 'Method not allowed.' });
    if (req.method === 'POST') {
      if ((req.headers.origin && req.headers.origin !== `http://${host}`) || req.headers['sec-fetch-site'] === 'cross-site') return send(res, 403, { error: 'Open the local app to make changes.' });
      const expected = p === '/api/transcribe' ? /^audio\/wav(?:;|$)/i : /^application\/json(?:;|$)/i;
      if (!expected.test(req.headers['content-type'] || '')) return send(res, 415, { error: p === '/api/transcribe' ? 'A WAV recording is required.' : 'JSON requests are required.' });
      if (!['/api/questions', '/api/validators', '/api/council', '/api/transcribe', '/api/recommendations', '/api/chat-reports'].includes(p)) return send(res, 405, { error: 'Method not allowed.' });
    }
    if (p === '/api/chat-reports') return send(res, 200, req.method === 'POST' ? saveChatReport(await readJson(req)) : { reports:listChatReports() });
    if (p === '/api/voice' && req.method === 'GET') return send(res, 200, await voiceStatus());
    if (p === '/api/recommendations' && req.method === 'POST') return send(res, 200, recommendValidators((await readJson(req)).prompt, loadRoster()));
    if (p === '/api/transcribe' && req.method === 'POST') {
      const controller = new AbortController();
      const abort = () => controller.abort();
      req.once('aborted', abort); res.once('close', abort);
      try { return send(res, 200, await transcribeAudio(await readAudio(req), url.searchParams.get('language') || 'auto', controller.signal)); }
      finally { req.off('aborted', abort); res.off('close', abort); }
    }
    if (p === '/api/questions') {
      if (req.method === 'POST') return send(res, 200, { question: saveQuestion(await readJson(req), loadRoster()) });
      return send(res, 200, { questions: listQuestions().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) });
    }
    if (p === '/api/validators' && req.method === 'POST') {
      if (running && getSession(running)?.status === 'running') return send(res, 409, { error: 'Wait for the current API council to finish before changing profiles.' });
      const validator = saveValidator(await readJson(req), loadRoster());
      loadRoster();
      return send(res, 200, { validator });
    }
    if (p.startsWith('/api/knowledge/') && req.method === 'GET') {
      const key = decodeURIComponent(p.slice('/api/knowledge/'.length));
      const seat = loadRoster().find(s => s.key === key);
      return seat ? send(res, 200, personaKnowledge(seat)) : send(res, 404, { error: 'Validator not found.' });
    }
    if (p === "/api/seats") {
      // portraits: which of the four mouth shapes exist for each seat (a seat with none gets a drawn bust)
      const frame = (key, sh) => ["webp", "png", "jpg"].map((x) => `${key}-${sh}.${x}`).find((f) => fs.existsSync(path.join(PUBLIC, "portraits", f)));
      const seats = loadRoster().map((s) => ({ ...s, portraits: Object.fromEntries(["base", "open", "mid", "blink"].map((sh) => [sh, frame(s.key, sh)]).filter(([, f]) => f).map(([sh, f]) => [sh, `/portraits/${f}`])) }));
      return send(res, 200, { seats, board: BOARD, models: MODELS, runner: RUNNER, hasKey: Boolean(env("ANTHROPIC_API_KEY")) });
    }
    if (p === "/api/usage") return send(res, 200, usage);
    if (p === "/api/council" && req.method === "POST") {
      if (RUNNER !== "api") return send(res, 403, { error: "This room is a viewer. Prepare a question and run $validators in Codex." });
      if (running && getSession(running)?.status === "running") return send(res, 409, { error: "A council is already in session. Wait for its verdict." });
      if (!env("ANTHROPIC_API_KEY")) return send(res, 503, { error: "The API runner needs an ANTHROPIC_API_KEY." });
      let input = await readJson(req);
      if (input.questionId) {
        const saved = listQuestions().find(q => q.id === input.questionId);
        if (!saved) throw invalid('Saved question not found.');
        input = { ...saved, questionId: saved.id };
      }
      const { prompt, mode, seats, questionId } = input;
      if (!RESEARCH_MODES.includes(input.researchMode ?? 'none')) throw invalid('Invalid research mode.');
      if (input.researchMode && input.researchMode !== 'none') return send(res, 409, { error: 'External research runs through Prepare in Codex. This API runner has no browsing tools; select no external research only if you intend an unresearched API council.' });
      if (typeof prompt !== 'string' || prompt.trim().length < 10 || prompt.length > 4000) return send(res, 400, { error: "Give the council a real decision (at least a sentence)." });
      const s = startCouncil(prompt.trim().slice(0, 4000), mode === "quick" ? "quick" : "full", { seats, questionId });
      running = s.id;
      return send(res, 200, { id: s.id });
    }
    if (p.startsWith("/api/stream/")) {
      const id = decodeURIComponent(p.split("/").pop());
      const s = getSession(id) || watch.getLive(id);
      if (!s) return send(res, 404, { error: "no such session" });
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
      res.write(": connected\n\n");
      const ping = setInterval(() => res.write(": ping\n\n"), 15000);
      res.on("close", () => clearInterval(ping));
      return subscribe(s, res);
    }
    if (p === "/api/sessions") {
      const all = [...listSaved(), ...watch.listLive()].sort((a, b) => (a.id < b.id ? 1 : -1));
      const apiRunning = running && getSession(running)?.status === "running" ? running : null;
      return send(res, 200, { sessions: all, running: apiRunning, live: watch.runningId() });
    }
    if (p.startsWith("/api/sessions/")) {
      const id = decodeURIComponent(p.split("/").pop());
      const x = watch.getLive(id);
      const j = loadSaved(id) || (x && { id, title: x.title, mode: x.mode, status: x.status, events: x.events });
      return j ? send(res, 200, j) : send(res, 404, { error: "not found" });
    }
    // static
    const file = path.normalize(path.join(PUBLIC, p === "/" ? "index.html" : p));
    if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, "Not found", "text/plain");
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    send(res, e.status || 500, { error: e.status ? e.message : "The local server could not complete this request." });
    if (!e.status) console.error(e);
  }
});

server.listen(PORT, "127.0.0.1", () => console.log(`The Boardroom on http://localhost:${server.address().port} (${RUNNER === "api" ? "viewer + API runner" : "viewer: run $validators in Codex or /roast-room in Claude Code"})`));
