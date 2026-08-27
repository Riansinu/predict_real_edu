import { ArrowRight, CircleHelp, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../components/common/Button';

function MiniCircuit() {
  return (
    <svg viewBox="0 0 760 420" className="absolute inset-0 h-full w-full opacity-70" aria-hidden>
      <rect width="760" height="420" fill="transparent" />
      <path d="M120 210 L260 210 L260 120 L470 120 L470 210 L640 210" fill="none" stroke="rgba(248,251,255,.45)" strokeWidth="2" />
      <path d="M260 210 L260 300 L470 300 L470 210" fill="none" stroke="rgba(248,251,255,.28)" strokeWidth="2" />
      <path d="M120 210 L90 210 L90 70 L640 70 L640 210" fill="none" stroke="rgba(248,251,255,.22)" strokeWidth="2" />
      {['M120 210 L260 210 L260 120 L470 120 L470 210 L640 210', 'M260 210 L260 300 L470 300 L470 210'].map((d) => (
        <path key={d} d={d} fill="none" stroke="#65e4ff" strokeWidth="3" strokeDasharray="1 24" className="current-flow" />
      ))}
      {[{ x: 365, y: 120 }, { x: 365, y: 300 }].map((p, index) => (
        <g key={index} transform={`translate(${p.x} ${p.y})`}>
          <circle r="37" fill="#111b22" stroke="rgba(255,255,255,.75)" />
          <motion.circle r="23" fill="#ffd166" animate={{ opacity: [0.35, 0.9, 0.35] }} transition={{ repeat: Infinity, duration: 2, delay: index * 0.3 }} />
        </g>
      ))}
      <g transform="translate(110 210)">
        <line y1="-32" y2="32" stroke="#fff" strokeWidth="4" />
        <line x1="16" x2="16" y1="-22" y2="22" stroke="#fff" strokeWidth="2" />
      </g>
    </svg>
  );
}

export default function Landing() {
  return (
    <main className="min-h-screen overflow-hidden">
      <section className="relative flex min-h-[86vh] items-center px-6 py-16">
        <MiniCircuit />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <p className="small-label mb-5">PREDICT → OBSERVE → EXPLAIN</p>
          <h1 className="max-w-4xl text-5xl font-black leading-none md:text-7xl">
            Don&apos;t learn what happens.
            <span className="block text-cyan">Predict it.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-white/72">
            PREDICT//REAL turns physics into an experiment. Commit to what you believe, then watch the circuit prove you right or wrong.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button onClick={() => (window.location.hash = '/experiment')}>
              START EXPERIMENT <ArrowRight size={18} />
            </Button>
            <Button variant="secondary" onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}>
              <CircleHelp size={18} /> HOW IT WORKS
            </Button>
            <Button variant="secondary" onClick={() => (window.location.hash = '/mission')}>
              <Target size={18} /> MISSION MODE
            </Button>
          </div>
        </div>
      </section>
      <section id="how" className="mx-auto grid max-w-6xl gap-5 px-6 pb-16 md:grid-cols-2">
        <div className="instrument rounded-lg p-7">
          <p className="small-label">Old Model</p>
          <div className="mt-6 space-y-4 text-2xl font-black text-white/58">
            <p>Explain</p>
            <p>↓</p>
            <p>Student reads</p>
            <p>↓</p>
            <p>Student nods</p>
          </div>
        </div>
        <div className="instrument rounded-lg border-cyan/35 p-7 shadow-glow">
          <p className="small-label">PREDICT//REAL</p>
          <div className="mt-6 space-y-4 text-2xl font-black">
            <p>Predict</p>
            <p className="text-cyan">↓</p>
            <p>Observe</p>
            <p className="text-cyan">↓</p>
            <p>Explain</p>
            <p className="text-cyan">↓</p>
            <p>Change your model</p>
          </div>
        </div>
      </section>
    </main>
  );
}
