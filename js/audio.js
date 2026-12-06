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

  // =========================================================================
  // Nostalgic Public-Domain "Jingle Bells" Idle Music Box (Both Themes)
  // =========================================================================
  const NOTE_HZ = {
    F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, C4: 261.63, D4: 293.66, E4: 329.63,
    F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46
  };

  // [noteName | null, beats, bassNote | null]
  const JINGLE_BELLS_SCORE = [
    // Verse: "Dashing through the snow..."
    ['C4', 1, 'F3'], ['A4', 1, null], ['G4', 1, 'C4'], ['F4', 1, null],
    ['C4', 3, 'F3'], ['C4', 0.5, null], ['C4', 0.5, null],
    ['C4', 1, 'F3'], ['A4', 1, null], ['G4', 1, 'C4'], ['F4', 1, null],
    ['D4', 4, 'Bb3'],
    ['D4', 1, 'Bb3'], ['Bb4', 1, null], ['A4', 1, 'G3'], ['G4', 1, null],
    ['E4', 4, 'C4'],
    ['C5', 1, 'C4'], ['C5', 1, null], ['Bb4', 1, 'G3'], ['G4', 1, null],
    ['A4', 4, 'F3'],
    ['C4', 1, 'F3'], ['A4', 1, null], ['G4', 1, 'C4'], ['F4', 1, null],
    ['C4', 4, 'F3'],
    ['C4', 1, 'F3'], ['A4', 1, null], ['G4', 1, 'C4'], ['F4', 1, null],
    ['D4', 4, 'Bb3'],
    ['D4', 1, 'Bb3'], ['Bb4', 1, null], ['A4', 1, 'G3'], ['G4', 1, null],
    ['C5', 1, 'C4'], ['C5', 1, null], ['C5', 1, 'C4'], ['C5', 1, null],
    ['D5', 1, 'G3'], ['C5', 1, null], ['Bb4', 1, 'C4'], ['G4', 1, null],
    ['F4', 4, 'F3'],
    // Chorus: "Jingle bells, jingle bells..."
    ['A4', 1, 'F3'], ['A4', 1, null], ['A4', 2, 'C4'],
    ['A4', 1, 'F3'], ['A4', 1, null], ['A4', 2, 'C4'],
    ['A4', 1, 'F3'], ['C5', 1, null], ['F4', 1.5, 'C4'], ['G4', 0.5, null],
    ['A4', 4, 'F3'],
    ['Bb4', 1, 'Bb3'], ['Bb4', 1, null], ['Bb4', 1.5, 'Bb3'], ['Bb4', 0.5, null],
    ['Bb4', 1, 'F3'], ['A4', 1, null], ['A4', 1, 'C4'], ['A4', 0.5, null], ['A4', 0.5, null],
    ['A4', 1, 'G3'], ['G4', 1, null], ['G4', 1, 'C4'], ['A4', 1, null],
    ['G4', 2, 'G3'], ['C5', 2, 'C4'],
    ['A4', 1, 'F3'], ['A4', 1, null], ['A4', 2, 'C4'],
    ['A4', 1, 'F3'], ['A4', 1, null], ['A4', 2, 'C4'],
    ['A4', 1, 'F3'], ['C5', 1, null], ['F4', 1.5, 'C4'], ['G4', 0.5, null],
    ['A4', 4, 'F3'],
    ['Bb4', 1, 'Bb3'], ['Bb4', 1, null], ['Bb4', 1.5, 'Bb3'], ['Bb4', 0.5, null],
    ['Bb4', 1, 'F3'], ['A4', 1, null], ['A4', 1, 'C4'], ['A4', 0.5, null], ['A4', 0.5, null],
    ['C5', 1, 'C4'], ['C5', 1, null], ['Bb4', 1, 'G3'], ['G4', 1, null],
    ['F4', 4, 'F3'],
    // Gentle breath before looping
    [null, 3, null]
  ];

  const BEAT_SEC = 0.58; // ~103 BPM, cozy & unhurried
  let idleBus = null;
  let idleTimer = null;
  let idleStep = 0;
  let idleNextTime = 0;
  let idlePlaying = false;

  function ensureIdleBus(c) {
    if (idleBus && idleBus.ctx === c) return idleBus;
    const master = c.createGain();
    master.gain.setValueAtTime(1, c.currentTime);
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, c.currentTime);
    filter.Q.setValueAtTime(0.6, c.currentTime);
    filter.connect(master);
    master.connect(c.destination);
    idleBus = { ctx: c, master, input: filter };
    return idleBus;
  }

  function scheduleMusicBoxNote(c, bus, freq, startTime, durSec, isBass = false) {
    const driftCents = (Math.random() - 0.5) * 4.5;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.detune.setValueAtTime(driftCents, startTime);

    const peak = isBass ? 0.036 : 0.068;
    const release = isBass ? Math.max(0.45, durSec * 1.15) : Math.max(0.38, durSec * 0.95);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + release);

    osc.connect(gain);
    gain.connect(bus.input);
    osc.start(startTime);
    osc.stop(startTime + release + 0.04);

    if (!isBass) {
      // Soft celesta/music-box octave shimmer
      const bell = c.createOscillator();
      const bellGain = c.createGain();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq * 2, startTime);
      bell.detune.setValueAtTime(-driftCents, startTime);
      const bellDur = Math.min(0.45, release * 0.65);
      bellGain.gain.setValueAtTime(0.0001, startTime);
      bellGain.gain.linearRampToValueAtTime(0.016, startTime + 0.01);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, startTime + bellDur);
      bell.connect(bellGain);
      bellGain.connect(bus.input);
      bell.start(startTime);
      bell.stop(startTime + bellDur + 0.03);
    }
  }

  function pumpIdleMusic() {
    if (!idlePlaying || !ctx || ctx.state !== 'running') return;
    const bus = ensureIdleBus(ctx);
    const horizon = ctx.currentTime + 0.38;
    while (idleNextTime < horizon) {
      const [note, beats, bass] = JINGLE_BELLS_SCORE[idleStep];
      const durSec = beats * BEAT_SEC;
      if (note && NOTE_HZ[note]) {
        scheduleMusicBoxNote(ctx, bus, NOTE_HZ[note], idleNextTime, durSec, false);
      }
      if (bass && NOTE_HZ[bass]) {
        scheduleMusicBoxNote(ctx, bus, NOTE_HZ[bass], idleNextTime, Math.max(durSec, BEAT_SEC * 1.8), true);
      }
      idleNextTime += durSec;
      idleStep = (idleStep + 1) % JINGLE_BELLS_SCORE.length;
    }
  }

  function getIdleMusicVolume() {
    const raw = typeof state !== 'undefined' ? state.settings?.idleMusicVolume : 0.75;
    const v = Number.isFinite(Number(raw)) ? Number(raw) : 0.75;
    return Math.min(1, Math.max(0, v));
  }

  function setIdleMusicVolume(vol) {
    const v = Math.min(1, Math.max(0, Number.isFinite(Number(vol)) ? Number(vol) : 0.75));
    if (ctx && idleBus && idleBus.ctx === ctx && idlePlaying) {
      idleBus.master.gain.setTargetAtTime(Math.max(0.0001, v), ctx.currentTime, 0.03);
    }
  }

  function startIdleMusic() {
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().then(() => {
        if (shouldPlayIdleMusic()) startIdleMusic();
      }).catch(() => {});
      return;
    }
    if (c.state !== 'running') return;
    const bus = ensureIdleBus(c);
    const targetVol = Math.max(0.0001, getIdleMusicVolume());
    bus.master.gain.cancelScheduledValues(c.currentTime);
    bus.master.gain.setValueAtTime(Math.max(0.0001, bus.master.gain.value), c.currentTime);
    bus.master.gain.linearRampToValueAtTime(targetVol, c.currentTime + 0.25);
    if (idlePlaying) return;
    idlePlaying = true;
    idleNextTime = c.currentTime + 0.08;
    pumpIdleMusic();
    idleTimer = setInterval(pumpIdleMusic, 120);
  }

  function stopIdleMusic() {
    if (idleTimer) {
      clearInterval(idleTimer);
      idleTimer = null;
    }
    idlePlaying = false;
    if (ctx && idleBus && idleBus.ctx === ctx) {
      const t = ctx.currentTime;
      idleBus.master.gain.cancelScheduledValues(t);
      idleBus.master.gain.setValueAtTime(Math.max(0.0001, idleBus.master.gain.value), t);
      idleBus.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    }
  }

  function shouldPlayIdleMusic() {
    return typeof state !== 'undefined'
      && state.phase === 'home'
      && state.settings?.sound !== false
      && state.settings?.idleMusic !== false
      && !document.hidden;
  }

  function syncIdleMusic() {
    if (shouldPlayIdleMusic()) {
      startIdleMusic();
    } else {
      stopIdleMusic();
    }
  }

  function unlockAudioOnGesture() {
    if (!shouldPlayIdleMusic()) return;
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().then(() => syncIdleMusic()).catch(() => {});
    } else {
      syncIdleMusic();
    }
  }

  window.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
  window.addEventListener('keydown', unlockAudioOnGesture, { passive: true });
  document.addEventListener('visibilitychange', syncIdleMusic);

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
    },
    syncIdleMusic,
    setIdleMusicVolume
  };
})();

