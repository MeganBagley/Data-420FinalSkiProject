'use client';

import { useEffect, useState } from 'react';
import { embed } from '@/lib/embed';
import Filters from '@/components/Filters';
import ResultItem from '@/components/ResultItem';
import ResortRanking from '@/components/ResortRanking';

const EXAMPLES = ['cheap parking', 'long lift lines', 'deep powder days', 'employee housing', 'good for beginners'];

export default function SearchView({ resorts, initialQuery = '', initialResort = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState({ resort: initialResort, sentiment: '', topic: '' });
  const [status, setStatus] = useState({ text: '', error: false });
  const [results, setResults] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [busy, setBusy] = useState(false);
  const resortInfo = Object.fromEntries(resorts.map((r) => [r.name, r]));   // for the hover cards
  const [overview, setOverview] = useState({ text: '', loading: false, error: '' });

  async function run(text) {
    const q = text.trim();
    if (!q) return;
    setBusy(true);
    setStatus({ text: 'Loading the search model. The first search takes a few seconds.', error: false });
    try {
      // 1) turn the query into an embedding in the browser
      const embedding = await embed(q);
      setStatus({ text: 'Searching…', error: false });
      // start the Gemini overview at the same time (it fills in when ready)
      loadOverview(q, embedding);
      // 2) ask Supabase for the closest sentences
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ embedding, ...filters }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.results);
      setRanking(data.ranking ?? []);
      setStatus({
        text: data.ranking?.length
          ? `${data.ranking.length} resorts skiers mention for "${q}"`
          : `${data.results.length} posts closest in meaning to "${q}"`,
        error: false,
      });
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

  // ask the server for a short Gemini overview of the closest sentences
  async function loadOverview(q, embedding) {
    setOverview({ text: '', loading: true, error: '' });
    try {
      const res = await fetch('/api/overview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, embedding, ...filters }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOverview({ text: data.overview, loading: false, error: '' });
    } catch (err) {
      setOverview({ text: '', loading: false, error: err.message });
    }
  }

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

      {(overview.loading || overview.text || overview.error) && results && results.length > 0 && (
        <div className="overview" aria-live="polite">
          <h2 className="overview-title">Where to go</h2>
          {overview.loading && <p className="muted">Gemini is reading what skiers said…</p>}
          {overview.text && <p>{overview.text}</p>}
          {overview.error && <p className="muted small">{overview.error}</p>}
          <p className="muted small">Written by Gemini from the Reddit quotes below. Check them before relying on it.</p>
        </div>
      )}

      {results && results.length === 0 && (
        <p className="empty-note">No sentences match those filters. Try "All resorts" or "Any" sentiment.</p>
      )}
      {results && results.length > 0 && <ResortRanking ranking={ranking} resortInfo={resortInfo} />}

      {results && results.length > 0 && (
        <>
          <h2 className="posts-title">The Reddit posts behind this</h2>
          {/* the 3 closest results, then the rest in a drop-down */}
          <ul className="results">
            {results.slice(0, 3).map((r) => <ResultItem key={r.id} item={r} resortInfo={resortInfo} />)}
          </ul>
          {results.length > 3 && (
            <details className="more-results" key={status.text}>
              <summary>Show {results.length - 3} more results</summary>
              <ul className="results">
                {results.slice(3).map((r) => <ResultItem key={r.id} item={r} resortInfo={resortInfo} />)}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}
