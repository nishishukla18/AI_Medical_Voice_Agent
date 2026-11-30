import EmergencyContact from '../models/EmergencyContact.js';
import SOSEvent from '../models/SOSEvent.js';
import helplines from '../services/helplines.js';
import { sendSMS } from '../services/notifyService.js';

const MAX_CONTACTS = 5;

// GET /api/sos/helplines?country=IN   (public, works without login)
export const getHelplines = (req, res) => {
  const country = (req.query.country || '').toUpperCase();
  res.json({ country: helplines[country] ? country : 'default', helplines: helplines[country] || helplines.default });
};

// GET /api/sos/contacts
export const listContacts = async (req, res, next) => {
  try {
    const contacts = await EmergencyContact.find({ user: req.user._id }).sort('createdAt');
    res.json(contacts);
  } catch (err) { next(err); }
};

// POST /api/sos/contacts
export const addContact = async (req, res, next) => {
  try {
    const count = await EmergencyContact.countDocuments({ user: req.user._id });
    if (count >= MAX_CONTACTS) {
      return res.status(400).json({ message: `You can add up to ${MAX_CONTACTS} trusted contacts.` });
    }
    const { name, phone, relationship } = req.body;
    const contact = await EmergencyContact.create({ user: req.user._id, name, phone, relationship });
    res.status(201).json(contact);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0].message });
    }
    next(err);
  }
};

// DELETE /api/sos/contacts/:id
export const deleteContact = async (req, res, next) => {
  try {
    const deleted = await EmergencyContact.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Contact not found.' });
    res.json({ message: 'Contact removed.' });
  } catch (err) { next(err); }
};

// POST /api/sos/trigger
// body: { notifyContacts: boolean, message?: string, location?: { lat, lng } }
export const triggerSOS = async (req, res, next) => {
  try {
    const { notifyContacts = false, message, location } = req.body;
    const displayName = req.user.displayName || req.user.username || req.user.name || 'Someone';

    const event = await SOSEvent.create({
      user: req.user._id,
      message: message?.slice(0, 500),
      location: location && Number.isFinite(location.lat) && Number.isFinite(location.lng) ? location : undefined,
    });

    let results = [];
    if (notifyContacts) {
      const contacts = await EmergencyContact.find({ user: req.user._id });
      const mapsLink = event.location
        ? ` Their location: https://maps.google.com/?q=${event.location.lat},${event.location.lng}`
        : '';
      const body =
        `${displayName} has said they need support right now and chose you as a trusted contact. ` +
        `Please call or check in with them.${mapsLink}`;

      results = await Promise.all(
        contacts.map(async (c) => {
          const r = await sendSMS(c.phone, body);
          return { contact: c._id, status: r.ok ? 'sent' : 'failed' };
        })
      );
      event.contactsNotified = results;
      await event.save();
    }

    res.status(201).json({
      eventId: event._id,
      notified: results.filter((r) => r.status === 'sent').length,
      failed: results.filter((r) => r.status === 'failed').length,
    });
  } catch (err) { next(err); }
};

// PATCH /api/sos/:id/resolve   ("I'm okay now")
export const resolveSOS = async (req, res, next) => {
  try {
    const event = await SOSEvent.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: 'resolved', resolvedAt: new Date() },
      { new: true }
    );
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    res.json({ message: 'Marked as resolved.' });
  } catch (err) { next(err); }
};