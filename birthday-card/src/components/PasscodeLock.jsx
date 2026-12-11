import confetti from "canvas-confetti";
import { useState } from "react";
import { fetchStepHint, verifyPasscodeStep } from "../lib/api.js";
import { BACKGROUNDS, getThemeCssVars } from "../lib/themes.js";

const ORDINALS = ["first", "second", "third"];

export default function PasscodeLock({
  slug,
  lockPublic,
  initialStep = 0,
  onEnsureAudio,
  onUnlocked,
}) {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [wordInput, setWordInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [hintText, setHintText] = useState("");
  const [showCrackedToast, setShowCrackedToast] = useState(false);
  const [showHeartFill, setShowHeartFill] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingHint, setIsLoadingHint] = useState(false);

  const themeVars = getThemeCssVars(
    lockPublic.theme || "rose",
    lockPublic.fontStyle || "romantic",
    lockPublic.customAccentHex || ""
  );
  const bgInfo =
    BACKGROUNDS[lockPublic.backgroundId || "romantic"] || BACKGROUNDS.romantic;
  const lockBgUrl = bgInfo.lockUrl || bgInfo.url;

  const handleWordSubmit = async (e) => {
    e.preventDefault();
    onEnsureAudio?.();
    if (isSubmitting || !wordInput.trim()) return;

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const { ok, status, data } = await verifyPasscodeStep(slug, wordInput);
      if (!ok || !data?.ok) {
        if (status === 429) {
          setErrorMsg(
            data?.error ||
              "Too many incorrect attempts. Please wait a few minutes."
          );
        } else {
          setErrorMsg(
            data?.error || "Incorrect word! Try again or tap for a hint 💕"
          );
        }
        return;
      }

      setWordInput("");
      setHintText("");
      setShowCrackedToast(true);
      setTimeout(() => setShowCrackedToast(false), 1500);

      if (data.unlocked) {
        setCurrentStep(3);
        setShowHeartFill(true);
        setTimeout(() => {
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
          onUnlocked(data.card, data.specialDate);
        }, 1200);
      } else {
        setCurrentStep(data.step ?? currentStep + 1);
      }
    } catch {
      setErrorMsg("Connection error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTriggerHint = async () => {
    onEnsureAudio?.();
    if (isLoadingHint) return;
    setIsLoadingHint(true);
    try {
      const { ok, data } = await fetchStepHint(slug);
      if (ok && data?.hint) {
        setHintText(`"${data.hint}"`);
      }
    } catch {
      setHintText('"Think from the heart and try your special word!"');
    } finally {
      setIsLoadingHint(false);
    }
  };

  return (
    <div className="themed-root" style={themeVars}>
      {showHeartFill && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
          <div className="themed-text-accent text-9xl heart-overlay-fill">💖</div>
        </div>
      )}

      <div
        className="fixed inset-0 z-40 flex items-center justify-center px-4 py-6 overflow-y-auto"
        style={{
          backgroundColor: themeVars["--bg-base"],
          backgroundImage: lockBgUrl ? `url("${lockBgUrl}")` : "none",
          backgroundPosition: "center center",
          backgroundSize: "cover",
        }}
      >
        <div
          className="absolute inset-0 backdrop-blur-md"
          style={{ backgroundColor: "rgba(6, 5, 14, 0.72)" }}
        ></div>

        <div className="glass-card max-w-md w-full p-5 sm:p-7 rounded-3xl text-center shadow-2xl relative z-10 my-auto">
          <div className="w-14 h-14 rounded-full themed-pill flex items-center justify-center mx-auto mb-2 text-2xl animate-pulse">
            <i className="fas fa-heart"></i>
          </div>

          <p className="text-[10px] uppercase tracking-[0.25em] themed-text-muted mb-1 font-semibold">
            <i className="fas fa-shield-halved mr-1"></i>
            {lockPublic.eyebrow || "Private Birthday Vault"}
          </p>

          <h2 className="font-romantic text-3xl sm:text-4xl themed-text-soft mb-2">
            {lockPublic.heading}
          </h2>

          {/* Confession / Teaser Box */}
          <div className="p-3.5 bg-black/60 rounded-2xl border border-white/15 text-left mb-4 space-y-1 max-h-[160px] overflow-y-auto">
            <p className="text-[10px] font-semibold themed-text-soft uppercase tracking-wider flex items-center gap-1.5 sticky top-0 bg-black/80 py-0.5">
              <i className="fas fa-feather-pointed"></i>{" "}
              {lockPublic.confessionTitle}
            </p>
            <p className="text-xs opacity-90 italic leading-relaxed whitespace-pre-line">
              {lockPublic.confessionText}
            </p>
          </div>

          {/* 3 Word Lock Status */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4">
            {[0, 1, 2].map((idx) => {
              const unlocked = currentStep > idx;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs transition-all border ${
                    unlocked
                      ? "themed-pill text-white"
                      : "bg-black/50 border-white/15 themed-text-muted"
                  }`}
                >
                  <i
                    className={`fas ${
                      unlocked
                        ? "fa-heart themed-text-accent animate-bounce"
                        : "fa-lock themed-text-accent"
                    }`}
                  ></i>{" "}
                  Word {idx + 1}
                </div>
              );
            })}
          </div>

          {/* Step Prompt */}
          <p className="text-xs themed-text-soft font-semibold mb-3">
            {currentStep === 0
              ? "Guess Word 1 of 3:"
              : `Awesome! Now guess Word ${Math.min(currentStep + 1, 3)} of 3:`}
          </p>

          <form onSubmit={handleWordSubmit} className="space-y-3">
            <input
              type="text"
              value={wordInput}
              onChange={(e) => setWordInput(e.target.value)}
              placeholder={`Type ${ORDINALS[Math.min(currentStep, 2)]} word...`}
              autoComplete="off"
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/25 text-white placeholder-white/40 text-center text-sm focus:outline-none focus:border-white/60 transition-colors shadow-inner"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl themed-btn font-semibold text-xs tracking-widest uppercase active:scale-95 transition-transform disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting
                ? "Verifying..."
                : `Unlock Word ${Math.min(currentStep + 1, 3)} 💖`}
            </button>
          </form>

          {/* Magical Hint System */}
          <div className="mt-4 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={handleTriggerHint}
              disabled={isLoadingHint}
              className="text-xs themed-text-soft hover:text-white underline flex items-center justify-center gap-1.5 mx-auto active:scale-95 transition-transform cursor-pointer"
            >
              <i className="fas fa-sparkles text-yellow-300"></i>{" "}
              {isLoadingHint
                ? "Summoning hint..."
                : "Need a magical hint? Tap here ✨"}
            </button>

            {hintText && (
              <div className="mt-3 p-3 rounded-2xl bg-black/75 border border-white/20 shadow-xl hint-animated text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1 opacity-20 text-3xl pointer-events-none">
                  ✨
                </div>
                <span className="text-[10px] uppercase font-bold themed-text-soft tracking-wider flex items-center gap-1 mb-1">
                  <i className="fas fa-lightbulb text-yellow-300"></i> Hint:
                </span>
                <p className="text-xs opacity-95 italic leading-relaxed">
                  {hintText}
                </p>
              </div>
            )}
          </div>

          {showCrackedToast && (
            <div className="mt-3 p-2.5 rounded-xl themed-btn text-xs font-semibold shadow-lg animate-bounce">
              ✨ Word Cracked! Heart Filled! 💖
            </div>
          )}

          {errorMsg && (
            <p className="text-rose-400 text-xs mt-2 font-medium">{errorMsg}</p>
          )}

          <div className="mt-4 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] opacity-75">
            <span>3-Word Server Encrypted</span>
            <a href="/" className="themed-text-soft hover:text-white underline">
              Create Your Own Card ✨
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
