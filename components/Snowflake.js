// six-armed snowflake, like the ones in my presentation (decorative)
export default function Snowflake({ size = 40, className = '' }) {
  const arm = (
    <g>
      <line x1="0" y1="0" x2="0" y2="-18" />
      <polyline points="-5,-15 0,-10 5,-15" />
      <polyline points="-4,-20 0,-16 4,-20" />
    </g>
  );
  return (
    <svg className={`snowflake ${className}`} width={size} height={size} viewBox="-22 -22 44 44" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>{arm}</g>
        ))}
      </g>
    </svg>
  );
}
