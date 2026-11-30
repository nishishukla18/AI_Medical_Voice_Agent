import { useEffect, useState } from 'react';
import { getContacts, addContact, removeContact } from '../services/sosApi';
import { ui, cx } from '../ui';

export default function TrustedContacts({ onChange }) {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '', relationship: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const data = await getContacts();
      setContacts(data);
      onChange?.(data);
    } catch {
      setError('Could not load your contacts.');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await addContact(form);
      setForm({ name: '', phone: '', relationship: '' });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save this contact. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    try { await removeContact(id); await load(); }
    catch { setError('Could not remove this contact. Try again.'); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mt-4 grid gap-4">
      {contacts.length === 0 && (
        <p className={ui.muted}>Add someone you trust. They get a text only when you choose to alert them.</p>
      )}

      <ul className="grid gap-2">
        {contacts.map((c) => (
          <li key={c._id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
            <span className="text-sm">
              <strong className="font-semibold">{c.name}</strong>
              <span className="text-indigo-200/70"> {c.relationship ? `(${c.relationship}) ` : ''}{c.phone}</span>
            </span>
            <button
              type="button"
              onClick={() => remove(c._id)}
              aria-label={`Remove ${c.name}`}
              className="text-sm text-violet-300 underline hover:text-violet-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      {contacts.length < 5 && (
        <form onSubmit={submit} className="grid gap-3">
          <label className={ui.field}>
            Name
            <input required maxLength={60} className={ui.input} value={form.name} onChange={set('name')} />
          </label>
          <label className={ui.field}>
            Phone, with country code
            <input required type="tel" placeholder="+919876543210" className={ui.input} value={form.phone} onChange={set('phone')} />
          </label>
          <label className={ui.field}>
            Relationship (optional)
            <input maxLength={40} className={ui.input} value={form.relationship} onChange={set('relationship')} />
          </label>
          <button type="submit" className={cx(ui.btn, ui.ghost)} disabled={busy}>
            {busy ? 'Saving…' : 'Save contact'}
          </button>
        </form>
      )}

      {error && <p className={ui.error} role="alert">{error}</p>}
    </div>
  );
}