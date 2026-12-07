import { getResorts, getTopicScores } from '@/lib/data';
import ResortTable from '@/components/ResortTable';
import PageHero from '@/components/PageHero';
import HomeSearch from '@/components/HomeSearch';

export const revalidate = 600; // re-read Supabase at most every 10 minutes

export default async function Home() {
  const [resorts, scores] = await Promise.all([getResorts(), getTopicScores()]);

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
        <p className="muted">Topics are determined based on the main topics Reddit users post data and experiences on.</p>
        <div className="legend">
          <span className="legend-scale">
            More negative <span className="legend-bar" aria-hidden="true" /> More positive
          </span>
          <span>A dash means fewer than 3 sentences.</span>
        </div>
        <ResortTable resorts={resorts} scores={scores} />
        <p className="table-note muted small measure">
          Each number is the average VADER sentiment of the sentences about that topic, from −1 (negative) to +1 (positive).
          Overall averages every topic sentence for the resort.
        </p>
      </section>
    </>
  );
}
