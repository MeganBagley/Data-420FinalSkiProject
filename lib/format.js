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

// color for a sentiment average: alpenglow (negative) -> rime (neutral) -> glacier (positive)
// sentence averages rarely pass +/-0.5, so the scale tops out there
const NEG = [184, 54, 79];
const MID = [226, 233, 236];
const POS = [44, 110, 155];

export function scoreColor(score) {
  const t = Math.max(-1, Math.min(1, score / 0.5));
  const end = t < 0 ? NEG : POS;
  const k = Math.abs(t);
  const rgb = MID.map((m, i) => Math.round(m + (end[i] - m) * k));
  return { background: `rgb(${rgb.join(',')})`, color: k > 0.55 ? '#ffffff' : '#17302e' };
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
