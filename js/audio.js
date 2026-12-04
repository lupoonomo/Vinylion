// =========================================================================
// Audio Engine (Web Audio API Synthesizer — Zero External Audio Files)
// =========================================================================
const SoundFX = (() => {
  let ctx = null;
  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
    if (!state.settings.sound) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
  return {
    tick() { playTone(880, 0.06, 'triangle', 0.04); },
    buzzer() {
      playTone(155, 0.16, 'sawtooth', 0.085, 0);
      playTone(146, 0.16, 'square', 0.055, 0);
      playTone(118, 0.24, 'sawtooth', 0.09, 0.14);
      playTone(110, 0.24, 'square', 0.055, 0.14);
    },
    start() {
      playTone(329.63, 0.16, 'sine', 0.07, 0);
      playTone(440, 0.22, 'sine', 0.07, 0.08);
    },
    tier(pts) {
      if (pts === 0) {
        playTone(165, 0.25, 'sawtooth', 0.05, 0);
        playTone(130, 0.35, 'sawtooth', 0.04, 0.12);
      } else if (pts === 10) {
        playTone(392, 0.22, 'sine', 0.07, 0);
      } else if (pts === 15) {
        playTone(466.16, 0.14, 'triangle', 0.07, 0);
        playTone(392, 0.22, 'triangle', 0.07, 0.1);
      } else if (pts === 30) {
        playTone(440, 0.18, 'sine', 0.07, 0);
        playTone(554.37, 0.24, 'sine', 0.07, 0.09);
      } else if (pts === 60) {
        [440, 554.37, 659.25].forEach((f, i) => playTone(f, 0.25, 'sine', 0.07, i * 0.07));
      } else if (pts === 85) {
        [440, 554.37, 659.25, 830.61].forEach((f, i) => playTone(f, 0.32, 'triangle', 0.075, i * 0.07));
      } else if (pts === 100) {
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => playTone(f, 0.42, 'triangle', 0.085, i * 0.065));
      }
    },
    souvenir(rarity) {
      if (rarity === 'Mythic' || rarity === 'Legendary') {
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => playTone(f, 0.48, 'triangle', 0.08, i * 0.07));
      } else if (rarity === 'Epic' || rarity === 'Rare') {
        [440, 554.37, 659.25, 880].forEach((f, i) => playTone(f, 0.36, 'triangle', 0.075, i * 0.07));
      } else {
        [392, 493.88, 587.33].forEach((f, i) => playTone(f, 0.28, 'sine', 0.07, i * 0.07));
      }
    }
  };
})();

