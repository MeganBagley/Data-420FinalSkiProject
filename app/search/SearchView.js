'use client';

import { useEffect, useState } from 'react';
import { embed } from '@/lib/embed';
import Filters from '@/components/Filters';
import ResultItem from '@/components/ResultItem';

const EXAMPLES = ['cheap parking', 'long lift lines', 'deep powder days', 'employee housing', 'good for beginners'];

export default function SearchView({ resorts, initialQuery = '', initialResort = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState({ resort: initialResort, sentiment: '', topic: '' });
  const [status, setStatus] = useState({ text: '', error: false });
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(text) {
    const q = text.trim();
    if (!q) return;
    setBusy(true);
    setStatus({ text: 'Loading the search model. The first search takes a few seconds.', error: false });
    try {
      // 1) turn the query into an embedding in the browser
      const embedding = await embed(q);
      setStatus({ text: 'Searching…', error: false });
      // 2) ask Supabase for the closest sentences
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ embedding, ...filters }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.results);
      setStatus({ text: `${data.results.length} sentences closest in meaning to "${q}"`, error: false });
    } catch (err) {
      setStatus({ text: `Search didn't work: ${err.message}. Check your connection and try again.`, error: true });
    } finally {
      setBusy(false);
    }
  }

  // run the search right away when the page was opened from the home page search box
  useEffect(() => {
    if (initialQuery) run(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section>
      <form className="query-form" onSubmit={(e) => { e.preventDefault(); run(query); }}>
        <div className="query-row">
          <label htmlFor="q" className="visually-hidden">Search</label>
          <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="What do you want to know about?" />
          <button className="primary" type="submit" disabled={busy}>Search</button>
        </div>
        <Filters resorts={resorts} value={filters} onChange={setFilters} />
        <div className="examples">
          <span className="muted">Try:</span>
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" disabled={busy} onClick={() => { setQuery(ex); run(ex); }}>{ex}</button>
          ))}
        </div>
      </form>

      <p className={`status ${status.error ? 'error' : ''}`} role="status">{status.text}</p>

      {results && results.length === 0 && (
        <p className="empty-note">No sentences match those filters. Try "All resorts" or "Any" sentiment.</p>
      )}
      {results && results.length > 0 && (
        <ul className="results">
          {results.map((r) => <ResultItem key={r.id} item={r} />)}
        </ul>
      )}
    </section>
  );
}
