type Props = {
  d: string;
  intensity: number;
};

export default function CurrentFlow({ d, intensity }: Props) {
  if (intensity <= 0) return null;
  const width = 2.4 + Math.min(2, intensity * 2);
  return (
    <>
      <path d={d} fill="none" stroke="#65e4ff" strokeWidth={width + 3} strokeLinecap="round" opacity=".1" />
      <path
        d={d}
        fill="none"
        stroke="#65e4ff"
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray="2 22"
        className="current-flow"
        opacity={Math.min(0.95, 0.25 + intensity)}
        style={{ filter: 'drop-shadow(0 0 9px rgba(101,228,255,.75))' }}
      />
    </>
  );
}
