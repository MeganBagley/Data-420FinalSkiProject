import { TOPICS, MIN_SENTENCES } from '@/lib/topics';
import { signed } from '@/lib/format';

// diverging bars: left of center = negative, right = positive
// the track runs from -0.5 to +0.5, which covers almost every topic average
export default function TopicBars({ scores }) {
  return (
    <div className="bars">
      {TOPICS.map((t) => {
        const cell = scores?.[t.label];
        const enough = cell && cell.n >= MIN_SENTENCES;
        const width = enough ? Math.min(Math.abs(cell.avg) / 0.5, 1) * 50 : 0;
        return (
          <div className="bar-row" key={t.label}>
            <div className="label">
              <strong>{t.label}</strong>
              <span>{t.about}</span>
            </div>
            <div>
              <div
                className="track"
                role="img"
                aria-label={enough ? `${t.label}: average ${signed(cell.avg)} from ${cell.n} sentences` : `${t.label}: not enough sentences`}
              >
                {enough && <div className={`fill ${cell.avg >= 0 ? 'pos' : 'neg'}`} style={{ width: `${width}%` }} />}
              </div>
              <div className="bar-value">
                {enough ? `${signed(cell.avg)} average from ${cell.n} sentences` : `Not enough sentences (${cell?.n ?? 0})`}
              </div>
            </div>
          </div>
        );
      })}
      <div className="bar-row">
        <div />
        <div className="bar-scale" aria-hidden="true">
          <span>More negative</span>
          <span>Neutral</span>
          <span>More positive</span>
        </div>
      </div>
    </div>
  );
}
