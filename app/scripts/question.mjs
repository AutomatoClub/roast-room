import { researchLens } from "../lib/research.mjs";
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listQuestions, validateSeats } from '../lib/workspace.mjs';
import { loadRoster } from '../lib/seats.mjs';
export function resolveQuestion(id) {
  if (!/^q-[0-9a-f-]{36}$/.test(id || '')) throw new Error('Provide a saved question ID from the app.');
  const question = listQuestions().find(q => q.id === id);
  if (!question) throw new Error('Saved question not found in this local workspace.');
  const catalog = loadRoster();
  validateSeats(question.seats, catalog);
  return {
    question: { ...question, researchMode: question.researchMode ?? "focused" },
    researchProtocol: ".claude/skills/roast-room/references/research.md",
    validators: question.seats.map(key => {
      const s = catalog.find(s => s.key === key);
      return s.custom ? { ...s, researchLens: researchLens(s) } : { ...s, researchLens: researchLens(s), agentPath: `.claude/agents/council-${key}.md`, brainPath: `.claude/skills/roast-room/brains/${s.slug}` };
    }),
  };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  try { console.log(JSON.stringify(resolveQuestion(process.argv[2]), null, 2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
