import fs from 'node:fs';
import path from 'node:path';
import { BRAINS_DIR, AGENTS_DIR } from './env.mjs';
import { researchLens } from './research.mjs';
const files = ['_hot.md','frameworks.md','principles.md','positions.md','voice.md','stories.md','books.md','sources.md'];
export function personaKnowledge(seat) {
  if (seat.custom) return { custom: true, lens: researchLens(seat), note: 'User-provided profile; references have not been independently verified.', files: [] };
  const content = files.map(name => ({ name, content: fs.readFileSync(path.join(BRAINS_DIR, seat.slug, name), 'utf8') }));
  return {
    custom: false, lens: researchLens(seat), files: content,
    agent: fs.readFileSync(path.join(AGENTS_DIR, `council-${seat.key}.md`), 'utf8'),
    wordCount: content.reduce((n, f) => n + f.content.trim().split(/\s+/).length, 0),
    sourceCount: new Set(content.find(f => f.name === 'sources.md').content.match(/\bS\d{3}\b/g) || []).size,
    note: 'These are condensed notes and a source index, not the full original corpus. Source counts are inventory counts, not a verification or quality score.',
  };
}
