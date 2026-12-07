import { getResorts } from '@/lib/data';
import SearchView from './SearchView';

export const revalidate = 3600;
export const metadata = { title: 'Search what skiers said' };

export default async function SearchPage() {
  const resorts = await getResorts();
  return (
    <>
      <section className="hero">
        <h1>Search what skiers said</h1>
        <p className="lead">
          Search by meaning, not exact words, so "cheap parking" also finds sentences about lots filling up or costing too much.
        </p>
      </section>
      <SearchView resorts={resorts} />
    </>
  );
}
