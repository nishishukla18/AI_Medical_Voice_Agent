// Shared Tailwind class strings in the EmpathAI theme (deep indigo + violet accent).
// Usage: className={cx(ui.btn, ui.primary)}
// Tailwind v3: make sure tailwind.config.js "content" includes "./src/**/*.{js,jsx}" so this file is scanned.
export const cx = (...c) => c.filter(Boolean).join(' ');

export const ui = {
  // layout and text
  page: 'mx-auto w-full max-w-5xl px-4 pb-24 pt-8 text-white',
  h1: 'font-serif text-3xl font-semibold tracking-tight',
  h2: 'font-serif text-xl font-semibold',
  eyebrow: 'font-mono text-xs uppercase tracking-widest text-violet-300',
  muted: 'text-sm text-[#9C97BE]',
  error: 'mt-2 text-sm text-rose-300',

  // surfaces
  card: 'rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur',

  // forms
  field: 'grid gap-1.5 text-sm text-indigo-200/80',
  input:
    'w-full rounded-xl border border-white/15 bg-[#0f1330]/70 px-3.5 py-2.5 text-white placeholder:text-indigo-200/40 focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-300/40',

  // buttons (combine btn + one variant)
  btn: 'inline-flex items-center justify-center whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-50',
  primary: 'bg-violet-400 text-[#12163a] hover:bg-violet-300',
  quiet: 'bg-violet-400/15 text-violet-200 hover:bg-violet-400/25',
  ghost: 'border border-white/15 text-white hover:bg-white/10',
  danger: 'bg-rose-600 text-white hover:bg-rose-500',

  // chips
  chip: 'rounded-full border border-white/15 px-3.5 py-2 text-sm text-indigo-100 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300',
  chipOn: 'border-violet-400 bg-violet-400 text-[#12163a] hover:bg-violet-400',
};