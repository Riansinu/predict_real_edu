import { motion } from 'framer-motion';

type Props = {
  x: number;
  y: number;
  label: string;
  brightness: number;
  selected?: boolean;
};

export default function Bulb({ x, y, label, brightness, selected }: Props) {
  const glow = Math.max(0.08, brightness);
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.circle
        r={62}
        fill="#ffd166"
        initial={false}
        animate={{ opacity: selected ? 0.08 + glow * 0.22 : 0.03 + glow * 0.14, scale: 0.94 + glow * 0.12 }}
        transition={{ duration: 0.55 }}
      />
      <motion.circle
        r={44}
        fill="#0d151b"
        stroke={selected ? '#65e4ff' : 'rgba(226,232,240,.7)'}
        strokeWidth={selected ? 3 : 2}
        animate={{ filter: `drop-shadow(0 0 ${10 + glow * 34}px rgba(255, 209, 102, ${0.2 + glow * 0.55}))` }}
      />
      <motion.circle r={28} fill="#ffd166" animate={{ opacity: 0.18 + glow * 0.72 }} transition={{ duration: 0.55 }} />
      <circle r="34" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="1" />
      <path d="M-18 14 C-8 -12 8 32 18 6" fill="none" stroke="#fff7d1" strokeWidth="3" strokeLinecap="round" />
      <path d="M-21 -20 L21 20 M21 -20 L-21 20" stroke="rgba(255,255,255,.18)" strokeWidth="1.4" />
      <text x="0" y="70" fill="#f8fbff" textAnchor="middle" fontSize="12" fontWeight="800">{label}</text>
    </g>
  );
}
