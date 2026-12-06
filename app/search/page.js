import { getResorts } from '@/lib/data';
import SearchView from './SearchView';
import PageHero from '@/components/PageHero';

export const metadata = { title: 'Search what skiers said' };

// ?q= comes from the home page search box, ?resort= from a resort page
export default async function SearchPage({ searchParams }) {
  const { q = '', resort = '' } = await searchParams;
  const resorts = await getResorts();
  const knownResort = resorts.some((r) => r.name === resort) ? resort : '';
  return (
    <>
      <PageHero title="Search what skiers said">
        <p className="lead">
          Search by meaning, not exact words, so "cheap parking" also finds sentences about lots filling up or costing too much.
        </p>
      </PageHero>
      <SearchView resorts={resorts} initialQuery={q.slice(0, 200)} initialResort={knownResort} />
    </>
  );
}
