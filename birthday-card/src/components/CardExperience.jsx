import confetti from "canvas-confetti";
import { useEffect, useMemo, useState } from "react";
import { lockCardSession } from "../lib/api.js";
import { DEFAULT_ENABLED_MODULES } from "../lib/presets.js";
import { BACKGROUNDS, getThemeCssVars } from "../lib/themes.js";
import FloatingParticles from "./FloatingParticles.jsx";
import ScratchCard from "./ScratchCard.jsx";

const GRATITUDE_ICONS = [
  "fa-heart",
  "fa-star",
  "fa-hands-praying",
  "fa-gift",
  "fa-comments",
  "fa-wand-magic-sparkles",
];

function computeCountdown(month, day) {
  const now = new Date();
  const targetMonthZero = month - 1;
  const isSpecialToday =
    now.getMonth() === targetMonthZero && now.getDate() === day;

  if (isSpecialToday) {
    return {
      isToday: true,
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
    };
  }

  let targetYear = now.getFullYear();
  let bday = new Date(targetYear, targetMonthZero, day, 0, 0, 0);
  if (now > bday) {
    bday = new Date(targetYear + 1, targetMonthZero, day, 0, 0, 0);
  }

  const diff = Math.max(0, bday.getTime() - now.getTime());
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  const pad = (n) => (n < 10 ? "0" + n : String(n));
  return {
    isToday: false,
    days: pad(d),
    hours: pad(h),
    minutes: pad(m),
    seconds: pad(s),
  };
}

export default function CardExperience({
  slug,
  card,
  specialDate,
  onEnsureAudio,
  onLockedOut,
  previewMode = false,
}) {
  const month = specialDate?.month ?? 12;
  const day = specialDate?.day ?? 6;
  const lockUntilDate = Boolean(specialDate?.lockUntilDate);

  const modules = useMemo(
    () => ({ ...DEFAULT_ENABLED_MODULES, ...(card.enabledModules || {}) }),
    [card.enabledModules]
  );

  const themeVars = useMemo(
    () =>
      getThemeCssVars(
        card.theme || "rose",
        card.fontStyle || "romantic",
        card.customAccentHex || ""
      ),
    [card.theme, card.fontStyle, card.customAccentHex]
  );

  const bgInfo =
    BACKGROUNDS[card.backgroundId || "romantic"] || BACKGROUNDS.romantic;

  const [countdown, setCountdown] = useState(() =>
    computeCountdown(month, day)
  );
  const [memoryIdx, setMemoryIdx] = useState(0);
  const [couponText, setCouponText] = useState(
    '"Tap the button to redeem your birthday coupon!"'
  );
  const [lastCouponIdx, setLastCouponIdx] = useState(-1);
  const [loveNoteText, setLoveNoteText] = useState(
    '"Tap the button below to draw a secret note..."'
  );
  const [lastNoteIdx, setLastNoteIdx] = useState(-1);
  const [loveFilled, setLoveFilled] = useState(false);
  const [candleBlown, setCandleBlown] = useState(false);
  const [openedEnvelopes, setOpenedEnvelopes] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(computeCountdown(month, day));
    }, 1000);
    return () => clearInterval(timer);
  }, [month, day]);

  const showMidnightLock = !previewMode && lockUntilDate && !countdown.isToday;

  const fireConfetti = (particleCount = 40, spread = 60) => {
    if (previewMode) return;
    confetti({ particleCount, spread, origin: { y: 0.7 } });
  };

  const cycleNicknameReel = () => {
    onEnsureAudio?.();
    if (!card.nicknames?.length) return;
    setMemoryIdx((prev) => (prev + 1) % card.nicknames.length);
    fireConfetti(25, 45);
  };

  const redeemCoupon = () => {
    onEnsureAudio?.();
    if (!card.coupons?.length) return;
    let idx = Math.floor(Math.random() * card.coupons.length);
    if (card.coupons.length > 1 && idx === lastCouponIdx) {
      idx = (idx + 1) % card.coupons.length;
    }
    setLastCouponIdx(idx);
    setCouponText(card.coupons[idx]);
    fireConfetti(40, 60);
  };

  const drawLoveNote = () => {
    onEnsureAudio?.();
    if (!card.loveNotes?.length) return;
    let idx = Math.floor(Math.random() * card.loveNotes.length);
    if (card.loveNotes.length > 1 && idx === lastNoteIdx) {
      idx = (idx + 1) % card.loveNotes.length;
    }
    setLastNoteIdx(idx);
    setLoveNoteText(`"${card.loveNotes[idx]}"`);
    fireConfetti(35, 50);
  };

  const fillLoveMeter = () => {
    onEnsureAudio?.();
    setLoveFilled(true);
    fireConfetti(50, 60);
  };

  const blowCandle = () => {
    onEnsureAudio?.();
    if (candleBlown) return;
    setCandleBlown(true);
    fireConfetti(140, 90);
  };

  const handleRelock = async () => {
    if (previewMode) return;
    await lockCardSession(slug);
    onLockedOut?.();
  };

  const safeMemoryIdx =
    card.nicknames && card.nicknames.length > 0
      ? memoryIdx % card.nicknames.length
      : 0;

  return (
    <div
      className={`themed-root relative min-h-screen overflow-hidden ${
        previewMode ? "protected-preview rounded-3xl" : ""
      }`}
      style={themeVars}
      onContextMenu={previewMode ? (e) => e.preventDefault() : undefined}
      onCopy={previewMode ? (e) => e.preventDefault() : undefined}
    >
      {/* Hardware-accelerated background layer (avoids mobile background-attachment:fixed lag) */}
      <div
        className={`${previewMode ? "absolute" : "fixed"} inset-0 z-0 pointer-events-none`}
        style={{
          backgroundColor: themeVars["--bg-base"],
          backgroundImage: bgInfo.url ? `url("${bgInfo.url}")` : "none",
          backgroundPosition: "center top",
          backgroundSize: "cover",
        }}
      >
        <div
          className="absolute inset-0"
          style={{ backgroundColor: themeVars["--bg-tint"] }}
        ></div>
      </div>

      <FloatingParticles
        relationType={card.relationType || "partner"}
        contained={previewMode}
      />

      {!previewMode && (
        <button
          type="button"
          onClick={handleRelock}
          title="Lock card again"
          className="fixed top-4 left-4 z-40 glass-card px-3 py-2 rounded-full hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 text-xs cursor-pointer"
        >
          <i className="fas fa-lock text-xs themed-text-accent"></i>
          <span className="hidden sm:inline">Lock Card</span>
        </button>
      )}

      {/* SECTION 1: HERO & COUNTDOWN */}
      <section
        className={`${
          previewMode ? "pt-12 pb-8" : "min-h-screen pt-16 pb-12"
        } flex flex-col justify-center items-center text-center px-4 sm:px-5 relative z-10`}
      >
        <div className="max-w-md w-full mx-auto">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full themed-pill text-[11px] tracking-widest uppercase font-semibold mb-5 shadow-lg">
            {card.heroEyebrow}
          </span>

          <h1 className="text-2xl sm:text-4xl font-cinzel font-bold mb-2 leading-tight tracking-wide">
            {countdown.isToday ? "HAPPY BIRTHDAY" : card.heroTitle}
          </h1>

          <div className="font-romantic text-5xl sm:text-7xl themed-text-accent glow-title mb-4">
            {countdown.isToday
              ? (card.heroName || "").replace(/^For\s+/i, "")
              : card.heroName}
          </div>

          <p className="themed-text-muted text-xs sm:text-sm font-light italic mb-7 px-2 leading-relaxed whitespace-pre-line">
            {card.heroMessage}
          </p>

          {modules.countdown && (
            <div className="glass-card rounded-2xl p-4 sm:p-5 mb-6 shadow-2xl">
              <p className="text-[11px] uppercase tracking-widest themed-text-soft mb-3 font-semibold">
                {countdown.isToday
                  ? "🎉 HAPPY BIRTHDAY TODAY! 🎉"
                  : card.countdownTitle}
              </p>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { val: countdown.days, label: "Days" },
                  { val: countdown.hours, label: "Hours" },
                  { val: countdown.minutes, label: "Mins" },
                  { val: countdown.seconds, label: "Secs" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-2 sm:p-2.5 bg-black/50 rounded-xl border border-white/10"
                  >
                    <span className="text-lg sm:text-2xl font-bold themed-text-soft">
                      {item.val}
                    </span>
                    <span className="block text-[8px] sm:text-[9px] uppercase tracking-wider opacity-70 mt-0.5">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!previewMode && (
            <a
              href="#unlockedContent"
              className="inline-flex flex-col items-center gap-1.5 themed-text-soft text-xs tracking-wider uppercase"
            >
              <span>Scroll Down For Birthday Magic</span>
              <i className="fas fa-chevron-down animate-bounce themed-text-accent"></i>
            </a>
          )}
        </div>
      </section>

      {/* SECTION 2: MODULAR INTERACTIVE CONTENT */}
      <div id="unlockedContent" className="relative z-10">
        {showMidnightLock && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-start pt-24 px-5 bg-black/45 backdrop-blur-sm">
            <div className="glass-card animated-lock-card max-w-sm w-full p-8 rounded-3xl text-center shadow-2xl">
              <div className="w-16 h-16 rounded-full themed-pill flex items-center justify-center mx-auto mb-4 text-2xl animate-bounce">
                <i className="fas fa-lock"></i>
              </div>
              <h3 className="font-cinzel text-xl themed-text-soft mb-2">
                {card.midnightLockTitle}
              </h3>
              <p className="text-xs opacity-90 leading-relaxed italic mb-5">
                {card.midnightLockMessage}
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full themed-pill text-xs font-medium">
                <i className="fas fa-heart text-xs animate-pulse"></i>{" "}
                {card.midnightLockBadge}
              </div>
            </div>
          </div>
        )}

        {/* SCRATCH CARD */}
        {modules.scratchCard && (
          <section
            className={`${
              previewMode ? "py-8" : "min-h-[85vh] py-14"
            } flex flex-col justify-center items-center px-4 relative`}
          >
            <div className="text-center mb-5 max-w-xs">
              <h2 className="text-2xl font-cinzel themed-text-soft mb-1">
                {card.scratchHeading}
              </h2>
              <p className="text-xs themed-text-muted">
                {card.scratchSubheading}
              </p>
            </div>

            <ScratchCard
              title={card.scratchTitle}
              message={card.scratchMessage}
              previewMode={previewMode}
            />
          </section>
        )}

        {/* MEMORY / NICKNAME REEL */}
        {modules.memoryReel && card.nicknames?.length > 0 && (
          <section className="max-w-md mx-auto px-4 py-8 relative text-center">
            <div className="glass-card max-w-[360px] mx-auto w-full p-5 rounded-2xl text-center">
              <p className="text-[10px] uppercase font-bold themed-text-soft tracking-wider mb-2">
                {card.nicknameReelTitle}
              </p>
              <p className="text-xs italic opacity-95 mb-3">
                &ldquo;{card.nicknames[safeMemoryIdx]}&rdquo;
              </p>
              <button
                type="button"
                onClick={cycleNicknameReel}
                className="px-4 py-1.5 rounded-full themed-pill text-[11px] font-medium active:scale-95 transition-transform cursor-pointer"
              >
                Tap For Next Memory ({safeMemoryIdx + 1}/{card.nicknames.length}) ✨
              </button>
            </div>
          </section>
        )}

        {/* BIRTHDAY COUPONS */}
        {modules.coupons && card.coupons?.length > 0 && (
          <section className="max-w-md mx-auto px-4 py-10 relative text-center">
            <div className="glass-card p-6 rounded-2xl shadow-2xl">
              <div className="w-12 h-12 rounded-full themed-pill flex items-center justify-center mx-auto mb-3 text-xl animate-pulse">
                <i className="fas fa-ticket-simple"></i>
              </div>
              <h2 className="text-xl font-cinzel themed-text-soft mb-1">
                {card.couponsTitle}
              </h2>
              <p className="text-xs themed-text-muted mb-4">
                {card.couponsSubtitle}
              </p>

              <div className="p-4 bg-black/60 rounded-xl border border-white/10 min-h-[70px] flex items-center justify-center mb-5">
                <p className="text-xs italic opacity-95 font-medium">
                  {couponText}
                </p>
              </div>

              <button
                type="button"
                onClick={redeemCoupon}
                className="px-6 py-2.5 rounded-full themed-btn font-semibold text-xs tracking-wider uppercase active:scale-95 transition-transform cursor-pointer"
              >
                {card.couponsButtonText || "Redeem Coupon 🎟️"}
              </button>
            </div>
          </section>
        )}

        {/* APPRECIATION / GRATITUDE CARDS */}
        {modules.gratitudeCards && card.gratitudeCards?.length > 0 && (
          <section className="max-w-md mx-auto px-4 sm:px-5 py-12 relative">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-cinzel themed-text-soft mb-2">
                {card.gratitudeHeading}
              </h2>
              <div
                className="w-12 h-0.5 mx-auto rounded-full"
                style={{ backgroundColor: themeVars["--accent-primary"] }}
              ></div>
            </div>

            <div className="space-y-5">
              {card.gratitudeCards.map((item, idx) => (
                <div
                  key={idx}
                  className="glass-card p-5 rounded-2xl border-l-4 shadow-xl"
                  style={{ borderLeftColor: themeVars["--accent-primary"] }}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="w-9 h-9 rounded-full themed-pill flex items-center justify-center text-sm shrink-0">
                      <i
                        className={`fas ${
                          GRATITUDE_ICONS[idx % GRATITUDE_ICONS.length]
                        }`}
                      ></i>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold themed-text-soft">
                        {item.title}
                      </h3>
                      <span className="text-[10px] themed-text-accent uppercase tracking-wider">
                        {item.tag}
                      </span>
                    </div>
                  </div>
                  <p className="opacity-90 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. SECRET MESSAGE JAR / DRAWER */}
        {modules.secretDrawer && card.loveNotes?.length > 0 && (
          <section className="max-w-md mx-auto px-4 py-10 relative text-center">
            <div className="glass-card p-6 rounded-2xl shadow-2xl">
              <i className="fas fa-envelope-open-text themed-text-accent text-2xl mb-2"></i>
              <h2 className="text-xl font-cinzel themed-text-soft mb-2">
                {card.drawerTitle}
              </h2>
              <p className="text-xs themed-text-muted mb-5">
                {card.drawerSubtitle}
              </p>

              <div className="p-4 bg-black/50 rounded-xl border border-white/10 min-h-[75px] flex items-center justify-center mb-5">
                <p className="text-xs italic opacity-95">{loveNoteText}</p>
              </div>

              <button
                type="button"
                onClick={drawLoveNote}
                className="px-6 py-2.5 rounded-full themed-btn font-medium text-xs tracking-wider uppercase active:scale-95 transition-transform cursor-pointer"
              >
                {card.drawerButtonText || "Draw Secret Note 💌"}
              </button>
            </div>
          </section>
        )}

        {/* 7. BOND / LOVE METER */}
        {modules.loveMeter && (
          <section className="max-w-md mx-auto px-4 py-10 relative text-center">
            <div className="glass-card p-6 rounded-2xl shadow-2xl">
              <h2 className="text-xl font-cinzel themed-text-soft mb-2">
                {card.loveMeterTitle}
              </h2>
              <p className="text-xs themed-text-muted mb-5">
                Tap the button to calculate!
              </p>

              <div className="w-full bg-black/60 h-4 rounded-full overflow-hidden p-0.5 border border-white/10 mb-4">
                <div
                  className="h-full themed-bar rounded-full transition-all duration-1000"
                  style={{ width: loveFilled ? "100%" : "0%" }}
                ></div>
              </div>

              <div className="text-2xl font-bold themed-text-soft mb-4">
                {loveFilled ? card.loveMeterResult : "0%"}
              </div>

              <button
                type="button"
                onClick={fillLoveMeter}
                className="px-6 py-2.5 rounded-full themed-btn font-medium text-xs tracking-wider uppercase active:scale-95 transition-transform cursor-pointer"
              >
                {card.loveMeterButtonText || "Calculate ❤️"}
              </button>
            </div>
          </section>
        )}

        {/* 8. MILESTONE MEMORY TIMELINE */}
        {modules.timeline && card.timelineItems?.length > 0 && (
          <section className="max-w-md mx-auto px-4 py-12 relative">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-cinzel themed-text-soft mb-2">
                {card.timelineTitle || "Our Favorite Milestones"}
              </h2>
            </div>
            <div
              className="border-l-2 pl-5 ml-3 space-y-5"
              style={{ borderColor: themeVars["--accent-primary"] }}
            >
              {card.timelineItems.map((m, idx) => (
                <div key={idx} className="glass-card p-4 rounded-2xl relative">
                  <span
                    className="w-3 h-3 rounded-full absolute -left-[27px] top-5"
                    style={{ backgroundColor: themeVars["--accent-primary"] }}
                  ></span>
                  <span className="text-[10px] uppercase tracking-widest themed-text-accent font-semibold">
                    {m.date}
                  </span>
                  <h3 className="text-sm font-semibold themed-text-soft mt-0.5 mb-1">
                    {m.title}
                  </h3>
                  <p className="text-xs opacity-90 leading-relaxed">{m.detail}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 9. OPEN-WHEN ENVELOPES */}
        {modules.openWhen && card.openWhenEnvelopes?.length > 0 && (
          <section className="max-w-md mx-auto px-4 py-10 relative text-center">
            <h2 className="text-2xl font-cinzel themed-text-soft mb-1">
              {card.openWhenTitle || "Open-When Envelopes"}
            </h2>
            <p className="text-xs themed-text-muted mb-5">
              {card.openWhenSubtitle}
            </p>
            <div className="space-y-3 text-left">
              {card.openWhenEnvelopes.map((env, idx) => {
                const isOpen = Boolean(openedEnvelopes[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onEnsureAudio?.();
                      setOpenedEnvelopes((prev) => ({
                        ...prev,
                        [idx]: !prev[idx],
                      }));
                      if (!isOpen) fireConfetti(30, 50);
                    }}
                    className="w-full text-left glass-card p-4 rounded-2xl cursor-pointer transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold themed-text-soft flex items-center gap-2">
                        <i
                          className={`fas ${
                            isOpen ? "fa-envelope-open" : "fa-envelope"
                          } themed-text-accent`}
                        ></i>
                        {env.label}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-70">
                        {isOpen ? "Opened" : "Tap"}
                      </span>
                    </div>
                    {isOpen && (
                      <p className="text-xs opacity-90 italic mt-3 pt-2.5 border-t border-white/10 leading-relaxed whitespace-pre-line">
                        {env.message}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 10. BIRTHDAY MINI-QUIZ */}
        {modules.quiz && card.quizQuestions?.length > 0 && (
          <section className="max-w-md mx-auto px-4 py-10 relative text-center">
            <div className="glass-card p-6 rounded-2xl shadow-2xl space-y-4">
              <div>
                <h2 className="text-xl font-cinzel themed-text-soft mb-1">
                  {card.quizTitle || "Birthday Mini-Quiz"}
                </h2>
                <p className="text-xs themed-text-muted">
                  {card.quizSubtitle}
                </p>
              </div>

              <div className="space-y-4 text-left">
                {card.quizQuestions.map((q, qIdx) => {
                  const chosen = quizAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="p-3.5 rounded-xl bg-black/50 border border-white/10 space-y-2"
                    >
                      <p className="text-xs font-semibold themed-text-soft">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = chosen === oIdx;
                          const isCorrect = oIdx === q.correctIndex;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                onEnsureAudio?.();
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [qIdx]: oIdx,
                                }));
                                if (isCorrect) fireConfetti(35, 50);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                                isSelected
                                  ? isCorrect
                                    ? "bg-emerald-500/25 border-emerald-400 text-white"
                                    : "bg-rose-500/25 border-rose-400 text-white"
                                  : "bg-black/40 border-white/10 opacity-90 hover:border-white/30"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="text-[11px] italic themed-text-soft pt-1">
                          {chosen === q.correctIndex
                            ? `✨ ${q.funReply}`
                            : "Close! Try tapping the winning answer 😉"}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* MAKE A WISH & CAKE */}
        {modules.cake && (
          <section
            className={`${
              previewMode ? "py-10" : "min-h-[85vh] py-14"
            } flex flex-col justify-center items-center px-4 text-center relative`}
          >
            <div className="max-w-md w-full">
              <h2 className="text-2xl sm:text-3xl font-cinzel themed-text-soft mb-2">
                {card.cakeTitle}
              </h2>
              <p className="text-xs themed-text-muted mb-8">
                {card.cakeSubtitle}
              </p>

              <div className="relative w-44 h-44 mx-auto flex flex-col items-center justify-end mb-6">
                <button
                  type="button"
                  onClick={blowCandle}
                  aria-label="Blow out candle"
                  className="cursor-pointer flex flex-col items-center z-10 -mb-1 active:scale-90 transition-transform bg-transparent border-0"
                >
                  {!candleBlown && <div className="flame mb-1"></div>}
                  <div className="w-3 h-10 bg-gradient-to-r from-pink-300 via-rose-200 to-pink-300 rounded-sm shadow-md"></div>
                </button>
                <div className="w-32 h-12 themed-bar rounded-t-full shadow-lg relative border-b-2 border-white/20">
                  <div className="absolute top-0 inset-x-0 h-3 bg-white/30 rounded-t-full"></div>
                </div>
                <div className="w-44 h-16 bg-black/80 rounded-b-xl shadow-2xl border-t-2 border-white/20 flex items-center justify-center px-2">
                  <span className="font-romantic text-2xl themed-text-soft">
                    {card.cakeLabel}
                  </span>
                </div>
              </div>

              <div
                className={`transition-opacity duration-700 p-5 glass-card rounded-2xl ${
                  candleBlown ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <h3 className="font-romantic text-3xl themed-text-soft mb-1">
                  {card.cakeWishTitle}
                </h3>
                <p className="text-xs opacity-90 leading-relaxed whitespace-pre-line">
                  {card.cakeWishText}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* FOOTER */}
      <footer className="text-center py-8 px-4 text-sm sm:text-base font-bold themed-text-soft tracking-wider border-t border-white/15 relative z-10 bg-black/50 backdrop-blur-md space-y-3">
        <div>
          <span className="glow-title">{card.footerText}</span>
        </div>
        {!previewMode && (
          <div>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-4 py-1.5 rounded-full themed-pill hover:opacity-90 transition-opacity"
            >
              <i className="fas fa-wand-magic-sparkles"></i> Create a Card Like This For Free
            </a>
          </div>
        )}
      </footer>
    </div>
  );
}
