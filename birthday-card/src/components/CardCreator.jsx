import confetti from "canvas-confetti";
import { useMemo, useState } from "react";
import { createBirthdayCard } from "../lib/api.js";
import {
  buildRelationTemplate,
  DEFAULT_ENABLED_MODULES,
  getModuleSuggestionVariant,
  MODULE_CATALOG,
  RELATION_OPTIONS,
} from "../lib/presets.js";
import {
  BACKGROUNDS,
  FONT_STYLES,
  getThemeCssVars,
  THEMES,
} from "../lib/themes.js";
import CardExperience from "./CardExperience.jsx";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function slugifyPreview(str) {
  const clean = (str || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/g, "");
  return clean.length >= 2 ? clean : "your-name";
}

function PreviewLockFrame({
  lockPublic,
  theme,
  backgroundId,
  fontStyle,
  customAccentHex,
}) {
  const vars = getThemeCssVars(theme, fontStyle, customAccentHex);
  const bg = BACKGROUNDS[backgroundId] || BACKGROUNDS.romantic;
  const lockUrl = bg.lockUrl || bg.url;

  return (
    <div
      className="themed-root protected-preview relative min-h-[560px] flex items-center justify-center p-4 rounded-3xl overflow-hidden"
      style={{
        ...vars,
        backgroundColor: vars["--bg-base"],
        backgroundImage: lockUrl ? `url("${lockUrl}")` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"></div>
      <div className="glass-card w-full max-w-sm p-5 rounded-3xl text-center relative z-10 space-y-3">
        <div className="w-11 h-11 rounded-full themed-pill flex items-center justify-center mx-auto text-lg">
          <i className="fas fa-heart"></i>
        </div>
        <p className="text-[9px] uppercase tracking-widest themed-text-muted font-semibold">
          <i className="fas fa-shield-halved mr-1"></i>
          {lockPublic.eyebrow}
        </p>
        <h3 className="font-romantic text-3xl themed-text-soft">
          {lockPublic.heading}
        </h3>
        <div className="p-3 bg-black/60 rounded-2xl border border-white/15 text-left max-h-[120px] overflow-y-auto">
          <p className="text-[9px] font-semibold themed-text-soft uppercase tracking-wider mb-1">
            {lockPublic.confessionTitle}
          </p>
          <p className="text-[11px] opacity-90 italic leading-relaxed whitespace-pre-line">
            {lockPublic.confessionText}
          </p>
        </div>
        <div className="flex justify-center gap-2">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className="px-2.5 py-1 rounded-full bg-black/50 border border-white/15 text-[10px] themed-text-muted"
            >
              <i className="fas fa-lock themed-text-accent mr-1"></i>Word {n}
            </span>
          ))}
        </div>
        <div className="px-3 py-2.5 rounded-xl bg-black/60 border border-white/20 text-[11px] opacity-50">
          Type secret word...
        </div>
        <div className="py-2.5 rounded-xl themed-btn text-[10px] font-semibold uppercase tracking-widest">
          Unlock Word 1 💖
        </div>
      </div>
    </div>
  );
}

export default function CardCreator({ isMusicPlaying = false, onToggleAudio }) {
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [requestedSlug, setRequestedSlug] = useState("");
  const [alwaysPrivateUrl, setAlwaysPrivateUrl] = useState(false);

  const [month, setMonth] = useState(12);
  const [day, setDay] = useState(25);
  const [dateLabel, setDateLabel] = useState("25th December");
  const [lockUntilDate, setLockUntilDate] = useState(false);

  const [relationType, setRelationType] = useState("partner");
  const [customRelation, setCustomRelation] = useState("");
  const [theme, setTheme] = useState("rose");
  const [backgroundId, setBackgroundId] = useState("romantic");
  const [fontStyle, setFontStyle] = useState("romantic");
  const [customAccentHex, setCustomAccentHex] = useState("");

  // 3-word passcode & hints
  const [word1, setWord1] = useState("");
  const [word2, setWord2] = useState("");
  const [word3, setWord3] = useState("");
  const [showWords, setShowWords] = useState(false);
  const [hints1Text, setHints1Text] = useState("What nickname do you call me?");
  const [hints2Text, setHints2Text] = useState("A special feeling or memory we share");
  const [hints3Text, setHints3Text] = useState("Your own name or favorite nickname");

  // Module toggles
  const [enabledModules, setEnabledModules] = useState(DEFAULT_ENABLED_MODULES);

  // Track which fields the user manually customized so untouched fields auto-sync with names/relation
  const [touched, setTouched] = useState({});
  const [overrides, setOverrides] = useState({});
  const [suggestionSeed, setSuggestionSeed] = useState({});

  const [mobileTab, setMobileTab] = useState("editor"); // editor | preview
  const [previewModeTab, setPreviewModeTab] = useState("card"); // card | lock
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [published, setPublished] = useState(null);
  const [copied, setCopied] = useState(false);

  const computedTemplate = useMemo(
    () =>
      buildRelationTemplate(
        relationType,
        recipientName || "Your Person",
        senderName || "You",
        dateLabel || `${day} ${MONTHS[month - 1]}`,
        customRelation
      ),
    [relationType, recipientName, senderName, dateLabel, day, month, customRelation]
  );

  const val = (field) =>
    touched[field] ? overrides[field] : computedTemplate[field];

  const updateField = (field, nextValue) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setOverrides((prev) => ({ ...prev, [field]: nextValue }));
  };

  const resetFieldToSuggestion = (field) => {
    setTouched((prev) => {
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const suggestAnotherFor = (moduleKey) => {
    const nextIdx = (suggestionSeed[moduleKey] ?? 0) + 1;
    setSuggestionSeed((prev) => ({ ...prev, [moduleKey]: nextIdx }));
    const patch = getModuleSuggestionVariant(
      moduleKey,
      relationType,
      recipientName || "Your Person",
      senderName || "You",
      dateLabel || `${day} ${MONTHS[month - 1]}`,
      nextIdx
    );
    const keys = Object.keys(patch);
    if (keys.length === 0) return;
    setTouched((prev) => {
      const next = { ...prev };
      for (const k of keys) next[k] = true;
      return next;
    });
    setOverrides((prev) => ({ ...prev, ...patch }));
  };

  const handleRelationSelect = (relId) => {
    const meta = RELATION_OPTIONS.find((r) => r.id === relId);
    setRelationType(relId);
    if (meta) {
      setTheme(meta.defaultTheme);
      setBackgroundId(meta.defaultBackground);
      setFontStyle(meta.defaultFont);
    }
    // Reset untouched relation copy cleanly so wording matches the newly selected vibe
    setTouched({});
    setOverrides({});
  };

  const toggleModule = (key) => {
    setEnabledModules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const slugPreview = useMemo(() => {
    const base = slugifyPreview(requestedSlug || recipientName);
    return alwaysPrivateUrl ? `${base}-xxxxx` : base;
  }, [requestedSlug, recipientName, alwaysPrivateUrl]);

  const splitLines = (txt) =>
    (txt || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  // Build live card object for both Preview & Submit
  const displayRecipient = recipientName.trim() || "Your Person";
  const displaySender = senderName.trim() || "You";
  const displayDateLabel = dateLabel.trim() || `${day} ${MONTHS[month - 1]}`;

  const previewCard = useMemo(
    () => ({
      relationType,
      relationLabel: computedTemplate.relationLabel,
      theme,
      backgroundId,
      fontStyle,
      customAccentHex,
      enabledModules,
      heroEyebrow: `✨ ${displayDateLabel} • Your Special Day`,
      heroTitle: val("heroTitle"),
      heroName: `For ${displayRecipient}`,
      heroMessage: val("heroMessage"),
      countdownTitle: "Waiting For Your Special Day...",
      midnightLockTitle: "Waiting For Your Day...",
      midnightLockMessage: `"Your birthday surprises are wrapped and waiting! They will unlock automatically at 12:00 AM on ${displayDateLabel}!"`,
      midnightLockBadge: `Hold tight, ${displayRecipient}!`,
      scratchHeading: val("scratchHeading"),
      scratchSubheading: val("scratchSubheading"),
      scratchTitle: val("scratchTitle"),
      scratchMessage: val("scratchMessage"),
      nicknameReelTitle: val("nicknameReelTitle"),
      nicknames: val("nicknames"),
      couponsTitle: val("couponsTitle"),
      couponsSubtitle: val("couponsSubtitle"),
      couponsButtonText: val("couponsButtonText"),
      coupons: val("coupons"),
      gratitudeHeading: val("gratitudeHeading"),
      gratitudeCards: val("gratitudeCards"),
      drawerTitle: val("drawerTitle"),
      drawerSubtitle: val("drawerSubtitle"),
      drawerButtonText: val("drawerButtonText"),
      loveNotes: val("loveNotes"),
      loveMeterTitle: val("loveMeterTitle"),
      loveMeterButtonText: val("loveMeterButtonText"),
      loveMeterResult: val("loveMeterResult"),
      timelineTitle: val("timelineTitle"),
      timelineItems: val("timelineItems"),
      openWhenTitle: val("openWhenTitle"),
      openWhenSubtitle: val("openWhenSubtitle"),
      openWhenEnvelopes: val("openWhenEnvelopes"),
      quizTitle: val("quizTitle"),
      quizSubtitle: val("quizSubtitle"),
      quizQuestions: val("quizQuestions"),
      cakeTitle: val("cakeTitle"),
      cakeSubtitle: val("cakeSubtitle"),
      cakeLabel: val("cakeLabel"),
      cakeWishTitle: val("cakeWishTitle"),
      cakeWishText: val("cakeWishText"),
      footerText: val("footerText"),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      relationType,
      computedTemplate,
      theme,
      backgroundId,
      fontStyle,
      customAccentHex,
      enabledModules,
      displayDateLabel,
      displayRecipient,
      touched,
      overrides,
    ]
  );

  const lockPublicPreview = useMemo(
    () => ({
      eyebrow: "Private Birthday Vault",
      heading: val("lockHeading"),
      confessionTitle: val("confessionTitle"),
      confessionText: val("confessionText"),
      wordCount: 3,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [computedTemplate, touched, overrides]
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!recipientName.trim()) {
      setErrorMsg("Please enter the recipient's name.");
      return;
    }
    if (!word1.trim() || !word2.trim() || !word3.trim()) {
      setErrorMsg("Please set all 3 secret passcode words for the lock.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        recipientName: recipientName.trim(),
        senderName: displaySender,
        requestedSlug: requestedSlug.trim() || recipientName.trim(),
        alwaysPrivateUrl,
        specialDate: {
          month: Number(month),
          day: Number(day),
          label: displayDateLabel,
          lockUntilDate,
        },
        lock: {
          eyebrow: "Private Birthday Vault",
          heading: lockPublicPreview.heading,
          confessionTitle: lockPublicPreview.confessionTitle,
          confessionText: lockPublicPreview.confessionText,
          words: [word1.trim(), word2.trim(), word3.trim()],
          hints: [
            splitLines(hints1Text),
            splitLines(hints2Text),
            splitLines(hints3Text),
          ],
        },
        content: previewCard,
      };

      const { ok, data } = await createBirthdayCard(payload);
      if (!ok || !data?.ok) {
        setErrorMsg(
          data?.error || "Could not create your card. Please check your inputs."
        );
        return;
      }

      setPublished(data);
      confetti({ particleCount: 130, spread: 80, origin: { y: 0.5 } });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg("Network error while publishing your card. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fullShareUrl = published
    ? `${window.location.origin}${published.urlPath}`
    : "";

  const handleCopy = async () => {
    if (!fullShareUrl) return;
    try {
      await navigator.clipboard.writeText(fullShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (published) {
    return (
      <section className="creator-studio-bg min-h-screen flex items-center justify-center px-4 py-12">
        <div className="studio-panel max-w-lg w-full p-6 sm:p-8 rounded-3xl text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-400/50 flex items-center justify-center mx-auto text-rose-300 text-2xl animate-bounce">
            <i className="fas fa-shield-heart"></i>
          </div>

          <h1 className="font-romantic text-5xl text-rose-300">
            Card Locked & Live!
          </h1>

          <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
            Your private wish card for <strong>{recipientName}</strong> is
            encrypted, protected by your 3-word server lock, and ready to share!
          </p>

          {published.wasTakenOrPrivate && (
            <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-400/40 text-xs text-purple-100">
              <i className="fas fa-user-secret mr-1.5 text-purple-300"></i>
              A unique private URL was assigned so nobody else can overwrite or
              collide with this link.
            </div>
          )}

          <div className="p-4 rounded-2xl bg-black/60 border border-rose-400/40 space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-rose-300 font-semibold">
              Your Shareable Card Link
            </p>
            <p className="text-sm sm:text-base font-mono text-pink-200 break-all">
              {fullShareUrl}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-rose-400/40 text-rose-100 font-semibold text-xs uppercase tracking-wider cursor-pointer"
            >
              <i className={`fas ${copied ? "fa-check" : "fa-copy"} mr-1.5`}></i>
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <a
              href={published.urlPath}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 text-white font-semibold text-xs uppercase tracking-wider shadow-lg text-center"
            >
              Open Card Now 💖
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              setPublished(null);
              setWord1("");
              setWord2("");
              setWord3("");
            }}
            className="text-xs text-rose-300 underline hover:text-white cursor-pointer"
          >
            Create Another Card ✨
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="creator-studio-bg min-h-screen text-slate-100 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 pt-16 pb-24 sm:pt-10 lg:pb-10">
        {/* TOP HEADER */}
        <header className="text-center mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-rose-300 text-[11px] tracking-widest uppercase font-semibold mb-3">
            <i className="fas fa-shield-halved"></i> Free Studio • 3-Word Server Lock
          </span>
          <h1 className="font-romantic text-5xl sm:text-6xl text-rose-300 mb-2">
            Birthday Card Wishes
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
            Design a private interactive birthday surprise for a partner, best friend,
            parent, or sibling with live preview, music, and 3-word server security.
          </p>

          {/* MOBILE EDITOR / PREVIEW TOGGLE */}
          <div className="lg:hidden mt-5 inline-flex p-1 rounded-2xl bg-black/50 border border-white/10">
            <button
              type="button"
              onClick={() => setMobileTab("editor")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer min-h-[40px] ${
                mobileTab === "editor"
                  ? "bg-rose-500 text-white"
                  : "text-slate-300"
              }`}
            >
              ✏️ Customize Card
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("preview")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer min-h-[40px] ${
                mobileTab === "preview"
                  ? "bg-rose-500 text-white"
                  : "text-slate-300"
              }`}
            >
              👁️ Live Preview
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN: BUILDER FORM */}
          <form
            onSubmit={handleCreate}
            className={`lg:col-span-7 space-y-6 ${
              mobileTab === "preview" ? "hidden lg:block" : "block"
            }`}
          >
            {/* 1. RELATION & VIBE */}
            <div className="studio-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                  1. Who Is This Card For? (Sets Relation Wording & Vibe)
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {RELATION_OPTIONS.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => handleRelationSelect(rel.id)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      relationType === rel.id
                        ? "bg-rose-500/25 border-rose-400 text-white shadow-lg"
                        : "bg-black/40 border-white/10 text-slate-300 hover:border-white/30"
                    }`}
                  >
                    {rel.label}
                  </button>
                ))}
              </div>
              {relationType === "custom" && (
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Custom Relation Label
                  </label>
                  <input
                    type="text"
                    value={customRelation}
                    onChange={(e) => setCustomRelation(e.target.value)}
                    placeholder="e.g. Mentor, Cousin, Teammate"
                    className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
              )}
            </div>

            {/* 2. NAMES, LINK & DATE */}
            <div className="studio-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                2. Names, Custom Link & Birthday Date
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                    Recipient Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Ashu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                    Your Name (Sender)
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Hamza"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                  Preferred Link Slug
                </label>
                <input
                  type="text"
                  value={requestedSlug}
                  onChange={(e) => setRequestedSlug(e.target.value)}
                  placeholder="e.g. ashu (auto-uses recipient name if empty)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Card URL preview:{" "}
                  <span className="font-mono text-rose-300">
                    {window.location.host}/{slugPreview}
                  </span>
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alwaysPrivateUrl}
                  onChange={(e) => setAlwaysPrivateUrl(e.target.checked)}
                  className="mt-0.5 accent-rose-500"
                />
                <span>
                  Always generate a private unguessable URL (e.g.{" "}
                  <code className="text-rose-300">/ashu-x8m2k</code>). If a clean
                  username is already taken, a private suffix is added automatically.
                </span>
              </label>

              <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Month</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/70 border border-white/15 text-sm text-white"
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Day</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Date Badge Text
                  </label>
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lockUntilDate}
                  onChange={(e) => setLockUntilDate(e.target.checked)}
                  className="mt-0.5 accent-rose-500"
                />
                <span>
                  Keep gift sections wrapped behind a countdown overlay until 12:00 AM on this date.
                </span>
              </label>
            </div>

            {/* 3. VISUAL STYLE: BACKGROUND, COLOR MOOD & FONTS */}
            <div className="studio-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                3. Customize Card Theme, Background & Fonts
              </h2>

              <div>
                <label className="block text-xs text-slate-300 mb-2 font-medium">
                  Background Scene
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(BACKGROUNDS).map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setBackgroundId(bg.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border text-left cursor-pointer ${
                        backgroundId === bg.id
                          ? "bg-rose-500/25 border-rose-400 text-white"
                          : "bg-black/40 border-white/10 text-slate-300"
                      }`}
                    >
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-2 font-medium">
                  Color Mood (Changes Background Tint, Accents, Glow & Buttons)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.values(THEMES).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id);
                        setCustomAccentHex("");
                        if (t.defaultBg) setBackgroundId(t.defaultBg);
                      }}
                      className={`py-2 px-2.5 rounded-xl text-xs font-medium border flex items-center gap-2 cursor-pointer ${
                        theme === t.id
                          ? "bg-white/15 border-white/60 text-white"
                          : "bg-black/40 border-white/10 text-slate-300"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: t.swatch }}
                      ></span>
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                    Typography Style
                  </label>
                  <select
                    value={fontStyle}
                    onChange={(e) => setFontStyle(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/70 border border-white/15 text-xs text-white"
                  >
                    {Object.values(FONT_STYLES).map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                    Custom Accent Color (Optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={customAccentHex || (THEMES[theme]?.primary ?? "#fb7185")}
                      onChange={(e) => setCustomAccentHex(e.target.value)}
                      className="w-10 h-10 rounded-lg bg-transparent border border-white/20 cursor-pointer"
                    />
                    <span className="text-xs font-mono text-slate-300">
                      {customAccentHex || "Using mood default"}
                    </span>
                    {customAccentHex && (
                      <button
                        type="button"
                        onClick={() => setCustomAccentHex("")}
                        className="text-[11px] text-rose-300 underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. 3-WORD SECURITY LOCK */}
            <div className="studio-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-rose-400/35">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                  4. Set 3-Word Secret Lock & Hints *
                </h2>
                <button
                  type="button"
                  onClick={() => setShowWords((v) => !v)}
                  className="text-[11px] text-rose-300 underline cursor-pointer"
                >
                  {showWords ? "Hide words" : "Show words"}
                </button>
              </div>

              {[
                { num: 1, word: word1, setWord: setWord1, hints: hints1Text, setHints: setHints1Text },
                { num: 2, word: word2, setWord: setWord2, hints: hints2Text, setHints: setHints2Text },
                { num: 3, word: word3, setWord: setWord3, hints: hints3Text, setHints: setHints3Text },
              ].map((slot) => (
                <div
                  key={slot.num}
                  className="p-3.5 rounded-2xl bg-black/45 border border-white/10 space-y-2"
                >
                  <div className="text-xs font-semibold text-rose-300">
                    <i className="fas fa-lock mr-1.5"></i>Word {slot.num} & Hints
                  </div>
                  <input
                    type={showWords ? "text" : "password"}
                    required
                    value={slot.word}
                    onChange={(e) => slot.setWord(e.target.value)}
                    placeholder={`Enter secret word ${slot.num}...`}
                    className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-sm text-white focus:outline-none focus:border-rose-400"
                  />
                  <textarea
                    rows={2}
                    value={slot.hints}
                    onChange={(e) => slot.setHints(e.target.value)}
                    placeholder={`Hints for word ${slot.num} (one per line)`}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-200"
                  />
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Lock Screen Heading
                  </label>
                  <input
                    type="text"
                    value={val("lockHeading")}
                    onChange={(e) => updateField("lockHeading", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Lock Screen Box Title
                  </label>
                  <input
                    type="text"
                    value={val("confessionTitle")}
                    onChange={(e) => updateField("confessionTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Lock Screen Note (shown before unlocking)
                </label>
                <textarea
                  rows={2}
                  value={val("confessionText")}
                  onChange={(e) => updateField("confessionText", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                />
              </div>
            </div>

            {/* 5. HERO & CORE MESSAGE */}
            <div className="studio-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                5. Hero Intro & Main Birthday Message
              </h2>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={val("heroTitle")}
                  onChange={(e) => updateField("heroTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Main Birthday Message
                </label>
                <textarea
                  rows={3}
                  value={val("heroMessage")}
                  onChange={(e) => updateField("heroMessage", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                />
              </div>
            </div>

            {/* 6. MODULAR FEATURE CHECKLIST & ITEM EDITORS */}
            <div className="studio-panel rounded-3xl p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold mb-1">
                  6. Choose & Customize Card Modules
                </h2>
                <p className="text-[11px] text-slate-400">
                  Check the features you want to include. Only the points you keep or
                  write inside each enabled section will appear on the final card!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {MODULE_CATALOG.map((mod) => {
                  const checked = Boolean(enabledModules[mod.key]);
                  return (
                    <label
                      key={mod.key}
                      className={`p-3 rounded-2xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                        checked
                          ? "bg-rose-500/15 border-rose-400/50"
                          : "bg-black/40 border-white/10 opacity-75"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleModule(mod.key)}
                        className="mt-1 accent-rose-500"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white flex items-center gap-1.5 flex-wrap">
                          <span>{mod.name}</span>
                          {mod.tier === "plus" && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 uppercase">
                              New
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                          {mod.desc}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* 2. SCRATCH CARD EDITOR */}
              {enabledModules.scratchCard && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-300">
                      2. Scratch-to-Unveil Letter
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("scratchCard")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Idea
                    </button>
                  </div>
                  <input
                    type="text"
                    value={val("scratchTitle")}
                    onChange={(e) => updateField("scratchTitle", e.target.value)}
                    placeholder="Scratch Card Greeting"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                  <textarea
                    rows={3}
                    value={val("scratchMessage")}
                    onChange={(e) => updateField("scratchMessage", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              )}

              {/* 3. MEMORY / NICKNAME REEL EDITOR */}
              {enabledModules.memoryReel && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-300">
                      3. Memory & Nickname Reel
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("memoryReel")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Lines
                    </button>
                  </div>
                  <input
                    type="text"
                    value={val("nicknameReelTitle")}
                    onChange={(e) => updateField("nicknameReelTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                  <label className="block text-[11px] text-slate-400">
                    One memory or nickname line per line (only your lines show):
                  </label>
                  <textarea
                    rows={4}
                    value={(val("nicknames") || []).join("\n")}
                    onChange={(e) =>
                      updateField("nicknames", e.target.value.split("\n"))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              )}

              {/* 4. COUPONS / VOUCHERS EDITOR */}
              {enabledModules.coupons && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-300">
                      4. Birthday Treat / Favor Vouchers
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("coupons")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Vouchers
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={val("couponsTitle")}
                      onChange={(e) => updateField("couponsTitle", e.target.value)}
                      placeholder="Section Title"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={val("couponsSubtitle")}
                      onChange={(e) => updateField("couponsSubtitle", e.target.value)}
                      placeholder="Subtitle"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <label className="block text-[11px] text-slate-400">
                    Editable vouchers (one per line):
                  </label>
                  <textarea
                    rows={4}
                    value={(val("coupons") || []).join("\n")}
                    onChange={(e) =>
                      updateField("coupons", e.target.value.split("\n"))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              )}

              {/* 5. APPRECIATION / GRATITUDE CARDS EDITOR */}
              {enabledModules.gratitudeCards && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-300">
                      5. Appreciation Story Cards
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("gratitudeCards")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Cards
                    </button>
                  </div>
                  <input
                    type="text"
                    value={val("gratitudeHeading")}
                    onChange={(e) => updateField("gratitudeHeading", e.target.value)}
                    placeholder="Section Heading"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />

                  <div className="space-y-3">
                    {(val("gratitudeCards") || []).map((gc, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-300">
                            Card #{idx + 1}
                          </span>
                          {(val("gratitudeCards") || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const list = [...(val("gratitudeCards") || [])];
                                list.splice(idx, 1);
                                updateField("gratitudeCards", list);
                              }}
                              className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={gc.title}
                            onChange={(e) => {
                              const list = [...(val("gratitudeCards") || [])];
                              list[idx] = { ...list[idx], title: e.target.value };
                              updateField("gratitudeCards", list);
                            }}
                            placeholder="Card Title"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={gc.tag}
                            onChange={(e) => {
                              const list = [...(val("gratitudeCards") || [])];
                              list[idx] = { ...list[idx], tag: e.target.value };
                              updateField("gratitudeCards", list);
                            }}
                            placeholder="Small Tag"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={gc.body}
                          onChange={(e) => {
                            const list = [...(val("gratitudeCards") || [])];
                            list[idx] = { ...list[idx], body: e.target.value };
                            updateField("gratitudeCards", list);
                          }}
                          placeholder="Card message..."
                          className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const list = [...(val("gratitudeCards") || [])];
                        list.push({
                          title: `Another Reason For ${displayRecipient}`,
                          tag: "With Appreciation",
                          body: "Write your heartfelt note here...",
                        });
                        updateField("gratitudeCards", list);
                      }}
                      className="text-xs text-rose-300 hover:text-white underline cursor-pointer"
                    >
                      + Add Another Card
                    </button>
                  </div>
                </div>
              )}

              {/* 6. SECRET DRAWER EDITOR */}
              {enabledModules.secretDrawer && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-300">
                      6. Secret Message Jar / Drawer
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("secretDrawer")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Notes
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={val("drawerTitle")}
                      onChange={(e) => updateField("drawerTitle", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={val("drawerSubtitle")}
                      onChange={(e) => updateField("drawerSubtitle", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={4}
                    value={(val("loveNotes") || []).join("\n")}
                    onChange={(e) =>
                      updateField("loveNotes", e.target.value.split("\n"))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              )}

              {/* 7. BOND METER EDITOR */}
              {enabledModules.loveMeter && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-300">
                      7. Bond / Appreciation Meter
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        resetFieldToSuggestion("loveMeterTitle");
                        resetFieldToSuggestion("loveMeterButtonText");
                        resetFieldToSuggestion("loveMeterResult");
                      }}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      Reset Default
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={val("loveMeterTitle")}
                      onChange={(e) => updateField("loveMeterTitle", e.target.value)}
                      placeholder="Meter Title"
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={val("loveMeterButtonText")}
                      onChange={(e) => updateField("loveMeterButtonText", e.target.value)}
                      placeholder="Button Text"
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={val("loveMeterResult")}
                      onChange={(e) => updateField("loveMeterResult", e.target.value)}
                      placeholder="Result Label"
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              {/* 8. TIMELINE EDITOR */}
              {enabledModules.timeline && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-300">
                      8. Milestone Memory Timeline
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("timeline")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Milestones
                    </button>
                  </div>
                  <input
                    type="text"
                    value={val("timelineTitle")}
                    onChange={(e) => updateField("timelineTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                  {(val("timelineItems") || []).map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-2"
                    >
                      <div className="flex justify-between">
                        <span className="text-[11px] text-slate-300">Milestone #{idx + 1}</span>
                        {(val("timelineItems") || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const list = [...(val("timelineItems") || [])];
                              list.splice(idx, 1);
                              updateField("timelineItems", list);
                            }}
                            className="text-[11px] text-rose-400 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={item.date}
                          onChange={(e) => {
                            const list = [...(val("timelineItems") || [])];
                            list[idx] = { ...list[idx], date: e.target.value };
                            updateField("timelineItems", list);
                          }}
                          placeholder="When (e.g. Summer 2024)"
                          className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const list = [...(val("timelineItems") || [])];
                            list[idx] = { ...list[idx], title: e.target.value };
                            updateField("timelineItems", list);
                          }}
                          placeholder="Milestone Title"
                          className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={item.detail}
                        onChange={(e) => {
                          const list = [...(val("timelineItems") || [])];
                          list[idx] = { ...list[idx], detail: e.target.value };
                          updateField("timelineItems", list);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const list = [...(val("timelineItems") || [])];
                      list.push({
                        date: "Special Day",
                        title: "New Milestone",
                        detail: "Add a favorite memory here...",
                      });
                      updateField("timelineItems", list);
                    }}
                    className="text-xs text-rose-300 underline cursor-pointer"
                  >
                    + Add Milestone
                  </button>
                </div>
              )}

              {/* 9. OPEN-WHEN ENVELOPES EDITOR */}
              {enabledModules.openWhen && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-300">
                      9. Open-When Secret Envelopes
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("openWhen")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Envelopes
                    </button>
                  </div>
                  <input
                    type="text"
                    value={val("openWhenTitle")}
                    onChange={(e) => updateField("openWhenTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                  {(val("openWhenEnvelopes") || []).map((env, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-2"
                    >
                      <div className="flex justify-between">
                        <span className="text-[11px] text-slate-300">Envelope #{idx + 1}</span>
                        {(val("openWhenEnvelopes") || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const list = [...(val("openWhenEnvelopes") || [])];
                              list.splice(idx, 1);
                              updateField("openWhenEnvelopes", list);
                            }}
                            className="text-[11px] text-rose-400 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={env.label}
                        onChange={(e) => {
                          const list = [...(val("openWhenEnvelopes") || [])];
                          list[idx] = { ...list[idx], label: e.target.value };
                          updateField("openWhenEnvelopes", list);
                        }}
                        placeholder="Open when..."
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={env.message}
                        onChange={(e) => {
                          const list = [...(val("openWhenEnvelopes") || [])];
                          list[idx] = { ...list[idx], message: e.target.value };
                          updateField("openWhenEnvelopes", list);
                        }}
                        placeholder="Message inside envelope..."
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const list = [...(val("openWhenEnvelopes") || [])];
                      list.push({
                        label: "Open when you need encouragement",
                        message: `You've got this, ${displayRecipient}!`,
                      });
                      updateField("openWhenEnvelopes", list);
                    }}
                    className="text-xs text-rose-300 underline cursor-pointer"
                  >
                    + Add Envelope
                  </button>
                </div>
              )}

              {/* 10. MINI-QUIZ EDITOR */}
              {enabledModules.quiz && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-300">
                      10. Birthday Mini-Quiz Game
                    </span>
                    <button
                      type="button"
                      onClick={() => suggestAnotherFor("quiz")}
                      className="text-[11px] text-rose-300 underline cursor-pointer"
                    >
                      ✨ Suggest New Question
                    </button>
                  </div>
                  {(val("quizQuestions") || []).map((q, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-2"
                    >
                      <div className="flex justify-between">
                        <span className="text-[11px] text-slate-300">Question #{idx + 1}</span>
                        {(val("quizQuestions") || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const list = [...(val("quizQuestions") || [])];
                              list.splice(idx, 1);
                              updateField("quizQuestions", list);
                            }}
                            className="text-[11px] text-rose-400 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) => {
                          const list = [...(val("quizQuestions") || [])];
                          list[idx] = { ...list[idx], question: e.target.value };
                          updateField("quizQuestions", list);
                        }}
                        placeholder="Question"
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={(q.options || []).join(", ")}
                        onChange={(e) => {
                          const opts = e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          const list = [...(val("quizQuestions") || [])];
                          list[idx] = { ...list[idx], options: opts.length ? opts : ["Yes", "No"] };
                          updateField("quizQuestions", list);
                        }}
                        placeholder="Comma-separated options (first option = winning answer)"
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={q.funReply}
                        onChange={(e) => {
                          const list = [...(val("quizQuestions") || [])];
                          list[idx] = { ...list[idx], funReply: e.target.value };
                          updateField("quizQuestions", list);
                        }}
                        placeholder="Celebration reply when answered right"
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* 11. CAKE WISH EDITOR */}
              {enabledModules.cake && (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                  <span className="text-xs font-semibold text-rose-300 block">
                    11. Interactive Candle & Birthday Wish
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={val("cakeTitle")}
                      onChange={(e) => updateField("cakeTitle", e.target.value)}
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={val("cakeLabel")}
                      onChange={(e) => updateField("cakeLabel", e.target.value)}
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={val("cakeWishText")}
                    onChange={(e) => updateField("cakeWishText", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-950/90 border border-rose-400 text-xs text-rose-200 text-center">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 text-white font-semibold text-sm tracking-widest uppercase shadow-2xl shadow-rose-500/30 active:scale-98 transition-transform disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? "Encrypting & Publishing Card..."
                : "Create & Lock Birthday Card 🔐💖"}
            </button>
          </form>

          {/* RIGHT COLUMN: PROTECTED LIVE PREVIEW */}
          <aside
            className={`lg:col-span-5 lg:sticky lg:top-6 space-y-3 ${
              mobileTab === "editor" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="studio-panel rounded-3xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Live Protected Preview
                  </span>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <p className="text-[10px] text-slate-400">
                      Saving & exporting disabled until published
                    </p>
                    <button
                      type="button"
                      onClick={(e) => onToggleAudio?.(e)}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-rose-200 hover:bg-white/20 cursor-pointer"
                    >
                      {isMusicPlaying ? "🎵 Music Playing" : "🔇 Tap To Play Music"}
                    </button>
                  </div>
                </div>

                <div className="inline-flex p-0.5 rounded-xl bg-black/60 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setPreviewModeTab("card")}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      previewModeTab === "card"
                        ? "bg-rose-500 text-white"
                        : "text-slate-300"
                    }`}
                  >
                    Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewModeTab("lock")}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      previewModeTab === "lock"
                        ? "bg-rose-500 text-white"
                        : "text-slate-300"
                    }`}
                  >
                    Lock Screen
                  </button>
                </div>
              </div>

              {/* Phone-sized scroll frame with non-exportable watermark overlay */}
              <div className="relative rounded-3xl border-2 border-white/15 bg-black overflow-hidden shadow-2xl">
                {/* Subtle protected preview watermark */}
                <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-black/75 border border-white/20 text-[9px] tracking-widest uppercase text-white/80 whitespace-nowrap">
                  🔒 Preview Only • Publish To Share
                </div>

                <div className="max-h-[75vh] overflow-y-auto">
                  {previewModeTab === "lock" ? (
                    <PreviewLockFrame
                      lockPublic={lockPublicPreview}
                      theme={theme}
                      backgroundId={backgroundId}
                      fontStyle={fontStyle}
                      customAccentHex={customAccentHex}
                    />
                  ) : (
                    <CardExperience
                      slug="preview"
                      card={previewCard}
                      specialDate={{
                        month,
                        day,
                        label: displayDateLabel,
                        lockUntilDate: false,
                      }}
                      previewMode
                    />
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* STICKY MOBILE BAR FOR INSTANT EDITOR <-> PREVIEW SWITCHING */}
      <div className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 p-1.5 rounded-full bg-slate-950/90 border border-white/20 backdrop-blur-md shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setMobileTab("editor");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
            mobileTab === "editor" ? "bg-rose-500 text-white" : "text-slate-300"
          }`}
        >
          ✏️ Edit
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileTab("preview");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
            mobileTab === "preview" ? "bg-rose-500 text-white" : "text-slate-300"
          }`}
        >
          👁️ Preview
        </button>
      </div>
    </div>
  );
}
