import { useEffect, useState } from 'react';
import { getEntry, createEntry, updateEntry, deleteEntry, reflectOnEntry } from '../services/journalApi';
import PromptEditor from './PromptEditor';
import { ui, cx } from '../ui';

const MOODS = [
  { v: 1, label: 'Low' },
  { v: 2, label: 'Down' },
  { v: 3, label: 'Okay' },
  { v: 4, label: 'Good' },
  { v: 5, label: 'Great' },
];

export default function EntryEditor({ entryId, onSaved, onDeleted }) {
  const [id, setId] = useState(entryId);
  const [mode, setMode] = useState('free'); // 'free' | 'guided'
  const [prompt, setPrompt] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState(null);
  const [reflection, setReflection] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [supportSuggested, setSupportSuggested] = useState(false);
  const [consent, setConsent] = useState(false);

  // Load an existing entry, or reset for a new one
  useEffect(() => {
    setId(entryId);
    setError('');
    setReflection(null);
    setSupportSuggested(false);
    setConsent(false);
    setDirty(false);
    if (!entryId) {
      setTitle(''); setContent(''); setMood(null); setPrompt(null); setMode('free');
      return;
    }
    getEntry(entryId)
      .then((e) => {
        setTitle(e.title);
        setContent(e.content);
        setMood(e.mood ?? null);
        setReflection(e.reflection);
        setPrompt(e.promptText ? { id: e.promptId, text: e.promptText } : null);
        setMode(e.promptText ? 'guided' : 'free');
      })
      .catch(() => setError('Could not load this entry.'));
  }, [entryId]);

  const edit = (setter) => (e) => { setter(e.target.value); setDirty(true); };

  const save = async () => {
    setBusy('save');
    setError('');
    try {
      const body = { title, content, mood };
      const saved = id ? await updateEntry(id, body) : await createEntry({ ...body, promptId: prompt?.id });
      setId(saved._id);
      if (saved.reflection === null) setReflection(null); // text changed, so an old reflection no longer applies
      setDirty(false);
      onSaved(saved._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save. Your text is still here, so try again.');
    } finally {
      setBusy('');
    }
  };

  const reflect = async () => {
    setBusy('reflect');
    setError('');
    try {
      const res = await reflectOnEntry(id);
      setReflection(res.reflection);
      setSupportSuggested(res.supportSuggested);
      onSaved(id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create a reflection right now.');
    } finally {
      setBusy('');
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return;
    try { await deleteEntry(id); onDeleted(); }
    catch { setError('Could not delete this entry.'); }
  };

  const openSupport = () => window.dispatchEvent(new CustomEvent('open-sos'));

  return (
    <section aria-label="Journal entry" className={ui.card}>
      {!id && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Writing style">
          <button type="button" className={cx(ui.chip, mode === 'free' && ui.chipOn)} onClick={() => { setMode('free'); setPrompt(null); }}>
            Free writing
          </button>
          <button type="button" className={cx(ui.chip, mode === 'guided' && ui.chipOn)} onClick={() => setMode('guided')}>
            Give me a prompt
          </button>
        </div>
      )}

      {mode === 'guided' && !id && <PromptEditor selected={prompt} onSelect={setPrompt} />}
      {prompt && (
        <p className="mb-2 border-l-2 border-violet-400 pl-3 font-serif text-lg italic text-violet-100">{prompt.text}</p>
      )}

      <label className={cx(ui.field, 'mt-3')}>
        Title (optional)
        <input maxLength={120} className={ui.input} value={title} onChange={edit(setTitle)} />
      </label>

      <label className={cx(ui.field, 'mt-4')}>
        {prompt ? 'Your response' : 'What is on your mind?'}
        <textarea
          rows={12}
          value={content}
          onChange={edit(setContent)}
          className={cx(ui.input, 'min-h-[16rem] resize-y font-serif text-lg leading-8')}
        />
      </label>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm text-indigo-200/80">How are you feeling?</legend>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <label
              key={m.v}
              className={cx(ui.chip, 'cursor-pointer focus-within:ring-2 focus-within:ring-violet-300', mood === m.v && ui.chipOn)}
            >
              <input
                type="radio"
                name="mood"
                className="sr-only"
                checked={mood === m.v}
                onChange={() => { setMood(m.v); setDirty(true); }}
              />
              {m.label}
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p className={ui.error} role="alert">{error}</p>}

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          className={cx(ui.btn, ui.primary)}
          onClick={save}
          disabled={busy === 'save' || !content.trim() || (id && !dirty)}
        >
          {busy === 'save' ? 'Saving…' : 'Save entry'}
        </button>
        {id && <button type="button" className={cx(ui.btn, ui.ghost)} onClick={remove}>Delete</button>}
      </div>

      {/* Optional AI reflection: only on saved entries, only with explicit consent */}
      {id && !dirty && (
        <div className="mt-6 rounded-2xl border border-violet-300/20 bg-violet-400/10 p-5">
          <p className={ui.eyebrow}>Reflection</p>
          {reflection ? (
            <p className="mt-3 whitespace-pre-wrap font-serif text-lg leading-8 text-violet-50">{reflection}</p>
          ) : (
            <>
              <p className={cx(ui.muted, 'mt-2')}>
                Want a gentle outside perspective on this entry? It is optional. If you continue, this entry's
                text is sent to an AI service to write the reflection. Nothing is sent unless you choose to.
                It is not therapy or medical advice.
              </p>
              <label className="my-3 flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-violet-400"
                />
                I understand and want a reflection on this entry
              </label>
              <button type="button" className={cx(ui.btn, ui.quiet)} onClick={reflect} disabled={!consent || busy === 'reflect'}>
                {busy === 'reflect' ? 'Reflecting…' : 'Reflect on this entry'}
              </button>
            </>
          )}

          {supportSuggested && (
            <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 p-4" role="alert">
              <p className="mb-3 text-sm">
                Some of what you wrote sounds really heavy. You do not have to carry it alone. Talking to
                someone right now can help.
              </p>
              <button type="button" className={cx(ui.btn, ui.danger)} onClick={openSupport}>Open support options</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}