import { useCallback, useEffect, useState } from "react";
import CardExperience from "../components/CardExperience.jsx";
import PasscodeLock from "../components/PasscodeLock.jsx";
import { fetchCardGate } from "../lib/api.js";

export default function CardPage({ slug, onEnsureAudio }) {
  const [status, setStatus] = useState("loading"); // loading | locked | unlocked | not_found | error
  const [resolvedSlug, setResolvedSlug] = useState(slug);
  const [lockPublic, setLockPublic] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [card, setCard] = useState(null);
  const [specialDate, setSpecialDate] = useState(null);

  const loadGate = useCallback(async () => {
    try {
      const { ok, status: httpStatus, data } = await fetchCardGate(slug);
      if (httpStatus === 404 || !data?.ok) {
        setStatus(httpStatus === 404 ? "not_found" : "error");
        return;
      }
      setResolvedSlug(data.slug || slug);
      setLockPublic(data.lockPublic);
      setCurrentStep(data.currentStep ?? 0);

      if (ok && data.unlocked && data.card) {
        setCard(data.card);
        setSpecialDate(data.specialDate);
        setStatus("unlocked");
      } else {
        setCard(null);
        setStatus("locked");
      }
    } catch {
      setStatus("error");
    }
  }, [slug]);

  useEffect(() => {
    let active = true;
    fetchCardGate(slug)
      .then(({ ok, status: httpStatus, data }) => {
        if (!active) return;
        if (httpStatus === 404 || !data?.ok) {
          setStatus(httpStatus === 404 ? "not_found" : "error");
          return;
        }
        setResolvedSlug(data.slug || slug);
        setLockPublic(data.lockPublic);
        setCurrentStep(data.currentStep ?? 0);

        if (ok && data.unlocked && data.card) {
          setCard(data.card);
          setSpecialDate(data.specialDate);
          setStatus("unlocked");
        } else {
          setCard(null);
          setStatus("locked");
        }
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (card?.heroName) {
      document.title = `A Special Surprise ${card.heroName} ❤️`;
    } else if (lockPublic?.heading) {
      document.title = `${lockPublic.heading} 🔒`;
    }
  }, [card, lockPublic]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
        <div className="glass-card px-8 py-6 rounded-3xl text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-rose-400 border-t-transparent animate-spin mx-auto"></div>
          <p className="text-xs uppercase tracking-widest text-rose-200">
            Checking Vault Lock...
          </p>
        </div>
      </div>
    );
  }

  if (status === "not_found") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
        <div className="glass-card max-w-md w-full p-8 rounded-3xl text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center mx-auto text-rose-300 text-2xl">
            <i className="fas fa-envelope-open"></i>
          </div>
          <h1 className="font-romantic text-4xl text-rose-300">
            Card Not Found
          </h1>
          <p className="text-xs text-rose-100/80 leading-relaxed">
            No birthday card exists at <code className="text-pink-300">/{slug}</code> yet.
            Want to create one with your own 3-word secret lock?
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs font-semibold uppercase tracking-wider shadow-lg"
          >
            Create a Card Now 💖
          </a>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
        <div className="glass-card max-w-md w-full p-8 rounded-3xl text-center space-y-4">
          <h1 className="font-cinzel text-xl text-rose-200">
            Connection Interrupted
          </h1>
          <p className="text-xs text-rose-200/80">
            Could not verify this card right now. Please try again.
          </p>
          <button
            type="button"
            onClick={loadGate}
            className="px-6 py-2.5 rounded-xl bg-rose-500/30 border border-rose-400/50 text-xs text-white uppercase tracking-wider cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (status === "locked" && lockPublic) {
    return (
      <PasscodeLock
        slug={resolvedSlug}
        lockPublic={lockPublic}
        initialStep={currentStep}
        onEnsureAudio={onEnsureAudio}
        onUnlocked={(unlockedCard, unlockedDate) => {
          setCard(unlockedCard);
          setSpecialDate(unlockedDate);
          setStatus("unlocked");
        }}
      />
    );
  }

  if (status === "unlocked" && card) {
    return (
      <CardExperience
        slug={resolvedSlug}
        card={card}
        specialDate={specialDate}
        onEnsureAudio={onEnsureAudio}
        onLockedOut={() => {
          setCard(null);
          setCurrentStep(0);
          setStatus("locked");
        }}
      />
    );
  }

  return null;
}
