// Transparent local topic matching. No model call, profiling or claim of certainty.
const topics = [
  { words: ['homeschool', 'homeschooling', 'home schooling', 'education', 'curriculum', 'learning', 'school', 'parent', 'family', 'חינוך', 'למידה', 'הורים'], seats: ['graham', 'sinek', 'blakely'], reason: 'Learning or family needs: demand, trust and user experience.' },
  { words: ['ai', 'artificial intelligence', 'automation', 'software', 'api', 'integration', 'technical', 'transcription', 'בינה מלאכותית', 'אוטומציה', 'תוכנה'], seats: ['musk', 'naval', 'graham'], reason: 'Technology: feasibility, scalable delivery and user value.' },
  { words: ['pricing', 'price', 'offer', 'sales', 'sell', 'revenue', 'subscription', 'conversion', 'תמחור', 'מחיר', 'מכירות'], seats: ['hormozi', 'buffett', 'graham'], reason: 'Commercial model: offer, economics and customer demand.' },
  { words: ['funding', 'fundraising', 'investor', 'equity', 'grant', 'cash', 'budget', 'debt', 'runway', 'מימון', 'תקציב', 'משקיע'], seats: ['buffett', 'graham', 'bezos'], reason: 'Capital: downside, growth choices and reversibility.' },
  { words: ['marketing', 'audience', 'social media', 'content', 'distribution', 'brand', 'acquisition cost', 'שיווק', 'מותג'], seats: ['garyvee', 'hormozi', 'blakely'], reason: 'Distribution: audience, offer and customer experience.' },
  { words: ['hiring', 'hire', 'employee', 'team', 'leadership', 'culture', 'trust', 'manager', 'צוות', 'עובד', 'מנהיגות'], seats: ['leila', 'sinek', 'martell'], reason: 'People: responsibilities, trust and founder capacity.' },
  { words: ['operations', 'workflow', 'scale', 'scaling', 'process', 'delivery', 'deadline', 'handoff', 'תפעול', 'תהליך'], seats: ['wickman', 'martell', 'bezos'], reason: 'Execution: dependencies, capacity and strategic tradeoffs.' },
  { words: ['buy a business', 'acquire', 'acquisition', 'business for sale', 'franchise', 'buy versus build', 'רכישת עסק'], seats: ['sanchez', 'buffett', 'wickman'], reason: 'Build or buy: diligence, cash exposure and operations.' },
  { words: ['product', 'prototype', 'mvp', 'startup', 'app', 'application', 'platform', 'idea', 'מוצר', 'אפליקציה', 'רעיון'], seats: ['graham', 'blakely'], reason: 'Product idea: a real user problem and a testable experience.' },
];
const normalize = text => String(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const contains = (text, phrase) => (` ${text} `).includes(` ${normalize(phrase)} `) || (normalize(phrase).length > 5 && text.split(' ').some(t => t === normalize(phrase) + 's'));
const stop = new Set('about after again all also and are before can could for from have help into more most need new not our should some that the their them then there these they this want what when where which who will with would your'.split(' '));
export function recommendValidators(prompt, catalog) {
  if (typeof prompt !== 'string' || prompt.trim().length < 10 || prompt.length > 4000) throw Object.assign(new Error('Describe the idea in at least a sentence, up to 4,000 characters.'), { status: 400 });
  const normalized = normalize(prompt), words = new Set(normalized.split(' ').filter(x => x.length > 3 && !stop.has(x)));
  const scores = new Map(catalog.map(s => [s.key, { key: s.key, name: s.name, score: 0, reasons: [] }]));
  for (const topic of topics) {
    const matches = topic.words.filter(w => contains(normalized, w));
    if (!matches.length) continue;
    topic.seats.forEach((key, index) => {
      const item = scores.get(key); if (!item) return;
      item.score += (3 - Math.min(index, 2)) * (1 + Math.min(matches.length - 1, 2) * 0.3);
      item.reasons.push(topic.reason);
    });
  }
  for (const seat of catalog.filter(s => s.custom)) {
    const terms = new Set(normalize([seat.pillar, seat.question, seat.perspective].join(' ')).split(' ').filter(t => t.length > 3 && !stop.has(t)));
    const matches = [...words].filter(w => terms.has(w));
    if (matches.length) { const item = scores.get(seat.key); item.score = Math.min(7, 2 + matches.length); item.reasons = ['Your custom expertise matches: ' + matches.slice(0, 4).join(', ') + '.']; }
  }
  const ranked = [...scores.values()].filter(x => x.score > 0).sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
  const fallback = !ranked.length;
  const selected = fallback ? ['graham', 'bezos', 'buffett'].filter(k => scores.has(k)).map(k => ({ ...scores.get(k), reasons: ['General starting panel: user need, strategic choice and downside.'] })) : ranked.slice(0, 5);
  return { seats: selected.map(x => x.key), recommendations: selected.map(({ key, name, reasons }) => ({ key, name, reason: (catalog.find(s => s.key === key)?.pillar || 'Relevant perspective') + '. ' + reasons[0] })), method: 'local-topic-match', fallback,
    note: fallback ? 'The topic is unclear. This is a general starting panel; adjust it to your question.' : 'Suggested from the topics in your idea and your custom profiles. Review the reasons and adjust the panel.' };
}
