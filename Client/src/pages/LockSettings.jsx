import { useState } from 'react';
import { setLock, removeLock, unlock } from '../services/journalApi';
import { ui, cx } from '../ui';

export default function LockSettings({ enabled, onChanged, onClose }) {
  const [currentPin, setCurrentPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const digits = (setter) => (e) => setter(e.target.value.replace(/\D/g, ''));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await setLock(pin, enabled ? currentPin : undefined);
      await unlock(pin); // fresh unlock token, so the user is not locked out right after setting a PIN
      onChanged(true);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your PIN.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setError('');
    try {
      await removeLock(currentPin);
      onChanged(false);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not turn off the lock.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className={cx(ui.card, 'mb-6 grid max-w-xl gap-3')}>
      <h2 className={ui.h2}>{enabled ? 'Change or remove your PIN' : 'Lock your journal with a PIN'}</h2>
      <p className={ui.muted}>
        Entries are always encrypted in storage. A PIN adds a second step, so someone using your unlocked
        phone or an open login still cannot read them.
      </p>

      {enabled && (
        <label className={ui.field}>
          Current PIN
          <input type="password" inputMode="numeric" maxLength={6} required className={ui.input} value={currentPin} onChange={digits(setCurrentPin)} />
        </label>
      )}
      <label className={ui.field}>
        {enabled ? 'New PIN (4 to 6 digits)' : 'Choose a PIN (4 to 6 digits)'}
        <input type="password" inputMode="numeric" maxLength={6} required className={ui.input} value={pin} onChange={digits(setPin)} />
      </label>

      {error && <p className={ui.error} role="alert">{error}</p>}

      <div className="flex flex-wrap gap-2.5">
        <button type="submit" className={cx(ui.btn, ui.primary)} disabled={busy || pin.length < 4}>
          {enabled ? 'Change PIN' : 'Turn on lock'}
        </button>
        {enabled && (
          <button type="button" className={cx(ui.btn, ui.ghost)} onClick={remove} disabled={busy || currentPin.length < 4}>
            Turn off lock
          </button>
        )}
        <button type="button" className={cx(ui.btn, ui.ghost)} onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}