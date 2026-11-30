import JournalEntry from '../models/JournalEntry.js';
import { PROMPT_CATEGORIES, findPrompt } from '../services/journalPrompts.js';
import { encryptJSON, decryptJSON } from '../services/cryptoService.js';
import { generateReflection, looksLikeCrisis } from '../services/reflectService.js';

const MAX_CONTENT = 20000;

const full = (doc) => {
  const { title = '', content = '', reflection = null } = decryptJSON(doc.payload);
  return {
    _id: doc._id,
    title,
    content,
    reflection,
    mood: doc.mood,
    promptId: doc.promptId,
    promptText: doc.promptText,
    entryDate: doc.entryDate,
    updatedAt: doc.updatedAt,
  };
};

const summary = (doc) => {
  const e = full(doc);
  return {
    _id: e._id,
    title: e.title,
    snippet: e.content.slice(0, 120),
    mood: e.mood,
    entryDate: e.entryDate,
    hasReflection: doc.hasReflection,
  };
};

const validMood = (m) => m === undefined || m === null || (Number.isInteger(m) && m >= 1 && m <= 5);

// GET /api/journal/prompts
export const getPrompts = (req, res) => res.json(PROMPT_CATEGORIES);

// GET /api/journal/entries?page=1&limit=20
export const listEntries = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const [docs, total] = await Promise.all([
      JournalEntry.find({ user: req.user._id }).sort({ entryDate: -1 }).skip((page - 1) * limit).limit(limit),
      JournalEntry.countDocuments({ user: req.user._id }),
    ]);
    res.json({ entries: docs.map(summary), total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

// GET /api/journal/entries/:id
export const getEntry = async (req, res, next) => {
  try {
    const doc = await JournalEntry.findOne({ _id: req.params.id, user: req.user._id });
    if (!doc) return res.status(404).json({ message: 'Entry not found.' });
    res.json(full(doc));
  } catch (err) { next(err); }
};

// POST /api/journal/entries   { title?, content, mood?, promptId? }
export const createEntry = async (req, res, next) => {
  try {
    const { title = '', content, mood, promptId } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ message: 'Write something before saving.' });
    if (content.length > MAX_CONTENT) return res.status(400).json({ message: 'This entry is too long.' });
    if (!validMood(mood)) return res.status(400).json({ message: 'Mood must be between 1 and 5.' });

    const prompt = promptId ? findPrompt(promptId) : null;
    const doc = await JournalEntry.create({
      user: req.user._id,
      payload: encryptJSON({ title: title.slice(0, 120), content, reflection: null }),
      mood: mood ?? undefined,
      promptId: prompt?.id,
      promptText: prompt?.text,
    });
    res.status(201).json(full(doc));
  } catch (err) { next(err); }
};

// PUT /api/journal/entries/:id   { title?, content?, mood? }
export const updateEntry = async (req, res, next) => {
  try {
    const doc = await JournalEntry.findOne({ _id: req.params.id, user: req.user._id });
    if (!doc) return res.status(404).json({ message: 'Entry not found.' });

    const current = decryptJSON(doc.payload);
    const { title, content, mood } = req.body;
    if (content !== undefined && (!content.trim() || content.length > MAX_CONTENT)) {
      return res.status(400).json({ message: 'Entry text is empty or too long.' });
    }
    if (!validMood(mood)) return res.status(400).json({ message: 'Mood must be between 1 and 5.' });

    // If the text changed, an old reflection no longer matches it
    const textChanged = content !== undefined && content !== current.content;
    doc.payload = encryptJSON({
      title: title !== undefined ? title.slice(0, 120) : current.title,
      content: content !== undefined ? content : current.content,
      reflection: textChanged ? null : current.reflection,
    });
    if (textChanged) doc.hasReflection = false;
    if (mood !== undefined) doc.mood = mood ?? undefined;
    await doc.save();
    res.json(full(doc));
  } catch (err) { next(err); }
};

// DELETE /api/journal/entries/:id
export const deleteEntry = async (req, res, next) => {
  try {
    const deleted = await JournalEntry.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Entry not found.' });
    res.json({ message: 'Entry deleted.' });
  } catch (err) { next(err); }
};

// POST /api/journal/entries/:id/reflect   { consent: true }
// Nothing is sent to the AI service unless the user explicitly consents on this request.
export const reflectOnEntry = async (req, res, next) => {
  try {
    if (req.body.consent !== true) {
      return res.status(400).json({ message: 'Please confirm you want this entry sent for AI reflection.' });
    }
    const doc = await JournalEntry.findOne({ _id: req.params.id, user: req.user._id });
    if (!doc) return res.status(404).json({ message: 'Entry not found.' });

    const current = decryptJSON(doc.payload);
    const reflection = await generateReflection({ content: current.content, promptText: doc.promptText });

    doc.payload = encryptJSON({ ...current, reflection });
    doc.hasReflection = true;
    await doc.save();

    res.json({ reflection, supportSuggested: looksLikeCrisis(current.content) });
  } catch (err) {
    if (/not configured|Could not generate/.test(err.message)) {
      return res.status(503).json({ message: err.message });
    }
    next(err);
  }
};