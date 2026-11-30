/**
 * Sends an SMS to a trusted contact. Uses Twilio if configured,
 * otherwise logs to console (useful in development).
 *
 * npm i twilio
 * .env: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER
 *
 * Note: make sure dotenv is loaded before this module is imported
 * (e.g. `import 'dotenv/config'` at the very top of server.js).
 */
let client = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  const { default: twilio } = await import('twilio'); // top-level await (Node 14.8+)
  client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

export async function sendSMS(to, body) {
  if (!client) {
    console.log(`[DEV SMS] to ${to}: ${body}`);
    return { ok: true, dev: true };
  }
  try {
    await client.messages.create({ to, from: process.env.TWILIO_FROM_NUMBER, body });
    return { ok: true };
  } catch (err) {
    console.error('SMS failed:', err.message);
    return { ok: false };
  }
}