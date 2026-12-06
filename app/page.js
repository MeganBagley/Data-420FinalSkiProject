import Link from 'next/link';
import { getResorts, getTopicScores } from '@/lib/data';
import { TOPICS } from '@/lib/topics';
import { stateName } from '@/lib/states';
import ScoreChip from '@/components/ScoreChip';
import PageHero from '@/components/PageHero';
import HomeSearch from '@/components/HomeSearch';

export const revalidate = 3600; // re-read Supabase at most once an hour

// one score per resort: the average over all of its topic sentences
// (each topic's average weighted by how many sentences it has)
function overall(resortScores) {
  const cells = Object.values(resortScores ?? {});
  const n = cells.reduce((sum, c) => sum + c.n, 0);
  if (n === 0) return null;
  return { avg: cells.reduce((sum, c) => sum + c.avg * c.n, 0) / n, n };
}

export default async function Home() {
  const [resorts, scores] = await Promise.all([getResorts(), getTopicScores()]);

  // group resorts by state, biggest states first
  const groups = {};
  for (const r of resorts) (groups[r.state ?? 'Other'] ??= []).push(r);
  const states = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length || a.localeCompare(b));

  return (
    <>
      <PageHero title="What big ski won't tell you">
        <p className="lead">Chair lift convos to your couch surfing sessions.</p>
        <p className="intro">
          Ski passes are getting more and more expensive, so choosing the right resort is important. Take the lessons and
          advice from other skiers here, rather than on the chair lift. This data is gathered from popular ski subreddits,
          giving you the blunt perspectives the ski resorts may not highlight on their websites. Ask any question that would
          affect your optimal ski day, like “What resorts have the shortest lift lines?” or “Where should I avoid skiing in
          Utah?” Or something as simple as “Is a ski pass to Brighton worth it?”
        </p>
        <HomeSearch />
      </PageHero>

      <section aria-labelledby="board-title">
        <h2 id="board-title">Every resort, by topic</h2>
        <div className="legend">
          <span className="legend-scale">
            More negative <span className="legend-bar" aria-hidden="true" /> More positive
          </span>
          <span>A dash means fewer than 3 sentences.</span>
        </div>
        <div className="resort-table-wrap">
          <table className="resort-table">
            <thead>
              <tr>
                <th scope="col">Resort</th>
                {TOPICS.map((t) => (
                  <th scope="col" key={t.label} title={t.about}>{t.short}</th>
                ))}
                <th scope="col" title="Average of every topic sentence for the resort">Overall</th>
                <th scope="col">Posts</th>
              </tr>
            </thead>
            <tbody>
              {states.map((state) => [
                <tr className="state-row" key={state}>
                  <td colSpan={TOPICS.length + 3}><span className="state-pill">{stateName(state)}</span></td>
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
                    <td className="cell overall">
                      <ScoreChip cell={overall(scores[r.name])} />
                    </td>
                    <td className="posts">{r.posts}</td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
        <p className="table-note muted small measure">
          Each number is the average VADER sentiment of the sentences about that topic, from −1 (negative) to +1 (positive).
          Overall averages every topic sentence for the resort.
        </p>
      </section>
    </>
  );
}
