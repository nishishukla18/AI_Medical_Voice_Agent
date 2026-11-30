import jwt from 'jsonwebtoken';
import JournalLock from '../models/JournalLock.js';

/**
 * If the user has enabled the journal lock, every journal request must carry a
 * valid short-lived unlock token in the `x-journal-token` header.
 * Must run after your auth middleware (needs req.user).
 */
export async function requireUnlocked(req, res, next) {
  try {
    const lock = await JournalLock.findOne({ user: req.user._id }).select('_id');
    if (!lock) return next(); // lock not enabled

    try {
      const p = jwt.verify(req.headers['x-journal-token'], process.env.JWT_SECRET);
      if (p.purpose === 'journal' && p.sub === String(req.user._id)) return next();
    } catch {
      /* fall through to 423 */
    }
    return res.status(423).json({ code: 'JOURNAL_LOCKED', message: 'Your journal is locked.' });
  } catch (err) {
    next(err);
  }
}