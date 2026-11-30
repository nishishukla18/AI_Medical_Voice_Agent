import { useEffect, useRef, useState } from 'react';
import { getHelplines, getContacts, triggerSOS, resolveSOS } from '../services/sosApi';
import BreathingExercise from './BreathingExercise';
import TrustedContacts from './TrustedContacts';
import { ui, cx } from '../ui';

const SectionTitle = ({ id, children }) => (
  <h3 id={id} className={cx(ui.eyebrow, 'mb-3 mt-8')}>{children}</h3>
);

export default function SOSPanel({ onClose, country = 'IN' }) {
  const [helplines, setHelplines] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [shareLocation, setShareLocation] = useState(false);
  const [showContacts, setShowContacts] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const panelRef = useRef(null);

  useEffect(() => {
    getHelplines(country)
      .then((d) => setHelplines(d.helplines))
      .catch(() => setHelplines([{ name: 'Emergency services', phone: '112', description: 'Police, ambulance, fire' }])); // always show something
    getContacts().then(setContacts).catch(() => {}); // lets the send button know if any exist
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    panelRef.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [country, onClose]);

  const getLocation = () =>
    new Promise((resolve) => {
      if (!shareLocation || !navigator.geolocation) return resolve(undefined);
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => resolve(undefined), // denied: send the alert without location
        { timeout: 8000 }
      );
    });

  const alertContacts = async () => {
    setStatus('sending');
    setErrorMsg('');
    try {
      const location = await getLocation();
      setResult(await triggerSOS({ notifyContacts: true, location }));
      setStatus('sent');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'The alert did not go through. Please call a helpline above.');
      setStatus('error');
    }
  };

  const imOkay = async () => {
    try { if (result?.eventId) await resolveSOS(result.eventId); } finally { onClose(); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sos-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#12112A] p-6 text-white shadow-2xl outline-none sm:rounded-3xl"
      >
        <header className="flex items-start justify-between gap-3">
          <h2 id="sos-title" className={ui.h2}>You're not alone. Let's take this one step at a time.</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2 text-3xl leading-none text-indigo-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
          >
            ×
          </button>
        </header>

        <section aria-labelledby="sos-call">
          <SectionTitle id="sos-call">Talk to someone now</SectionTitle>
          <ul className="grid gap-2.5">
            {helplines.map((h) => (
              <li key={h.name} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                <div className="text-sm">
                  <strong className="block font-semibold">{h.name}</strong>
                  <span className="text-indigo-200/70">{h.description}{h.available ? ` · ${h.available}` : ''}</span>
                </div>
                <a href={`tel:${h.phone}`} className={cx(ui.btn, 'bg-white text-[#12163a] hover:bg-violet-100')}>
                  Call {h.phone}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sos-breathe">
          <SectionTitle id="sos-breathe">Slow things down</SectionTitle>
          <BreathingExercise />
        </section>

        <section aria-labelledby="sos-alert">
          <SectionTitle id="sos-alert">Let someone you trust know</SectionTitle>

          {status !== 'sent' ? (
            <>
              {contacts.length === 0 && !showContacts && (
                <p className={ui.muted}>You haven't added a trusted contact yet.</p>
              )}
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={shareLocation}
                  onChange={(e) => setShareLocation(e.target.checked)}
                  className="h-4 w-4 accent-violet-400"
                />
                Include my location in the text
              </label>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  className={cx(ui.btn, ui.danger)}
                  onClick={alertContacts}
                  disabled={status === 'sending' || contacts.length === 0}
                >
                  {status === 'sending' ? 'Sending…' : 'Text my trusted contacts'}
                </button>
                <button type="button" className={cx(ui.btn, ui.ghost)} onClick={() => setShowContacts((s) => !s)}>
                  {showContacts ? 'Hide contacts' : 'Manage contacts'}
                </button>
              </div>
              {status === 'error' && <p className={ui.error} role="alert">{errorMsg}</p>}
            </>
          ) : (
            <div className="rounded-xl bg-white/5 p-4" role="status">
              <p className="mb-3 text-sm">
                {result.notified > 0
                  ? `We texted ${result.notified} trusted ${result.notified === 1 ? 'contact' : 'contacts'}.`
                  : 'We could not reach your contacts.'}
                {result.failed > 0 && ` ${result.failed} did not go through, so please call them directly.`}
              </p>
              <button type="button" className={cx(ui.btn, ui.ghost)} onClick={imOkay}>I'm feeling safer now</button>
            </div>
          )}

          {showContacts && <TrustedContacts onChange={setContacts} />}
        </section>

        <p className="mt-8 text-xs text-indigo-200/60">
          If you are in immediate danger, call your local emergency number. This app is not a replacement for professional care.
        </p>
      </div>
    </div>
  );
}