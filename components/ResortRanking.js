import { plain, scoreColor, signed } from '@/lib/format';
import ResortName from './ResortName';

// the resorts skiers mention for this search, best-sounding first, with the quote that matched best
export default function ResortRanking({ ranking, resortInfo = {} }) {
  if (!ranking?.length) return null;
  return (
    <section className="ranking" aria-labelledby="ranking-title">
      <h2 id="ranking-title" className="ranking-title">Resorts skiers mention for this</h2>
      <p className="muted small">
        Best-sounding first. The score is how positive skiers sound about this subject at that resort, from −1 to +1.
      </p>
      <ol className="ranking-list">
        {ranking.map((r) => (
          <li key={r.resort}>
            <span className="chip" style={scoreColor(r.score)} title={`${r.mentions} matching sentences`}>{signed(r.score)}</span>
            <div className="ranking-body">
              <div className="ranking-head">
                <span className="ranking-name"><ResortName name={r.resort} info={resortInfo[r.resort]} /></span>
                <span className="muted small">{r.mentions} matching sentences</span>
              </div>
              {r.quotes[0] && <p className="ranking-quote">“{plain(r.quotes[0].sentence)}”</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
