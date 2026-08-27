type Props = {
  x: number;
  y: number;
  closed?: boolean;
};

export default function Switch({ x, y, closed = true }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="-24" cy="0" r="5" fill="#e5eef7" />
      <circle cx="24" cy="0" r="5" fill="#e5eef7" />
      <line x1="-24" y1="0" x2={closed ? 24 : 10} y2={closed ? 0 : -24} stroke="#65e4ff" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}
