import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { readFilters } from '@/lib/validate';
import { canonicalTopic } from '@/lib/topics';
import { rankResorts } from '@/lib/rank';

const MAX_POSTS = 20;

// POST { embedding, resort?, sentiment?, topic? } -> a ranking of resorts + the 20 posts with the closest sentences
// 1) find the sentences closest in meaning to the search
// 2) rank the resorts those sentences are about (lib/rank.js)
// 3) group the sentences by the Reddit post they came from (best match first)
// 4) load those posts' full text
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const filters = readFilters(body);
  if (filters.error) return NextResponse.json({ error: filters.error }, { status: 400 });

  const supabase = getSupabase();
  const { data, error } = await supabase.rpc('match_sentences', {
    query_embedding: filters.embedding,
    match_count: filters.topic ? 300 : 150,   // fetch extra, since several sentences can come from one post
    filter_resort: filters.resort,
    filter_sentiment: filters.sentiment,
    filter_topic: null,                       // topic is filtered below, so any stored topic name works
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = data
    .map((row) => ({ ...row, topic_label: canonicalTopic(row.topic_label) }))
    .filter((row) => !filters.topic || row.topic_label === filters.topic);

  const ranking = rankResorts(rows);

  // group matching sentences by post, keeping the order of each post's best match
  const posts = new Map();
  for (const row of rows) {
    const key = row.post_id ?? `sentence-${row.id}`;   // older data without post ids: one result per sentence
    if (!posts.has(key)) {
      if (posts.size >= MAX_POSTS) continue;
      posts.set(key, { ...row, matches: [], resorts: [] });
    }
    const post = posts.get(key);
    post.matches.push(row.sentence);
    post.resorts = [...new Set([...post.resorts, ...row.resorts])].sort();
  }

  // load the full text of those posts
  const ids = [...posts.values()].map((p) => p.post_id).filter((id) => id != null);
  let fullText = {};
  if (ids.length) {
    const { data: postRows, error: postError } = await supabase.from('posts').select('id, text').in('id', ids);
    if (!postError) fullText = Object.fromEntries(postRows.map((p) => [p.id, p.text]));
  }

  const results = [...posts.values()].map((p) => ({
    id: p.post_id ?? p.id,
    text: fullText[p.post_id] ?? p.sentence,   // fall back to the sentence if the post isn't stored
    matches: p.matches.slice(0, 3),
    resorts: p.resorts,
    topic_label: p.topic_label,
    compound: p.compound,
    provider: p.provider,
    post_date: p.post_date,
    post_url: p.post_url,
  }));

  return NextResponse.json({ ranking, results });
}
