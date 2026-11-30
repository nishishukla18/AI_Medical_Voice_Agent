import crypto from 'crypto';

// Generate a key once and put it in .env:
//   node -e "console.log(crypto.randomBytes(32).toString('hex'))"
//   JOURNAL_ENCRYPTION_KEY=<64 hex chars>
function getKey() {
  const key = Buffer.from(process.env.JOURNAL_ENCRYPTION_KEY || '', 'hex');
  if (key.length !== 32) {
    throw new Error('JOURNAL_ENCRYPTION_KEY must be 64 hex characters (32 bytes).');
  }
  return key;
}

/** Encrypts any JSON-serialisable object with AES-256-GCM. */
export function encryptJSON(obj) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(obj), 'utf8'), cipher.final()]);
  return {
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: data.toString('base64'),
  };
}

export function decryptJSON({ iv, tag, data }) {
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  const out = Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]);
  return JSON.parse(out.toString('utf8'));
}