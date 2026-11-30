import { useEffect, useState } from 'react';
import SOSPanel from './SOSPanel';

/**
 * Mount once in App.jsx (outside <Routes>) so it shows on every page:
 *   <SOSButton country="IN" />
 */
export default function SOSButton({ country = 'IN' }) {
  const [open, setOpen] = useState(false);

  // Lets other features (e.g. the journal) open the panel:
  // window.dispatchEvent(new CustomEvent('open-sos'))
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-sos', handler);
    return () => window.removeEventListener('open-sos', handler);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Need help now"
        className="fixed bottom-5 left-5 z-40 rounded-full bg-rose-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/50 transition hover:bg-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
      >
        Need help?
      </button>
      {open && <SOSPanel country={country} onClose={() => setOpen(false)} />}
    </>
  );
}