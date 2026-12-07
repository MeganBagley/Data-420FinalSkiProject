import { scoreColor, signed } from '@/lib/format';
import ResortName from './ResortName';

function Score({ value }) {
  return <span className="finding-score" style={scoreColor(value)}>{signed(value)}</span>;
}

// four plain-language results from the heatmap, above the table
export default function Findings({ data, resortInfo = {} }) {
  const { best, worst, sorest, gripe } = data;
  const items = [];
  if (best) items.push(
    <>Skiers sound happiest about <ResortName name={best.name} info={resortInfo[best.name]} /> overall <Score value={best.avg} /></>,
  );
  if (worst) items.push(
    <>and least happy about <ResortName name={worst.name} info={resortInfo[worst.name]} /> <Score value={worst.avg} /></>,
  );
  if (sorest) items.push(
    <>Across every resort, <strong>{sorest.label}</strong> is the topic skiers sound least happy about <Score value={sorest.avg} /></>,
  );
  if (gripe) items.push(
    <>The sorest spot on the map: <strong>{gripe.topic}</strong> at <ResortName name={gripe.resort} info={resortInfo[gripe.resort]} /> <Score value={gripe.avg} /></>,
  );
  if (!items.length) return null;

  return (
    <div className="findings" aria-labelledby="findings-title">
      <h3 id="findings-title" className="findings-title">What stands out</h3>
      <ul className="findings-list">
        {best && worst
          ? [<li key="bw">{items[0]} {items[1]}.</li>, ...items.slice(2).map((it, i) => <li key={i}>{it}.</li>)]
          : items.map((it, i) => <li key={i}>{it}.</li>)}
      </ul>
    </div>
  );
}
