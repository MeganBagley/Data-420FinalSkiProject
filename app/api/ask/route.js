import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { readFilters } from '@/lib/validate';

// same model as my QA with Gemini notebook
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

// POST { question, embedding, resort? }
// 1) find the 12 Reddit sentences closest to the question (embeddings + Supabase)
// 2) have Gemini answer using only those sentences, citing them like [1]
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const question = typeof body?.question === 'string' ? body.question.trim().slice(0, 300) : '';
  if (!question) return NextResponse.json({ error: 'Type a question first.' }, { status: 400 });

  const filters = readFilters(body);
  if (filters.error) return NextResponse.json({ error: filters.error }, { status: 400 });

  const { data: sources, error } = await getSupabase().rpc('match_sentences', {
    query_embedding: filters.embedding,
    match_count: 12,
    filter_resort: filters.resort,
    filter_sentiment: null,
    filter_topic: null,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Answers are turned off because GEMINI_API_KEY is not set. The closest Reddit sentences are listed below.', sources },
      { status: 503 },
    );
  }

  const numbered = sources
    .map((s, i) => `[${i + 1}] (${s.resorts.join(', ')}) ${s.sentence}`)
    .join('\n');

  const prompt =
    'You answer questions about US ski resorts using only the Reddit sentences below.\n' +
    'Cite the sentences you use like [1] or [2][5]. Do not add facts, prices, or opinions that are not in them.\n' +
    'If the sentences do not answer the question, say that these Reddit posts do not cover it.\n' +
    'Answer in plain language, in 120 words or fewer.\n\n' +
    `Question: ${question}\n\nSentences:\n${numbered}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
  );

  if (!response.ok) {
    return NextResponse.json(
      { error: `Gemini returned an error (${response.status}). Try again in a minute.`, sources },
      { status: 502 },
    );
  }

  const result = await response.json();
  const answer = result?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return NextResponse.json({ answer, sources });
}
