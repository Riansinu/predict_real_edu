type Props = {
  x: number;
  y: number;
  label: string;
};

export default function Resistor({ x, y, label }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-48 0 L-32 0 L-24 -14 L-8 14 L8 -14 L24 14 L32 0 L48 0" fill="none" stroke="#e5eef7" strokeWidth="3" strokeLinejoin="round" />
      <text x="0" y="34" fill="#f8fbff" textAnchor="middle" fontSize="12" fontWeight="700">{label}</text>
    </g>
  );
}
