/* ==========================================================================
   Prism Weave — Zero-Dependency Web Audio Crystalline Sound Engine
   ========================================================================== */

(function (global) {
  const STORAGE_KEY = "prism_weave_muted";
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === "1";
  } catch (_) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.14, type = "sine", volume = 0.12, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPlace() {
    playTone(523.25, 0.11, "triangle", 0.12, 0);
    playTone(783.99, 0.14, "sine", 0.09, 0.03);
  }

  function playRotate() {
    playTone(659.25, 0.09, "sine", 0.1, 0);
    playTone(880, 0.1, "triangle", 0.07, 0.025);
  }

  function playRemove() {
    playTone(392, 0.09, "triangle", 0.09, 0);
    playTone(261.63, 0.12, "sine", 0.08, 0.035);
  }

  function playTargetLit() {
    playTone(587.33, 0.22, "sine", 0.11, 0);
    playTone(880, 0.28, "sine", 0.09, 0.05);
    playTone(1174.66, 0.32, "triangle", 0.06, 0.1);
  }

  function playHint() {
    playTone(740, 0.16, "sine", 0.09, 0);
    playTone(1108.73, 0.24, "sine", 0.08, 0.07);
  }

  function playError() {
    playTone(196, 0.14, "sawtooth", 0.06, 0);
    playTone(164.81, 0.18, "triangle", 0.07, 0.05);
  }

  function playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      playTone(n, 0.42, idx % 2 === 0 ? "sine" : "triangle", 0.11, idx * 0.085);
    });
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    try {
      localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
    } catch (_) {
      // ignore
    }
    if (!muted) playRotate();
    return muted;
  }

  global.SoundFX = {
    playPlace,
    playRotate,
    playRemove,
    playTargetLit,
    playHint,
    playError,
    playVictory,
    isMuted,
    toggleMute
  };
})(window);
