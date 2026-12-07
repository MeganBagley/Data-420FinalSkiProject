'use client';

import PageHero from '@/components/PageHero';

export default function Error({ error, reset }) {
  return (
    <>
      <PageHero small title="Couldn't load the data">
        <p className="lead">The site couldn't reach the database. Check that Supabase is running, then try again.</p>
      </PageHero>
      <p className="muted small">{error?.message}</p>
      <button className="primary" onClick={() => reset()}>Try again</button>
    </>
  );
}
