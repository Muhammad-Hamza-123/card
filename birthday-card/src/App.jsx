import { useEffect, useMemo, useRef, useState } from "react";
import CardCreator from "./components/CardCreator.jsx";
import { BirthdayAudioController } from "./lib/audio.js";
import CardPage from "./pages/CardPage.jsx";

function extractRouteSlug(pathname) {
  const trimmed = (pathname || "/").replace(/^\/+|\/+$/g, "");
  if (!trimmed || trimmed === "create" || trimmed === "index.html") {
    return null;
  }
  const firstSegment = trimmed.split("/")[0].toLowerCase();
  return firstSegment || null;
}

export default function App() {
  const audioElRef = useRef(null);
  const controllerRef = useRef(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  const slug = useMemo(() => extractRouteSlug(window.location.pathname), []);

  useEffect(() => {
    const controller = new BirthdayAudioController(audioElRef.current);
    controllerRef.current = controller;

    // Try immediate autoplay; if browser blocks before first gesture, start on first tap/click/key
    controller.tryAutoPlayOnLoad().then((started) => {
      if (started) setIsMusicPlaying(true);
    });

    const unlockAudioOnFirstGesture = () => {
      if (!controller.userMuted && !controller.isPlaying) {
        const started = controller.ensureContext();
        setIsMusicPlaying(Boolean(started));
      }
      if (controller.isPlaying || controller.userMuted) {
        window.removeEventListener("pointerdown", unlockAudioOnFirstGesture);
        window.removeEventListener("keydown", unlockAudioOnFirstGesture);
      }
    };

    window.addEventListener("pointerdown", unlockAudioOnFirstGesture, {
      passive: true,
    });
    window.addEventListener("keydown", unlockAudioOnFirstGesture, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointerdown", unlockAudioOnFirstGesture);
      window.removeEventListener("keydown", unlockAudioOnFirstGesture);
      controller.destroy();
    };
  }, []);

  const ensureAudioContext = () => {
    const ctrl = controllerRef.current;
    if (!ctrl || ctrl.userMuted) return;
    if (!ctrl.isPlaying) {
      const started = ctrl.ensureContext();
      setIsMusicPlaying(Boolean(started));
    }
  };

  const toggleAudio = (e) => {
    e?.stopPropagation();
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    const playing = ctrl.toggle();
    setIsMusicPlaying(Boolean(playing));
  };

  return (
    <div
      className="relative min-h-screen"
      onClick={ensureAudioContext}
      onTouchStart={ensureAudioContext}
    >
      {/* Floating Music Toggle visible on both Creator/Preview and Cards */}
      <button
        type="button"
        onClick={toggleAudio}
        aria-label={isMusicPlaying ? "Pause background music" : "Play background music"}
        title={isMusicPlaying ? "Mute / Pause Music" : "Play Birthday Music"}
        className="fixed top-4 right-4 z-50 bg-black/75 border border-white/25 text-white px-3 py-2.5 rounded-full backdrop-blur-md shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] cursor-pointer"
      >
        <i
          className={`fas ${
            isMusicPlaying ? "fa-volume-high text-rose-400" : "fa-volume-xmark text-slate-300"
          } text-sm`}
        ></i>
        <span className="hidden sm:inline text-[11px] font-medium">
          {isMusicPlaying ? "Music On" : "Music Off"}
        </span>
      </button>

      <audio ref={audioElRef} loop preload="auto">
        <source src="/music.aac" type="audio/aac" />
        <source
          src="https://assets.mixkit.co/music/preview/mixkit-beautiful-dream-493.mp3"
          type="audio/mpeg"
        />
      </audio>

      {slug ? (
        <CardPage slug={slug} onEnsureAudio={ensureAudioContext} />
      ) : (
        <CardCreator
          isMusicPlaying={isMusicPlaying}
          onToggleAudio={toggleAudio}
        />
      )}
    </div>
  );
}
