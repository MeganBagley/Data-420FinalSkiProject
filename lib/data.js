import { getSupabase } from './supabase';
import { TOPICS, canonicalTopic } from './topics';

// all reads from Supabase live here, so the pages stay simple

export async function getResorts() {
  const { data, error } = await getSupabase()
    .from('resorts')
    .select('name, slug, state, posts, summary')
    .order('name');
  if (error) throw new Error(error.message);
  return data;
}

export async function getResortBySlug(slug) {
  const { data, error } = await getSupabase()
    .from('resorts')
    .select('name, slug, state, posts, summary')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

// { 'Alta': { 'Skis, Gear & Terrain': { avg, n }, ... }, ... }
export async function getTopicScores() {
  const { data, error } = await getSupabase()
    .from('resort_topic_scores')
    .select('resort, topic_label, avg_compound, n');
  if (error) throw new Error(error.message);

  const byResort = {};
  for (const row of data) {
    byResort[row.resort] ??= {};
    byResort[row.resort][canonicalTopic(row.topic_label)] = { avg: row.avg_compound, n: row.n };
  }
  return byResort;
}

// strongest quotes where VADER and GoEmotions agree, same rule as top_quotes() in the notebook:
// readable length, sentences that name the resort first, then the strongest score
export async function getQuotes(resort, label, count = 4) {
  const { data, error } = await getSupabase()
    .from('resort_sentences')
    .select('id, sentence, provider, post_date, compound, topic_label, named')
    .eq('resort', resort)
    .eq('vader_label', label)
    .eq('emotion_sentiment', label)
    .gte('len', 30)
    .lte('len', 300)
    .order('named', { ascending: false })
    .order('compound', { ascending: label === 'negative' })
    .limit(count * 3);
  if (error) throw new Error(error.message);

  const seen = new Set();
  return data
    .filter((q) => !q.sentence.startsWith('\\>'))      // leftover Reddit quote markers
    .filter((q) => !seen.has(q.sentence) && seen.add(q.sentence))
    .slice(0, count);
}

export async function getSimilarResorts(resort) {
  const { data, error } = await getSupabase()
    .from('similar_resorts')
    .select('similar_resort, score, rank')
    .eq('resort', resort)
    .order('rank');
  if (error) throw new Error(error.message);
  return data;
}

// the topic with the best and worst average (only topics with enough sentences)
export function verdict(scores, minN) {
  const ranked = TOPICS
    .map((t) => ({ ...t, ...(scores?.[t.label] ?? {}) }))
    .filter((t) => t.n >= minN)
    .sort((a, b) => b.avg - a.avg);
  if (ranked.length < 2) return null;
  return { best: ranked[0], worst: ranked[ranked.length - 1] };
}
