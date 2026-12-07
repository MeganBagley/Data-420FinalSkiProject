import { monthYear, plain, tone } from '@/lib/format';
import ResortName from './ResortName';

// one search result: the resort name(s) big on top, then the Reddit sentence, then its details
export default function ResultItem({ item, id, resortInfo = {} }) {
  const t = tone(item.compound);
  const link = typeof item.post_url === 'string' && item.post_url.startsWith('https://www.reddit.com/') ? item.post_url : null;
  return (
    <li id={id}>
      <div className="result-resorts">
        {item.resorts.map((r, i) => (
          <span key={r}>
            {i > 0 && <span className="result-sep" aria-hidden="true"> / </span>}
            <ResortName name={r} info={resortInfo[r]} />
          </span>
        ))}
      </div>
      <div className="result-text">{plain(item.sentence)}</div>
      <div className="tags">
        <span className={`dot ${t}`} aria-hidden="true" />
        {t[0].toUpperCase() + t.slice(1)}. {item.topic_label}. {item.provider}, {monthYear(item.post_date)}
        {link && (
          <>
            {' '}
            <a className="reddit-link" href={link} target="_blank" rel="noopener noreferrer">
              View on Reddit<span aria-hidden="true"> ↗</span><span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </>
        )}
      </div>
    </li>
  );
}
