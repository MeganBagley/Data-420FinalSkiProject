import { SENTIMENTS, TOPICS } from './topics';

// checks the body sent to the API routes, so bad input never reaches Supabase or Gemini
export function readFilters(body) {
  const embedding = body?.embedding;
  if (!Array.isArray(embedding) || embedding.length !== 384 || !embedding.every(Number.isFinite)) {
    return { error: 'The search embedding is missing or the wrong size.' };
  }
  // an empty choice ("All resorts") means no filter, so send null, not ""
  const resort = typeof body.resort === 'string' && body.resort.trim() && body.resort.length < 60 ? body.resort : null;
  const sentiment = SENTIMENTS.includes(body.sentiment) ? body.sentiment : null;
  const topic = TOPICS.some((t) => t.label === body.topic) ? body.topic : null;
  return { embedding, resort, sentiment, topic };
}
