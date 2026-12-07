import Link from 'next/link';
import { getResorts, getTopicScores } from '@/lib/data';
import { TOPICS } from '@/lib/topics';
import { stateName } from '@/lib/states';
import ScoreChip from '@/components/ScoreChip';

export const revalidate = 3600; // re-read Supabase at most once an hour

export default async function Home() {
  const [resorts, scores] = await Promise.all([getResorts(), getTopicScores()]);

  // group resorts by state, biggest states first (like a trail board grouped by area)
  const groups = {};
  for (const r of resorts) (groups[r.state] ??= []).push(r);
  const states = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length || a.localeCompare(b));

  return (
    <>
      <section className="hero">
        <h1>What skiers actually say about {resorts.length} US resorts</h1>
        <p className="lead">
          Sentiment from Reddit posts, split by what people were talking about. Pick a resort to read the quotes behind its scores.
        </p>
      </section>

      <section aria-labelledby="board-title">
        <h2 id="board-title" className="visually-hidden">All resorts</h2>
        <div className="board">
          <table>
            <thead>
              <tr>
                <th scope="col">Resort</th>
                {TOPICS.map((t) => (
                  <th scope="col" key={t.label} title={t.about}>{t.short}</th>
                ))}
                <th scope="col">Posts</th>
              </tr>
            </thead>
            <tbody>
              {states.map((state) => [
                <tr className="state-row" key={state}>
                  <td colSpan={TOPICS.length + 2}>{stateName(state)}</td>
                </tr>,
                ...groups[state].map((r) => (
                  <tr key={r.slug}>
                    <td>
                      <Link className="resort-link" href={`/resorts/${r.slug}`}>{r.name}</Link>
                    </td>
                    {TOPICS.map((t) => (
                      <td className="cell" key={t.label}>
                        <ScoreChip cell={scores[r.name]?.[t.label]} />
                      </td>
                    ))}
                    <td className="posts">{r.posts}</td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
        <p className="board-legend muted small measure">
          Each number is the average VADER sentiment of the sentences about that topic, from −1 (negative) to +1 (positive).
          Blue leans positive and red leans negative. A dash means fewer than 3 sentences.{' '}
          <Link href="/about">How the scores are made</Link>
        </p>
      </section>
    </>
  );
}
