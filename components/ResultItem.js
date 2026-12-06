import { monthYear, plain, tone } from '@/lib/format';
import ResortName from './ResortName';

// one search result: the resort name(s) big on top, then the Reddit sentence, then its details
export default function ResultItem({ item, id, resortInfo = {} }) {
  const t = tone(item.compound);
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
      </div>
    </li>
  );
}
