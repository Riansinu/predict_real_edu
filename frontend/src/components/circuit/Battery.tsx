type Props = {
  x: number;
  y: number;
  voltage: number;
};

export default function Battery({ x, y, voltage }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-34" y="-60" width="78" height="120" rx="8" fill="rgba(5,7,10,.7)" stroke="rgba(255,255,255,.12)" />
      <line x1="0" y1="-34" x2="0" y2="34" stroke="#f8fbff" strokeWidth="4" />
      <line x1="18" y1="-22" x2="18" y2="22" stroke="#f8fbff" strokeWidth="2" />
      <text x="-26" y="-45" fill="#65e4ff" fontSize="12" fontWeight="700">+</text>
      <text x="31" y="48" fill="#9ca3af" fontSize="12" fontWeight="700">-</text>
      <text x="5" y="76" fill="#e5eef7" textAnchor="middle" fontSize="13" fontWeight="800" fontFamily="monospace">{voltage} V</text>
    </g>
  );
}
