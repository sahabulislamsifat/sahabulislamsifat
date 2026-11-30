import crypto from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const TOTP_STEP_SECONDS = 30;
const TOTP_DIGITS = 6;
const TOTP_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 12; // 12h bounded session window

export const TOTP_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-sis-totp"
    : "sis-totp";

/** Parse a 32-byte key from 64-char hex or base64 env value. */
export function parseEncryptionKey(rawKey: string | undefined): Buffer {
  if (!rawKey) {
    throw new Error("TOTP_ENCRYPTION_KEY is not configured.");
  }

  const trimmed = rawKey.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }

  const base64Buf = Buffer.from(trimmed, "base64");
  if (base64Buf.length === 32) {
    return base64Buf;
  }

  throw new Error(
    "TOTP_ENCRYPTION_KEY must be a 32-byte hex (64 chars) or base64 string."
  );
}

/** Encrypt plaintext TOTP secret with AES-256-GCM (v1.<iv>.<tag>.<ciphertext>). */
export function encryptTotpSecret(
  plaintextSecret: string,
  rawKey = process.env.TOTP_ENCRYPTION_KEY
): string {
  const key = parseEncryptionKey(rawKey);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintextSecret, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

/** Decrypt AES-256-GCM encrypted TOTP secret and verify authentication tag. */
export function decryptTotpSecret(
  payload: string,
  rawKey = process.env.TOTP_ENCRYPTION_KEY
): string {
  const parts = payload.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted TOTP payload format.");
  }

  const [, ivB64, tagB64, cipherB64] = parts;
  const key = parseEncryptionKey(rawKey);
  const iv = Buffer.from(ivB64, "base64url");
  const authTag = Buffer.from(tagB64, "base64url");
  const encrypted = Buffer.from(cipherB64, "base64url");

  if (iv.length !== 12 || authTag.length !== 16) {
    throw new Error("Invalid AES-GCM IV or auth tag length.");
  }

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
}

function encodeBase32(bytes: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

function decodeBase32(input: string): Buffer {
  const normalized = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (const char of normalized) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) {
      throw new Error("Invalid Base32 character in TOTP secret.");
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return Buffer.from(output);
}

/** Generate a 20-byte random Base32 TOTP secret. */
export function generateTotpSecret(): string {
  return encodeBase32(crypto.randomBytes(20));
}

/** Build standard otpauth:// URI for authenticator apps. */
export function buildOtpAuthUri(email: string, secret: string): string {
  const issuer = encodeURIComponent("Sahabul Islam Sifat Control Plane");
  const label = encodeURIComponent(`Sahabul Islam Sifat:${email}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=${TOTP_DIGITS}&period=${TOTP_STEP_SECONDS}`;
}

/** Compute an RFC 6238 HMAC-SHA1 6-digit TOTP token for a timestamp in ms. */
export function generateTotpCode(secret: string, timestampMs = Date.now()): string {
  const key = decodeBase32(secret);
  const counter = Math.floor(timestampMs / 1000 / TOTP_STEP_SECONDS);
  const counterBuffer = Buffer.alloc(8);
  counterBuffer.writeBigUInt64BE(BigInt(counter), 0);

  const hmac = crypto.createHmac("sha1", key).update(counterBuffer).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = binary % 10 ** TOTP_DIGITS;
  return otp.toString().padStart(TOTP_DIGITS, "0");
}

/** Verify a 6-digit TOTP code with ±1 window step tolerance using timingSafeEqual. */
export function verifyTotpCode(
  secret: string,
  candidateCode: string,
  timestampMs = Date.now(),
  windowSteps = 1
): boolean {
  const sanitized = candidateCode.trim();
  if (!/^\d{6}$/.test(sanitized)) {
    return false;
  }

  const candidateBuf = Buffer.from(sanitized, "utf8");
  for (let step = -windowSteps; step <= windowSteps; step++) {
    const stepTime = timestampMs + step * TOTP_STEP_SECONDS * 1000;
    const expected = generateTotpCode(secret, stepTime);
    const expectedBuf = Buffer.from(expected, "utf8");
    if (
      expectedBuf.length === candidateBuf.length &&
      crypto.timingSafeEqual(expectedBuf, candidateBuf)
    ) {
      return true;
    }
  }

  return false;
}

function getSigningSecret(overrideSecret?: string): string {
  const secret = overrideSecret ?? process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured.");
  }
  return secret;
}

/** Sign an HttpOnly TOTP verification cookie bound to owner email & JWT nonce. */
export function signTotpSessionCookie(
  email: string,
  sessionNonce: string,
  nowSeconds = Math.floor(Date.now() / 1000),
  signingSecret?: string
): string {
  const exp = nowSeconds + TOTP_COOKIE_MAX_AGE_SECONDS;
  const payload = `${email.toLowerCase()}|${sessionNonce}|${exp}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret(signingSecret))
    .update(payload)
    .digest("base64url");

  return `${Buffer.from(payload, "utf8").toString("base64url")}.${sig}`;
}

/** Verify an HMAC-signed TOTP session cookie matches email, nonce, and expiry. */
export function verifyTotpSessionCookie(
  token: string | undefined,
  email: string,
  sessionNonce: string,
  nowSeconds = Math.floor(Date.now() / 1000),
  signingSecret?: string
): boolean {
  if (!token) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payloadB64, providedSig] = parts;
  let payload: string;
  try {
    payload = Buffer.from(payloadB64, "base64url").toString("utf8");
  } catch {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret(signingSecret))
    .update(payload)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return false;
  }

  const segments = payload.split("|");
  if (segments.length !== 3) {
    return false;
  }

  const [cookieEmail, cookieNonce, expRaw] = segments;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < nowSeconds) {
    return false;
  }

  return (
    cookieEmail === email.toLowerCase() && cookieNonce === sessionNonce
  );
}
