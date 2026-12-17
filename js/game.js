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

let modalLocked = false;

function openModal(html, opts = {}) {
  modalLocked = Boolean(opts.locked);
  const hideClose = modalLocked || Boolean(opts.hideClose);
  const closeBtn = document.getElementById('modalCloseBtn');
  if (closeBtn) {
    closeBtn.classList.toggle('hidden', hideClose);
    closeBtn.classList.toggle('flex', !hideClose);
  }
  const contentEl = document.getElementById('modalContent');
  contentEl.innerHTML = html;
  contentEl.scrollTop = 0;
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
}

function closeModal(force = false) {
  if (modalLocked && !force) return;
  modalLocked = false;
  const closeBtn = document.getElementById('modalCloseBtn');
  if (closeBtn) {
    closeBtn.classList.remove('hidden');
    closeBtn.classList.add('flex');
  }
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

function getPromptById(id, theme = state.settings.theme) {
  const resolvedTheme = (theme === 'music' || theme === 'world') ? theme : state.settings.theme;
  return getActiveDailyPrompts(resolvedTheme).find(p => p.id === id)
    || getActivePrompts(resolvedTheme).find(p => p.id === id);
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

function clearActiveTimers() {
  clearTimer();
  clearSouvenirPopupTimer();
  cancelWorldSkyPan();
}

function enterView(targetView) {
  if (targetView === 'multiplayer') {
    clearActiveTimers();
    state.view = 'multiplayer';
    state.worldSkyIntro = false;
    state.pendingConfirmation = null;
    state.expandedPromptIdx = null;
    if (state.mp.room) {
      syncMultiplayerRoom(state.mp.room);
      return;
    }
    state.phase = 'home';
    state.activeDive = null;
    render();
    return;
  }
  if (state.mp.room) {
    leaveMultiplayerLobby(true);
  }
  if (targetView === 'daily') {
    enterDailyView();
    return;
  }
  clearActiveTimers();
  state.view = targetView;
  state.phase = 'home';
  state.activeDive = null;
  state.pendingConfirmation = null;
  state.expandedPromptIdx = null;
  state.worldSkyIntro = false;
  render();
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
  state.diverAnim.worldPanDuration = 950;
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
  clearActiveTimers();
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
  state.mp.pendingFailedReveal = null;
  state.targetDepthMeters = 0;
  resetDiverAnim({ planeThrowAt: performance.now() });
  startRoundTimer();
  render();
}

function hasCompletedTodayDaily() {
  const today = getActiveDailyArchive(7)[0];
  return Boolean(today && getThemeCompleted()[today.id]);
}

function enterDailyView() {
  clearActiveTimers();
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
  const prompts = d.promptIds.map(id => getPromptById(id)).filter(Boolean);
  const prefix = isWorldTheme() ? 'Flight' : 'Dive';
  if (existing) {
    // Show saved recap directly
    clearActiveTimers();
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
    return packMeta.promptIds.map(id => getPromptById(id)).filter(Boolean);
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
    const scale = Math.max(0, Math.min(1, state.timeLeft / 25));
    barEl.style.transform = `scaleX(${scale})`;
    const colorClass = state.timeLeft <= 5
      ? 'bg-rose-500'
      : state.timeLeft <= 12
        ? 'bg-amber-400'
        : isWorldTheme()
          ? 'bg-gradient-to-r from-sky-400 via-teal-400 to-amber-400'
          : 'bg-gradient-to-r from-sky-400 to-fuchsia-400';
    barEl.className = `h-full w-full origin-left rounded-full transition-transform duration-1000 linear ${colorClass}`;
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
    state.mp.submittingRound = dive.index;
    if (pts === 0) {
      state.mp.pendingFailedReveal = {
        roundIndex: dive.index,
        result: roundResult
      };
      state.phase = 'round_reveal';
      render();
      submitMultiplayerRoundResult(dive.index, roundResult, prevMeters);
      return;
    }
    const inputEl = document.getElementById('guessInput');
    const submitBtn = document.getElementById('submitGuessBtn');
    const skipBtn = document.getElementById('skipPromptBtn');
    if (inputEl) inputEl.disabled = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Locking in...';
    }
    if (skipBtn) skipBtn.disabled = true;
    document.querySelectorAll('.confirm-suggest-btn').forEach(b => { b.disabled = true; });
    submitMultiplayerRoundResult(dive.index, roundResult, prevMeters);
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
  if (dive.mode === 'multiplayer' && state.mp.submittingRound === dive.index) return;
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
  if (dive.mode === 'multiplayer') {
    state.mp.pendingFailedReveal = null;
    if (state.mp.room) {
      syncMultiplayerRoom(state.mp.room);
    } else {
      enterView('multiplayer');
    }
    return;
  }
  dive.index += 1;
  if (dive.index >= dive.prompts.length) {
    finishDive();
  } else {
    state.phase = 'playing';
    startRoundTimer();
    render();
  }
}

function applyRecapDiverAnim(totalMeters, caughtFish, fromDepth = totalMeters) {
  const reduced = state.settings.reducedMotion;
  state.diverAnim.caughtFish = caughtFish;
  if (isWorldTheme()) {
    // Paper plane glides smoothly down onto its landing plaza at final distance
    state.diverAnim.reelActive = false;
    state.diverAnim.planeLandingStart = reduced ? 0 : performance.now();
    if (reduced) state.diverAnim.displayDepth = totalMeters;
    return;
  }
  // Trigger animated reel-in from final depth back up to the boat at 0m!
  state.diverAnim.fromDepth = fromDepth;
  state.diverAnim.toDepth = 0;
  state.diverAnim.reelStart = performance.now();
  state.diverAnim.reelActive = !reduced;
  if (reduced) state.diverAnim.displayDepth = 0;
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
  savePersisted({ immediate: true });
  state.phase = 'recap';
  applyRecapDiverAnim(totalMeters, caughtFish);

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
  }, state.settings.reducedMotion ? 40 : 420);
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
  const nextCls = !opp.connected
    ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap bg-amber-500/15 text-amber-300 border border-amber-400/35'
    : opp.submittedCurrentRound
      ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
      : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap bg-sky-500/15 text-sky-300 border border-sky-400/30';
  const nextText = !opp.connected
    ? `${opp.name} reconnecting...`
    : opp.submittedCurrentRound
      ? `${opp.name} locked in ✓`
      : `${opp.name} is thinking...`;
  if (badge.className !== nextCls) badge.className = nextCls;
  if (badge.textContent !== nextText) badge.textContent = nextText;
}

function startMultiplayerDiveInstance(room) {
  clearActiveTimers();
  state.mp.submittingRound = null;
  state.mp.pendingFailedReveal = null;
  const mpTheme = room.theme || state.settings.theme;
  const world = isWorldTheme(mpTheme);
  const prompts = (room.promptIds || []).map(id => getPromptById(id, mpTheme)).filter(Boolean);
  state.activeDive = {
    id: `mp-${room.code}-${Date.now()}`,
    title: world ? '1v1 Atlasion Battle' : '1v1 Vinylion Battle',
    subtitle: `${room.packTitle || 'Unlimited Mix'} · Room ${room.code}`,
    mode: 'multiplayer',
    prompts,
    index: room.currentRound || 0,
    results: Array.isArray(room.you?.results) ? room.you.results.slice() : []
  };
  state.expandedPromptIdx = null;
  state.pendingConfirmation = null;
  state.mp.pendingFailedReveal = null;
  const startMeters = getResultsMeters(state.activeDive.results);
  state.targetDepthMeters = startMeters;
  resetDiverAnim({
    displayDepth: startMeters,
    fromDepth: startMeters,
    toDepth: startMeters
  });
  SoundFX.start();
}

function finishMultiplayerDive(room) {
  clearTimer();
  const mpTheme = room.theme || state.settings.theme;
  const world = isWorldTheme(mpTheme);
  const you = room.you || { results: [], score: 0, meters: 0, name: 'You' };
  const opp = room.opponent || { results: [], score: 0, meters: 0, name: 'Opponent' };
  const prompts = (room.promptIds || []).map(id => getPromptById(id, mpTheme)).filter(Boolean);
  const yourMeters = getResultsMeters(you.results || []);
  const oppMeters = getResultsMeters(opp.results || []);
  const yourPts = (you.results || []).reduce((s, r) => s + (r?.pts || 0), 0);
  const oppPts = (opp.results || []).reduce((s, r) => s + (r?.pts || 0), 0);
  const caughtFish = pickActiveCatch(yourMeters, mpTheme);
  const oppCatch = pickActiveCatch(oppMeters, mpTheme);

  state.activeDive = {
    id: state.activeDive?.id || `mp-${room.code}`,
    title: world ? '1v1 Atlasion Battle' : '1v1 Vinylion Battle',
    subtitle: `${room.packTitle || 'Unlimited Mix'} · Room ${room.code}`,
    mode: 'multiplayer',
    mpTheme,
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
  applyRecapDiverAnim(yourMeters, caughtFish, state.diverAnim.displayDepth || yourMeters);

  if (yourPts > oppPts) triggerOutcomeEffect(100);
  else if (yourPts === oppPts) triggerOutcomeEffect(60);
  render();
}

function syncMultiplayerRoom(room) {
  if (!room) return;
  if (room.theme && room.theme !== state.settings.theme) {
    state.settings.theme = room.theme;
    state.packFilter = 'All';
    savePersisted({ immediate: true });
  }
  if (room.packId) {
    state.mp.selectedPackId = room.packId;
  }
  const prevRoom = state.mp.room;
  const prevSig = getMultiplayerRoomSignature(prevRoom);
  const nextSig = getMultiplayerRoomSignature(room);
  const prevStatus = prevRoom?.status;
  const prevRound = prevRoom?.currentRound;
  state.mp.room = room;
  state.mp.error = '';

  if (state.view !== 'multiplayer') return;

  if (room.status === 'waiting') {
    state.mp.pendingFailedReveal = null;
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
    if (state.mp.pendingFailedReveal) {
      if (state.phase !== 'round_reveal') {
        state.phase = 'round_reveal';
        render();
      }
      return;
    }
    const dive = state.activeDive;
    if (room.you?.submittedCurrentRound) {
      const alreadyWaiting = state.phase === 'mp_waiting' && dive && dive.index === room.currentRound && document.getElementById('mpWaitLeaveBtn');
      if (alreadyWaiting) {
        const waitOppEl = document.getElementById('mpWaitOppStatus');
        if (waitOppEl) {
          const opp = room.opponent;
          if (opp && !opp.connected) {
            waitOppEl.textContent = `${opp.name} appears disconnected — waiting for them to reconnect...`;
            waitOppEl.classList.remove('hidden');
          } else {
            waitOppEl.textContent = '';
            waitOppEl.classList.add('hidden');
          }
        }
        return;
      }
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
    if (state.mp.pendingFailedReveal) {
      if (state.phase !== 'round_reveal') {
        state.phase = 'round_reveal';
        render();
      }
      return;
    }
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

function activateMultiplayerSession(data, navigateToMp = false) {
  state.mp.playerId = data.playerId;
  state.mp.code = data.room.code;
  state.mp.room = null;
  state.mp.loading = false;
  if (navigateToMp) {
    state.view = 'multiplayer';
    state.worldSkyIntro = false;
  }
  saveMpSession(data.room.code, data.playerId);
  connectMultiplayerStream(data.room.code, data.playerId);
  syncMultiplayerRoom(data.room);
}

async function runMpLobbyEntry({ name, packId, btnId, busyText, fallbackError, endpoint, payload }) {
  state.mp.loading = true;
  state.mp.error = '';
  state.mp.playerName = (name || '').trim().slice(0, 20);
  if (packId !== undefined) state.mp.selectedPackId = packId || 'all';
  savePersisted({ immediate: true });
  const btn = document.getElementById(btnId);
  if (btn) {
    btn.disabled = true;
    btn.textContent = busyText;
  }
  try {
    await resolveMultiplayerBackend();
    const data = await mpApi(endpoint, payload());
    activateMultiplayerSession(data);
  } catch (err) {
    state.mp.loading = false;
    state.mp.error = err.message || fallbackError;
    render();
  }
}

async function runMpRoomAction(path, extraBody, fallbackError) {
  if (!state.mp.code || !state.mp.playerId) return;
  try {
    const data = await mpApi(path, {
      code: state.mp.code,
      playerId: state.mp.playerId,
      ...extraBody
    });
    if (data.room) syncMultiplayerRoom(data.room);
  } catch (err) {
    showToast(err.message || fallbackError, 'warn');
  }
}

async function createMultiplayerLobby(name, packId = 'all') {
  const resolvedPackId = isWorldTheme() && (!packId || packId === 'all') ? 'gk-all' : (packId || 'all');
  return runMpLobbyEntry({
    name,
    packId: resolvedPackId,
    btnId: 'mpCreateBtn',
    busyText: 'Creating...',
    fallbackError: 'Could not create lobby.',
    endpoint: '/api/mp/create',
    payload: () => ({ name: state.mp.playerName, packId: state.mp.selectedPackId })
  });
}

async function joinMultiplayerLobby(code, name) {
  const cleanedCode = String(code || '').trim();
  if (!/^\d{4}$/.test(cleanedCode)) {
    state.mp.error = 'Please enter a valid 4-digit lobby code.';
    render();
    return;
  }
  return runMpLobbyEntry({
    name,
    btnId: 'mpJoinBtn',
    busyText: 'Joining...',
    fallbackError: 'Could not join lobby.',
    endpoint: '/api/mp/join',
    payload: () => ({ code: cleanedCode, name: state.mp.playerName })
  });
}

async function updateMultiplayerPack(packId) {
  if (!state.mp.code || !state.mp.playerId) return;
  state.mp.selectedPackId = packId;
  return runMpRoomAction('/api/mp/pack', { packId }, 'Could not update pack.');
}

async function startMultiplayerMatch() {
  return runMpRoomAction('/api/mp/start', { packId: state.mp.selectedPackId }, 'Could not start match.');
}

async function submitMultiplayerRoundResult(roundIndex, roundResult, prevMeters = 0) {
  if (!state.mp.code || !state.mp.playerId) return;
  const payload = {
    code: state.mp.code,
    playerId: state.mp.playerId,
    roundIndex,
    result: roundResult
  };
  try {
    let data;
    try {
      data = await mpApi('/api/mp/submit', payload);
    } catch {
      await new Promise(r => setTimeout(r, 350));
      data = await mpApi('/api/mp/submit', payload);
    }
    state.mp.submittingRound = null;
    state.mp.pendingFailedReveal = null;
    if (data.room) {
      if (state.activeDive && Array.isArray(data.room.you?.results)) {
        state.activeDive.results = data.room.you.results.slice();
        state.targetDepthMeters = getResultsMeters(state.activeDive.results);
      }
      syncMultiplayerRoom(data.room);
    }
  } catch (err) {
    state.mp.submittingRound = null;
    state.mp.pendingFailedReveal = null;
    if (state.activeDive && state.activeDive.mode === 'multiplayer' && state.activeDive.results.length > roundIndex) {
      state.activeDive.results.pop();
      state.targetDepthMeters = prevMeters;
    }
    if (state.phase === 'playing') render();
    showToast(err.message || 'Connection issue submitting answer — please try again.', 'warn');
  }
}

async function requestMultiplayerRematch() {
  return runMpRoomAction('/api/mp/rematch', {}, 'Could not request rematch.');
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
  state.mp.submittingRound = null;
  state.mp.pendingFailedReveal = null;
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
  if (state.mp.room) return false;
  const session = loadMpSession();
  if (!session) return false;
  try {
    await resolveMultiplayerBackend();
    const data = await mpApi('/api/mp/rejoin', session);
    if (!data.room) {
      clearMpSession();
      return false;
    }
    activateMultiplayerSession(data, true);
    return true;
  } catch {
    clearMpSession();
    return false;
  }
}

function buildMultiplayerShareText(dive) {
  const mp = dive?.mpResult;
  if (!mp) return '';
  const mpTheme = dive?.mpTheme || state.settings.theme;
  const world = isWorldTheme(mpTheme);
  const tiers = getActiveTiers(mpTheme);
  const { you, opponent } = mp;
  const iconStrip = res => res.map(r => tiers[r?.pts || 0].emoji).join('');
  const headline = you.score > opponent.score
    ? `🏆 ${you.name} beat ${opponent.name}`
    : you.score < opponent.score
      ? `🥈 ${opponent.name} beat ${you.name}`
      : `🤝 ${you.name} tied ${opponent.name}`;
  return [
    `${world ? '✈️ ATLASION' : '🎣 VINYLION'} 1v1 — ${dive.subtitle}`,
    headline,
    `${you.name}: ${you.score}/700 pts (${you.meters.toLocaleString()}m) ${iconStrip(you.results)}`,
    `${opponent.name}: ${opponent.score}/700 pts (${opponent.meters.toLocaleString()}m) ${iconStrip(opponent.results)}`
  ].join('\n');
}

