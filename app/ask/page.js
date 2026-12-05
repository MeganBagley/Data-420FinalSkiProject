import { getResorts } from '@/lib/data';
import AskView from './AskView';

export const revalidate = 3600;
export const metadata = { title: 'Ask Reddit skiers' };

export default async function AskPage() {
  const resorts = await getResorts();
  return (
    <>
      <section className="hero">
        <h1>Ask Reddit skiers</h1>
        <p className="lead">
          Ask a question and get an answer built only from what Reddit users wrote, with links to the sentences it used.
        </p>
      </section>
      <AskView resorts={resorts} />
    </>
  );
}
