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
// sentence averages rarely pass +/-0.4, so the scale tops out there
const NEG = [224, 97, 44];
const MID = [241, 245, 249];
const POS = [27, 77, 130];

export function scoreColor(score) {
  const t = Math.max(-1, Math.min(1, score / 0.4));
  const end = t < 0 ? NEG : POS;
  const k = Math.abs(t);
  const rgb = MID.map((m, i) => Math.round(m + (end[i] - m) * k));
  return { background: `rgb(${rgb.join(',')})`, color: k > 0.5 ? '#ffffff' : '#12263a' };
}

export function isReliable(cell) {
  return cell && cell.n >= MIN_SENTENCES;
}

// remove Reddit markdown like **bold** before showing a sentence
export function plain(text) {
  return text.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

// "Oct 2026"
export function monthYear(date) {
  if (!date) return '';
  const d = new Date(`${date}T12:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
