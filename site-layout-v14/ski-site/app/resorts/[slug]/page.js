import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getResortBySlug, getResorts, getTopicScores, getQuotes, getSimilarResorts, verdict } from '@/lib/data';
import { MIN_SENTENCES } from '@/lib/topics';
import { stateName } from '@/lib/states';
import TopicBars from '@/components/TopicBars';
import Quote from '@/components/Quote';

export const revalidate = 3600;

// build one page per resort ahead of time
export async function generateStaticParams() {
  const resorts = await getResorts();
  return resorts.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const resort = await getResortBySlug(slug);
  return { title: resort ? `${resort.name}: what skiers say` : 'Resort not found' };
}

export default async function ResortPage({ params }) {
  const { slug } = await params;
  const resort = await getResortBySlug(slug);
  if (!resort) notFound();

  const [scores, praise, complaints, similar, allResorts] = await Promise.all([
    getTopicScores(),
    getQuotes(resort.name, 'positive'),
    getQuotes(resort.name, 'negative'),
    getSimilarResorts(resort.name),
    getResorts(),
  ]);
  const slugOf = Object.fromEntries(allResorts.map((r) => [r.name, r.slug]));
  const mine = scores[resort.name];
  const v = verdict(mine, MIN_SENTENCES);

  return (
    <>
      <Link href="/" className="crumb">All resorts</Link>

      <section className="resort-head">
        <h1>{resort.name}</h1>
        <p className="meta">{stateName(resort.state)}. {resort.posts} Reddit posts.</p>
        {v && (
          <p className="lead">
            Skiers are most positive about {v.best.short.toLowerCase()} and least positive about {v.worst.short.toLowerCase()}.
          </p>
        )}
      </section>

      <section aria-labelledby="topics-title">
        <h2 id="topics-title">By topic</h2>
        <TopicBars scores={mine} />
      </section>

      {resort.summary && (
        <section aria-labelledby="summary-title">
          <h2 id="summary-title">In short</h2>
          <p className="summary">{resort.summary}</p>
          <p className="muted small">Written by Gemini using only the Reddit quotes on this page.</p>
        </section>
      )}

      <section aria-labelledby="quotes-title">
        <h2 id="quotes-title">In their words</h2>
        <p className="muted small measure">
          The strongest sentences where both sentiment models (VADER and GoEmotions) agree. Sentences that name {resort.name} come first.
        </p>
        <div className="quote-cols">
          <div>
            <h3>Praise</h3>
            {praise.length ? praise.map((q) => <Quote key={q.id} quote={q} tone="positive" />)
              : <p className="empty-note">No sentences where both models agree this is praise.</p>}
          </div>
          <div>
            <h3>Complaints</h3>
            {complaints.length ? complaints.map((q) => <Quote key={q.id} quote={q} tone="negative" />)
              : <p className="empty-note">No sentences where both models agree this is a complaint.</p>}
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section aria-labelledby="similar-title">
          <h2 id="similar-title">Talked about like {resort.name}</h2>
          <ul className="similar">
            {similar.map((s) => (
              <li key={s.rank}>
                <Link href={`/resorts/${slugOf[s.similar_resort]}`}>{s.similar_resort}</Link>
              </li>
            ))}
          </ul>
          <p className="muted small measure">
            Reddit users describe these resorts in the most similar ways, based on sentence embeddings.{' '}
            <Link href={`/compare?r=${[resort.slug, ...similar.slice(0, 2).map((s) => slugOf[s.similar_resort])].join(',')}`}>
              Compare them side by side
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
