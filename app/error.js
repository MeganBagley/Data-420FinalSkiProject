'use client';

export default function Error({ error, reset }) {
  return (
    <section>
      <h1>Couldn't load the data</h1>
      <p className="lead">The site couldn't reach the database. Check that Supabase is running, then try again.</p>
      <p className="muted small">{error?.message}</p>
      <button className="primary" onClick={() => reset()}>Try again</button>
    </section>
  );
}
