import { useEffect, useState } from 'react';
import { getPrompts } from '../services/journalApi';
import { ui, cx } from '../ui';

export default function PromptEditor({ selected, onSelect }) {
  const [categories, setCategories] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    getPrompts().then((c) => { setCategories(c); setActive(c[0]?.id); }).catch(() => {});
  }, []);

  const current = categories.find((c) => c.id === active);

  return (
    <div className="mb-4">
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="What are you feeling?">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === active}
            onClick={() => setActive(c.id)}
            className={cx(ui.chip, c.id === active && ui.chipOn)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <ul className="grid gap-2">
        {current?.prompts.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => onSelect(p)}
              className={cx(
                'w-full rounded-xl border px-4 py-3 text-left font-serif text-base leading-snug transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300',
                selected?.id === p.id
                  ? 'border-violet-400 bg-violet-400/15'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              )}
            >
              {p.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}