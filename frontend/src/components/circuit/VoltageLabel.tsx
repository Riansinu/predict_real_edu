type Props = {
  x: number;
  y: number;
  value: number;
  current?: number;
  power?: number;
};

export default function VoltageLabel({ x, y, value, current, power }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-52" y="-22" width="104" height="44" rx="5" fill="rgba(5,7,10,.86)" stroke="rgba(101,228,255,.32)" />
      <text y="-4" fill="#65e4ff" textAnchor="middle" fontFamily="monospace" fontSize="12" fontWeight="800">{value.toFixed(2)} V</text>
      <text y="13" fill="#d8e8f4" textAnchor="middle" fontFamily="monospace" fontSize="10">{(current ?? 0).toFixed(2)} A / {(power ?? 0).toFixed(1)} W</text>
    </g>
  );
}
