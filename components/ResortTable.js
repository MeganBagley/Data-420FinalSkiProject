'use client';

import { useState } from 'react';
import ResortName from './ResortName';
import { TOPICS } from '@/lib/topics';
import { stateName } from '@/lib/states';
import ScoreChip from './ScoreChip';

// one score per resort: the average over all of its topic sentences
// (each topic's average weighted by how many sentences it has)
function overall(resortScores) {
  const cells = Object.values(resortScores ?? {});
  const n = cells.reduce((sum, c) => sum + c.n, 0);
  if (n === 0) return null;
  return { avg: cells.reduce((sum, c) => sum + c.avg * c.n, 0) / n, n };
}

// the resort table, with state filter pills above it
export default function ResortTable({ resorts, scores }) {
  const [state, setState] = useState('all');

  // group resorts by state, biggest states first
  const groups = {};
  for (const r of resorts) (groups[r.state ?? 'Other'] ??= []).push(r);
  const states = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length || a.localeCompare(b));
  const shown = state === 'all' ? states : states.filter((s) => s === state);

  return (
    <>
      <div className="state-filter" role="group" aria-label="Filter by state">
        <button type="button" aria-pressed={state === 'all'} onClick={() => setState('all')}>
          All states
        </button>
        {states.map((s) => (
          <button key={s} type="button" aria-pressed={state === s} onClick={() => setState(s)}>
            {stateName(s)} <span className="count">{groups[s].length}</span>
          </button>
        ))}
      </div>

      <div className="resort-table-wrap">
        <table className="resort-table">
          <thead>
            <tr>
              <th scope="col">Resort</th>
              {TOPICS.map((t) => (
                <th scope="col" key={t.label} title={t.about}>{t.short}</th>
              ))}
              <th scope="col" title="Average of every topic sentence for the resort">Overall</th>
              <th scope="col">Posts</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((s) => [
              <tr className="state-row" key={s}>
                <td colSpan={TOPICS.length + 3}><span className="state-pill">{stateName(s)}</span></td>
              </tr>,
              ...groups[s].map((r) => (
                <tr key={r.slug}>
                  <td>
                    <ResortName className="resort-link" name={r.name} info={r} />
                  </td>
                  {TOPICS.map((t) => (
                    <td className="cell" key={t.label}>
                      <ScoreChip cell={scores[r.name]?.[t.label]} />
                    </td>
                  ))}
                  <td className="cell overall">
                    <ScoreChip cell={overall(scores[r.name])} />
                  </td>
                  <td className="posts">{r.posts}</td>
                </tr>
              )),
            ])}
          </tbody>
        </table>
      </div>
    </>
  );
}
