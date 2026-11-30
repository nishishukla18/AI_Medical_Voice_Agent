import mongoose from 'mongoose';

const encryptedBlob = {
  iv: { type: String, required: true },
  tag: { type: String, required: true },
  data: { type: String, required: true },
};

const journalEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // title, content and AI reflection live inside this encrypted payload
    payload: encryptedBlob,
    mood: { type: Number, min: 1, max: 5 },
    promptId: String,
    promptText: String, // generic prompt text, not personal data
    hasReflection: { type: Boolean, default: false },
    entryDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

journalEntrySchema.index({ user: 1, entryDate: -1 });

export default mongoose.model('JournalEntry', journalEntrySchema);