import crypto from "node:crypto";
import type { EncryptedBlobPayload } from "./types.mts";

declare const Netlify:
  | {
      env: {
        get: (key: string) => string | undefined;
      };
    }
  | undefined;

function readEnv(key: string): string | undefined {
  if (typeof Netlify !== "undefined" && Netlify?.env) {
    return Netlify.env.get(key);
  }
  return process.env[key];
}

function deriveKeyFromEnv(envKey: string, devLabel: string): Buffer {
  const raw = readEnv(envKey);
  if (raw && /^[0-9a-fA-F]{64}$/.test(raw.trim())) {
    return Buffer.from(raw.trim(), "hex");
  }
  if (raw && raw.trim().length >= 16) {
    return crypto.createHash("sha256").update(raw.trim()).digest();
  }
  const context = readEnv("CONTEXT");
  const isLocal =
    readEnv("NETLIFY_LOCAL") === "true" ||
    readEnv("NODE_ENV") === "development" ||
    !context ||
    context === "dev";
  if (!isLocal) {
    throw new Error(`Missing required environment secret: ${envKey}`);
  }
  // Local dev fallback only; production always uses Netlify environment variables.
  return crypto.createHash("sha256").update(`local-dev-${devLabel}`).digest();
}

export function normalizeWord(word: string): string {
  return word.trim().toLowerCase().replace(/\s+/g, " ");
}

export function hashPasscodeWord(
  salt: string,
  word: string,
  stepIndex: number
): string {
  const normalized = normalizeWord(word);
  const derived = crypto.scryptSync(
    normalized,
    `${salt}:step:${stepIndex}`,
    32
  );
  return derived.toString("hex");
}

export function verifyPasscodeWord(
  salt: string,
  candidateWord: string,
  stepIndex: number,
  expectedHex: string
): boolean {
  const candidateHex = hashPasscodeWord(salt, candidateWord, stepIndex);
  const a = Buffer.from(candidateHex, "hex");
  const b = Buffer.from(expectedHex, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function encryptJson<T>(payload: T): EncryptedBlobPayload {
  const key = deriveKeyFromEnv("CARD_MASTER_KEY", "master-key");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString("base64url"),
    tag: tag.toString("base64url"),
    data: encrypted.toString("base64url"),
  };
}

export function decryptJson<T>(blob: EncryptedBlobPayload): T {
  const key = deriveKeyFromEnv("CARD_MASTER_KEY", "master-key");
  const iv = Buffer.from(blob.iv, "base64url");
  const tag = Buffer.from(blob.tag, "base64url");
  const data = Buffer.from(blob.data, "base64url");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return JSON.parse(decrypted.toString("utf8")) as T;
}

export interface UnlockTokenPayload {
  slug: string;
  step: number;
  exp: number;
}

export function signUnlockToken(payload: UnlockTokenPayload): string {
  const key = deriveKeyFromEnv("SESSION_SIGNING_KEY", "signing-key");
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", key).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyUnlockToken(
  token: string | undefined,
  expectedSlug: string
): UnlockTokenPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const key = deriveKeyFromEnv("SESSION_SIGNING_KEY", "signing-key");
  const expectedSig = crypto
    .createHmac("sha256", key)
    .update(body)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as UnlockTokenPayload;
    if (
      parsed.slug !== expectedSlug ||
      typeof parsed.step !== "number" ||
      parsed.step < 0 ||
      parsed.step > 3 ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hashIpAddress(ip: string): string {
  const key = deriveKeyFromEnv("SESSION_SIGNING_KEY", "ip-hash-key");
  return crypto.createHmac("sha256", key).update(ip).digest("hex").slice(0, 24);
}
