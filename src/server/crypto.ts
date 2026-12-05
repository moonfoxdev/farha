import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";

function key(name: "INVITE_SECRET_KEY" | "SESSION_SECRET"): Buffer {
  const raw = process.env[name];
  if (!raw) throw new Error(`${name} is not set (see .env.example)`);
  const buf = Buffer.from(raw, "base64");
  if (buf.length < 32) throw new Error(`${name} must be at least 32 bytes, base64-encoded`);
  return buf.subarray(0, 32);
}

/** AES-256-GCM. Output: base64url(iv).base64url(tag).base64url(ciphertext) */
export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key("INVITE_SECRET_KEY"), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), enc].map((b) => b.toString("base64url")).join(".");
}

export function decryptSecret(payload: string): string {
  const [iv, tag, enc] = payload.split(".").map((p) => Buffer.from(p, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", key("INVITE_SECRET_KEY"), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
}

export function hmac(data: string): string {
  return createHmac("sha256", key("SESSION_SECRET")).update(data).digest("base64url");
}

export function sha256(data: string): string {
  return createHash("sha256").update(data).digest("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

// No 0/o, 1/l/i: easy to read aloud and type.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function randomCode(length: number, alphabet = ALPHABET): string {
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[randomInt(alphabet.length)];
  return out;
}
