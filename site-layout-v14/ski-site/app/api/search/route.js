import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { readFilters } from '@/lib/validate';

// POST { embedding, resort?, sentiment?, topic? } -> the 20 closest sentences
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const filters = readFilters(body);
  if (filters.error) return NextResponse.json({ error: filters.error }, { status: 400 });

  const { data, error } = await getSupabase().rpc('match_sentences', {
    query_embedding: filters.embedding,
    match_count: 30,
    filter_resort: filters.resort,
    filter_sentiment: filters.sentiment,
    filter_topic: filters.topic,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // the same sentence can come from a post cross-posted to two subreddits, so merge those
  const merged = new Map();
  for (const row of data) {
    const key = row.sentence.trim().toLowerCase();
    if (merged.has(key)) {
      const first = merged.get(key);
      first.resorts = [...new Set([...first.resorts, ...row.resorts])].sort();
    } else {
      merged.set(key, { ...row });
    }
  }
  return NextResponse.json({ results: [...merged.values()].slice(0, 20) });
}
