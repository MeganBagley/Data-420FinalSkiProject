import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getResortBySlug, getResorts } from '@/lib/data';
import { stateName } from '@/lib/states';
import PageHero from '@/components/PageHero';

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

  return (
    <>
      <PageHero title={resort.name} before={<Link href="/" className="crumb">All resorts</Link>}>
        <p className="resort-meta">{[stateName(resort.state), `${resort.posts} Reddit posts`].filter(Boolean).join('. ')}.</p>
      </PageHero>

      <section aria-labelledby="summary-title">
        <h2 id="summary-title">What skiers say</h2>
        {resort.summary ? (
          <>
            <p className="summary">{resort.summary}</p>
            <p className="muted small">Written by Gemini using only Reddit sentences about {resort.name}.</p>
          </>
        ) : (
          <p className="empty-note">There aren't enough clear opinions about {resort.name} to summarize yet.</p>
        )}
        <p>
          <Link className="button-link" href={`/search?resort=${encodeURIComponent(resort.name)}`}>
            Search what skiers said about {resort.name}
          </Link>
        </p>
      </section>
    </>
  );
}
