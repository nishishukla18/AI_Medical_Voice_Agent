import express from 'express';
import rateLimit from 'express-rate-limit';
import protect from '../middleware/authMiddleware.js'; // default export; sets req.user to the full User document
import { requireUnlocked } from '../middleware/journalLockMiddleware.js';
import * as lock from '../controllers/journalLockController.js';
import * as j from '../controllers/journalController.js';

const router = express.Router();

const reflectLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'You have reached the hourly limit for reflections. Try again later.' },
});

router.use(protect);

// Lock management (not gated by the lock itself)
router.get('/lock/status', lock.lockStatus);
router.post('/lock/set', lock.setLock);
router.post('/lock/unlock', lock.unlock);
router.post('/lock/remove', lock.removeLock);

// Everything below requires the journal to be unlocked
router.use(requireUnlocked);
router.get('/prompts', j.getPrompts);
router.route('/entries').get(j.listEntries).post(j.createEntry);
router.route('/entries/:id').get(j.getEntry).put(j.updateEntry).delete(j.deleteEntry);
router.post('/entries/:id/reflect', reflectLimiter, j.reflectOnEntry);

export default router;