import Link from 'next/link';
import { getResorts, getTopicScores } from '@/lib/data';
import { TOPICS } from '@/lib/topics';
import { isReliable, scoreColor, signed } from '@/lib/format';

export const metadata = { title: 'Compare resorts' };

const MAX = 3;
const DEFAULT = ['alta', 'park-city', 'vail'];

export default async function ComparePage({ searchParams }) {
  const { r } = await searchParams;
  const [resorts, scores] = await Promise.all([getResorts(), getTopicScores()]);
  const bySlug = Object.fromEntries(resorts.map((x) => [x.slug, x]));

  // selected resorts come from the url (?r=alta,vail), so a comparison can be shared as a link
  const requested = (r ? r.split(',') : DEFAULT).filter((s) => bySlug[s]);
  const selected = [...new Set(requested)].slice(0, MAX);

  // clicking a resort adds it (dropping the oldest past 3) or removes it
  const toggleHref = (slug) => {
    const next = selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug].slice(-MAX);
    return next.length ? `/compare?r=${next.join(',')}` : '/compare?r=';
  };

  // the topic where the selected resorts disagree the most
  let gap = null;
  for (const t of TOPICS) {
    const cells = selected
      .map((s) => ({ name: bySlug[s].name, cell: scores[bySlug[s].name]?.[t.label] }))
      .filter((x) => isReliable(x.cell));
    if (cells.length < 2) continue;
    cells.sort((a, b) => b.cell.avg - a.cell.avg);
    const spread = cells[0].cell.avg - cells[cells.length - 1].cell.avg;
    if (!gap || spread > gap.spread) gap = { topic: t, high: cells[0], low: cells[cells.length - 1], spread };
  }

  return (
    <>
      <section className="hero">
        <h1>Compare resorts</h1>
        <p className="lead">Pick up to 3 resorts to see how Reddit talks about each one, topic by topic.</p>
      </section>

      <nav className="picker" aria-label="Choose resorts">
        {resorts.map((x) => (
          <Link key={x.slug} href={toggleHref(x.slug)} aria-pressed={selected.includes(x.slug)} scroll={false}>
            {x.name}
          </Link>
        ))}
      </nav>

      {selected.length === 0 ? (
        <p className="empty-note">Pick a resort above to start comparing.</p>
      ) : (
        <section aria-labelledby="heat-title">
          <h2 id="heat-title" className="visually-hidden">Comparison</h2>
          <div className="heat-wrap">
            <table className="heat">
              <thead>
                <tr>
                  <td />
                  {selected.map((s) => (
                    <th scope="col" key={s}><Link href={`/resorts/${s}`}>{bySlug[s].name}</Link></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TOPICS.map((t) => (
                  <tr key={t.label}>
                    <th scope="row">{t.label}</th>
                    {selected.map((s) => {
                      const cell = scores[bySlug[s].name]?.[t.label];
                      return isReliable(cell) ? (
                        <td key={s} style={scoreColor(cell.avg)}>
                          {signed(cell.avg)}
                          <span className="n">{cell.n} sentences</span>
                        </td>
                      ) : (
                        <td key={s} className="none">
                          –<span className="n">{cell?.n ?? 0} sentences</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {gap && (
            <p className="lead" style={{ marginTop: 24 }}>
              The biggest difference is in {gap.topic.label.toLowerCase()}: {gap.high.name} ({signed(gap.high.cell.avg)}) vs.{' '}
              {gap.low.name} ({signed(gap.low.cell.avg)}).
            </p>
          )}
          <p className="muted small measure">
            Average VADER sentiment per topic, from −1 to +1. A dash means fewer than 3 sentences, which is too few to trust.
          </p>
        </section>
      )}
    </>
  );
}
