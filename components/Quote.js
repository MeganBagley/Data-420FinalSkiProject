import { monthYear, plain } from '@/lib/format';

export default function Quote({ quote, tone }) {
  return (
    <blockquote className={`quote ${tone}`}>
      <p>{plain(quote.sentence)}</p>
      <footer>
        {quote.provider}, {monthYear(quote.post_date)}
        {quote.topic_label ? `. ${quote.topic_label}` : ''}
      </footer>
    </blockquote>
  );
}
