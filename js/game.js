// =========================================================================
// Toast & Modal Helpers
// =========================================================================
function showToast(msg, tone = 'info') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  const colors = tone === 'success'
    ? 'bg-emerald-500/90 text-slate-950 border-emerald-300/40'
    : tone === 'warn'
      ? 'bg-amber-400/95 text-slate-950 border-amber-200/50'
      : 'bg-slate-800/95 text-slate-100 border-sky-400/30';
  el.className = `pointer-events-auto px-4 py-2.5 rounded-xl border text-sm font-semibold shadow-xl pop-in ${colors}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
}

function copyTextToClipboard(text, successMsg = 'Scorecard copied to clipboard!') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg, 'success');
    }).catch(() => fallbackCopy(text, successMsg));
  } else {
    fallbackCopy(text, successMsg);
  }
}

function fallbackCopy(text, successMsg = 'Scorecard copied to clipboard!') {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(successMsg, 'success');
  } catch (e) {
    showToast('Could not copy automatically.', 'warn');
  }
  document.body.removeChild(ta);
}

// =========================================================================
// Core Game Flow
// =========================================================================
function clearTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function getPromptById(id) {
  if (isWorldTheme()) {
    return GK_DAILY_PROMPTS.find(p => p.id === id) || GK_PROMPTS.find(p => p.id === id);
  }
  return DAILY_PROMPTS.find(p => p.id === id) || PROMPTS.find(p => p.id === id);
}

let souvenirPopupTimer = null;
let worldPanTimer = null;

function clearSouvenirPopupTimer() {
  if (souvenirPopupTimer) {
    clearTimeout(souvenirPopupTimer);
    souvenirPopupTimer = null;
  }
}

function cancelWorldSkyPan() {
  if (worldPanTimer) {
    clearTimeout(worldPanTimer);
    worldPanTimer = null;
  }
  if (state.diverAnim) {
    state.diverAnim.worldPanning = false;
  }
}

function triggerWorldSkyPan() {
  if (!isWorldTheme()) {
    startDailyDive(0);
    return;
  }
  if (state.diverAnim.worldPanning) return;
  cancelWorldSkyPan();
  SoundFX.start();

  const welcomeEl = document.getElementById('worldSkyWelcome');
  if (welcomeEl) {
    welcomeEl.classList.add('opacity-0', '-translate-y-4', 'pointer-events-none');
  }

  if (state.settings.reducedMotion) {
    state.worldSkyIntro = false;
    state.diverAnim.worldPanning = false;
    startDailyDive(0);
    return;
  }

  state.diverAnim.worldPanning = true;
  state.diverAnim.worldPanStart = performance.now();
  state.diverAnim.worldPanDuration = 980;
  worldPanTimer = setTimeout(() => {
    worldPanTimer = null;
    state.diverAnim.worldPanning = false;
    state.worldSkyIntro = false;
    if (state.phase === 'home' && state.view === 'daily') {
      startDailyDive(0);
    }
  }, state.diverAnim.worldPanDuration);
}

function startDive({ id, title, subtitle, mode, prompts, dateKey = null }) {
  clearTimer();
  clearSouvenirPopupTimer();
  cancelWorldSkyPan();
  state.worldSkyIntro = false;
  SoundFX.start();
  state.activeDive = {
    id,
    dateKey,
    title,
    subtitle,
    mode,
    prompts,
    index: 0,
    results: []
  };
  state.phase = 'playing';
  state.expandedPromptIdx = null;
  state.pendingConfirmation = null;
  state.targetDepthMeters = 0;
  state.diverAnim.displayDepth = 0;
  state.diverAnim.fromDepth = 0;
  state.diverAnim.toDepth = 0;
  state.diverAnim.activePlunge = false;
  state.diverAnim.lastPts = null;
  state.diverAnim.failRecoil = 0;
  state.diverAnim.reelStart = 0;
  state.diverAnim.reelActive = false;
  state.diverAnim.caughtFish = null;
  state.diverAnim.planeTrails = [];
  state.diverAnim.planeThrowAt = performance.now();
  state.diverAnim.planeLandingStart = 0;
  state.diverAnim.boostEnergy = 0;
  state.diverAnim.lastBoostAt = 0;
  startRoundTimer();
  render();
}

function hasCompletedTodayDaily() {
  const today = getActiveDailyArchive(7)[0];
  return Boolean(today && getThemeCompleted()[today.id]);
}

function enterDailyView() {
  clearTimer();
  clearSouvenirPopupTimer();
  cancelWorldSkyPan();
  state.view = 'daily';
  state.pendingConfirmation = null;
  state.expandedPromptIdx = null;
  if (hasCompletedTodayDaily()) {
    startDailyDive(0);
    return;
  }
  state.phase = 'home';
  state.activeDive = null;
  state.worldSkyIntro = isWorldTheme();
  render();
}

function startDailyDive(archiveIdx = 0) {
  const archive = getActiveDailyArchive(7);
  const d = archive[archiveIdx];
  const completedMap = getThemeCompleted();
  const existing = completedMap[d.id];
  const prompts = d.promptIds.map(getPromptById).filter(Boolean);
  const prefix = isWorldTheme() ? 'Flight' : 'Dive';
  if (existing) {
    // Show saved recap directly
    clearTimer();
    clearSouvenirPopupTimer();
    cancelWorldSkyPan();
    state.worldSkyIntro = false;
    state.pendingConfirmation = null;
    state.expandedPromptIdx = null;
    const savedMeters = getCompletedMeters(existing);
    state.activeDive = {
      id: d.id,
      dateKey: d.dateKey,
      title: d.title,
      subtitle: `${prefix} #${d.number} · ${d.dateLabel}`,
      mode: archiveIdx === 0 ? 'daily' : 'archive',
      prompts,
      index: prompts.length,
      results: existing.results
    };
    state.phase = 'recap';
    state.targetDepthMeters = savedMeters;
    const catalog = getActiveCatchCatalog();
    const savedCatch = existing.catchId ? catalog.find(f => f.id === existing.catchId) : pickActiveCatch(savedMeters);
    state.activeDive.caughtFish = savedCatch;
    state.diverAnim.caughtFish = savedCatch;
    state.diverAnim.reelActive = false;
    state.diverAnim.planeLandingStart = 0;
    state.diverAnim.displayDepth = isWorldTheme() ? savedMeters : 0;
    render();
    return;
  }
  startDive({
    id: d.id,
    dateKey: d.dateKey,
    title: d.title,
    subtitle: `${prefix} #${d.number} · ${d.dateLabel}`,
    mode: archiveIdx === 0 ? 'daily' : 'archive',
    prompts
  });
}

function startUnlimitedDive() {
  const picked = drawNonRepeatingPrompts(7);
  const deck = getThemeUnlimitedDeck();
  startDive({
    id: 'unlimited-' + Date.now(),
    title: isWorldTheme() ? 'Unlimited Flight' : 'Unlimited Dive',
    subtitle: `7 fresh prompts (${deck.length} unseen left in deck)`,
    mode: 'unlimited',
    prompts: picked
  });
}

function getPackPrompts(packMeta) {
  if (!packMeta) return [];
  if (Array.isArray(packMeta.promptIds) && packMeta.promptIds.length > 0) {
    return packMeta.promptIds.map(getPromptById).filter(Boolean);
  }
  return getActivePrompts().filter(p => p.pack === packMeta.id);
}

function startPackDive(packId) {
  const packMeta = getActivePacks().find(p => p.id === packId);
  const pool = getPackPrompts(packMeta);
  const packPrompts = fisherYatesShuffle(pool).slice(0, 7);
  startDive({
    id: 'pack-' + packId.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
    title: packMeta ? packMeta.title : packId,
    subtitle: packMeta ? `${packMeta.group} · 7 shuffled prompts` : '7 shuffled prompts',
    mode: 'packs',
    prompts: packPrompts
  });
}

function startRoundTimer(preserveTime = false) {
  clearTimer();
  if (!preserveTime) state.timeLeft = 25;
  const isTimed = state.activeDive?.mode === 'multiplayer' || state.settings.timed;
  if (!isTimed) return;
  state.timerId = setInterval(() => {
    if (state.phase !== 'playing') {
      clearTimer();
      return;
    }
    state.timeLeft = Math.max(0, state.timeLeft - 1);
    updateTimerUI();
    if (state.timeLeft <= 5 && state.timeLeft > 0) {
      SoundFX.tick();
    }
    if (state.timeLeft <= 0) {
      clearTimer();
      if (state.pendingConfirmation) {
        finalizeRoundResult(null, state.pendingConfirmation.userInput, true);
        return;
      }
      const inputEl = document.getElementById('guessInput');
      const val = inputEl ? inputEl.value.trim() : '';
      submitGuess(val, true);
    }
  }, 1000);
}

function updateTimerUI() {
  const numEl = document.getElementById('timerNum');
  const barEl = document.getElementById('timerBar');
  if (numEl) {
    numEl.textContent = `${state.timeLeft}s`;
    numEl.className = `font-mono-num text-lg font-bold ${state.timeLeft <= 5 ? 'text-rose-400 animate-pulse' : 'text-sky-300'}`;
  }
  if (barEl) {
    const pct = (state.timeLeft / 25) * 100;
    barEl.style.width = `${pct}%`;
    barEl.className = `h-full rounded-full transition-all duration-1000 linear ${
      state.timeLeft <= 5 ? 'bg-rose-500' : state.timeLeft <= 12 ? 'bg-amber-400' : 'bg-gradient-to-r from-sky-400 to-fuchsia-400'
    }`;
  }
}

function finalizeRoundResult(matched, cleanedRaw, timedOut = false) {
  const dive = state.activeDive;
  const promptObj = dive.prompts[dive.index];
  state.pendingConfirmation = null;

  const pts = matched ? matched.pts : 0;
  const roundMeters = getRoundMeters(pts);
  const canonical = matched ? matched.canonical : null;
  const pickPct = matched ? getAnswerPickPct(promptObj.id, canonical, pts) : 0;
  const prevMeters = getResultsMeters(dive.results);

  const roundResult = {
    promptId: promptObj.id,
    prompt: promptObj.prompt,
    userInput: cleanedRaw,
    matched: Boolean(matched),
    canonical,
    pts,
    meters: roundMeters,
    pickPct,
    timedOut
  };

  dive.results.push(roundResult);

  const runningMeters = prevMeters + roundMeters;
  state.targetDepthMeters = runningMeters;
  triggerDivePlunge(prevMeters, runningMeters, pts);
  SoundFX.tier(pts);
  triggerOutcomeEffect(pts);

  if (dive.mode === 'multiplayer') {
    state.phase = 'mp_waiting';
    render();
    submitMultiplayerRoundResult(dive.index, roundResult);
    return;
  }

  state.phase = 'round_reveal';
  render();
}

function triggerWrongAttemptFeedback(badText) {
  SoundFX.buzzer();
  triggerOutcomeEffect(0);
  // Brief hook recoil without ending the round
  state.diverAnim.failRecoil = 1;
  setTimeout(() => { state.diverAnim.failRecoil = 0; }, 520);

  const input = document.getElementById('guessInput');
  const card = document.getElementById('promptCard');
  const errEl = document.getElementById('wrongFeedback');

  if (input) {
    input.classList.remove('input-wrong');
    void input.offsetWidth;
    input.classList.add('input-wrong');
    input.focus();
  }
  if (card) {
    card.classList.remove('fail-shake');
    void card.offsetWidth;
    card.classList.add('fail-shake');
  }
  if (errEl) {
    errEl.textContent = badText
      ? `✕ "${badText}" isn't on the list — delete & try another!`
      : '✕ Type an answer first!';
    errEl.classList.remove('hidden');
  }
}

function submitGuess(rawInput, timedOut = false, forceSkip = false) {
  if (state.phase !== 'playing' || !state.activeDive) return;
  const dive = state.activeDive;
  const promptObj = dive.prompts[dive.index];
  const cleanedRaw = (rawInput || '').trim();

  if (forceSkip) {
    clearTimer();
    finalizeRoundResult(null, '', false);
    return;
  }

  if (!cleanedRaw) {
    if (timedOut) {
      clearTimer();
      finalizeRoundResult(null, '', true);
    } else {
      triggerWrongAttemptFeedback('');
    }
    return;
  }

  const evalRes = evaluateAnswer(promptObj, cleanedRaw);
  if (evalRes.exact) {
    clearTimer();
    finalizeRoundResult(evalRes.exact, cleanedRaw, timedOut);
    return;
  }

  // Close / spelling-issue match found -> pause timer in solo mode & ask user to confirm!
  if (evalRes.suggestions.length > 0) {
    if (dive.mode !== 'multiplayer') clearTimer();
    state.pendingConfirmation = {
      userInput: cleanedRaw,
      timedOut,
      suggestions: evalRes.suggestions
    };
    render();
    return;
  }

  // Wrong answer! If clock expired, finalize miss; otherwise buzz, shake & let user try again!
  if (timedOut) {
    clearTimer();
    finalizeRoundResult(null, cleanedRaw, true);
  } else {
    triggerWrongAttemptFeedback(cleanedRaw);
  }
}

function confirmSuggestedAnswer(idx) {
  const pc = state.pendingConfirmation;
  if (!pc || !pc.suggestions[idx]) return;
  const pick = pc.suggestions[idx];
  finalizeRoundResult({ canonical: pick.canonical, pts: pick.pts }, pc.userInput, pc.timedOut);
}

function rejectSuggestionAndRetype() {
  const pc = state.pendingConfirmation;
  if (!pc) return;
  const prevText = pc.userInput;
  const wasTimedOut = pc.timedOut;
  state.pendingConfirmation = null;
  if (wasTimedOut) {
    // Clock already expired and user declined the suggestion -> record miss
    finalizeRoundResult(null, prevText, true);
    return;
  }
  if (!state.timerId) {
    startRoundTimer(true);
  }
  render();
  const input = document.getElementById('guessInput');
  if (input) {
    input.value = prevText;
    input.focus();
    input.select();
  }
}

function advanceAfterReveal() {
  if (state.phase !== 'round_reveal' || !state.activeDive) return;
  const dive = state.activeDive;
  dive.index += 1;
  if (dive.index >= dive.prompts.length) {
    finishDive();
  } else {
    state.phase = 'playing';
    startRoundTimer();
    render();
  }
}

function finishDive() {
  clearTimer();
  const dive = state.activeDive;
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const totalMeters = getResultsMeters(dive.results);
  state.targetDepthMeters = totalMeters;

  // Update stats
  const themeStats = getThemeStats();
  const completedMap = getThemeCompleted();
  themeStats.divesCompleted += 1;
  themeStats.totalPoints += totalPts;
  if (totalPts > themeStats.bestScore) themeStats.bestScore = totalPts;
  if (totalMeters > (themeStats.bestMeters || 0)) themeStats.bestMeters = totalMeters;
  for (const r of dive.results) {
    themeStats.tierCounts[r.pts] = (themeStats.tierCounts[r.pts] || 0) + 1;
  }

  if (dive.mode === 'daily' && !completedMap[dive.id]) {
    const todayKey = dive.dateKey || getLocalDateKey();
    const now = new Date();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const prevKey = getLocalDateKey(yesterday);
    const prevDive = getActiveDailyDiveForDate(yesterday);
    const playedYesterday = themeStats.lastDailyDateKey === prevKey || Boolean(completedMap[prevDive.id]);

    if (themeStats.lastDailyDateKey !== todayKey) {
      themeStats.streak = playedYesterday ? (themeStats.streak || 0) + 1 : 1;
      themeStats.lastDailyDateKey = todayKey;
    }
  }

  const caughtFish = pickActiveCatch(totalMeters);
  dive.caughtFish = caughtFish;
  if (!themeStats.caughtSpecies) themeStats.caughtSpecies = {};
  const isNewDiscovery = !themeStats.caughtSpecies[caughtFish.id];
  themeStats.caughtSpecies[caughtFish.id] = (themeStats.caughtSpecies[caughtFish.id] || 0) + 1;

  if (dive.mode === 'daily' || dive.mode === 'archive') {
    completedMap[dive.id] = {
      score: totalPts,
      meters: totalMeters,
      results: dive.results,
      catchId: caughtFish.id,
      date: new Date().toISOString()
    };
  }
  savePersisted();
  state.phase = 'recap';

  state.diverAnim.caughtFish = caughtFish;
  if (isWorldTheme()) {
    // Paper plane glides smoothly down onto its landing plaza at final distance
    state.diverAnim.reelActive = false;
    state.diverAnim.planeLandingStart = state.settings.reducedMotion ? 0 : performance.now();
    if (state.settings.reducedMotion) {
      state.diverAnim.displayDepth = totalMeters;
    }
  } else {
    // Trigger animated reel-in from final depth back up to the boat at 0m!
    state.diverAnim.fromDepth = totalMeters;
    state.diverAnim.toDepth = 0;
    state.diverAnim.reelStart = performance.now();
    state.diverAnim.reelActive = !state.settings.reducedMotion;
    if (state.settings.reducedMotion) {
      state.diverAnim.displayDepth = 0;
    }
  }

  if (totalPts >= 450) triggerOutcomeEffect(100);
  else if (totalPts >= 350) triggerOutcomeEffect(85);
  else if (totalPts >= 250) triggerOutcomeEffect(60);
  render();

  clearSouvenirPopupTimer();
  souvenirPopupTimer = setTimeout(() => {
    souvenirPopupTimer = null;
    if (state.phase === 'recap' && state.activeDive === dive && caughtFish) {
      openSouvenirRevealModal(caughtFish, { isNew: isNewDiscovery, meters: totalMeters });
    }
  }, state.settings.reducedMotion ? 40 : 620);
}

function buildShareText(dive) {
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const totalMeters = getResultsMeters(dive.results);
  const rank = getActiveRankInfo(totalPts);
  const tiers = getActiveTiers();
  const emojis = dive.results.map(r => tiers[r.pts].emoji).join('');
  const pct = computePercentile(totalPts);
  if (isWorldTheme()) {
    const catchLine = dive.caughtFish ? `Souvenir: ${dive.caughtFish.emoji} ${dive.caughtFish.name} (${dive.caughtFish.rarity})` : '';
    return [
      `✈️ ATLASION — ${dive.title}`,
      `${emojis}`,
      `Distance: ${totalMeters.toLocaleString()}m (${totalPts}/700 pts)`,
      catchLine,
      `Rank: ${rank.rank} · Outflew ${pct}% of explorers`
    ].filter(Boolean).join('\n');
  }
  const catchLine = dive.caughtFish ? `Catch: ${dive.caughtFish.emoji} ${dive.caughtFish.name} (${dive.caughtFish.rarity})` : '';
  return [
    `🎣 VINYLION — ${dive.title}`,
    `${emojis}`,
    `Depth: ${totalMeters.toLocaleString()}m (${totalPts}/700 pts)`,
    catchLine,
    `Rank: ${rank.rank} · Outscored ${pct}% of anglers`
  ].filter(Boolean).join('\n');
}

// =========================================================================
// 1v1 Multiplayer (Vinylion Only · Unlimited & Packs)
// =========================================================================
const MP_PEER_PREFIX = 'vinylion-mp-v1-';
const MP_PEERJS_CDNS = [
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',
  'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'
];
let mpTransport = null; // 'http' | 'peer'
let mpApiBase = '';
let mpPeerInstance = null;
let mpPeerHost = null; // { room, hostId, conn }
let mpPeerGuest = null; // { conn, code, playerId }

async function probeMpHealth(baseUrl) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 1400) : null;
  try {
    const res = await fetch(`${baseUrl}/api/mp/health`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return Boolean(data && data.ok && data.service === 'vinylion-mp');
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function resolveMultiplayerBackend() {
  if (mpTransport) return mpTransport;
  if (typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
    if (await probeMpHealth('')) {
      mpTransport = 'http';
      mpApiBase = '';
      return mpTransport;
    }
    const host = window.location.hostname;
    if ((host === 'localhost' || host === '127.0.0.1') && window.location.port !== '3000') {
      const localNode = `http://${host}:3000`;
      if (await probeMpHealth(localNode)) {
        mpTransport = 'http';
        mpApiBase = localNode;
        return mpTransport;
      }
    }
  }
  mpTransport = 'peer';
  return mpTransport;
}

function loadScriptOnce(url) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      reject(new Error(`Failed to load ${url}`));
    };
    document.head.appendChild(s);
  });
}

async function ensurePeerJsLoaded() {
  if (typeof window.Peer === 'function') return;
  for (const url of MP_PEERJS_CDNS) {
    try {
      await loadScriptOnce(url);
      if (typeof window.Peer === 'function') return;
    } catch {}
  }
  throw new Error('Could not connect to multiplayer relay. Run "npm start" or check your internet connection.');
}

function drawClientMpPrompts(packId, count = 7) {
  let pack = null;
  if (packId && packId !== 'all') {
    pack = PACKS.find(pk => pk.id === packId) || null;
  }
  const pool = pack
    ? (Array.isArray(pack.promptIds) && pack.promptIds.length > 0
        ? pack.promptIds.map(id => PROMPTS.find(p => p.id === id)).filter(Boolean)
        : PROMPTS.filter(p => p.pack === pack.id))
    : PROMPTS;
  const safePool = pool.length > 0 ? pool : PROMPTS;
  const picked = fisherYatesShuffle(safePool).slice(0, Math.min(count, safePool.length)).map(p => p.id);
  return {
    packId: pack ? pack.id : 'all',
    packTitle: pack ? pack.title : 'Unlimited Mix (All Packs)',
    promptIds: picked
  };
}

function sumClientResults(results) {
  let score = 0;
  let meters = 0;
  for (const r of results || []) {
    if (!r) continue;
    score += Number(r.pts) || 0;
    meters += Number(r.meters) || 0;
  }
  return { score, meters };
}

function sanitizeClientMpRoom(room, viewerId) {
  const me = room.players.find(p => p.id === viewerId);
  const opp = room.players.find(p => p.id !== viewerId) || null;
  const rIdx = room.currentRound;
  const isFinished = room.status === 'finished';
  const myTotals = sumClientResults(me ? me.results : []);
  const oppTotals = sumClientResults(opp ? opp.results : []);

  return {
    code: room.code,
    packId: room.packId,
    packTitle: room.packTitle,
    status: room.status,
    currentRound: room.currentRound,
    totalRounds: room.promptIds.length,
    promptIds: room.status === 'waiting' ? [] : room.promptIds,
    rematchVotes: Array.from(room.rematchVotes),
    you: me ? {
      id: me.id,
      slot: me.slot,
      isHost: me.slot === 0,
      name: me.name,
      connected: me.connected,
      submittedCurrentRound: Boolean(me.results[rIdx]),
      results: me.results,
      score: myTotals.score,
      meters: myTotals.meters,
      wantsRematch: room.rematchVotes.has(me.id)
    } : null,
    opponent: opp ? {
      slot: opp.slot,
      isHost: opp.slot === 0,
      name: opp.name,
      connected: opp.connected,
      submittedCurrentRound: Boolean(opp.results[rIdx]),
      completedCount: opp.results.filter(Boolean).length,
      wantsRematch: room.rematchVotes.has(opp.id),
      ...(isFinished ? {
        results: opp.results,
        score: oppTotals.score,
        meters: oppTotals.meters
      } : {})
    } : null
  };
}

function peerHostBroadcast() {
  if (!mpPeerHost) return;
  const { room, hostId, conn } = mpPeerHost;
  const guest = room.players.find(p => p.id !== hostId);
  if (conn && conn.open && guest) {
    try {
      conn.send({ type: 'room', room: sanitizeClientMpRoom(room, guest.id) });
    } catch {}
  }
  syncMultiplayerRoom(sanitizeClientMpRoom(room, hostId));
}

function destroyPeerSession() {
  if (mpPeerHost?.conn) {
    try { mpPeerHost.conn.close(); } catch {}
  }
  if (mpPeerGuest?.conn) {
    try { mpPeerGuest.conn.close(); } catch {}
  }
  if (mpPeerInstance) {
    try { mpPeerInstance.destroy(); } catch {}
  }
  mpPeerInstance = null;
  mpPeerHost = null;
  mpPeerGuest = null;
}

async function createPeerLobby(name, packId) {
  await ensurePeerJsLoaded();
  destroyPeerSession();
  const hostName = String(name || '').trim().slice(0, 20) || 'Diver 1';
  const hostId = 'host-' + Math.random().toString(36).slice(2, 10);
  const packData = drawClientMpPrompts(packId);

  for (let attempt = 0; attempt < 8; attempt++) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    try {
      const peer = await new Promise((resolve, reject) => {
        const p = new window.Peer(MP_PEER_PREFIX + code);
        let settled = false;
        const timer = setTimeout(() => {
          if (!settled) { settled = true; try { p.destroy(); } catch {} reject(new Error('Lobby connection timed out.')); }
        }, 8000);
        p.on('open', () => { if (!settled) { settled = true; clearTimeout(timer); resolve(p); } });
        p.on('error', err => {
          if (!settled) { settled = true; clearTimeout(timer); try { p.destroy(); } catch {} reject(err); }
        });
      });

      const room = {
        code,
        packId: packData.packId,
        packTitle: packData.packTitle,
        promptIds: packData.promptIds,
        status: 'waiting',
        currentRound: 0,
        players: [{ id: hostId, slot: 0, name: hostName, connected: true, results: [] }],
        rematchVotes: new Set()
      };
      mpPeerInstance = peer;
      mpPeerHost = { room, hostId, conn: null };

      peer.on('connection', conn => {
        conn.on('data', msg => {
          if (!mpPeerHost || !msg || typeof msg !== 'object') return;
          const r = mpPeerHost.room;
          if (msg.type === 'join') {
            if (r.status !== 'waiting' || r.players.length >= 2) {
              try { conn.send({ type: 'error', error: r.status !== 'waiting' ? 'This match has already started.' : 'Lobby is already full (2/2 players).' }); } catch {}
              setTimeout(() => { try { conn.close(); } catch {} }, 80);
              return;
            }
            const guestId = 'guest-' + Math.random().toString(36).slice(2, 10);
            const guestName = String(msg.name || '').trim().slice(0, 20) || 'Diver 2';
            mpPeerHost.conn = conn;
            mpPeerHost.guestId = guestId;
            r.players.push({ id: guestId, slot: 1, name: guestName, connected: true, results: [] });
            peerHostBroadcast();
            return;
          }
          const guestId = mpPeerHost.guestId;
          const guest = r.players.find(p => p.id === guestId);
          if (!guest || conn !== mpPeerHost.conn) return;

          if (msg.type === 'submit' && r.status === 'playing') {
            const rIdx = Number(msg.roundIndex);
            if (rIdx === r.currentRound && !guest.results[rIdx]) {
              guest.results[rIdx] = msg.result;
              const bothDone = r.players.length === 2 && Boolean(r.players[0].results[rIdx]) && Boolean(r.players[1].results[rIdx]);
              if (bothDone) {
                if (rIdx + 1 < r.promptIds.length) r.currentRound = rIdx + 1;
                else r.status = 'finished';
              }
              peerHostBroadcast();
            }
          } else if (msg.type === 'rematch' && r.status === 'finished') {
            r.rematchVotes.add(guest.id);
            if (r.players.length === 2 && r.players.every(p => r.rematchVotes.has(p.id))) {
              const nextPack = drawClientMpPrompts(r.packId);
              r.packId = nextPack.packId;
              r.packTitle = nextPack.packTitle;
              r.promptIds = nextPack.promptIds;
              r.status = 'playing';
              r.currentRound = 0;
              r.rematchVotes.clear();
              for (const p of r.players) p.results = [];
            }
            peerHostBroadcast();
          } else if (msg.type === 'leave') {
            if (r.status === 'waiting') {
              r.players = r.players.filter(p => p.id !== guest.id);
              mpPeerHost.conn = null;
              mpPeerHost.guestId = null;
            } else {
              guest.connected = false;
              r.rematchVotes.delete(guest.id);
            }
            peerHostBroadcast();
          }
        });

        conn.on('close', () => {
          if (!mpPeerHost || conn !== mpPeerHost.conn) return;
          const r = mpPeerHost.room;
          const guest = r.players.find(p => p.id === mpPeerHost.guestId);
          if (!guest) return;
          if (r.status === 'waiting') {
            r.players = r.players.filter(p => p.id !== guest.id);
            mpPeerHost.conn = null;
            mpPeerHost.guestId = null;
          } else {
            guest.connected = false;
          }
          peerHostBroadcast();
        });
      });

      return { playerId: hostId, room: sanitizeClientMpRoom(room, hostId) };
    } catch (err) {
      if (err && err.type === 'unavailable-id' && attempt < 7) continue;
      throw err;
    }
  }
  throw new Error('Could not reserve a 4-digit lobby code. Try again.');
}

async function joinPeerLobby(code, name) {
  await ensurePeerJsLoaded();
  destroyPeerSession();
  const guestName = String(name || '').trim().slice(0, 20) || 'Diver 2';

  return new Promise((resolve, reject) => {
    const peer = new window.Peer();
    let settled = false;
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        try { peer.destroy(); } catch {}
        reject(new Error('Lobby not found or host unreachable. Check the 4-digit code.'));
      }
    }, 9000);

    peer.on('error', err => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        try { peer.destroy(); } catch {}
        reject(new Error(err?.type === 'peer-unavailable' ? 'Lobby not found. Check the 4-digit code.' : (err?.message || 'Could not join lobby.')));
      }
    });

    peer.on('open', () => {
      const conn = peer.connect(MP_PEER_PREFIX + code, { reliable: true });
      conn.on('open', () => {
        conn.send({ type: 'join', name: guestName });
      });
      conn.on('data', msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'error') {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            try { peer.destroy(); } catch {}
            reject(new Error(msg.error || 'Could not join lobby.'));
          } else {
            showToast(msg.error || 'Lobby error.', 'warn');
          }
          return;
        }
        if (msg.type === 'closed') {
          destroyPeerSession();
          state.mp.room = null;
          state.mp.code = null;
          state.mp.playerId = null;
          state.activeDive = null;
          state.phase = 'home';
          showToast(msg.reason || 'Host closed the lobby.', 'warn');
          render();
          return;
        }
        if (msg.type === 'room' && msg.room) {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            mpPeerInstance = peer;
            mpPeerGuest = { conn, code, playerId: msg.room.you?.id };
            resolve({ playerId: msg.room.you?.id, room: msg.room });
          } else {
            syncMultiplayerRoom(msg.room);
          }
        }
      });
      conn.on('close', () => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          try { peer.destroy(); } catch {}
          reject(new Error('Connection closed by host.'));
          return;
        }
        if (state.mp.code === code) {
          destroyPeerSession();
          state.mp.room = null;
          state.mp.code = null;
          state.mp.playerId = null;
          state.activeDive = null;
          state.phase = 'home';
          showToast('Disconnected from host.', 'warn');
          render();
        }
      });
    });
  });
}

async function mpApi(path, body = null) {
  const opts = body !== null
    ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    : { method: 'GET' };
  const res = await fetch(`${mpApiBase}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 405) {
      throw new Error('Static server blocked POST (405). Start the server with "npm start" or refresh.');
    }
    throw new Error(data.error || `Server error (${res.status})`);
  }
  return data;
}

function disconnectMultiplayerStream() {
  if (state.mp.eventSource) {
    try { state.mp.eventSource.close(); } catch {}
    state.mp.eventSource = null;
  }
  if (state.mp.pollTimer) {
    clearInterval(state.mp.pollTimer);
    state.mp.pollTimer = null;
  }
}

function getMultiplayerRoomSignature(room) {
  if (!room) return '';
  return JSON.stringify({
    code: room.code,
    packId: room.packId,
    status: room.status,
    currentRound: room.currentRound,
    promptIds: room.promptIds,
    rematchVotes: room.rematchVotes,
    you: room.you ? {
      name: room.you.name,
      connected: room.you.connected,
      submittedCurrentRound: room.you.submittedCurrentRound,
      score: room.you.score,
      wantsRematch: room.you.wantsRematch
    } : null,
    opponent: room.opponent ? {
      name: room.opponent.name,
      connected: room.opponent.connected,
      submittedCurrentRound: room.opponent.submittedCurrentRound,
      completedCount: room.opponent.completedCount,
      score: room.opponent.score,
      wantsRematch: room.opponent.wantsRematch
    } : null
  });
}

function connectMultiplayerStream(code, playerId) {
  disconnectMultiplayerStream();
  if (mpTransport === 'peer') return;
  if (typeof EventSource !== 'undefined') {
    const es = new EventSource(`${mpApiBase}/api/mp/events?code=${encodeURIComponent(code)}&playerId=${encodeURIComponent(playerId)}`);
    es.onmessage = ev => {
      try {
        const room = JSON.parse(ev.data);
        syncMultiplayerRoom(room);
      } catch {}
    };
    es.addEventListener('closed', ev => {
      let msg = 'Host closed the lobby.';
      try { msg = JSON.parse(ev.data).reason || msg; } catch {}
      disconnectMultiplayerStream();
      state.mp.room = null;
      state.mp.code = null;
      state.mp.playerId = null;
      state.activeDive = null;
      state.phase = 'home';
      showToast(msg, 'warn');
      render();
    });
    state.mp.eventSource = es;
  }
  state.mp.pollTimer = setInterval(async () => {
    if (!state.mp.code || !state.mp.playerId) return;
    if (state.mp.eventSource && state.mp.eventSource.readyState === 1) return;
    try {
      const data = await mpApi(`/api/mp/state?code=${encodeURIComponent(state.mp.code)}&playerId=${encodeURIComponent(state.mp.playerId)}`);
      if (data.room) syncMultiplayerRoom(data.room);
    } catch {}
  }, 2500);
}

function updateMultiplayerOpponentBadge(room) {
  const badge = document.getElementById('mpOpponentBadge');
  if (!badge || !room || !room.opponent) return;
  const opp = room.opponent;
  if (!opp.connected) {
    badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35';
    badge.textContent = `${opp.name} reconnecting...`;
  } else if (opp.submittedCurrentRound) {
    badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/35';
    badge.textContent = `${opp.name} locked in ✓`;
  } else {
    badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-300 border border-sky-400/30';
    badge.textContent = `${opp.name} is thinking...`;
  }
}

function startMultiplayerDiveInstance(room) {
  clearTimer();
  clearSouvenirPopupTimer();
  const prompts = (room.promptIds || []).map(id => PROMPTS.find(p => p.id === id)).filter(Boolean);
  state.activeDive = {
    id: `mp-${room.code}-${Date.now()}`,
    title: '1v1 Vinylion Battle',
    subtitle: `${room.packTitle || 'Unlimited Mix'} · Room ${room.code}`,
    mode: 'multiplayer',
    prompts,
    index: room.currentRound || 0,
    results: Array.isArray(room.you?.results) ? room.you.results.slice() : []
  };
  state.expandedPromptIdx = null;
  state.pendingConfirmation = null;
  const startMeters = getResultsMeters(state.activeDive.results);
  state.targetDepthMeters = startMeters;
  state.diverAnim.displayDepth = startMeters;
  state.diverAnim.fromDepth = startMeters;
  state.diverAnim.toDepth = startMeters;
  state.diverAnim.activePlunge = false;
  state.diverAnim.lastPts = null;
  state.diverAnim.failRecoil = 0;
  state.diverAnim.reelStart = 0;
  state.diverAnim.reelActive = false;
  state.diverAnim.caughtFish = null;
  SoundFX.start();
}

function finishMultiplayerDive(room) {
  clearTimer();
  const you = room.you || { results: [], score: 0, meters: 0, name: 'You' };
  const opp = room.opponent || { results: [], score: 0, meters: 0, name: 'Opponent' };
  const prompts = (room.promptIds || []).map(id => PROMPTS.find(p => p.id === id)).filter(Boolean);
  const yourMeters = getResultsMeters(you.results || []);
  const oppMeters = getResultsMeters(opp.results || []);
  const yourPts = (you.results || []).reduce((s, r) => s + (r?.pts || 0), 0);
  const oppPts = (opp.results || []).reduce((s, r) => s + (r?.pts || 0), 0);
  const caughtFish = pickCatchForDepth(yourMeters);
  const oppCatch = pickCatchForDepth(oppMeters);

  state.activeDive = {
    id: state.activeDive?.id || `mp-${room.code}`,
    title: '1v1 Vinylion Battle',
    subtitle: `${room.packTitle || 'Unlimited Mix'} · Room ${room.code}`,
    mode: 'multiplayer',
    prompts,
    index: prompts.length,
    results: you.results || [],
    caughtFish,
    mpResult: {
      you: { name: you.name, results: you.results || [], score: yourPts, meters: yourMeters, caughtFish },
      opponent: { name: opp.name, results: opp.results || [], score: oppPts, meters: oppMeters, caughtFish: oppCatch }
    }
  };
  state.targetDepthMeters = yourMeters;
  state.phase = 'mp_recap';
  state.diverAnim.caughtFish = caughtFish;
  state.diverAnim.fromDepth = state.diverAnim.displayDepth || yourMeters;
  state.diverAnim.toDepth = 0;
  state.diverAnim.reelStart = performance.now();
  state.diverAnim.reelActive = !state.settings.reducedMotion;
  if (state.settings.reducedMotion) state.diverAnim.displayDepth = 0;

  if (yourPts > oppPts) triggerOutcomeEffect(100);
  else if (yourPts === oppPts) triggerOutcomeEffect(60);
  render();
}

function syncMultiplayerRoom(room) {
  if (!room || isWorldTheme()) return;
  const prevRoom = state.mp.room;
  const prevSig = getMultiplayerRoomSignature(prevRoom);
  const nextSig = getMultiplayerRoomSignature(room);
  const prevStatus = prevRoom?.status;
  const prevRound = prevRoom?.currentRound;
  state.mp.room = room;
  state.mp.error = '';

  if (state.view !== 'multiplayer') return;

  if (room.status === 'waiting') {
    const alreadyShowingLobby = state.phase === 'home' && !state.activeDive && prevSig === nextSig && document.getElementById('mpCopyCodeBtn');
    if (alreadyShowingLobby) return;
    clearTimer();
    state.activeDive = null;
    state.phase = 'home';
    render();
    return;
  }

  if (room.status === 'playing') {
    const needFreshDive = !state.activeDive || state.activeDive.mode !== 'multiplayer' || prevStatus !== 'playing';
    if (needFreshDive) {
      startMultiplayerDiveInstance(room);
    }
    const dive = state.activeDive;
    if (room.you?.submittedCurrentRound) {
      const alreadyWaiting = state.phase === 'mp_waiting' && prevSig === nextSig && document.getElementById('mpWaitLeaveBtn');
      if (alreadyWaiting) return;
      clearTimer();
      state.pendingConfirmation = null;
      state.phase = 'mp_waiting';
      render();
      return;
    }

    const roundAdvanced = needFreshDive || prevRound !== room.currentRound || dive.index !== room.currentRound || state.phase !== 'playing';
    if (roundAdvanced) {
      dive.index = room.currentRound;
      state.pendingConfirmation = null;
      state.phase = 'playing';
      startRoundTimer();
      render();
    } else {
      updateMultiplayerOpponentBadge(room);
    }
    return;
  }

  if (room.status === 'finished') {
    if (state.phase !== 'mp_recap') {
      finishMultiplayerDive(room);
    } else {
      // Update rematch vote state on existing scoreboard without resetting expanded panels
      const rematchBtn = document.getElementById('mpRematchBtn');
      if (rematchBtn) {
        const youVoted = Boolean(room.you?.wantsRematch);
        const oppVoted = Boolean(room.opponent?.wantsRematch);
        rematchBtn.disabled = youVoted;
        rematchBtn.textContent = youVoted
          ? `Waiting for ${room.opponent?.name || 'Opponent'} (1/2)...`
          : oppVoted
            ? `Accept Rematch (${room.opponent?.name || 'Opponent'} ready!)`
            : 'Play Rematch';
      }
    }
  }
}

async function createMultiplayerLobby(name, packId = 'all') {
  if (isWorldTheme()) {
    showToast('Multiplayer is only available in Vinylion!', 'warn');
    return;
  }
  state.mp.loading = true;
  state.mp.error = '';
  state.mp.playerName = (name || '').trim().slice(0, 20);
  state.mp.selectedPackId = packId || 'all';
  savePersisted();
  const createBtn = document.getElementById('mpCreateBtn');
  if (createBtn) {
    createBtn.disabled = true;
    createBtn.textContent = 'Creating...';
  }
  try {
    const transport = await resolveMultiplayerBackend();
    const data = transport === 'peer'
      ? await createPeerLobby(state.mp.playerName, state.mp.selectedPackId)
      : await mpApi('/api/mp/create', { name: state.mp.playerName, packId: state.mp.selectedPackId });
    state.mp.playerId = data.playerId;
    state.mp.code = data.room.code;
    state.mp.room = null;
    state.mp.loading = false;
    connectMultiplayerStream(data.room.code, data.playerId);
    syncMultiplayerRoom(data.room);
  } catch (err) {
    state.mp.loading = false;
    state.mp.error = err.message || 'Could not create lobby.';
    render();
  }
}

async function joinMultiplayerLobby(code, name) {
  if (isWorldTheme()) {
    showToast('Multiplayer is only available in Vinylion!', 'warn');
    return;
  }
  const cleanedCode = String(code || '').trim();
  if (!/^\d{4}$/.test(cleanedCode)) {
    state.mp.error = 'Please enter a valid 4-digit lobby code.';
    render();
    return;
  }
  state.mp.loading = true;
  state.mp.error = '';
  state.mp.playerName = (name || '').trim().slice(0, 20);
  savePersisted();
  const joinBtn = document.getElementById('mpJoinBtn');
  if (joinBtn) {
    joinBtn.disabled = true;
    joinBtn.textContent = 'Joining...';
  }
  try {
    const transport = await resolveMultiplayerBackend();
    const data = transport === 'peer'
      ? await joinPeerLobby(cleanedCode, state.mp.playerName)
      : await mpApi('/api/mp/join', { code: cleanedCode, name: state.mp.playerName });
    state.mp.playerId = data.playerId;
    state.mp.code = data.room.code;
    state.mp.room = null;
    state.mp.loading = false;
    connectMultiplayerStream(data.room.code, data.playerId);
    syncMultiplayerRoom(data.room);
  } catch (err) {
    state.mp.loading = false;
    state.mp.error = err.message || 'Could not join lobby.';
    render();
  }
}

async function updateMultiplayerPack(packId) {
  if (!state.mp.code || !state.mp.playerId) return;
  state.mp.selectedPackId = packId;
  if (mpTransport === 'peer' && mpPeerHost) {
    const r = mpPeerHost.room;
    if (r.status === 'waiting') {
      const nextPack = drawClientMpPrompts(packId);
      r.packId = nextPack.packId;
      r.packTitle = nextPack.packTitle;
      r.promptIds = nextPack.promptIds;
      peerHostBroadcast();
    }
    return;
  }
  try {
    const data = await mpApi('/api/mp/pack', {
      code: state.mp.code,
      playerId: state.mp.playerId,
      packId
    });
    if (data.room) syncMultiplayerRoom(data.room);
  } catch (err) {
    showToast(err.message || 'Could not update pack.', 'warn');
  }
}

async function startMultiplayerMatch() {
  if (!state.mp.code || !state.mp.playerId) return;
  if (mpTransport === 'peer' && mpPeerHost) {
    const r = mpPeerHost.room;
    if (r.players.length < 2) {
      showToast('Need 2 players to start.', 'warn');
      return;
    }
    const nextPack = drawClientMpPrompts(state.mp.selectedPackId || r.packId);
    r.packId = nextPack.packId;
    r.packTitle = nextPack.packTitle;
    r.promptIds = nextPack.promptIds;
    r.status = 'playing';
    r.currentRound = 0;
    r.rematchVotes.clear();
    for (const p of r.players) p.results = [];
    peerHostBroadcast();
    return;
  }
  try {
    const data = await mpApi('/api/mp/start', {
      code: state.mp.code,
      playerId: state.mp.playerId,
      packId: state.mp.selectedPackId
    });
    if (data.room) syncMultiplayerRoom(data.room);
  } catch (err) {
    showToast(err.message || 'Could not start match.', 'warn');
  }
}

async function submitMultiplayerRoundResult(roundIndex, roundResult) {
  if (!state.mp.code || !state.mp.playerId) return;
  if (mpTransport === 'peer') {
    if (mpPeerHost) {
      const r = mpPeerHost.room;
      const host = r.players.find(p => p.id === mpPeerHost.hostId);
      if (r.status === 'playing' && roundIndex === r.currentRound && host && !host.results[roundIndex]) {
        host.results[roundIndex] = roundResult;
        const bothDone = r.players.length === 2 && Boolean(r.players[0].results[roundIndex]) && Boolean(r.players[1].results[roundIndex]);
        if (bothDone) {
          if (roundIndex + 1 < r.promptIds.length) r.currentRound = roundIndex + 1;
          else r.status = 'finished';
        }
        peerHostBroadcast();
      }
    } else if (mpPeerGuest?.conn?.open) {
      mpPeerGuest.conn.send({ type: 'submit', roundIndex, result: roundResult });
    }
    return;
  }
  try {
    const data = await mpApi('/api/mp/submit', {
      code: state.mp.code,
      playerId: state.mp.playerId,
      roundIndex,
      result: roundResult
    });
    if (data.room) syncMultiplayerRoom(data.room);
  } catch (err) {
    showToast(err.message || 'Connection issue submitting answer.', 'warn');
  }
}

async function requestMultiplayerRematch() {
  if (!state.mp.code || !state.mp.playerId) return;
  if (mpTransport === 'peer') {
    if (mpPeerHost) {
      const r = mpPeerHost.room;
      if (r.status !== 'finished') return;
      r.rematchVotes.add(mpPeerHost.hostId);
      if (r.players.length === 2 && r.players.every(p => r.rematchVotes.has(p.id))) {
        const nextPack = drawClientMpPrompts(r.packId);
        r.packId = nextPack.packId;
        r.packTitle = nextPack.packTitle;
        r.promptIds = nextPack.promptIds;
        r.status = 'playing';
        r.currentRound = 0;
        r.rematchVotes.clear();
        for (const p of r.players) p.results = [];
      }
      peerHostBroadcast();
    } else if (mpPeerGuest?.conn?.open) {
      mpPeerGuest.conn.send({ type: 'rematch' });
    }
    return;
  }
  try {
    const data = await mpApi('/api/mp/rematch', {
      code: state.mp.code,
      playerId: state.mp.playerId
    });
    if (data.room) syncMultiplayerRoom(data.room);
  } catch (err) {
    showToast(err.message || 'Could not request rematch.', 'warn');
  }
}

async function leaveMultiplayerLobby(silent = false) {
  const code = state.mp.code;
  const playerId = state.mp.playerId;
  clearTimer();
  disconnectMultiplayerStream();
  if (mpTransport === 'peer') {
    if (mpPeerHost?.conn?.open) {
      try { mpPeerHost.conn.send({ type: 'closed', reason: 'Host closed the lobby.' }); } catch {}
    } else if (mpPeerGuest?.conn?.open) {
      try { mpPeerGuest.conn.send({ type: 'leave' }); } catch {}
    }
    destroyPeerSession();
  }
  state.mp.code = null;
  state.mp.playerId = null;
  state.mp.room = null;
  state.mp.error = '';
  state.mp.loading = false;
  if (state.activeDive?.mode === 'multiplayer') {
    state.activeDive = null;
    state.phase = 'home';
  }
  if (mpTransport !== 'peer' && code && playerId) {
    mpApi('/api/mp/leave', { code, playerId }).catch(() => {});
  }
  if (!silent) render();
}

function buildMultiplayerShareText(dive) {
  const mp = dive?.mpResult;
  if (!mp) return '';
  const { you, opponent } = mp;
  const iconStrip = res => res.map(r => TIERS[r?.pts || 0].emoji).join('');
  const headline = you.score > opponent.score
    ? `🏆 ${you.name} beat ${opponent.name}`
    : you.score < opponent.score
      ? `🥈 ${opponent.name} beat ${you.name}`
      : `🤝 ${you.name} tied ${opponent.name}`;
  return [
    `🎣 VINYLION 1v1 — ${dive.subtitle}`,
    headline,
    `${you.name}: ${you.score}/700 pts (${you.meters.toLocaleString()}m) ${iconStrip(you.results)}`,
    `${opponent.name}: ${opponent.score}/700 pts (${opponent.meters.toLocaleString()}m) ${iconStrip(opponent.results)}`
  ].join('\n');
}

