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
    barEl.className = `h-full rounded-full transition-all duration-1000 linear ${state.timeLeft <= 5 ? 'bg-rose-500' : state.timeLeft <= 12 ? 'bg-amber-400' : 'bg-gradient-to-r from-sky-400 to-fuchsia-400'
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
// 1v1 Multiplayer (Vinylion Only · Unlimited & Packs · Server-Relayed)
// =========================================================================
const MP_SESSION_KEY = 'vinylion_mp_session_v1';
let mpApiBase = null;
let mpSseSupported = true;

function saveMpSession(code, playerId) {
  try {
    if (code && playerId) {
      sessionStorage.setItem(MP_SESSION_KEY, JSON.stringify({ code, playerId }));
    }
  } catch { }
}

function loadMpSession() {
  try {
    const raw = sessionStorage.getItem(MP_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && /^\d{4}$/.test(String(parsed.code || '')) && typeof parsed.playerId === 'string' && parsed.playerId) {
      return { code: String(parsed.code), playerId: parsed.playerId };
    }
  } catch { }
  return null;
}

function clearMpSession() {
  try { sessionStorage.removeItem(MP_SESSION_KEY); } catch { }
}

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
    if (data && data.ok && data.service === 'vinylion-mp') {
      mpSseSupported = data.sse !== false;
      return true;
    }
    return false;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function resolveMultiplayerBackend() {
  if (mpApiBase !== null) return mpApiBase;
  if (typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
    if (await probeMpHealth('')) {
      mpApiBase = '';
      return mpApiBase;
    }
    const host = window.location.hostname;
    if ((host === 'localhost' || host === '127.0.0.1') && window.location.port !== '3000') {
      const localNode = `http://${host}:3000`;
      if (await probeMpHealth(localNode)) {
        mpApiBase = localNode;
        return mpApiBase;
      }
    }
  }
  throw new Error('Multiplayer server offline. Run "npm start" and open http://localhost:3000 so player IPs stay private.');
}

async function mpApi(path, body = null) {
  const base = mpApiBase !== null ? mpApiBase : await resolveMultiplayerBackend();
  const opts = body !== null
    ? {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
    : { method: 'GET' };
  const res = await fetch(`${base}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 405) {
      mpApiBase = null;
      throw new Error('Static server blocked POST (405). Start the Node server with "npm start" and open http://localhost:3000.');
    }
    throw new Error(data.error || `Server error (${res.status})`);
  }
  return data;
}

function disconnectMultiplayerStream() {
  if (state.mp.eventSource) {
    try { state.mp.eventSource.close(); } catch { }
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
    rematchCount: room.rematchCount,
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
  const base = mpApiBase || '';
  if (mpSseSupported && typeof EventSource !== 'undefined') {
    const es = new EventSource(`${base}/api/mp/events?code=${encodeURIComponent(code)}&playerId=${encodeURIComponent(playerId)}`);
    es.onmessage = ev => {
      try {
        const room = JSON.parse(ev.data);
        syncMultiplayerRoom(room);
      } catch { }
    };
    es.addEventListener('closed', ev => {
      let msg = 'Host closed the lobby.';
      try { msg = JSON.parse(ev.data).reason || msg; } catch { }
      disconnectMultiplayerStream();
      clearMpSession();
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
  const pollMs = mpSseSupported ? 2500 : 1200;
  state.mp.pollTimer = setInterval(async () => {
    if (!state.mp.code || !state.mp.playerId) return;
    if (state.mp.eventSource && state.mp.eventSource.readyState === 1) return;
    try {
      const data = await mpApi(`/api/mp/state?code=${encodeURIComponent(state.mp.code)}&playerId=${encodeURIComponent(state.mp.playerId)}`);
      if (data.room) syncMultiplayerRoom(data.room);
    } catch { }
  }, pollMs);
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
    await resolveMultiplayerBackend();
    const data = await mpApi('/api/mp/create', { name: state.mp.playerName, packId: state.mp.selectedPackId });
    state.mp.playerId = data.playerId;
    state.mp.code = data.room.code;
    state.mp.room = null;
    state.mp.loading = false;
    saveMpSession(data.room.code, data.playerId);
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
    await resolveMultiplayerBackend();
    const data = await mpApi('/api/mp/join', { code: cleanedCode, name: state.mp.playerName });
    state.mp.playerId = data.playerId;
    state.mp.code = data.room.code;
    state.mp.room = null;
    state.mp.loading = false;
    saveMpSession(data.room.code, data.playerId);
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
  try {
    const data = await mpApi('/api/mp/submit', {
      code: state.mp.code,
      playerId: state.mp.playerId,
      roundIndex,
      result: roundResult
    });
    if (data.room) {
      if (state.activeDive && Array.isArray(data.room.you?.results)) {
        state.activeDive.results = data.room.you.results.slice();
        state.targetDepthMeters = getResultsMeters(state.activeDive.results);
      }
      syncMultiplayerRoom(data.room);
    }
  } catch (err) {
    showToast(err.message || 'Connection issue submitting answer.', 'warn');
  }
}

async function requestMultiplayerRematch() {
  if (!state.mp.code || !state.mp.playerId) return;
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
  clearMpSession();
  state.mp.code = null;
  state.mp.playerId = null;
  state.mp.room = null;
  state.mp.error = '';
  state.mp.loading = false;
  if (state.activeDive?.mode === 'multiplayer') {
    state.activeDive = null;
    state.phase = 'home';
  }
  if (code && playerId) {
    mpApi('/api/mp/leave', { code, playerId }).catch(() => { });
  }
  if (!silent) render();
}

async function tryRejoinMultiplayerSession() {
  if (isWorldTheme() || state.mp.room) return false;
  const session = loadMpSession();
  if (!session) return false;
  try {
    await resolveMultiplayerBackend();
    const data = await mpApi('/api/mp/rejoin', session);
    if (!data.room) {
      clearMpSession();
      return false;
    }
    state.mp.playerId = data.playerId;
    state.mp.code = data.room.code;
    state.mp.room = null;
    state.mp.loading = false;
    state.view = 'multiplayer';
    state.worldSkyIntro = false;
    saveMpSession(data.room.code, data.playerId);
    connectMultiplayerStream(data.room.code, data.playerId);
    syncMultiplayerRoom(data.room);
    return true;
  } catch {
    clearMpSession();
    return false;
  }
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

