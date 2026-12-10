import { researchErrors, RESEARCH_MODES } from "../lib/research.mjs";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { byKey, parseCard, cardErrors } from "../lib/seats.mjs";
import { splitCards } from "../lib/watch.mjs";

/** Validate a file-based council without starting a server or calling an AI provider. */
export function validateSession(dir, through) {
  const errors = [];
  const read = (name, json = false) => {
    try { const text = fs.readFileSync(path.join(dir, name), "utf8"); return json ? JSON.parse(text) : text; }
    catch { errors.push(`${name}: missing or invalid ${json ? "JSON" : "file"}`); return null; }
  };
  const c = read("council.json", true);
  if (!c) return errors;
  if (!["full", "quick"].includes(c.mode)) errors.push("council.json: mode must be full or quick");
  if (!c.title || !c.decision) errors.push("council.json: title and decision are required");
  const seats = Array.isArray(c.seats) ? c.seats : [];
  if (!seats.length || seats.length > 9 || new Set(seats).size !== seats.length) errors.push("council.json: require 1–9 unique seats");
  for (const seat of seats) {
    if (!byKey[seat]) errors.push(`council.json: unknown seat ${seat}`);
    const w = c.weights?.[seat]?.weight;
    if (!Number.isInteger(w) || w < 1 || w > 3) errors.push(`council.json: ${seat} needs an integer weight from 1 to 3`);
  }
  if (c.researchMode && !RESEARCH_MODES.includes(c.researchMode)) errors.push('council.json: invalid researchMode');
  if (['focused', 'deep'].includes(c.researchMode)) {
    const research = read('research.json', true);
    if (research) errors.push(...researchErrors(research, seats, c.researchMode));
  }
  const options = Array.isArray(c.options) ? c.options : [];
  const ids = options.map((o) => o?.id);
  if (ids.length < 2 || ids.length > 4 || new Set(ids).size !== ids.length || options.some((o) => !/^[A-D]$/.test(o?.id) || !o.label)) errors.push("council.json: require 2–4 unique labeled options A–D");
  const hasDraft = fs.existsSync(path.join(dir, "draft.json"));
  const last = through ?? (c.mode === "full" || hasDraft ? 3 : 2);
  if (![1, 2, 3].includes(last)) return [...errors, "--through must be 1, 2 or 3"];
  read("brief.md");
  for (let round = 1; round <= last; round++) {
    const md = read(`round-${round}.md`);
    if (!md) continue;
    const cards = splitCards(md);
    for (const seat of seats) {
      const matches = cards.filter((x) => x.key === seat);
      if (matches.length !== 1) { errors.push(`round-${round}.md: expected one card for ${seat}, got ${matches.length}`); continue; }
      for (const error of cardErrors(parseCard(matches[0].text, ids), ids, round)) errors.push(`round-${round}.md, ${seat}: ${error}`);
    }
    for (const card of cards) if (!seats.includes(card.key)) errors.push(`round-${round}.md: unseated advisor ${card.key}`);
  }
  if (last >= 2) {
    const cruxes = read("cruxes.json", true);
    if (cruxes && !Array.isArray(cruxes.cruxes)) errors.push("cruxes.json: cruxes must be an array");
  }
  if (last === 3) {
    const d = read("draft.json", true);
    if (d && (!ids.includes(d.option) || !d.recommendation)) errors.push("draft.json: require a known option and recommendation");
  }
  if (through === undefined) {
    read("verdict.md");
    const v = read("verdict.json", true);
    // Older examples omit recommended; the viewer computes it from the scores.
    if (v && ((v.recommended !== undefined && !ids.includes(v.recommended)) || !v.call || !["GO", "GO WITH CONDITIONS", "RESHAPE", "WAIT", "DON'T DO IT"].includes(v.label))) errors.push("verdict.json: require a valid call, label and option (if supplied)");
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [dir, flag, value] = process.argv.slice(2);
  if (!dir || (flag && flag !== "--through") || (flag && !/^[123]$/.test(value || ""))) {
    console.error("Usage: npm run validate:session -- sessions/<folder> [--through 1|2|3]");
    process.exitCode = 2;
  } else {
    const errors = validateSession(path.resolve(dir), flag ? Number(value) : undefined);
    if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
    else console.log(`Session valid${flag ? ` through round ${value}` : ""}. No AI calls made.`);
  }
}
