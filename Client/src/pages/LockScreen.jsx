import { useState } from 'react';
import { unlock } from '../services/journalApi';
import { ui, cx } from '../ui';

export default function LockScreen({ onUnlocked }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await unlock(pin);
      onUnlocked();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not unlock. Try again.');
      setPin('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={cx(ui.card, 'mx-auto mt-16 grid max-w-sm gap-4 p-8')}>
      <div>
        <p className={ui.eyebrow}>Private</p>
        <h2 className={cx(ui.h2, 'mt-1')}>Your journal is locked</h2>
        <p className={cx(ui.muted, 'mt-1')}>Enter your PIN to continue.</p>
      </div>
      <label className={ui.field}>
        PIN
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          autoFocus
          required
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          className={cx(ui.input, 'text-center text-2xl tracking-[0.4em]')}
        />
      </label>
      {error && <p className={ui.error} role="alert">{error}</p>}
      <button type="submit" className={cx(ui.btn, ui.primary)} disabled={busy || pin.length < 4}>
        {busy ? 'Unlocking…' : 'Unlock journal'}
      </button>
    </form>
  );
}