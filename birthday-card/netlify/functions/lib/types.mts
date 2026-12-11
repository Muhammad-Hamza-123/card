export interface SpecialDateConfig {
  month: number; // 1-12
  day: number; // 1-31
  label: string;
  lockUntilDate: boolean;
}

export interface LockPublicInfo {
  eyebrow: string;
  heading: string;
  confessionTitle: string;
  confessionText: string;
  wordCount: number;
  theme?: CardTheme;
  backgroundId?: BackgroundId;
  fontStyle?: FontStyle;
  customAccentHex?: string;
}

export interface GratitudeCardItem {
  title: string;
  tag: string;
  body: string;
}

export interface TimelineItem {
  date: string;
  title: string;
  detail: string;
}

export interface OpenWhenItem {
  label: string;
  message: string;
}

export interface QuizQuestionItem {
  question: string;
  options: string[];
  correctIndex: number;
  funReply: string;
}

export interface EnabledModules {
  countdown: boolean;
  scratchCard: boolean;
  memoryReel: boolean;
  coupons: boolean;
  gratitudeCards: boolean;
  secretDrawer: boolean;
  loveMeter: boolean;
  timeline: boolean;
  openWhen: boolean;
  quiz: boolean;
  cake: boolean;
}

export type CardTheme = "rose" | "royal" | "sunset" | "emerald" | "ocean";
export type BackgroundId =
  | "romantic"
  | "friend"
  | "family"
  | "sunset"
  | "ocean"
  | "solid";
export type FontStyle = "romantic" | "classic" | "modern" | "playful";
export type RelationType = "partner" | "friend" | "parent" | "sibling" | "custom";

export interface PrivateCardContent {
  relationType?: RelationType;
  relationLabel?: string;
  theme: CardTheme;
  backgroundId?: BackgroundId;
  fontStyle?: FontStyle;
  customAccentHex?: string;
  enabledModules?: EnabledModules;

  heroEyebrow: string;
  heroTitle: string;
  heroName: string;
  heroMessage: string;
  countdownTitle: string;
  midnightLockTitle: string;
  midnightLockMessage: string;
  midnightLockBadge: string;
  scratchHeading: string;
  scratchSubheading: string;
  scratchTitle: string;
  scratchMessage: string;
  nicknameReelTitle: string;
  nicknames: string[];
  couponsTitle: string;
  couponsSubtitle: string;
  couponsButtonText?: string;
  coupons: string[];
  gratitudeHeading: string;
  gratitudeCards: GratitudeCardItem[];
  drawerTitle: string;
  drawerSubtitle: string;
  drawerButtonText?: string;
  loveNotes: string[];
  loveMeterTitle: string;
  loveMeterButtonText?: string;
  loveMeterResult: string;
  timelineTitle?: string;
  timelineItems?: TimelineItem[];
  openWhenTitle?: string;
  openWhenSubtitle?: string;
  openWhenEnvelopes?: OpenWhenItem[];
  quizTitle?: string;
  quizSubtitle?: string;
  quizQuestions?: QuizQuestionItem[];
  cakeTitle: string;
  cakeSubtitle: string;
  cakeLabel: string;
  cakeWishTitle: string;
  cakeWishText: string;
  footerText: string;
}

export interface EncryptedBlobPayload {
  iv: string;
  tag: string;
  data: string;
}

export interface StoredCardRecord {
  version: number;
  slug: string;
  createdAt: string;
  isReserved: boolean;
  specialDate: SpecialDateConfig;
  lockPublic: LockPublicInfo;
  salt: string;
  wordHashes: [string, string, string];
  encryptedHints: EncryptedBlobPayload;
  encryptedContent: EncryptedBlobPayload;
}
