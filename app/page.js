import Link from 'next/link';
import { getResorts, getTopicScores } from '@/lib/data';
import { findings } from '@/lib/findings';
import ResortTable from '@/components/ResortTable';
import PageHero from '@/components/PageHero';
import Findings from '@/components/Findings';

export const revalidate = 600; // re-read Supabase at most every 10 minutes

// her example questions, each one opens the Search page with that question already run
const QUESTIONS = [
  'What resorts have the shortest lift lines?',
  'Where should I avoid skiing in Utah?',
  'Is a ski pass to Brighton worth it?',
];

export default async function Home() {
  const [resorts, scores] = await Promise.all([getResorts(), getTopicScores()]);
  const resortInfo = Object.fromEntries(resorts.map((r) => [r.name, r]));
  const totalPosts = resorts.reduce((sum, r) => sum + (r.posts ?? 0), 0);

  return (
    <>
      <PageHero title="What big ski won't tell you">
        <p className="lead">Chair lift convos to your couch surfing sessions.</p>
        <p className="intro">
          Ski passes are getting more and more expensive, so choosing the right resort is important. Take the lessons and
          advice from other skiers here, rather than on the chair lift. This data is gathered from popular ski subreddits,
          giving you the blunt perspectives the ski resorts may not highlight on their websites.
        </p>
        <p className="intro-meta">Built from {totalPosts.toLocaleString('en-US')} Reddit posts, collected December 2026.</p>
        <p className="intro-ask">Have a question? Ask it on the Search page, like:</p>
        <ul className="question-links">
          {QUESTIONS.map((q) => (
            <li key={q}><Link href={`/search?q=${encodeURIComponent(q)}`}>{q}</Link></li>
          ))}
        </ul>
      </PageHero>

      <section aria-labelledby="board-title">
        <h2 id="board-title">Every resort, by topic</h2>
        <p className="muted">These four topics come from what Reddit skiers post about most, found with LDA topic modeling.</p>
        <Findings data={findings(resorts, scores)} resortInfo={resortInfo} />
        <div className="legend">
          <span className="legend-scale">
            More negative <span className="legend-bar" aria-hidden="true" /> More positive
          </span>
          <span>A dash means fewer than 3 sentences.</span>
        </div>
        <ResortTable resorts={resorts} scores={scores} />
        <p className="table-note muted small measure">
          Blue means skiers sound positive, red means negative. Scores run from −1 to +1, so even +0.2 is clearly positive.
          Overall averages every topic sentence for the resort.
        </p>
      </section>
    </>
  );
}
