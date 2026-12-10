import fs from 'node:fs';
import path from 'node:path';
import { researchErrors } from '../lib/research.mjs';
const dir = process.argv[2];
try {
  if (!dir) throw new Error('Usage: node app/scripts/validate-research.mjs <session-folder>');
  const setup = JSON.parse(fs.readFileSync(path.join(dir, 'council.json'), 'utf8'));
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'research.json'), 'utf8'));
  const errors = researchErrors(report, setup.seats, setup.researchMode);
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('Research structure valid. Source accuracy and claim support still require inspection.');
} catch (e) { console.error(e.message); process.exitCode = 1; }
