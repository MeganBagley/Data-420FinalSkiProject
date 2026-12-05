import Link from 'next/link';
import { monthYear, plain, tone } from '@/lib/format';

const slugify = (name) => name.toLowerCase().replace(/ /g, '-');

export default function ResultItem({ item, id }) {
  const t = tone(item.compound);
  return (
    <li id={id}>
      <div>{plain(item.sentence)}</div>
      <div className="tags">
        <span className={`dot ${t}`} aria-hidden="true" />
        {t[0].toUpperCase() + t.slice(1)}.{' '}
        {item.resorts.map((r, i) => (
          <span key={r}>
            {i > 0 && ', '}
            <Link href={`/resorts/${slugify(r)}`}>{r}</Link>
          </span>
        ))}
        . {item.topic_label}. {item.provider}, {monthYear(item.post_date)}
      </div>
    </li>
  );
}
