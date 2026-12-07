'use client';

import { useState } from 'react';
import { embed } from '@/lib/embed';
import Filters from '@/components/Filters';
import ResultItem from '@/components/ResultItem';

const EXAMPLES = [
  'Is Alta worth it for an intermediate skier?',
  'Where are the lift lines the worst?',
  'What is it like working a season at Big Sky?',
];

// turn "[2][5]" in Gemini's answer into links that jump to those sources
function Answer({ text }) {
  const parts = text.split(/(\[\d+\])/g);
  return (
    <p className="answer">
      {parts.map((part, i) => {
        const m = part.match(/^\[(\d+)\]$/);
        return m ? <sup key={i}><a href={`#source-${m[1]}`}>{m[1]}</a></sup> : <span key={i}>{part}</span>;
      })}
    </p>
  );
}

export default function AskView({ resorts }) {
  const [question, setQuestion] = useState('');
  const [filters, setFilters] = useState({ resort: '' });
  const [status, setStatus] = useState({ text: '', error: false });
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState([]);
  const [busy, setBusy] = useState(false);

  async function ask(text) {
    const q = text.trim();
    if (!q) return;
    setBusy(true);
    setAnswer('');
    setSources([]);
    setStatus({ text: 'Finding the most relevant Reddit sentences…', error: false });
    try {
      const embedding = await embed(q);
      setStatus({ text: 'Writing an answer from those sentences…', error: false });
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, embedding, resort: filters.resort }),
      });
      const data = await res.json();
      setSources(data.sources ?? []);
      if (!res.ok) throw new Error(data.error);
      setAnswer(data.answer);
      setStatus({ text: '', error: false });
    } catch (err) {
      setStatus({ text: err.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <form className="query-form" onSubmit={(e) => { e.preventDefault(); ask(question); }}>
        <div className="query-row">
          <label htmlFor="question" className="visually-hidden">Question</label>
          <input id="question" type="text" maxLength={300} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about lines, snow, passes, jobs…" />
          <button className="primary" type="submit" disabled={busy}>Ask</button>
        </div>
        <Filters resorts={resorts} value={filters} onChange={setFilters} show={['resort']} />
        <div className="examples">
          <span className="muted">Try:</span>
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" disabled={busy} onClick={() => { setQuestion(ex); ask(ex); }}>{ex}</button>
          ))}
        </div>
      </form>

      <p className={`status ${status.error ? 'error' : ''}`} role="status">{status.text}</p>

      {answer && <Answer text={answer} />}

      {sources.length > 0 && (
        <>
          <h2>Sources</h2>
          <p className="muted small">The Reddit sentences Gemini was allowed to use, closest in meaning first.</p>
          <ol className="sources results">
            {sources.map((s, i) => <ResultItem key={s.id} item={s} id={`source-${i + 1}`} />)}
          </ol>
        </>
      )}
    </section>
  );
}
