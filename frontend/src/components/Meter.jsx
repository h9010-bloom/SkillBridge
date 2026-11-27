// Soft progress bar. tone: up (green) | mid (blue) | warn (orange)
const FILL = { up: 'var(--soft-green)', mid: 'var(--soft-blue)', warn: 'var(--soft-orange)' };
export const toneClass = (tone) => (tone === 'up' ? 'stat--up' : tone === 'warn' ? 'stat--warn' : 'stat--mid');

export default function Meter({ value, tone = 'up', label }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="meter" role="progressbar" aria-label={label} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}
      style={{ '--value': `${v}%`, '--fill': FILL[tone] }} />
  );
}

export function Ring({ value, tone }) {
  return (
    <div className="ring" role="img" aria-label={`Readiness ${value} percent`} style={{ '--value': `${value}%`, '--fill': FILL[tone] }}>
      <span className={`ring__num ${toneClass(tone)}`}>{Math.round(value)}%</span>
    </div>
  );
}
