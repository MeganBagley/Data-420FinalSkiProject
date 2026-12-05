import { TOPICS } from '@/lib/topics';

// shared dropdowns for search and ask
export default function Filters({ resorts, value, onChange, show = ['resort', 'sentiment', 'topic'] }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });
  return (
    <div className="filters">
      {show.includes('resort') && (
        <label>
          Resort
          <select value={value.resort} onChange={set('resort')}>
            <option value="">All resorts</option>
            {resorts.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
          </select>
        </label>
      )}
      {show.includes('sentiment') && (
        <label>
          Sentiment
          <select value={value.sentiment} onChange={set('sentiment')}>
            <option value="">Any</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
        </label>
      )}
      {show.includes('topic') && (
        <label>
          Topic
          <select value={value.topic} onChange={set('topic')}>
            <option value="">Any topic</option>
            {TOPICS.map((t) => <option key={t.label} value={t.label}>{t.label}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
