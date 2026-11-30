import { ui, cx } from '../ui';

const MOODS = { 1: 'low', 2: 'down', 3: 'okay', 4: 'good', 5: 'great' };

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function EntryList({ entries, activeId, onSelect, onNew, loading }) {
  return (
    <aside aria-label="Your entries" className="grid gap-3">
      <button type="button" className={cx(ui.btn, ui.primary, 'w-full')} onClick={onNew}>
        New entry
      </button>

      {loading && <p className={ui.muted}>Loading…</p>}
      {!loading && entries.length === 0 && (
        <p className={ui.muted}>Nothing here yet. Your first entry can be a single sentence.</p>
      )}

      <ul className="grid gap-2">
        {entries.map((e) => (
          <li key={e._id}>
            <button
              type="button"
              onClick={() => onSelect(e._id)}
              className={cx(
                'grid w-full gap-0.5 rounded-xl border px-4 py-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300',
                e._id === activeId
                  ? 'border-violet-400 bg-violet-400/15'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              )}
            >
              <span className="font-mono text-[11px] uppercase tracking-wider text-indigo-200/60">
                {fmt(e.entryDate)}{e.mood ? ` · feeling ${MOODS[e.mood]}` : ''}
              </span>
              <strong className="truncate font-semibold">{e.title || e.snippet.slice(0, 50) || 'Untitled'}</strong>
              {e.title && <span className="truncate text-sm text-indigo-200/60">{e.snippet}</span>}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}