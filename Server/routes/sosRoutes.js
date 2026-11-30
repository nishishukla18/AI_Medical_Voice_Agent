import express from 'express';
import rateLimit from 'express-rate-limit'; // npm i express-rate-limit
import protect from '../middleware/authMiddleware.js'; // default export; sets req.user to the full User document
import * as c from '../controllers/sosController.js';

const router = express.Router();

// Prevent SMS abuse: max 3 SOS triggers per 10 minutes per user/IP
const triggerLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many alerts sent recently. Please call a helpline if you need help right now.' },
});

router.get('/helplines', c.getHelplines); // public on purpose

router.use(protect);
router.route('/contacts').get(c.listContacts).post(c.addContact);
router.delete('/contacts/:id', c.deleteContact);
router.post('/trigger', triggerLimiter, c.triggerSOS);
router.patch('/:id/resolve', c.resolveSOS);

export default router;