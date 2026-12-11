import crypto from "node:crypto";
import type { Context } from "@netlify/functions";
import {
  decryptJson,
  encryptJson,
  hashIpAddress,
  hashPasscodeWord,
  signUnlockToken,
  verifyPasscodeWord,
  verifyUnlockToken,
} from "./lib/crypto.mts";
import {
  clearRateLimit,
  consumeRateLimit,
  getCardRecord,
  saveNewCardWithUniqueSlug,
} from "./lib/store.mts";
import type {
  BackgroundId,
  CardTheme,
  EnabledModules,
  FontStyle,
  GratitudeCardItem,
  OpenWhenItem,
  PrivateCardContent,
  QuizQuestionItem,
  RelationType,
  SpecialDateConfig,
  StoredCardRecord,
  TimelineItem,
} from "./lib/types.mts";

const VALID_THEMES = new Set<CardTheme>(["rose", "royal", "sunset", "emerald", "ocean"]);
const VALID_BACKGROUNDS = new Set<BackgroundId>([
  "romantic",
  "friend",
  "family",
  "sunset",
  "ocean",
  "solid",
]);
const VALID_FONTS = new Set<FontStyle>(["romantic", "classic", "modern", "playful"]);
const VALID_RELATIONS = new Set<RelationType>(["partner", "friend", "parent", "sibling", "custom"]);
const UNLOCK_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function securityHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...extra,
  };
}

function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: securityHeaders(headers),
  });
}

function cookieNameForSlug(slug: string): string {
  return `bc_unlock_${slug}`;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.toLowerCase() === "https";
  return req.url.startsWith("https://");
}

function setUnlockCookie(
  req: Request,
  context: Context,
  slug: string,
  step: number
): void {
  const token = signUnlockToken({
    slug,
    step,
    exp: Date.now() + UNLOCK_TTL_MS,
  });
  context.cookies.set({
    name: cookieNameForSlug(slug),
    value: token,
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: "Lax",
    path: "/",
    maxAge: Math.floor(UNLOCK_TTL_MS / 1000),
  });
}

function cleanText(val: unknown, maxLen: number, fallback = ""): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.replace(/\u0000/g, "").trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function cleanStringArray(
  val: unknown,
  maxItems: number,
  maxLen: number
): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => cleanText(item, maxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function cleanGratitudeCards(val: unknown): GratitudeCardItem[] {
  if (!Array.isArray(val)) return [];
  const parsed: GratitudeCardItem[] = [];
  for (const item of val.slice(0, 10)) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const title = cleanText(obj.title, 80);
    const tag = cleanText(obj.tag, 50, "With Love");
    const body = cleanText(obj.body, 500);
    if (title && body) {
      parsed.push({ title, tag, body });
    }
  }
  return parsed;
}

function cleanTimelineItems(val: unknown): TimelineItem[] {
  if (!Array.isArray(val)) return [];
  const parsed: TimelineItem[] = [];
  for (const item of val.slice(0, 10)) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const date = cleanText(obj.date, 40, "Special Moment");
    const title = cleanText(obj.title, 80);
    const detail = cleanText(obj.detail, 350);
    if (title && detail) {
      parsed.push({ date, title, detail });
    }
  }
  return parsed;
}

function cleanOpenWhen(val: unknown): OpenWhenItem[] {
  if (!Array.isArray(val)) return [];
  const parsed: OpenWhenItem[] = [];
  for (const item of val.slice(0, 8)) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const label = cleanText(obj.label, 90);
    const message = cleanText(obj.message, 500);
    if (label && message) {
      parsed.push({ label, message });
    }
  }
  return parsed;
}

function cleanQuizQuestions(val: unknown): QuizQuestionItem[] {
  if (!Array.isArray(val)) return [];
  const parsed: QuizQuestionItem[] = [];
  for (const item of val.slice(0, 5)) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const question = cleanText(obj.question, 160);
    const options = cleanStringArray(obj.options, 4, 80);
    const idxNum = Number(obj.correctIndex);
    const correctIndex =
      Number.isInteger(idxNum) && idxNum >= 0 && idxNum < options.length
        ? idxNum
        : 0;
    const funReply = cleanText(obj.funReply, 220, "Spot on! You know us so well!");
    if (question && options.length >= 2) {
      parsed.push({ question, options, correctIndex, funReply });
    }
  }
  return parsed;
}

function getClientIp(req: Request, context: Context): string {
  if (context.ip) return context.ip;
  const forwarded =
    req.headers.get("x-nf-client-connection-ip") ||
    req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown-ip";
}

function parseApiRoute(req: Request): string {
  const url = new URL(req.url);
  let path = url.pathname;
  if (path.startsWith("/.netlify/functions/api")) {
    path = path.slice("/.netlify/functions/api".length);
  } else if (path.startsWith("/api")) {
    path = path.slice("/api".length);
  }
  if (!path.startsWith("/")) path = "/" + path;
  return path.replace(/\/+$/, "") || "/";
}

async function readJsonBody(
  req: Request,
  maxBytes = 98304
): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > maxBytes) {
    throw new Error("PAYLOAD_TOO_LARGE");
  }
  if (!text.trim()) return {};
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }
  return parsed as Record<string, unknown>;
}

async function handleCreateCard(req: Request, context: Context): Promise<Response> {
  const ipHash = hashIpAddress(getClientIp(req, context));
  const rate = await consumeRateLimit(`create:${ipHash}`, 20, 60 * 60 * 1000);
  if (!rate.allowed) {
    return jsonResponse(
      {
        ok: false,
        error: "Too many cards created recently. Please wait a bit and try again.",
      },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  let body: Record<string, unknown> | null;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === "PAYLOAD_TOO_LARGE") {
      return jsonResponse(
        { ok: false, error: "Card payload is too large (max 96KB)." },
        413
      );
    }
    return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
  }
  if (!body) {
    return jsonResponse(
      { ok: false, error: "Request body must be a JSON object." },
      400
    );
  }

  const recipientName = cleanText(body.recipientName, 50);
  const senderName = cleanText(body.senderName, 50, "Someone Special");
  if (!recipientName) {
    return jsonResponse(
      { ok: false, error: "Recipient name is required." },
      400
    );
  }

  const requestedSlug = cleanText(body.requestedSlug, 40) || recipientName;
  const alwaysPrivateUrl = Boolean(body.alwaysPrivateUrl);

  const lockObj = (body.lock && typeof body.lock === "object"
    ? body.lock
    : {}) as Record<string, unknown>;

  const rawWords = Array.isArray(lockObj.words) ? lockObj.words : [];
  if (rawWords.length !== 3) {
    return jsonResponse(
      { ok: false, error: "Exactly 3 secret passcode words are required." },
      400
    );
  }

  const words = rawWords.map((w) => cleanText(w, 60));
  if (words.some((w) => w.length === 0)) {
    return jsonResponse(
      { ok: false, error: "All 3 secret passcode words must be non-empty." },
      400
    );
  }

  const rawHints = Array.isArray(lockObj.hints) ? lockObj.hints : [];
  const h0 = cleanStringArray(rawHints[0], 5, 180);
  const h1 = cleanStringArray(rawHints[1], 5, 180);
  const h2 = cleanStringArray(rawHints[2], 5, 180);
  const hints: [string[], string[], string[]] = [
    h0.length ? h0 : ["Think about the first secret clue!"],
    h1.length ? h1 : ["Think about the second secret clue!"],
    h2.length ? h2 : ["Think about the final secret clue!"],
  ];

  const dateObj = (body.specialDate && typeof body.specialDate === "object"
    ? body.specialDate
    : {}) as Record<string, unknown>;
  const monthNum = Number(dateObj.month);
  const dayNum = Number(dateObj.day);
  const validMonth =
    Number.isInteger(monthNum) && monthNum >= 1 && monthNum <= 12
      ? monthNum
      : 12;
  const validDay =
    Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= 31 ? dayNum : 25;
  const specialDate: SpecialDateConfig = {
    month: validMonth,
    day: validDay,
    label: cleanText(dateObj.label, 40, "Your Special Day"),
    lockUntilDate: Boolean(dateObj.lockUntilDate),
  };

  const contentObj = (body.content && typeof body.content === "object"
    ? body.content
    : {}) as Record<string, unknown>;

  const rawTheme = cleanText(contentObj.theme, 20, "rose") as CardTheme;
  const theme: CardTheme = VALID_THEMES.has(rawTheme) ? rawTheme : "rose";

  const rawBg = cleanText(contentObj.backgroundId, 20, "romantic") as BackgroundId;
  const backgroundId: BackgroundId = VALID_BACKGROUNDS.has(rawBg)
    ? rawBg
    : "romantic";

  const rawFont = cleanText(contentObj.fontStyle, 20, "romantic") as FontStyle;
  const fontStyle: FontStyle = VALID_FONTS.has(rawFont) ? rawFont : "romantic";

  const rawRelation = cleanText(contentObj.relationType, 20, "partner") as RelationType;
  const relationType: RelationType = VALID_RELATIONS.has(rawRelation)
    ? rawRelation
    : "partner";
  const relationLabel = cleanText(contentObj.relationLabel, 40, "Special Person");

  const rawHex = cleanText(contentObj.customAccentHex, 10);
  const customAccentHex = /^#[0-9a-fA-F]{6}$/.test(rawHex) ? rawHex : undefined;

  const modsObj = (contentObj.enabledModules &&
  typeof contentObj.enabledModules === "object"
    ? contentObj.enabledModules
    : {}) as Record<string, unknown>;

  const enabledModules: EnabledModules = {
    countdown: modsObj.countdown !== false,
    scratchCard: modsObj.scratchCard !== false,
    memoryReel: Boolean(modsObj.memoryReel),
    coupons: Boolean(modsObj.coupons),
    gratitudeCards: Boolean(modsObj.gratitudeCards),
    secretDrawer: Boolean(modsObj.secretDrawer),
    loveMeter: Boolean(modsObj.loveMeter),
    timeline: Boolean(modsObj.timeline),
    openWhen: Boolean(modsObj.openWhen),
    quiz: Boolean(modsObj.quiz),
    cake: modsObj.cake !== false,
  };

  // Only keep the exact items the user supplied
  const nicknames = cleanStringArray(contentObj.nicknames, 20, 220);
  const coupons = cleanStringArray(contentObj.coupons, 15, 220);
  const gratitudeCards = cleanGratitudeCards(contentObj.gratitudeCards);
  const loveNotes = cleanStringArray(contentObj.loveNotes, 35, 280);
  const timelineItems = cleanTimelineItems(contentObj.timelineItems);
  const openWhenEnvelopes = cleanOpenWhen(contentObj.openWhenEnvelopes);
  const quizQuestions = cleanQuizQuestions(contentObj.quizQuestions);

  if (enabledModules.memoryReel && nicknames.length === 0) {
    return jsonResponse(
      { ok: false, error: "Add at least 1 Memory Reel line or uncheck Memory Reel." },
      400
    );
  }
  if (enabledModules.coupons && coupons.length === 0) {
    return jsonResponse(
      { ok: false, error: "Add at least 1 Coupon or uncheck Coupons." },
      400
    );
  }
  if (enabledModules.gratitudeCards && gratitudeCards.length === 0) {
    return jsonResponse(
      { ok: false, error: "Add at least 1 Appreciation Card or uncheck that section." },
      400
    );
  }
  if (enabledModules.secretDrawer && loveNotes.length === 0) {
    return jsonResponse(
      { ok: false, error: "Add at least 1 Secret Drawer note or uncheck Secret Drawer." },
      400
    );
  }
  if (enabledModules.timeline && timelineItems.length === 0) {
    return jsonResponse(
      { ok: false, error: "Add at least 1 Timeline milestone or uncheck Memory Timeline." },
      400
    );
  }
  if (enabledModules.openWhen && openWhenEnvelopes.length === 0) {
    return jsonResponse(
      { ok: false, error: "Add at least 1 Open-When Envelope or uncheck Open-When Envelopes." },
      400
    );
  }
  if (enabledModules.quiz && quizQuestions.length === 0) {
    return jsonResponse(
      { ok: false, error: "Add at least 1 Quiz question with 2+ options or uncheck Mini-Quiz." },
      400
    );
  }

  const privateContent: PrivateCardContent = {
    relationType,
    relationLabel,
    theme,
    backgroundId,
    fontStyle,
    customAccentHex,
    enabledModules,
    heroEyebrow: cleanText(
      contentObj.heroEyebrow,
      80,
      `✨ ${specialDate.label} • Your Special Day`
    ),
    heroTitle: cleanText(
      contentObj.heroTitle,
      90,
      "A SPECIAL SURPRISE IS BREWING"
    ),
    heroName: cleanText(contentObj.heroName, 60, `For ${recipientName}`),
    heroMessage: cleanText(
      contentObj.heroMessage,
      1000,
      `To ${recipientName}, wishing you the happiest birthday filled with warmth, laughter, and unforgettable memories. ✨`
    ),
    countdownTitle: cleanText(
      contentObj.countdownTitle,
      90,
      "Waiting For Your Special Day..."
    ),
    midnightLockTitle: cleanText(
      contentObj.midnightLockTitle,
      80,
      "Waiting For Your Day..."
    ),
    midnightLockMessage: cleanText(
      contentObj.midnightLockMessage,
      350,
      `"Your birthday surprises are wrapped and waiting! They will unlock automatically at 12:00 AM on ${specialDate.label}!"`
    ),
    midnightLockBadge: cleanText(
      contentObj.midnightLockBadge,
      60,
      `Hold tight, ${recipientName}!`
    ),
    scratchHeading: cleanText(
      contentObj.scratchHeading,
      80,
      "Scratch To Unveil"
    ),
    scratchSubheading: cleanText(
      contentObj.scratchSubheading,
      160,
      "Rub your finger over the silver coat to reveal your secret note!"
    ),
    scratchTitle: cleanText(
      contentObj.scratchTitle,
      80,
      `Dearest ${recipientName}...`
    ),
    scratchMessage: cleanText(
      contentObj.scratchMessage,
      1500,
      `Happy Birthday, ${recipientName}! Wishing you your brightest year yet. 💖`
    ),
    nicknameReelTitle: cleanText(
      contentObj.nicknameReelTitle,
      80,
      "✨ Our Memory Reel ✨"
    ),
    nicknames,
    couponsTitle: cleanText(contentObj.couponsTitle, 80, "Birthday Vouchers"),
    couponsSubtitle: cleanText(
      contentObj.couponsSubtitle,
      140,
      `Tap to claim a special treat from ${senderName}!`
    ),
    couponsButtonText: cleanText(
      contentObj.couponsButtonText,
      50,
      "Redeem Voucher 🎟️"
    ),
    coupons,
    gratitudeHeading: cleanText(
      contentObj.gratitudeHeading,
      80,
      "Why You Mean So Much"
    ),
    gratitudeCards,
    drawerTitle: cleanText(contentObj.drawerTitle, 80, "Secret Message Jar"),
    drawerSubtitle: cleanText(
      contentObj.drawerSubtitle,
      140,
      `Tap to pull a fresh note written for ${recipientName}`
    ),
    drawerButtonText: cleanText(
      contentObj.drawerButtonText,
      50,
      "Draw Secret Note 💌"
    ),
    loveNotes,
    loveMeterTitle: cleanText(
      contentObj.loveMeterTitle,
      80,
      "How Much Are You Appreciated?"
    ),
    loveMeterButtonText: cleanText(
      contentObj.loveMeterButtonText,
      50,
      "Calculate ❤️"
    ),
    loveMeterResult: cleanText(
      contentObj.loveMeterResult,
      40,
      "Infinity % ❤️"
    ),
    timelineTitle: cleanText(
      contentObj.timelineTitle,
      80,
      "Our Favorite Milestones"
    ),
    timelineItems,
    openWhenTitle: cleanText(
      contentObj.openWhenTitle,
      80,
      "Open-When Envelopes"
    ),
    openWhenSubtitle: cleanText(
      contentObj.openWhenSubtitle,
      140,
      `Tap any sealed envelope whenever you need a boost, ${recipientName}!`
    ),
    openWhenEnvelopes,
    quizTitle: cleanText(contentObj.quizTitle, 80, "Birthday Mini-Quiz"),
    quizSubtitle: cleanText(
      contentObj.quizSubtitle,
      140,
      "Let's see how well you remember our favorite things!"
    ),
    quizQuestions,
    cakeTitle: cleanText(
      contentObj.cakeTitle,
      80,
      `Make A Wish, ${recipientName}!`
    ),
    cakeSubtitle: cleanText(
      contentObj.cakeSubtitle,
      140,
      "Tap the candle flame to blow it out and send your wish!"
    ),
    cakeLabel: cleanText(
      contentObj.cakeLabel,
      50,
      `Happy Birthday ${recipientName}`
    ),
    cakeWishTitle: cleanText(
      contentObj.cakeWishTitle,
      90,
      "✨ Your Wish Is Sent!"
    ),
    cakeWishText: cleanText(
      contentObj.cakeWishText,
      350,
      `May your new year bring endless peace, joy, laughter, and every dream come true, ${recipientName}! 🎂✨`
    ),
    footerText: cleanText(
      contentObj.footerText,
      100,
      `Made with love for ${recipientName} by ${senderName} • ${specialDate.label} ❤️`
    ),
  };

  const lockPublic = {
    eyebrow: cleanText(lockObj.eyebrow, 60, "Private Birthday Vault"),
    heading: cleanText(
      lockObj.heading,
      90,
      `Before You Enter, ${recipientName}...`
    ),
    confessionTitle: cleanText(
      lockObj.confessionTitle,
      80,
      "A Personal Note Before You Unlock"
    ),
    confessionText: cleanText(
      lockObj.confessionText,
      1500,
      `Hi ${recipientName}! ${senderName} made a special birthday surprise locked just for you. Enter the 3 secret words below to open your card!`
    ),
    wordCount: 3,
    theme,
    backgroundId,
    fontStyle,
    customAccentHex,
  };

  const { slug, wasTakenOrPrivate } = await saveNewCardWithUniqueSlug(
    requestedSlug,
    alwaysPrivateUrl,
    (finalSlug: string): StoredCardRecord => {
      const salt = crypto.randomBytes(16).toString("hex");
      const wordHashes: [string, string, string] = [
        hashPasscodeWord(salt, words[0], 0),
        hashPasscodeWord(salt, words[1], 1),
        hashPasscodeWord(salt, words[2], 2),
      ];
      return {
        version: 2,
        slug: finalSlug,
        createdAt: new Date().toISOString(),
        isReserved: false,
        specialDate,
        lockPublic,
        salt,
        wordHashes,
        encryptedHints: encryptJson(hints),
        encryptedContent: encryptJson(privateContent),
      };
    }
  );

  return jsonResponse(
    {
      ok: true,
      slug,
      urlPath: `/${slug}`,
      wasTakenOrPrivate,
    },
    201
  );
}

async function handleGetCard(
  _req: Request,
  context: Context,
  rawSlug: string
): Promise<Response> {
  const record = await getCardRecord(rawSlug);
  if (!record) {
    return jsonResponse({ ok: false, error: "Card not found." }, 404);
  }

  const cookieToken = context.cookies.get(cookieNameForSlug(record.slug));
  const verified = verifyUnlockToken(cookieToken, record.slug);
  const currentStep = verified ? verified.step : 0;

  if (currentStep === 3) {
    const content = decryptJson<PrivateCardContent>(record.encryptedContent);
    return jsonResponse({
      ok: true,
      slug: record.slug,
      unlocked: true,
      currentStep: 3,
      lockPublic: record.lockPublic,
      specialDate: record.specialDate,
      card: content,
    });
  }

  return jsonResponse({
    ok: true,
    slug: record.slug,
    unlocked: false,
    currentStep,
    lockPublic: record.lockPublic,
  });
}

async function handleGetHint(
  _req: Request,
  context: Context,
  rawSlug: string
): Promise<Response> {
  const record = await getCardRecord(rawSlug);
  if (!record) {
    return jsonResponse({ ok: false, error: "Card not found." }, 404);
  }

  const cookieToken = context.cookies.get(cookieNameForSlug(record.slug));
  const verified = verifyUnlockToken(cookieToken, record.slug);
  const currentStep = verified ? verified.step : 0;

  if (currentStep >= 3) {
    return jsonResponse({ ok: false, error: "Card is already unlocked." }, 400);
  }

  const hints = decryptJson<[string[], string[], string[]]>(record.encryptedHints);
  const stepHints = hints[currentStep] || ["Think carefully about this secret word!"];
  const randomHint = stepHints[Math.floor(Math.random() * stepHints.length)];

  return jsonResponse({
    ok: true,
    step: currentStep,
    hint: randomHint,
  });
}

async function handleVerifyWord(
  req: Request,
  context: Context,
  rawSlug: string
): Promise<Response> {
  const record = await getCardRecord(rawSlug);
  if (!record) {
    return jsonResponse({ ok: false, error: "Card not found." }, 404);
  }

  const ipHash = hashIpAddress(getClientIp(req, context));
  const rateKey = `verify:${ipHash}:${record.slug}`;
  const rate = await consumeRateLimit(rateKey, 15, 10 * 60 * 1000);
  if (!rate.allowed) {
    return jsonResponse(
      {
        ok: false,
        error:
          "Too many incorrect attempts. Please wait a few minutes before trying again.",
      },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  let body: Record<string, unknown> | null;
  try {
    body = await readJsonBody(req, 4096);
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
  }

  const candidateWord = cleanText(body?.word, 80);
  if (!candidateWord) {
    return jsonResponse({ ok: false, error: "Please enter a word." }, 400);
  }

  const cookieToken = context.cookies.get(cookieNameForSlug(record.slug));
  const verified = verifyUnlockToken(cookieToken, record.slug);
  const currentStep = verified ? verified.step : 0;

  if (currentStep >= 3) {
    const content = decryptJson<PrivateCardContent>(record.encryptedContent);
    return jsonResponse({
      ok: true,
      slug: record.slug,
      step: 3,
      unlocked: true,
      specialDate: record.specialDate,
      card: content,
    });
  }

  const isCorrect = verifyPasscodeWord(
    record.salt,
    candidateWord,
    currentStep,
    record.wordHashes[currentStep]
  );

  if (!isCorrect) {
    return jsonResponse(
      {
        ok: false,
        error: "Incorrect word! Try again or tap for a hint 💕",
        step: currentStep,
      },
      401
    );
  }

  await clearRateLimit(rateKey);
  const nextStep = currentStep + 1;
  setUnlockCookie(req, context, record.slug, nextStep);

  if (nextStep < 3) {
    return jsonResponse({
      ok: true,
      slug: record.slug,
      step: nextStep,
      unlocked: false,
    });
  }

  const content = decryptJson<PrivateCardContent>(record.encryptedContent);
  return jsonResponse({
    ok: true,
    slug: record.slug,
    step: 3,
    unlocked: true,
    specialDate: record.specialDate,
    card: content,
  });
}

async function handleLockCard(
  req: Request,
  context: Context,
  rawSlug: string
): Promise<Response> {
  const record = await getCardRecord(rawSlug);
  if (!record) {
    return jsonResponse({ ok: false, error: "Card not found." }, 404);
  }

  context.cookies.set({
    name: cookieNameForSlug(record.slug),
    value: "",
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: "Lax",
    path: "/",
    maxAge: 0,
  });

  return jsonResponse({ ok: true, locked: true });
}

export default async (req: Request, context: Context): Promise<Response> => {
  try {
    const route = parseApiRoute(req);
    const method = req.method.toUpperCase();

    if (route === "/health" && method === "GET") {
      return jsonResponse({ ok: true, service: "birthdaycardwishes" });
    }

    if (route === "/cards" && method === "POST") {
      return await handleCreateCard(req, context);
    }

    const parts = route.split("/").filter(Boolean);
    if (parts.length === 2 && parts[0] === "cards" && method === "GET") {
      return await handleGetCard(req, context, parts[1]);
    }

    if (
      parts.length === 3 &&
      parts[0] === "cards" &&
      parts[2] === "hint" &&
      method === "POST"
    ) {
      return await handleGetHint(req, context, parts[1]);
    }

    if (
      parts.length === 3 &&
      parts[0] === "cards" &&
      parts[2] === "verify" &&
      method === "POST"
    ) {
      return await handleVerifyWord(req, context, parts[1]);
    }

    if (
      parts.length === 3 &&
      parts[0] === "cards" &&
      parts[2] === "lock" &&
      method === "POST"
    ) {
      return await handleLockCard(req, context, parts[1]);
    }

    return jsonResponse({ ok: false, error: "Not found." }, 404);
  } catch (error) {
    console.error("API error:", error);
    return jsonResponse(
      { ok: false, error: "An internal server error occurred." },
      500
    );
  }
};
