'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { stateName } from '@/lib/states';

const WIDTH = 340;

// a resort name that shows a small info card (state, posts, Gemini summary)
// on hover, or on tap / keyboard focus on phones and keyboards
export default function ResortName({ name, info, className = '' }) {
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  const id = useId();

  // place the card under the name (or above it near the bottom of the screen),
  // with position: fixed so the scrolling table can't cut it off
  function show() {
    const r = ref.current.getBoundingClientRect();
    const left = Math.max(12, Math.min(r.left, window.innerWidth - WIDTH - 12));
    const roomBelow = window.innerHeight - r.bottom;
    setPos(roomBelow > 260 ? { left, top: r.bottom + 8 } : { left, bottom: window.innerHeight - r.top + 8 });
  }
  const hide = () => setPos(null);

  // close the card when the page scrolls or Escape is pressed
  useEffect(() => {
    if (!pos) return;
    const onKey = (e) => e.key === 'Escape' && hide();
    window.addEventListener('scroll', hide, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [pos]);

  const details = [stateName(info?.state), info?.posts ? `${info.posts} Reddit posts` : ''].filter(Boolean).join('. ');

  // hover only counts for a real mouse; on phones a tap opens the card and tapping elsewhere closes it
  return (
    <span
      className="resort-name"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
    >
      <button
        ref={ref}
        type="button"
        className={className}
        onClick={show}
        onFocus={show}
        onBlur={hide}
        aria-describedby={pos ? id : undefined}
      >
        {name}
      </button>
      {pos && (
        <span role="tooltip" id={id} className="resort-pop" style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: WIDTH }}>
          <span className="resort-pop-name">{name}</span>
          {details && <span className="resort-pop-meta">{details}.</span>}
          <span className="resort-pop-summary">
            {info?.summary || "There aren't enough clear opinions about this resort to summarize yet."}
          </span>
          {info?.summary && <span className="resort-pop-note">Summary written by Gemini from Reddit sentences.</span>}
        </span>
      )}
    </span>
  );
}
