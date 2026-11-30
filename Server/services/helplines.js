// IMPORTANT: verify every number before launch and re-check periodically.
// Add more countries as needed. "default" is used when the country is unknown.
export default {
  IN: [
    { name: 'Emergency services (India)', phone: '112', description: 'Police, ambulance, fire', available: '24/7' },
    { name: 'Tele-MANAS', phone: '14416', description: 'Government mental health helpline', available: '24/7' },
    { name: 'KIRAN', phone: '18005990019', description: 'Mental health rehabilitation helpline', available: '24/7' },
  ],
  US: [
    { name: 'Emergency services', phone: '911', description: 'Police, ambulance, fire', available: '24/7' },
    { name: '988 Suicide & Crisis Lifeline', phone: '988', description: 'Call or text', available: '24/7' },
  ],
  GB: [
    { name: 'Emergency services', phone: '999', description: 'Police, ambulance, fire', available: '24/7' },
    { name: 'Samaritans', phone: '116123', description: 'Emotional support', available: '24/7' },
  ],
  default: [
    { name: 'Local emergency number', phone: '112', description: 'Works in many countries', available: '24/7' },
  ],
};