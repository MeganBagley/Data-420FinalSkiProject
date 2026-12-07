import { getResorts } from '@/lib/data';
import SearchView from './SearchView';
import PageHero from '@/components/PageHero';

export const metadata = { title: 'Ask where to ski' };

// ?q= comes from the home page search box, ?resort= from a resort page
export default async function SearchPage({ searchParams }) {
  const { q = '', resort = '' } = await searchParams;
  const resorts = await getResorts();
  const knownResort = resorts.some((r) => r.name === resort) ? resort : '';
  return (
    <>
      <PageHero title="Ask where to ski">
        <p className="lead">
          Ask a question and get advice on where to go, the resorts skiers mention for it, and the Reddit posts behind it.
          Search works by meaning, not exact words, so "cheap parking" also finds posts about lots filling up.
        </p>
      </PageHero>
      <SearchView resorts={resorts} initialQuery={q.slice(0, 200)} initialResort={knownResort} />
    </>
  );
}
