import { isReliable, scoreColor, signed } from '@/lib/format';

// one colored cell: the average VADER score for a resort x topic
export default function ScoreChip({ cell }) {
  if (!isReliable(cell)) {
    return <span className="chip empty" title="Fewer than 3 sentences">–</span>;
  }
  return (
    <span className="chip" style={scoreColor(cell.avg)} title={`${cell.n} sentences`}>
      {signed(cell.avg)}
    </span>
  );
}
