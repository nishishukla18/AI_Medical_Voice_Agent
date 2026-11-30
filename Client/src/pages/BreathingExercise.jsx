import { useEffect, useState } from 'react';
import { ui, cx } from '../ui';

// Box breathing: 4s in, 4s hold, 4s out, 4s hold
const PHASES = [
  { label: 'Breathe in', big: true },
  { label: 'Hold', big: true },
  { label: 'Breathe out', big: false },
  { label: 'Hold', big: false },
];

export default function BreathingExercise() {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setPhase((p) => (p + 1) % PHASES.length), 4000);
    return () => clearInterval(id);
  }, [running]);

  const toggle = () => { setPhase(0); setRunning((r) => !r); };
  const current = running ? PHASES[phase] : { label: 'Ready when you are', big: false };

  return (
    <div className="text-center">
      <div className="grid h-40 place-items-center" aria-hidden="true">
        <div
          className={cx(
            'h-32 w-32 rounded-full bg-gradient-to-br from-violet-200 to-violet-400 shadow-[0_0_60px_rgba(167,139,250,0.45)]',
            'transition-transform duration-[4000ms] ease-in-out motion-reduce:transition-none',
            current.big ? 'scale-100' : 'scale-[0.55]'
          )}
        />
      </div>
      <p className="mb-3 font-serif text-lg" aria-live="polite">{current.label}</p>
      <button type="button" className={cx(ui.btn, ui.ghost)} onClick={toggle}>
        {running ? 'Stop' : 'Start breathing'}
      </button>
    </div>
  );
}