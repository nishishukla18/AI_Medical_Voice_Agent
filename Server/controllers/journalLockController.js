import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import JournalLock from '../models/JournalLock.js';

const PIN_RE = /^\d{4,6}$/;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;
const TOKEN_TTL = '15m';

async function checkPin(lock, pin) {
  if (lock.lockedUntil && lock.lockedUntil > new Date()) {
    const mins = Math.ceil((lock.lockedUntil - Date.now()) / 60000);
    return { ok: false, status: 429, message: `Too many attempts. Try again in ${mins} minute(s).` };
  }
  const ok = typeof pin === 'string' && (await bcrypt.compare(pin, lock.pinHash));
  if (!ok) {
    lock.failedAttempts += 1;
    if (lock.failedAttempts >= MAX_ATTEMPTS) {
      lock.lockedUntil = new Date(Date.now() + LOCKOUT_MS);
      lock.failedAttempts = 0;
    }
    await lock.save();
    return { ok: false, status: 401, message: 'Incorrect PIN.' };
  }
  lock.failedAttempts = 0;
  lock.lockedUntil = undefined;
  await lock.save();
  return { ok: true };
}

// GET /api/journal/lock/status
export const lockStatus = async (req, res, next) => {
  try {
    const lock = await JournalLock.exists({ user: req.user._id });
    res.json({ enabled: !!lock });
  } catch (err) { next(err); }
};

// POST /api/journal/lock/set   { pin, currentPin? }  (currentPin required when changing)
export const setLock = async (req, res, next) => {
  try {
    const { pin, currentPin } = req.body;
    if (!PIN_RE.test(pin || '')) return res.status(400).json({ message: 'PIN must be 4 to 6 digits.' });

    let lock = await JournalLock.findOne({ user: req.user._id });
    if (lock) {
      const check = await checkPin(lock, currentPin);
      if (!check.ok) return res.status(check.status).json({ message: check.message });
      lock.pinHash = await bcrypt.hash(pin, 10);
      await lock.save();
    } else {
      lock = await JournalLock.create({ user: req.user._id, pinHash: await bcrypt.hash(pin, 10) });
    }
    res.json({ enabled: true });
  } catch (err) { next(err); }
};

// POST /api/journal/lock/unlock   { pin }  ->  { token }
export const unlock = async (req, res, next) => {
  try {
    const lock = await JournalLock.findOne({ user: req.user._id });
    if (!lock) return res.json({ token: null });

    const check = await checkPin(lock, req.body.pin);
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    const token = jwt.sign({ sub: String(req.user._id), purpose: 'journal' }, process.env.JWT_SECRET, {
      expiresIn: TOKEN_TTL,
    });
    res.json({ token });
  } catch (err) { next(err); }
};

// POST /api/journal/lock/remove   { pin }
export const removeLock = async (req, res, next) => {
  try {
    const lock = await JournalLock.findOne({ user: req.user._id });
    if (!lock) return res.json({ enabled: false });

    const check = await checkPin(lock, req.body.pin);
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    await lock.deleteOne();
    res.json({ enabled: false });
  } catch (err) { next(err); }
};