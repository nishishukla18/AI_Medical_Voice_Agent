import mongoose from 'mongoose';

const sosEventSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    message: { type: String, maxlength: 500 },
    // Only stored if the user explicitly chose to share location
    location: {
      lat: Number,
      lng: Number,
    },
    contactsNotified: [
      {
        contact: { type: mongoose.Schema.Types.ObjectId, ref: 'EmergencyContact' },
        status: { type: String, enum: ['sent', 'failed', 'skipped'], default: 'sent' },
      },
    ],
    status: { type: String, enum: ['triggered', 'resolved'], default: 'triggered' },
    resolvedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('SOSEvent', sosEventSchema);