import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './env.mjs';
export const RESEARCH_MODES = ['none', 'focused', 'deep'];
const lenses = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'config/research-lenses.json'), 'utf8'));
export const researchLens = seat => lenses[seat.key] || {
  focus: seat.pillar,
  investigate: [seat.question, 'What current primary evidence supports or contradicts the main assumption?', 'What small real-world test would resolve the remaining uncertainty?'],
  preferredSources: ['Original evidence relevant to this decision', 'Official documentation and published terms'],
  boundary: 'Custom reference notes and links are unverified starting points; distinguish supplied facts, external findings and the simulation’s judgment.',
};
export const safeSourceUrl = value => {
  try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password; } catch { return false; }
};
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
/** Structural checks only. These cannot establish that a source was read or supports a claim. */
export function researchErrors(report, seats, mode) {
  const errors = [];
  if (!report || typeof report !== 'object') return ['research.json: a research report is required'];
  if (!['focused', 'deep'].includes(report.mode) || report.mode !== mode) errors.push('research.json: mode must match council researchMode');
  if (!['complete', 'partial', 'unavailable'].includes(report.status)) errors.push('research.json: invalid status');
  if (!date(report.checkedAt)) errors.push('research.json: checkedAt must be YYYY-MM-DD');
  const sources = Array.isArray(report.sources) ? report.sources : [];
  if (!Array.isArray(report.sources) || sources.length > 100) errors.push('research.json: sources must be an array of at most 100 records');
  const ids = sources.map(s => s?.id);
  if (new Set(ids).size !== ids.length) errors.push('research.json: duplicate source IDs');
  for (const s of sources) {
    if (!/^E\d{3}$/.test(s?.id || '') || !nonempty(s?.title) || !safeSourceUrl(s?.url) || !date(s?.accessedAt) || !['primary', 'secondary'].includes(s?.kind) || !(s?.publishedAt === null || date(s?.publishedAt))) errors.push('research.json: each source needs E###, title, safe URL, kind, accessedAt and publishedAt (date or null)');
  }
  const reports = Array.isArray(report.reports) ? report.reports : [];
  if (reports.length !== seats.length || new Set(reports.map(r => r?.seat)).size !== seats.length || reports.some(r => !seats.includes(r?.seat))) errors.push('research.json: require exactly one report per selected validator');
  for (const r of reports) {
    const prefix = `research.json, ${r?.seat || 'unknown'}: `;
    if (!['researched', 'no_relevant_evidence', 'unavailable'].includes(r?.status)) errors.push(prefix + 'invalid research status');
    for (const field of ['question', 'answer', 'counterevidence', 'nextTest']) if (!nonempty(r?.[field])) errors.push(prefix + field + ' is required');
    if (!Array.isArray(r?.unknowns) || r.unknowns.some(x => !nonempty(x))) errors.push(prefix + 'unknowns must be an array of text');
    const findings = Array.isArray(r?.findings) ? r.findings : [];
    if (!Array.isArray(r?.findings) || findings.length > 12) errors.push(prefix + 'findings must be an array of at most 12 records');
    for (const f of findings) {
      if (!nonempty(f?.claim) || !['fact', 'inference', 'assumption', 'provided'].includes(f?.kind)) errors.push(prefix + 'each finding needs a claim and kind');
      if (!Array.isArray(f?.sourceIds) || f.sourceIds.some(id => !ids.includes(id)) || (f.kind === 'fact' && !f.sourceIds.length)) errors.push(prefix + 'external facts need existing evidence IDs');
    }
    if (r?.status === 'researched' && !findings.some(f => f?.sourceIds?.length)) errors.push(prefix + 'researched requires cited evidence');
    if (r?.status === 'unavailable' && findings.some(f => f?.kind === 'fact')) errors.push(prefix + 'unavailable cannot claim researched facts');
  }
  if (report.status === 'complete' && reports.some(r => r?.status !== 'researched')) errors.push('research.json: complete requires researched evidence for every selected validator');
  if (report.status === 'unavailable' && (sources.length || reports.some(r => r?.status !== 'unavailable'))) errors.push('research.json: unavailable must not claim external sources or completed research');
  return errors;
}
