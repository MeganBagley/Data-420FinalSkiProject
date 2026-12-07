import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { readFilters } from '@/lib/validate';
import { canonicalTopic } from '@/lib/topics';
import { rankResorts } from '@/lib/rank';

// same model as my QA with Gemini notebook
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

// POST { query, embedding, resort?, sentiment?, topic? }
// 1) find the Reddit sentences closest to the search (same search as the results list)
// 2) rank the resorts they're about (lib/rank.js), with each resort's closest quotes
// 3) have Gemini turn that evidence into advice on where to go, using only those quotes
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const query = typeof body?.query === 'string' ? body.query.trim().slice(0, 200) : '';
  if (!query) return NextResponse.json({ error: 'Type a search first.' }, { status: 400 });

  const filters = readFilters(body);
  if (filters.error) return NextResponse.json({ error: filters.error }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'The overview is off because GEMINI_API_KEY is not set in Vercel.' }, { status: 503 });
  }

  const { data, error } = await getSupabase().rpc('match_sentences', {
    query_embedding: filters.embedding,
    match_count: filters.topic ? 300 : 150,
    filter_resort: filters.resort,
    filter_sentiment: filters.sentiment,
    filter_topic: null,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = data
    .map((row) => ({ ...row, topic_label: canonicalTopic(row.topic_label) }))
    .filter((row) => !filters.topic || row.topic_label === filters.topic);
  const ranking = rankResorts(rows, 6);
  if (!ranking.length) return NextResponse.json({ overview: '' });

  // the evidence Gemini sees: each resort, its score on this subject, and its closest quotes
  const evidence = ranking
    .map((r) => `${r.resort} (${r.mentions} matching sentences, tone ${r.score > 0 ? '+' : ''}${r.score}):\n` +
      r.quotes.map((q) => `  - ${q.sentence}`).join('\n'))
    .join('\n\n');

  const prompt =
    'You help a skier decide where to go, using only what Reddit skiers said in the quotes below.\n' +
    'Tone runs from -1 (negative) to +1 (positive) and shows how skiers sound about this subject at each resort.\n' +
    'Answer the search directly: name the 1 to 3 resorts that look best for it and say why, using what the quotes say.\n' +
    'If any resort sounds like one to avoid for this, name it and say why.\n' +
    'If the quotes only partly answer the search, still give the most useful guidance they support, then say in one short clause what they do not cover.\n' +
    'Do not add facts, prices, or opinions that are not in the quotes. Do not start with "Based on".\n' +
    'Write 2 to 4 plain sentences, under 90 words, with no headings or bullet points.\n\n' +
    `Search: ${query}\n\nResorts and quotes:\n${evidence}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
  ).catch(() => null);

  if (!response || !response.ok) {
    const busy = response?.status === 429;
    return NextResponse.json(
      { error: busy ? 'Gemini is busy right now. Try the search again in a minute.' : 'Gemini could not write an overview this time.' },
      { status: 502 },
    );
  }

  const result = await response.json();
  const overview = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
  return NextResponse.json({ overview });
}
