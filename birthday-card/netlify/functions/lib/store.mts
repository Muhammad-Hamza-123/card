import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";
import { buildJaveriaCardRecord } from "./javeria-seed.mts";
import type { StoredCardRecord } from "./types.mts";

const RESERVED_SLUGS = new Set([
  "javeria",
  "jav",
  "create",
  "new",
  "api",
  "assets",
  "public",
  "static",
  "admin",
  "login",
  "logout",
  "register",
  "about",
  "privacy",
  "terms",
  "health",
  "netlify",
  "functions",
  "card",
  "cards",
  "v",
  "c",
  "index",
  "404",
  "500",
]);

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;

function cardsStore() {
  return getStore({ name: "birthday-cards-v1", consistency: "strong" });
}

function rateLimitStore() {
  return getStore({ name: "birthday-rate-limits-v1", consistency: "strong" });
}

export function canonicalizeSlug(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === "jav") return "javeria";
  if (!SLUG_REGEX.test(cleaned)) return null;
  return cleaned;
}

export function normalizeRequestedSlug(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/g, "");
  return base.length >= 2 ? base : "wish";
}

function randomSuffix(length = 5): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export async function getCardRecord(
  rawSlug: string
): Promise<StoredCardRecord | null> {
  const slug = canonicalizeSlug(rawSlug);
  if (!slug) return null;

  const store = cardsStore();
  const key = `card:${slug}`;
  const existing = (await store.get(key, {
    type: "json",
    consistency: "strong",
  })) as StoredCardRecord | null;

  if (existing) {
    return existing;
  }

  if (slug === "javeria") {
    const seeded = buildJaveriaCardRecord();
    const { modified } = await store.setJSON(key, seeded, { onlyIfNew: true });
    if (modified) return seeded;
    return (await store.get(key, {
      type: "json",
      consistency: "strong",
    })) as StoredCardRecord | null;
  }

  return null;
}

export async function saveNewCardWithUniqueSlug(
  requestedInput: string,
  alwaysPrivateUrl: boolean,
  buildRecord: (finalSlug: string) => StoredCardRecord
): Promise<{ slug: string; wasTakenOrPrivate: boolean }> {
  const store = cardsStore();
  const base = normalizeRequestedSlug(requestedInput);

  // Ensure Javeria's reserved slug is seeded before checking collisions
  if (base === "javeria" || base === "jav") {
    await getCardRecord("javeria");
  }

  const mustUseSuffix = alwaysPrivateUrl || RESERVED_SLUGS.has(base);

  for (let attempt = 0; attempt < 10; attempt++) {
    const useSuffix = mustUseSuffix || attempt > 0;
    const candidate = useSuffix ? `${base}-${randomSuffix(attempt > 3 ? 6 : 5)}` : base;
    if (!SLUG_REGEX.test(candidate)) continue;
    if (RESERVED_SLUGS.has(candidate)) continue;

    const record = buildRecord(candidate);
    const { modified } = await store.setJSON(`card:${candidate}`, record, {
      onlyIfNew: true,
    });
    if (modified) {
      return {
        slug: candidate,
        wasTakenOrPrivate: useSuffix,
      };
    }
  }

  throw new Error("Could not allocate a unique card URL. Please try again.");
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export async function consumeRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const store = rateLimitStore();
  const now = Date.now();
  const current = (await store.get(bucketKey, {
    type: "json",
    consistency: "strong",
  })) as RateLimitEntry | null;

  if (!current || current.resetAt <= now) {
    await store.setJSON(bucketKey, {
      count: 1,
      resetAt: now + windowMs,
    } satisfies RateLimitEntry);
    return { allowed: true, retryAfterSec: 0 };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  await store.setJSON(bucketKey, {
    count: current.count + 1,
    resetAt: current.resetAt,
  } satisfies RateLimitEntry);

  return { allowed: true, retryAfterSec: 0 };
}

export async function clearRateLimit(bucketKey: string): Promise<void> {
  try {
    await rateLimitStore().delete(bucketKey);
  } catch {
    // Non-fatal cleanup
  }
}
