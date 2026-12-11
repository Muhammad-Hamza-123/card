const MELODY = [
  { f: 261.63, d: 0.3 },
  { f: 261.63, d: 0.3 },
  { f: 293.66, d: 0.6 },
  { f: 261.63, d: 0.6 },
  { f: 349.23, d: 0.6 },
  { f: 329.63, d: 1.0 },
  { f: 261.63, d: 0.3 },
  { f: 261.63, d: 0.3 },
  { f: 293.66, d: 0.6 },
  { f: 261.63, d: 0.6 },
  { f: 392.0, d: 0.6 },
  { f: 349.23, d: 1.0 },
  { f: 261.63, d: 0.3 },
  { f: 261.63, d: 0.3 },
  { f: 523.25, d: 0.6 },
  { f: 440.0, d: 0.6 },
  { f: 349.23, d: 0.6 },
  { f: 329.63, d: 0.6 },
  { f: 293.66, d: 0.8 },
  { f: 466.16, d: 0.3 },
  { f: 466.16, d: 0.3 },
  { f: 440.0, d: 0.6 },
  { f: 349.23, d: 0.6 },
  { f: 392.0, d: 0.6 },
  { f: 349.23, d: 1.2 },
];

export class BirthdayAudioController {
  constructor(audioElement) {
    this.audio = audioElement;
    this.audioCtx = null;
    this.synthTimer = null;
    this.isSynthPlaying = false;
    this.isPlaying = false;
    this.isInitialized = false;
    this.userMuted = false;
    this.noteIdx = 0;
  }

  ensureContext() {
    if (this.userMuted) return false;
    if (!this.isInitialized || !this.isPlaying) {
      return this.start();
    }
    return this.isPlaying;
  }

  async tryAutoPlayOnLoad() {
    if (this.userMuted || this.isPlaying || !this.audio) return false;
    try {
      await this.audio.play();
      this.isPlaying = true;
      this.isInitialized = true;
      return true;
    } catch {
      // Browser blocked unmuted autoplay before first user tap/click;
      // first pointer/key interaction will trigger start() seamlessly.
      return false;
    }
  }

  playSynthMelody() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.audioCtx) this.audioCtx = new AudioCtx();
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    const playNextNote = () => {
      if (!this.isSynthPlaying || !this.audioCtx) return;
      const note = MELODY[this.noteIdx];
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(note.f, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        this.audioCtx.currentTime + note.d
      );

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + note.d);

      this.noteIdx = (this.noteIdx + 1) % MELODY.length;
      this.synthTimer = setTimeout(playNextNote, note.d * 1000 + 100);
    };

    playNextNote();
  }

  start() {
    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.isInitialized = true;
    this.userMuted = false;

    if (this.audio) {
      this.audio.play().catch((err) => {
        if (err && err.name === "NotAllowedError") {
          // Wait for real gesture if browser still blocks
          this.isPlaying = false;
          this.isInitialized = false;
          return;
        }
        this.isSynthPlaying = true;
        this.playSynthMelody();
      });
    } else {
      this.isSynthPlaying = true;
      this.playSynthMelody();
    }
    return this.isPlaying;
  }

  pause(byUser = false) {
    if (byUser) this.userMuted = true;
    if (this.audio) this.audio.pause();
    this.isSynthPlaying = false;
    if (this.synthTimer) {
      clearTimeout(this.synthTimer);
      this.synthTimer = null;
    }
    this.isPlaying = false;
  }

  toggle() {
    if (this.isPlaying) {
      this.pause(true);
      return false;
    }
    this.userMuted = false;
    return this.start();
  }

  destroy() {
    this.pause(false);
    if (this.audioCtx && this.audioCtx.state !== "closed") {
      this.audioCtx.close().catch(() => {});
    }
  }
}
