// turn the sentences that match a search into a ranking of resorts
// 1) keep the sentences that are clearly about the search (close to the best match)
// 2) group them by the resort NER credited them to
// 3) score each resort by how positive skiers sound about THIS subject there
//    (each sentence weighted by how closely it matches the search)

const MIN_MENTIONS = 2;      // one sentence isn't enough to judge a resort
const RELATIVE_CUTOFF = 0.15; // keep sentences within 0.15 similarity of the best match...
const MIN_SIMILARITY = 0.4;   // ...and at least this close, so loosely related sentences don't count
const FALLBACK = 15;          // if almost nothing is that close, use the 15 closest sentences
const PRIOR = 1;            // pulls resorts with few mentions toward neutral, so 1 glowing sentence can't win

export function rankResorts(rows, limit = 8) {
  if (!rows.length) return [];
  const best = Math.max(...rows.map((r) => r.similarity ?? 0));
  const cutoff = Math.max(MIN_SIMILARITY, best - RELATIVE_CUTOFF);
  let relevant = rows.filter((r) => (r.similarity ?? 0) >= cutoff);
  if (relevant.length < 5) relevant = rows.slice(0, FALLBACK);   // rows arrive closest first

  const byResort = new Map();
  for (const row of relevant) {
    for (const resort of row.resorts ?? []) {
      if (!byResort.has(resort)) byResort.set(resort, []);
      byResort.get(resort).push(row);
    }
  }

  const ranked = [];
  for (const [resort, sents] of byResort) {
    if (sents.length < MIN_MENTIONS) continue;
    const weight = sents.reduce((sum, s) => sum + s.similarity, 0);
    const weighted = sents.reduce((sum, s) => sum + s.similarity * (s.compound ?? 0), 0);
    const score = weighted / (weight + PRIOR);
    // quotes: the closest matches first, so they're about the search
    const quotes = [...sents].sort((a, b) => b.similarity - a.similarity).slice(0, 3);
    ranked.push({
      resort,
      mentions: sents.length,
      score: Math.round(score * 100) / 100,
      relevance: weight,
      quotes: quotes.map((q) => ({ sentence: q.sentence, compound: q.compound, post_url: q.post_url })),
    });
  }

  // the resorts skiers talk about most for this search, then best-sounding first
  return ranked
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, limit)
    .sort((a, b) => b.score - a.score);
}
