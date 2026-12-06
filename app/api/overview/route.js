import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { readFilters } from '@/lib/validate';

// same model as my QA with Gemini notebook
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

// POST { query, embedding, resort?, sentiment?, topic? }
// 1) find the 15 Reddit sentences closest to the search (same search as the results list)
// 2) have Gemini write a short overview using only those sentences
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

  const { data: sentences, error } = await getSupabase().rpc('match_sentences', {
    query_embedding: filters.embedding,
    match_count: 15,
    filter_resort: filters.resort,
    filter_sentiment: filters.sentiment,
    filter_topic: null,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!sentences.length) return NextResponse.json({ overview: '' });

  const list = sentences.map((s) => `- (${s.resorts.join(', ')}) ${s.sentence}`).join('\n');
  const prompt =
    'You summarize what Reddit skiers said, using only the sentences below.\n' +
    'Name the resorts the sentences are about. Do not add facts, prices, or opinions that are not in them.\n' +
    'If the sentences do not really answer the search, say that the Reddit posts here do not cover it well.\n' +
    'Write 2 to 4 plain sentences, under 90 words, with no headings or bullet points.\n\n' +
    `Search: ${query}\n\nSentences:\n${list}`;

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
