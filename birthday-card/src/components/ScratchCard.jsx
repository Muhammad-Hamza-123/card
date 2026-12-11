import { useEffect, useRef } from "react";

export default function ScratchCard({ title, message, previewMode = false }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const initCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = rect.width;
      canvas.height = rect.height;

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#e2e8f0");
      grad.addColorStop(0.5, "#cbd5e1");
      grad.addColorStop(1, "#94a3b8");

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "center";
      ctx.fillText(
        previewMode
          ? "✨ Scratch Foil (Interactive After Publish) ✨"
          : "✨ Scratch With Your Finger ✨",
        canvas.width / 2,
        canvas.height / 2
      );
    };

    const timer = setTimeout(initCanvas, 150);
    window.addEventListener("resize", initCanvas);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", initCanvas);
    };
  }, [previewMode]);

  const scratchAt = (e) => {
    if (previewMode || !isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2, false);
    ctx.fill();
  };

  return (
    <div className="relative w-full max-w-[340px] h-[300px] rounded-2xl overflow-hidden glass-card shadow-2xl mb-6">
      <div className="absolute inset-0 p-5 flex flex-col justify-center items-center text-center bg-black/75 overflow-y-auto">
        <i className="fas fa-heart themed-text-accent text-xl mb-1.5 animate-pulse shrink-0"></i>
        <h3 className="font-romantic text-2xl themed-text-soft mb-1 shrink-0">
          {title}
        </h3>
        <p className="text-[11px] sm:text-xs opacity-90 leading-relaxed italic whitespace-pre-line">
          {message}
        </p>
      </div>
      {!previewMode && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full cursor-pointer z-20 touch-none"
          onMouseDown={() => {
            isDrawingRef.current = true;
          }}
          onMouseUp={() => {
            isDrawingRef.current = false;
          }}
          onMouseLeave={() => {
            isDrawingRef.current = false;
          }}
          onMouseMove={scratchAt}
          onTouchStart={(e) => {
            isDrawingRef.current = true;
            scratchAt(e);
          }}
          onTouchEnd={() => {
            isDrawingRef.current = false;
          }}
          onTouchMove={scratchAt}
        />
      )}
    </div>
  );
}
