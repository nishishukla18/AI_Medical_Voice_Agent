import { useCallback, useEffect, useState } from 'react';
import { getLockStatus, listEntries, setOnLocked, clearJournalToken } from '../services/journalApi';
import LockScreen from './LockScreen';
import LockSettings from './LockSettings';
import EntryList from './EntryList';
import EntryEditor from './EntryEditor';
import { ui, cx } from '../ui';

// <main> in App.jsx already provides the #12112A background, so no extra background here.
const SHELL = '';

export default function JournalPage() {
  const [lockEnabled, setLockEnabled] = useState(null); // null = still checking
  const [unlocked, setUnlocked] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeId, setActiveId] = useState(null); // null = new entry
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'editor' (small screens only)

  useEffect(() => {
    getLockStatus()
      .then(({ enabled }) => { setLockEnabled(enabled); setUnlocked(!enabled); })
      .catch(() => { setLockEnabled(false); setUnlocked(true); });
    // If the server says the journal is locked (e.g. the unlock token expired), show the lock screen
    setOnLocked(() => setUnlocked(false));
    return () => { setOnLocked(() => {}); clearJournalToken(); };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { entries } = await listEntries(1);
      setEntries(entries);
    } catch { /* a 423 is handled by the lock callback */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (unlocked) refresh(); }, [unlocked, refresh]);

  const lockNow = () => { clearJournalToken(); setEntries([]); setActiveId(null); setUnlocked(false); };

  if (lockEnabled === null) {
    return <div className={SHELL}><p className={cx(ui.page, ui.muted)}>Loading…</p></div>;
  }

  if (lockEnabled && !unlocked) {
    return <div className={SHELL}><div className={ui.page}><LockScreen onUnlocked={() => setUnlocked(true)} /></div></div>;
  }

  return (
    <div className={SHELL}>
      <div className={ui.page}>
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={ui.eyebrow}>Private &amp; encrypted</p>
            <h1 className={ui.h1}>Journal</h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {lockEnabled && (
              <button type="button" className={cx(ui.btn, ui.ghost)} onClick={lockNow}>Lock now</button>
            )}
            <button type="button" className={cx(ui.btn, ui.ghost)} onClick={() => setShowSettings((s) => !s)}>
              {lockEnabled ? 'PIN settings' : 'Add a PIN lock'}
            </button>
          </div>
        </header>

        {showSettings && (
          <LockSettings
            enabled={lockEnabled}
            onChanged={(enabled) => { setLockEnabled(enabled); if (!enabled) setUnlocked(true); }}
            onClose={() => setShowSettings(false)}
          />
        )}

        <div className="grid items-start gap-6 md:grid-cols-[300px_1fr]">
          <div className={cx(mobileView === 'editor' && 'hidden md:block')}>
            <EntryList
              entries={entries}
              loading={loading}
              activeId={activeId}
              onNew={() => { setActiveId(null); setMobileView('editor'); }}
              onSelect={(id) => { setActiveId(id); setMobileView('editor'); }}
            />
          </div>

          <div className={cx(mobileView === 'list' && 'hidden md:block')}>
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className="mb-3 text-sm font-semibold text-violet-300 hover:text-violet-200 md:hidden"
            >
              ← Back to entries
            </button>
            <EntryEditor
              entryId={activeId}
              onSaved={(id) => { setActiveId(id); refresh(); }}
              onDeleted={() => { setActiveId(null); setMobileView('list'); refresh(); }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}