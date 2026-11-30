import mongoose from 'mongoose';

const emergencyContactSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    // E.164 format, e.g. +919876543210
    phone: {
      type: String,
      required: true,
      match: [/^\+[1-9]\d{7,14}$/, 'Phone must be in international format, e.g. +919876543210'],
    },
    relationship: { type: String, trim: true, maxlength: 40 },
  },
  { timestamps: true }
);

export default mongoose.model('EmergencyContact', emergencyContactSchema);