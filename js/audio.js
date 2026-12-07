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
  // Nostalgic Public-Domain Christmas Idle Music Box (Both Themes)
  // =========================================================================
  const NOTE_HZ = {
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, 'F#3': 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, 'C#4': 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, 'F#4': 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, 'C#5': 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, 'F#5': 739.99, G5: 783.99, A5: 880.00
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
    // Gentle breath before next tune
    [null, 3, null]
  ];

  // "Silent Night" (Stille Nacht) — C Major, 3/4
  const SILENT_NIGHT_SCORE = [
    // "Silent night, holy night"
    ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
    ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
    // "All is calm, all is bright"
    ['D5', 2, 'G3'], ['D5', 1, null], ['B4', 3, 'G3'],
    ['C5', 2, 'C3'], ['C5', 1, null], ['G4', 3, 'C3'],
    // "Round yon virgin, mother and child"
    ['A4', 2, 'F3'], ['A4', 1, null], ['C5', 1.5, 'F3'], ['B4', 0.5, null], ['A4', 1, null],
    ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
    // "Holy infant so tender and mild"
    ['A4', 2, 'F3'], ['A4', 1, null], ['C5', 1.5, 'F3'], ['B4', 0.5, null], ['A4', 1, null],
    ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
    // "Sleep in heavenly peace" (first)
    ['D5', 2, 'G3'], ['D5', 1, null], ['F5', 1.5, 'G3'], ['D5', 0.5, null], ['B4', 1, null],
    ['C5', 3, 'C3'], ['E5', 3, 'C3'],
    // "Sleep in heavenly peace" (final cadence)
    ['C5', 1, 'C3'], ['G4', 1, null], ['E4', 1, null],
    ['G4', 1.5, 'G3'], ['F4', 0.5, null], ['D4', 1, null],
    ['C4', 3.5, 'C3'],
    [null, 2.5, null]
  ];

  // "We Wish You a Merry Christmas" — F Major, 3/4
  const WE_WISH_SCORE = [
    ['C4', 1, null],
    ['F4', 1, 'F3'], ['F4', 0.5, null], ['G4', 0.5, null], ['F4', 0.5, null], ['E4', 0.5, null],
    ['D4', 1, 'Bb3'], ['D4', 1, null], ['D4', 1, null],
    ['G4', 1, 'G3'], ['G4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null], ['F4', 0.5, null],
    ['E4', 1, 'C4'], ['C4', 1, null], ['C4', 1, null],
    ['A4', 1, 'A3'], ['A4', 0.5, null], ['Bb4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null],
    ['F4', 1, 'D3'], ['D4', 1, null], ['C4', 0.5, null], ['C4', 0.5, null],
    ['D4', 1, 'G3'], ['G4', 1, null], ['E4', 1, 'C4'],
    ['F4', 2, 'F3'], ['C4', 1, null],
    // "Good tidings we bring..."
    ['F4', 1, 'F3'], ['F4', 1, null], ['F4', 1, null],
    ['E4', 2, 'C4'], ['E4', 1, null],
    ['F4', 1, 'Bb3'], ['E4', 1, null], ['D4', 1, null],
    ['C4', 2, 'C4'], ['G4', 1, null],
    ['A4', 1, 'F3'], ['G4', 1, null], ['F4', 1, null],
    ['C5', 1, 'C4'], ['C4', 1, null], ['C4', 0.5, null], ['C4', 0.5, null],
    ['D4', 1, 'G3'], ['G4', 1, null], ['E4', 1, 'C4'],
    ['F4', 2, 'F3'], ['C4', 1, null],
    // Reprise chorus
    ['F4', 1, 'F3'], ['F4', 0.5, null], ['G4', 0.5, null], ['F4', 0.5, null], ['E4', 0.5, null],
    ['D4', 1, 'Bb3'], ['D4', 1, null], ['D4', 1, null],
    ['G4', 1, 'G3'], ['G4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null], ['F4', 0.5, null],
    ['E4', 1, 'C4'], ['C4', 1, null], ['C4', 1, null],
    ['A4', 1, 'A3'], ['A4', 0.5, null], ['Bb4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null],
    ['F4', 1, 'D3'], ['D4', 1, null], ['C4', 0.5, null], ['C4', 0.5, null],
    ['D4', 1, 'G3'], ['G4', 1, null], ['E4', 1, 'C4'],
    ['F4', 3, 'F3'],
    [null, 2.5, null]
  ];

  // "Deck the Halls" — F Major, 4/4
  const DECK_THE_HALLS_SCORE = [
    // "Deck the halls with boughs of holly"
    ['C5', 1.5, 'F3'], ['Bb4', 0.5, null], ['A4', 1, 'C4'], ['G4', 1, null],
    ['F4', 1, 'F3'], ['G4', 1, null], ['A4', 1, 'C4'], ['F4', 1, null],
    ['G4', 0.5, 'G3'], ['A4', 0.5, null], ['Bb4', 0.5, null], ['G4', 0.5, null], ['A4', 1.5, 'C4'], ['G4', 0.5, null],
    ['F4', 1, 'F3'], ['E4', 1, 'C4'], ['F4', 2, 'F3'],
    // "'Tis the season to be jolly"
    ['C5', 1.5, 'F3'], ['Bb4', 0.5, null], ['A4', 1, 'C4'], ['G4', 1, null],
    ['F4', 1, 'F3'], ['G4', 1, null], ['A4', 1, 'C4'], ['F4', 1, null],
    ['G4', 0.5, 'G3'], ['A4', 0.5, null], ['Bb4', 0.5, null], ['G4', 0.5, null], ['A4', 1.5, 'C4'], ['G4', 0.5, null],
    ['F4', 1, 'F3'], ['E4', 1, 'C4'], ['F4', 2, 'F3'],
    // "Don we now our gay apparel"
    ['G4', 1.5, 'C4'], ['A4', 0.5, null], ['Bb4', 1, 'G3'], ['G4', 1, null],
    ['A4', 1.5, 'F3'], ['Bb4', 0.5, null], ['C5', 1, 'C4'], ['G4', 1, null],
    ['A4', 0.5, 'F3'], ['B4', 0.5, null], ['C5', 1, 'C4'], ['D5', 0.5, 'G3'], ['E5', 0.5, null], ['F5', 1, 'F3'],
    ['E5', 1, 'G3'], ['D5', 1, null], ['C5', 2, 'C4'],
    // "Troll the ancient Yuletide carol"
    ['C5', 1.5, 'F3'], ['Bb4', 0.5, null], ['A4', 1, 'C4'], ['G4', 1, null],
    ['F4', 1, 'F3'], ['G4', 1, null], ['A4', 1, 'C4'], ['F4', 1, null],
    ['D5', 0.5, 'Bb3'], ['D5', 0.5, null], ['D5', 0.5, null], ['D5', 0.5, null], ['C5', 1.5, 'F3'], ['Bb4', 0.5, null],
    ['A4', 1, 'C4'], ['G4', 1, null], ['F4', 2, 'F3'],
    [null, 2.5, null]
  ];

  const IDLE_TRACKS = [
    { id: 'jingle_bells', title: 'Jingle Bells', shortTitle: 'Jingle Bells', beatSec: 0.58, score: JINGLE_BELLS_SCORE },
    { id: 'silent_night', title: 'Silent Night', shortTitle: 'Silent Night', beatSec: 0.68, score: SILENT_NIGHT_SCORE },
    { id: 'we_wish', title: 'We Wish You a Merry Christmas', shortTitle: 'We Wish You...', beatSec: 0.44, score: WE_WISH_SCORE },
    { id: 'deck_the_halls', title: 'Deck the Halls', shortTitle: 'Deck the Halls', beatSec: 0.48, score: DECK_THE_HALLS_SCORE }
  ];

  let idleBus = null;
  let idleTimer = null;
  let idleWorker = null;
  let idleWorkerUrl = null;
  let idleStep = 0;
  let idleNextTime = 0;
  let idlePlaying = false;
  let fallbackTrackId = IDLE_TRACKS[0].id;

  function startIdleScheduler() {
    stopIdleScheduler();
    if (typeof Worker !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      try {
        const workerCode = 'let id=null;onmessage=e=>{if(e.data==="start"){if(id)clearInterval(id);id=setInterval(()=>postMessage("tick"),120);}else if(e.data==="stop"){if(id){clearInterval(id);id=null;}}};';
        const blob = new Blob([workerCode], { type: 'application/javascript' });
        idleWorkerUrl = URL.createObjectURL(blob);
        idleWorker = new Worker(idleWorkerUrl);
        idleWorker.onmessage = () => pumpIdleMusic();
        idleWorker.onerror = () => {
          stopIdleScheduler();
          idleTimer = setInterval(pumpIdleMusic, 120);
        };
        idleWorker.postMessage('start');
        return;
      } catch (e) {
        stopIdleScheduler();
      }
    }
    idleTimer = setInterval(pumpIdleMusic, 120);
  }

  function stopIdleScheduler() {
    if (idleWorker) {
      try { idleWorker.postMessage('stop'); } catch (e) { }
      try { idleWorker.terminate(); } catch (e) { }
      idleWorker = null;
    }
    if (idleWorkerUrl) {
      try { URL.revokeObjectURL(idleWorkerUrl); } catch (e) { }
      idleWorkerUrl = null;
    }
    if (idleTimer) {
      clearInterval(idleTimer);
      idleTimer = null;
    }
  }

  function getTrackById(trackId) {
    return IDLE_TRACKS.find(t => t.id === trackId) || IDLE_TRACKS[0];
  }

  function getCurrentTrack() {
    const id = typeof state !== 'undefined' && state.settings?.idleMusicTrack
      ? state.settings.idleMusicTrack
      : fallbackTrackId;
    return getTrackById(id);
  }

  function isAutoCycleEnabled() {
    return typeof state === 'undefined' || state.settings?.idleMusicAutoCycle !== false;
  }

  function notifyTrackChange(track) {
    try {
      window.dispatchEvent(new CustomEvent('vinylion:idle-track-change', {
        detail: { id: track.id, title: track.title, shortTitle: track.shortTitle }
      }));
    } catch (e) { }
  }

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
    if (idleNextTime < ctx.currentTime - 0.05) {
      idleNextTime = ctx.currentTime + 0.04;
    }
    const isHidden = typeof document !== 'undefined' && document.hidden;
    const horizon = ctx.currentTime + (isHidden ? 2.5 : 0.45);
    let track = getCurrentTrack();
    while (idleNextTime < horizon) {
      if (idleStep >= track.score.length) {
        idleStep = 0;
      }
      const [note, beats, bass] = track.score[idleStep];
      const durSec = beats * track.beatSec;
      if (note && NOTE_HZ[note]) {
        scheduleMusicBoxNote(ctx, bus, NOTE_HZ[note], idleNextTime, durSec, false);
      }
      if (bass && NOTE_HZ[bass]) {
        scheduleMusicBoxNote(ctx, bus, NOTE_HZ[bass], idleNextTime, Math.max(durSec, track.beatSec * 1.8), true);
      }
      idleNextTime += durSec;
      idleStep++;
      if (idleStep >= track.score.length) {
        idleStep = 0;
        if (isAutoCycleEnabled()) {
          const nextIdx = (IDLE_TRACKS.indexOf(track) + 1) % IDLE_TRACKS.length;
          track = IDLE_TRACKS[nextIdx];
          fallbackTrackId = track.id;
          if (typeof state !== 'undefined' && state.settings) {
            state.settings.idleMusicTrack = track.id;
          }
          notifyTrackChange(track);
        }
      }
    }
  }

  function retireIdleBus(c, fadeSec = 0.08) {
    if (idleBus && idleBus.ctx === c) {
      const oldBus = idleBus;
      const t = c.currentTime;
      oldBus.master.gain.cancelScheduledValues(t);
      oldBus.master.gain.setValueAtTime(Math.max(0.0001, oldBus.master.gain.value), t);
      oldBus.master.gain.exponentialRampToValueAtTime(0.0001, t + fadeSec);
      setTimeout(() => {
        try { oldBus.master.disconnect(); } catch (e) { }
      }, Math.round(fadeSec * 1000) + 60);
      idleBus = null;
    }
  }

  function setIdleMusicTrack(trackId, restart = true) {
    const track = getTrackById(trackId);
    fallbackTrackId = track.id;
    if (typeof state !== 'undefined' && state.settings) {
      state.settings.idleMusicTrack = track.id;
    }
    idleStep = 0;
    notifyTrackChange(track);
    if (!restart) return track;

    stopIdleScheduler();
    idlePlaying = false;
    if (ctx) {
      retireIdleBus(ctx, 0.08);
    }
    if (shouldPlayIdleMusic()) {
      startIdleMusic();
    }
    return track;
  }

  function nextIdleMusicTrack() {
    const cur = getCurrentTrack();
    const nextIdx = (IDLE_TRACKS.indexOf(cur) + 1) % IDLE_TRACKS.length;
    return setIdleMusicTrack(IDLE_TRACKS[nextIdx].id, true);
  }

  function getIdleTracks() {
    return IDLE_TRACKS.map(({ id, title, shortTitle }) => ({ id, title, shortTitle }));
  }

  function getCurrentIdleTrack() {
    const { id, title, shortTitle } = getCurrentTrack();
    return { id, title, shortTitle };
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
      }).catch(() => { });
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
    startIdleScheduler();
  }

  function stopIdleMusic() {
    stopIdleScheduler();
    idlePlaying = false;
    if (ctx && idleBus && idleBus.ctx === ctx) {
      retireIdleBus(ctx, 0.22);
    }
  }

  function shouldPlayIdleMusic() {
    return typeof state !== 'undefined'
      && state.settings?.sound !== false
      && state.settings?.idleMusic !== false;
  }

  function handleVisibilityChange() {
    if (!shouldPlayIdleMusic()) {
      stopIdleMusic();
      return;
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (shouldPlayIdleMusic()) startIdleMusic();
      }).catch(() => { });
      return;
    }
    if (idlePlaying) {
      pumpIdleMusic();
    } else {
      startIdleMusic();
    }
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
      c.resume().then(() => syncIdleMusic()).catch(() => { });
    } else {
      syncIdleMusic();
    }
  }

  window.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
  window.addEventListener('keydown', unlockAudioOnGesture, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);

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
    depthMilestone(meters = 500, delay = 0) {
      if (!state.settings.sound) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const step = Math.max(1, Math.round(meters / 500));
      const isThousand = meters % 1000 === 0;

      // Pentatonic pitch progression so rapid multi-milestone plunges cascade musically
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const pingFreq = scale[(step - 1) % scale.length] * (isThousand ? 1.0 : 0.995);

      // 1. Hydro-bubble upward pitch-sweep ("bloop" passing through a 500m depth layer)
      const bloopOsc = c.createOscillator();
      const bloopGain = c.createGain();
      bloopOsc.type = 'sine';
      const bloopStart = 220 + ((step - 1) % 4) * 28;
      bloopOsc.frequency.setValueAtTime(bloopStart, now);
      bloopOsc.frequency.exponentialRampToValueAtTime(bloopStart * 2.6, now + 0.075);
      bloopGain.gain.setValueAtTime(0.0001, now);
      bloopGain.gain.linearRampToValueAtTime(0.065, now + 0.012);
      bloopGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      bloopOsc.connect(bloopGain);
      bloopGain.connect(c.destination);
      bloopOsc.start(now);
      bloopOsc.stop(now + 0.11);

      // 2. Submerged resonant sonar ping
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isThousand ? 2800 : 2200, now);
      filter.Q.setValueAtTime(2.4, now);
      filter.connect(c.destination);

      const pingOsc = c.createOscillator();
      const pingGain = c.createGain();
      pingOsc.type = 'sine';
      pingOsc.frequency.setValueAtTime(pingFreq, now + 0.03);
      pingGain.gain.setValueAtTime(0.0001, now + 0.03);
      pingGain.gain.linearRampToValueAtTime(isThousand ? 0.08 : 0.062, now + 0.042);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, now + (isThousand ? 0.36 : 0.26));
      pingOsc.connect(pingGain);
      pingGain.connect(filter);
      pingOsc.start(now + 0.03);
      pingOsc.stop(now + (isThousand ? 0.39 : 0.29));

      // 3. Every 1,000m milestone adds a warm sub-octave shimmer
      if (isThousand) {
        const subOsc = c.createOscillator();
        const subGain = c.createGain();
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(pingFreq * 0.5, now + 0.045);
        subGain.gain.setValueAtTime(0.0001, now + 0.045);
        subGain.gain.linearRampToValueAtTime(0.045, now + 0.06);
        subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        subOsc.connect(subGain);
        subGain.connect(filter);
        subOsc.start(now + 0.045);
        subOsc.stop(now + 0.45);
      }
    },
    syncIdleMusic,
    setIdleMusicVolume,
    setIdleMusicTrack,
    nextIdleMusicTrack,
    getIdleTracks,
    getCurrentIdleTrack
  };
})();

