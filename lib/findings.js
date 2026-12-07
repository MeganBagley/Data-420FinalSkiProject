import { TOPICS, MIN_SENTENCES } from './topics';
import { overallScore } from './format';

// the few results worth seeing before reading the whole table
// (only resorts and cells with enough sentences to trust)
export function findings(resorts, scores) {
  const overall = resorts
    .map((r) => ({ name: r.name, ...(overallScore(scores[r.name]) ?? {}) }))
    .filter((r) => r.n >= MIN_SENTENCES * 3)   // an overall score should rest on a decent number of sentences
    .sort((a, b) => b.avg - a.avg);

  // each topic's average across every resort, weighted by sentences
  const topics = TOPICS.map((t) => {
    const cells = resorts.map((r) => scores[r.name]?.[t.label]).filter((c) => c && c.n >= MIN_SENTENCES);
    const n = cells.reduce((sum, c) => sum + c.n, 0);
    return { ...t, n, avg: n ? cells.reduce((sum, c) => sum + c.avg * c.n, 0) / n : null };
  }).filter((t) => t.avg != null).sort((a, b) => a.avg - b.avg);

  // the single most negative resort x topic cell
  let gripe = null;
  for (const r of resorts) {
    for (const t of TOPICS) {
      const c = scores[r.name]?.[t.label];
      if (c && c.n >= MIN_SENTENCES && (!gripe || c.avg < gripe.avg)) gripe = { resort: r.name, topic: t.label, ...c };
    }
  }

  return {
    best: overall[0] ?? null,
    worst: overall.length > 1 ? overall[overall.length - 1] : null,
    sorest: topics[0] ?? null,      // the topic skiers sound least happy about
    gripe,
  };
}
