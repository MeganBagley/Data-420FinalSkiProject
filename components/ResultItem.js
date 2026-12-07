'use client';

import { useState } from 'react';
import { monthYear, plain, tone } from '@/lib/format';
import ResortName from './ResortName';

const PREVIEW_CHARS = 600;

// split the post into pieces, marking the sentences that matched the search
function highlight(text, matches) {
  const found = matches
    .map((m) => plain(m))
    .filter((m) => m.length > 15)
    .map((m) => ({ m, at: text.indexOf(m) }))
    .filter((f) => f.at >= 0)
    .sort((a, b) => a.at - b.at);

  const pieces = [];
  let last = 0;
  for (const { m, at } of found) {
    if (at < last) continue;   // skip overlapping matches
    pieces.push({ text: text.slice(last, at), hit: false });
    pieces.push({ text: m, hit: true });
    last = at + m.length;
  }
  pieces.push({ text: text.slice(last), hit: false });
  return pieces;
}

// one search result: the resort name(s) big on top, then the whole Reddit post
export default function ResultItem({ item, id, resortInfo = {} }) {
  const [open, setOpen] = useState(false);
  const t = tone(item.compound);
  const link = typeof item.post_url === 'string' && item.post_url.startsWith('https://www.reddit.com/') ? item.post_url : null;

  const text = plain(item.text ?? '');
  const long = text.length > PREVIEW_CHARS;
  const pieces = highlight(text, item.matches ?? []);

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

      <div className={`result-text ${long && !open ? 'clamped' : ''}`}>
        {pieces.map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
      </div>
      {long && (
        <button type="button" className="read-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Show less ▴' : 'Read the full post ▾'}
        </button>
      )}

      <div className="tags">
        <span className={`dot ${t}`} aria-hidden="true" />
        Best match: {t}. {item.topic_label}. {item.provider}, {monthYear(item.post_date)}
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
