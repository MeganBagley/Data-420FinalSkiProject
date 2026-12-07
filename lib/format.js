import { MIN_SENTENCES } from './topics';

// VADER cutoffs from the notebook (vader_label)
export function tone(score) {
  if (score >= 0.05) return 'positive';
  if (score <= -0.05) return 'negative';
  return 'neutral';
}

// +0.34 / -0.12
export function signed(score) {
  const fixed = score.toFixed(2);
  return score > 0 ? `+${fixed}` : fixed;
}

// color for a sentiment average: sunset orange (negative) -> white (neutral) -> navy (positive)
// navy vs. orange stays easy to tell apart, including for color-blind readers
// most averages sit between -0.25 and +0.25, so the scale tops out there for stronger contrast
const NEG = [214, 78, 24];
const MID = [246, 248, 250];
const POS = [16, 56, 102];

export function scoreColor(score) {
  const t = Math.max(-1, Math.min(1, score / 0.25));
  const end = t < 0 ? NEG : POS;
  const k = Math.abs(t);
  const rgb = MID.map((m, i) => Math.round(m + (end[i] - m) * k));
  return { background: `rgb(${rgb.join(',')})`, color: k > 0.45 ? '#ffffff' : '#12263a' };
}

export function isReliable(cell) {
  return cell && cell.n >= MIN_SENTENCES;
}

// remove Reddit markdown like **bold** before showing a sentence
export function plain(text) {
  // the notebook joined "Epic Pass" into one word so VADER wouldn't read "epic" as praise; split it back for reading
  return text.replace(/\*\*/g, '').replace(/EpicPass/g, 'Epic Pass').replace(/\s+/g, ' ').trim();
}

// "Oct 2026"
export function monthYear(date) {
  if (!date) return '';
  const d = new Date(`${date}T12:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
