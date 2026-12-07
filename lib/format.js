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

// color for a sentiment average: royal red (negative) -> white (neutral) -> royal blue (positive)
// red vs. blue stays easy to tell apart, including for most color-blind readers
// most averages sit between -0.2 and +0.3, so the scale is full strength at +/-0.25,
// and the curve brightens small differences so neighbouring resorts are easier to compare
export const NEG = [178, 18, 40];   // royal red  #B21228
export const MID = [248, 249, 252];
export const POS = [22, 58, 190];   // royal blue #163ABE
const FULL_AT = 0.25;

export function scoreColor(score) {
  const t = Math.max(-1, Math.min(1, score / FULL_AT));
  const end = t < 0 ? NEG : POS;
  const k = Math.pow(Math.abs(t), 0.75);
  const rgb = MID.map((m, i) => Math.round(m + (end[i] - m) * k));
  return { background: `rgb(${rgb.join(',')})`, color: k > 0.42 ? '#ffffff' : '#111c2b' };
}

// one score per resort: the average over all of its topic sentences
// (each topic's average weighted by how many sentences it has)
export function overallScore(resortScores) {
  const cells = Object.values(resortScores ?? {});
  const n = cells.reduce((sum, c) => sum + c.n, 0);
  if (n === 0) return null;
  return { avg: cells.reduce((sum, c) => sum + c.avg * c.n, 0) / n, n };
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
