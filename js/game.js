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

function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Scorecard copied to clipboard!', 'success');
    }).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Scorecard copied to clipboard!', 'success');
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
  return DAILY_PROMPTS.find(p => p.id === id) || PROMPTS.find(p => p.id === id);
}

function startDive({ id, title, subtitle, mode, prompts, dateKey = null }) {
  clearTimer();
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
  state.diverAnim.reelActive = false;
  state.diverAnim.caughtFish = null;
  startRoundTimer();
  render();
}

function startDailyDive(archiveIdx = 0) {
  const archive = getDailyArchive(7);
  const d = archive[archiveIdx];
  const existing = state.completedDives[d.id];
  const prompts = d.promptIds.map(getPromptById).filter(Boolean);
  if (existing) {
    // Show saved recap directly
    clearTimer();
    state.activeDive = {
      id: d.id,
      dateKey: d.dateKey,
      title: d.title,
      subtitle: `Dive #${d.number} · ${d.dateLabel}`,
      mode: archiveIdx === 0 ? 'daily' : 'archive',
      prompts,
      index: prompts.length,
      results: existing.results
    };
    state.phase = 'recap';
    state.targetDepthMeters = existing.score * 10;
    const savedCatch = existing.catchId ? CATCH_CATALOG.find(f => f.id === existing.catchId) : pickCatchForDepth(existing.score * 10);
    state.activeDive.caughtFish = savedCatch;
    state.diverAnim.caughtFish = savedCatch;
    state.diverAnim.reelActive = false;
    state.diverAnim.displayDepth = 0;
    render();
    return;
  }
  startDive({
    id: d.id,
    dateKey: d.dateKey,
    title: d.title,
    subtitle: `Dive #${d.number} · ${d.dateLabel}`,
    mode: archiveIdx === 0 ? 'daily' : 'archive',
    prompts
  });
}

function startUnlimitedDive() {
  const picked = drawNonRepeatingPrompts(7);
  startDive({
    id: 'unlimited-' + Date.now(),
    title: 'Unlimited Dive',
    subtitle: `7 fresh prompts (${state.unlimitedDeck.length} unseen left in deck)`,
    mode: 'unlimited',
    prompts: picked
  });
}

function getPackPrompts(packMeta) {
  if (!packMeta) return [];
  if (Array.isArray(packMeta.promptIds) && packMeta.promptIds.length > 0) {
    return packMeta.promptIds.map(getPromptById).filter(Boolean);
  }
  return PROMPTS.filter(p => p.pack === packMeta.id);
}

function startPackDive(packId) {
  const packMeta = PACKS.find(p => p.id === packId);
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
  if (!state.settings.timed) return;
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
  const canonical = matched ? matched.canonical : null;
  const pickPct = matched ? getAnswerPickPct(promptObj.id, canonical, pts) : 0;

  dive.results.push({
    promptId: promptObj.id,
    prompt: promptObj.prompt,
    userInput: cleanedRaw,
    matched: Boolean(matched),
    canonical,
    pts,
    meters: pts * 10,
    pickPct,
    timedOut
  });

  const prevScore = dive.results.slice(0, -1).reduce((s, r) => s + r.pts, 0);
  const runningScore = prevScore + pts;
  state.targetDepthMeters = runningScore * 10;
  triggerDivePlunge(prevScore * 10, runningScore * 10, pts);
  SoundFX.tier(pts);
  triggerOutcomeEffect(pts);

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

  // Close / spelling-issue match found -> pause timer & ask user to confirm!
  if (evalRes.suggestions.length > 0) {
    clearTimer();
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
  startRoundTimer(true);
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
  state.targetDepthMeters = totalPts * 10;

  // Update stats
  state.stats.divesCompleted += 1;
  state.stats.totalPoints += totalPts;
  if (totalPts > state.stats.bestScore) state.stats.bestScore = totalPts;
  for (const r of dive.results) {
    state.stats.tierCounts[r.pts] = (state.stats.tierCounts[r.pts] || 0) + 1;
  }

  if (dive.mode === 'daily' && !state.completedDives[dive.id]) {
    const todayKey = dive.dateKey || getLocalDateKey();
    const now = new Date();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const prevKey = getLocalDateKey(yesterday);
    const prevDive = getDailyDiveForDate(yesterday);
    const playedYesterday = state.stats.lastDailyDateKey === prevKey || Boolean(state.completedDives[prevDive.id]);

    if (state.stats.lastDailyDateKey !== todayKey) {
      state.stats.streak = playedYesterday ? (state.stats.streak || 0) + 1 : 1;
      state.stats.lastDailyDateKey = todayKey;
    }
  }

  const caughtFish = pickCatchForDepth(totalPts * 10);
  dive.caughtFish = caughtFish;
  if (!state.stats.caughtSpecies) state.stats.caughtSpecies = {};
  state.stats.caughtSpecies[caughtFish.id] = (state.stats.caughtSpecies[caughtFish.id] || 0) + 1;

  if (dive.mode === 'daily' || dive.mode === 'archive') {
    state.completedDives[dive.id] = {
      score: totalPts,
      results: dive.results,
      catchId: caughtFish.id,
      date: new Date().toISOString()
    };
  }
  savePersisted();
  state.phase = 'recap';

  // Trigger animated reel-in from final depth back up to the boat at 0m!
  state.diverAnim.caughtFish = caughtFish;
  state.diverAnim.fromDepth = totalPts * 10;
  state.diverAnim.toDepth = 0;
  state.diverAnim.reelStart = performance.now();
  state.diverAnim.reelActive = !state.settings.reducedMotion;
  if (state.settings.reducedMotion) {
    state.diverAnim.displayDepth = 0;
  }

  if (totalPts >= 450) triggerOutcomeEffect(100);
  else if (totalPts >= 350) triggerOutcomeEffect(85);
  else if (totalPts >= 250) triggerOutcomeEffect(60);
  render();
}

function buildShareText(dive) {
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const rank = getRankInfo(totalPts);
  const emojis = dive.results.map(r => TIERS[r.pts].emoji).join('');
  const pct = computePercentile(totalPts);
  const catchLine = dive.caughtFish ? `Catch: ${dive.caughtFish.emoji} ${dive.caughtFish.name} (${dive.caughtFish.rarity})` : '';
  return [
    `🎣 VINYLION — ${dive.title}`,
    `${emojis}`,
    `Depth: ${(totalPts * 10).toLocaleString()}m (${totalPts}/700 pts)`,
    catchLine,
    `Rank: ${rank.rank} · Outscored ${pct}% of anglers`
  ].filter(Boolean).join('\n');
}

