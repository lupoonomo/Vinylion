// =========================================================================
// Rendering
// =========================================================================
function updateNavStyles() {
  const world = isWorldTheme();
  const themeKey = world ? 'world' : 'music';
  document.body.classList.toggle('theme-world', world);
  document.title = world
    ? 'ATLASION — Grade 1–12 World Flight Trivia'
    : 'VINYLION — The Daily Music Rarity Dive';

  const brandIconWrap = document.getElementById('brandIconWrap');
  const brandTitle = document.getElementById('brandTitle');
  const brandEqBars = document.getElementById('brandEqBars');
  const themeSwitchBtn = document.getElementById('themeSwitchBtn');
  const themePeekBadge = document.getElementById('themePeekBadge');
  const themeSwitchTooltip = document.getElementById('themeSwitchTooltip');
  const footerNote = document.getElementById('footerNote');

  if (brandIconWrap && brandIconWrap.dataset.renderedTheme !== themeKey) {
    brandIconWrap.dataset.renderedTheme = themeKey;
    if (world) {
      brandIconWrap.className = 'relative w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-xl bg-gradient-to-tr from-sky-400 via-teal-400 to-amber-400 p-[2px] shadow-lg shadow-amber-500/20';
      brandIconWrap.innerHTML = `
        <div class="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
          <svg viewBox="0 0 32 32" class="w-5 h-5 sm:w-6 sm:h-6" fill="none">
            <path d="M4 17L28 7L21 25L15 19L4 17Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="M28 7L15 19L14.5 25L18.5 20.5" fill="#bae6fd" stroke="#f59e0b" stroke-width="1.3" stroke-linejoin="round"/>
          </svg>
        </div>
      `;
    } else {
      brandIconWrap.className = 'relative w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full bg-gradient-to-tr from-sky-500 via-indigo-500 to-fuchsia-500 p-[2px] shadow-lg shadow-sky-500/20';
      brandIconWrap.innerHTML = `
        <div class="w-full h-full rounded-full bg-slate-950 flex items-center justify-center spin-vinyl">
          <svg viewBox="0 0 32 32" class="w-5 h-5 sm:w-6 sm:h-6" fill="none">
            <circle cx="16" cy="16" r="13" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.7" />
            <circle cx="16" cy="16" r="9" stroke="#818cf8" stroke-width="1" stroke-dasharray="3 2" />
            <circle cx="16" cy="16" r="4" fill="#f472b6" />
            <circle cx="16" cy="16" r="1.5" fill="#040916" />
          </svg>
        </div>
      `;
    }
  }
  if (brandTitle && brandTitle.dataset.renderedTheme !== themeKey) {
    brandTitle.dataset.renderedTheme = themeKey;
    brandTitle.textContent = world ? 'ATLASION' : 'VINYLION';
    brandTitle.className = world
      ? 'font-display text-base sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-sky-300 via-teal-200 to-amber-300 bg-clip-text text-transparent leading-none'
      : 'font-display text-base sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-sky-300 via-indigo-200 to-fuchsia-300 bg-clip-text text-transparent leading-none';
  }
  if (themeSwitchBtn && themeSwitchBtn.dataset.renderedTheme !== themeKey) {
    themeSwitchBtn.dataset.renderedTheme = themeKey;
    themeSwitchBtn.setAttribute(
      'aria-label',
      world ? 'Switch theme to VINYLION (Music Ocean Dive)' : 'Switch theme to ATLASION (World Flight)'
    );
    themeSwitchBtn.title = world
      ? 'Switch to VINYLION · Music Dive'
      : 'Switch to ATLASION · World Flight';
  }
  if (themePeekBadge && themePeekBadge.dataset.renderedTheme !== themeKey) {
    themePeekBadge.dataset.renderedTheme = themeKey;
    themePeekBadge.innerHTML = world
      ? `<svg viewBox="0 0 24 24" class="w-2.5 h-2.5 sm:w-3 sm:h-3" fill="none">
          <circle cx="12" cy="12" r="9.5" stroke="#38bdf8" stroke-width="1.8" />
          <circle cx="12" cy="12" r="3.2" fill="#f472b6" />
        </svg>`
      : `<svg viewBox="0 0 24 24" class="w-2.5 h-2.5 sm:w-3 sm:h-3" fill="none">
          <path d="M3 13L21 5L16 19L11.5 14.5L3 13Z" fill="#f8fafc" stroke="#f59e0b" stroke-width="1.8" stroke-linejoin="round"/>
        </svg>`;
  }
  if (themeSwitchTooltip && themeSwitchTooltip.dataset.renderedTheme !== themeKey) {
    themeSwitchTooltip.dataset.renderedTheme = themeKey;
    themeSwitchTooltip.innerHTML = world
      ? `<span class="w-2 h-2 rounded-full bg-fuchsia-400 shadow-[0_0_8px_#e879f9]"></span><span>Switch to <strong class="text-sky-300">VINYLION</strong></span><span class="text-slate-400 font-medium">· Music</span>`
      : `<span class="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]"></span><span>Switch to <strong class="text-amber-300">ATLASION</strong></span><span class="text-slate-400 font-medium">· World</span>`;
  }
  if (brandEqBars) {
    brandEqBars.classList.toggle('hidden', world);
    brandEqBars.classList.toggle('sm:inline-flex', !world);
  }
  if (footerNote) {
    footerNote.textContent = world
      ? 'ATLASION · 7 Grade 1–12 knowledge prompts, 25 seconds each. The rarer your pick, the farther your paper plane flies.'
      : 'VINYLION · 7 music prompts, 25 seconds each. The rarer your pick, the deeper you dive.';
  }

  document.querySelectorAll('.nav-tab').forEach(btn => {
    const nav = btn.dataset.nav;
    const isMobile = Boolean(btn.closest('#mobileNavBar'));
    if (nav === 'multiplayer') {
      btn.classList.remove('hidden');
    }
    if (nav === 'daily') btn.textContent = world ? (isMobile ? 'Daily' : 'Daily Flight') : (isMobile ? 'Daily' : 'Daily Dive');
    else if (nav === 'packs') btn.textContent = world ? 'Subjects' : 'Packs';
    else if (nav === 'multiplayer') btn.textContent = isMobile ? '1v1' : '1v1 Battle';

    const active = nav === state.view;
    btn.className = btn.className.replace(/bg-sky-500\/20 text-sky-300 border border-sky-400\/30|text-slate-400 hover:text-white hover:bg-slate-800\/50/g, '').trim();
    if (active) {
      btn.classList.add('bg-sky-500/20', 'text-sky-300', 'border', 'border-sky-400/30');
    } else {
      btn.classList.add('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/50');
    }
  });

  document.getElementById('soundOnIcon').classList.toggle('hidden', !state.settings.sound);
  document.getElementById('soundOffIcon').classList.toggle('hidden', state.settings.sound);
  document.body.classList.toggle('reduced-motion', state.settings.reducedMotion);
}

function renderDepthGauge(totalPts, currentStep, totalSteps) {
  const world = isWorldTheme();
  const tiers = getActiveTiers();
  const currentMeters = getResultsMeters(state.activeDive?.results || []);
  const pct = Math.min(100, (currentMeters / getMaxMeters()) * 100);
  const zone = getActiveRankInfo(totalPts);
  const displayM = Math.round(state.diverAnim.displayDepth);
  return `
    <div class="glass-card rounded-2xl px-3 py-2 sm:px-4 sm:py-3 backdrop-blur-xl bg-slate-950/65 border border-sky-400/25 shadow-2xl flex flex-col gap-2 sm:gap-2.5">
      <div class="flex items-center justify-between gap-1.5 flex-wrap">
        <div class="flex items-baseline gap-1">
          <span id="liveDepthOdometer" class="font-mono-num text-lg sm:text-2xl font-extrabold text-white">${displayM.toLocaleString()}</span>
          <span class="text-[11px] sm:text-xs font-bold text-sky-400">m</span>
          <span class="text-slate-600 mx-0.5 sm:mx-1">·</span>
          <span class="font-mono-num text-[11px] sm:text-xs font-semibold text-slate-300">${totalPts}/700 pts</span>
        </div>
        <div class="flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-slate-950/75 border border-slate-700/70 max-w-full">
          <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${zone.color}"></span>
          <span id="liveZoneBadge" class="font-mono-num text-[9px] sm:text-[10px] font-bold tracking-wider uppercase truncate" style="color:${zone.color}">${displayM < 15 ? (world ? 'STREET START · 0M' : 'SURFACE · 0M') : zone.name.toUpperCase()}</span>
        </div>
      </div>
      <div class="relative h-1.5 sm:h-2 rounded-full bg-slate-950/80 border border-slate-700/60 overflow-hidden">
        <div class="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r ${world ? 'from-sky-400 via-teal-400 to-amber-400' : 'from-sky-400 via-teal-400 via-amber-400 to-fuchsia-500'}" style="width:${Math.max(4, pct)}%"></div>
      </div>
      <div class="flex items-center gap-1 sm:gap-1.5">
        ${Array.from({ length: totalSteps }, (_, i) => {
          const res = state.activeDive?.results[i];
          let cls = 'bg-slate-900/75 border-slate-700/80 text-slate-400';
          let label = i + 1;
          if (res) {
            cls = `${tiers[res.pts].css} border`;
            label = getTierIcon(res.pts, 'w-4 h-4');
          } else if (i === currentStep) {
            cls = 'bg-sky-500/25 border-sky-400 text-sky-200 ring-2 ring-sky-400/30';
          }
          return `<div class="flex-1 h-6 sm:h-7 rounded-lg border flex items-center justify-center text-[11px] sm:text-xs font-bold transition-all ${cls}">${label}</div>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderHomeDaily() {
  const world = isWorldTheme();
  const today = getActiveDailyArchive(7)[0];
  const completed = getThemeCompleted()[today.id];
  const themeStats = getThemeStats();
  const resetText = formatResetCountdown(getMsUntilLocalMidnight());
  state.targetDepthMeters = completed ? getCompletedMeters(completed) : (world ? 0 : 800);

  if (world) {
    return `
      <div id="worldSkyWelcome" class="flex-1 min-h-0 flex flex-col items-center justify-center text-center px-4 transition-all duration-500">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/55 border border-amber-300/35 text-amber-200 text-[11px] font-bold tracking-widest uppercase mb-3 backdrop-blur-sm shadow-lg">
          <span aria-hidden="true">❄</span>
          <span>Holiday Flight Edition</span>
          <span aria-hidden="true">✦</span>
        </div>
        <h1 class="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_26px_rgba(15,23,42,0.52)]">
          Welcome to Atlasion
        </h1>
        <button id="throwTodaysPlaneBtn" type="button" class="mt-6 btn-neon px-7 py-3.5 sm:px-8 sm:py-4 rounded-2xl font-display font-extrabold text-base sm:text-lg text-slate-950 flex items-center gap-2.5 shadow-2xl">
          <span>Throw Today's Plane</span>
          <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
        </button>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button type="button" data-world-mode="unlimited" class="world-mode-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-950/65 hover:bg-slate-900/85 text-sky-200 border border-sky-400/30 backdrop-blur-sm transition-all">
            Unlimited
          </button>
          <button type="button" data-world-mode="packs" class="world-mode-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-950/65 hover:bg-slate-900/85 text-teal-200 border border-teal-400/30 backdrop-blur-sm transition-all">
            Subjects
          </button>
          <button type="button" data-world-mode="multiplayer" class="world-mode-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-950/65 hover:bg-slate-900/85 text-amber-200 border border-amber-400/30 backdrop-blur-sm transition-all">
            1v1 Battle
          </button>
          <button type="button" data-world-mode="archive" class="world-mode-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-950/65 hover:bg-slate-900/85 text-slate-200 border border-slate-500/40 backdrop-blur-sm transition-all">
            Archive
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="flex-1 min-h-0 w-full flex flex-col overflow-y-auto overflow-x-hidden scroll-area py-1 pb-4">
    <!-- Open Scenic Window Spacer (keeps boat/street & landmarks clear of cards) -->
    <div class="${world ? 'scenic-spacer-world' : 'scenic-spacer'} shrink-0 pointer-events-none"></div>
    <!-- Hero Card -->
    <section class="compact-720-card relative max-w-2xl min-[1920px]:max-w-3xl w-full min-w-0 mx-auto glass-panel xmas-frost vinyl-groove-bg rounded-3xl p-4 sm:p-5 overflow-hidden">
      <!-- Hanging Interactive Christmas Ornaments -->
      <div class="hidden sm:flex items-start gap-3 absolute top-0 right-5 z-10">
        <button type="button" aria-label="Jingle ruby ornament" class="xmas-ornament focus:outline-none cursor-pointer" style="animation-delay:0s">
          <svg width="24" height="54" viewBox="0 0 24 54" fill="none">
            <line x1="12" y1="0" x2="12" y2="20" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="2 2"/>
            <rect x="9" y="19" width="6" height="4" rx="1" fill="#fbbf24"/>
            <circle cx="12" cy="34" r="10.5" fill="url(#ornRuby)"/>
            <path d="M5 33c4 2 10 2 14 0" stroke="#fecdd3" stroke-width="1.1" stroke-opacity="0.7" stroke-linecap="round"/>
            <circle cx="9" cy="30" r="2.2" fill="#ffffff" fill-opacity="0.45"/>
            <defs>
              <radialGradient id="ornRuby" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(9 29) rotate(50) scale(16)">
                <stop stop-color="#fda4af"/>
                <stop offset="0.55" stop-color="#e11d48"/>
                <stop offset="1" stop-color="#881337"/>
              </radialGradient>
            </defs>
          </svg>
        </button>
        <button type="button" aria-label="Jingle star ornament" class="xmas-ornament focus:outline-none cursor-pointer" style="animation-delay:0.9s">
          <svg width="26" height="66" viewBox="0 0 26 66" fill="none">
            <line x1="13" y1="0" x2="13" y2="30" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="2 2"/>
            <rect x="10" y="29" width="6" height="4" rx="1" fill="#e2e8f0"/>
            <circle cx="13" cy="45" r="11.5" fill="url(#ornIce)"/>
            <path d="M13 38.5l1.6 3.8 4.1.4-3.1 2.7.9 4-3.5-2.1-3.5 2.1.9-4-3.1-2.7 4.1-.4L13 38.5z" fill="#fef08a"/>
            <defs>
              <radialGradient id="ornIce" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(10 40) rotate(50) scale(18)">
                <stop stop-color="#7dd3fc"/>
                <stop offset="0.55" stop-color="#0284c7"/>
                <stop offset="1" stop-color="#0c4a6e"/>
              </radialGradient>
            </defs>
          </svg>
        </button>
      </div>

        <div class="inline-flex items-center flex-wrap gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300 font-mono-num text-[11px] font-bold tracking-wider uppercase mb-2.5">
          <span class="text-rose-400 text-xs leading-none" aria-hidden="true">❄</span>
          <span>${world ? `Daily Flight #${today.number}` : `Daily Dive #${today.number}`}</span>
          <span class="text-slate-500">·</span>
          <span>${today.dateLabel}</span>
          <span class="text-slate-500">·</span>
          <span class="text-teal-300">Resets in <span id="dailyResetCountdown">${resetText}</span></span>
        </div>
        <h1 class="font-display text-2xl sm:text-[2rem] font-extrabold text-white leading-[1.1]">
          ${world
            ? 'How far can your <span class="bg-gradient-to-r from-sky-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">knowledge fly?</span>'
            : 'How deep is your <span class="bg-gradient-to-r from-sky-300 via-teal-200 to-fuchsia-400 bg-clip-text text-transparent">music knowledge?</span>'}
        </h1>
        <p class="mt-2 text-slate-300 text-xs sm:text-sm leading-relaxed max-w-xl">
          ${world
            ? 'Answer <strong class="text-white">7 Grade 1–12 general knowledge prompts</strong> in 25 seconds each. Grade 1 basics land down the block—dig for high-school honors &amp; rare trivia to throw your paper plane <strong class="text-amber-300 font-mono-num">9,100m</strong> past the Wonders of the World.'
            : `<strong class="text-white">7 prompts</strong>, 25 seconds on the clock. Skip the obvious hits—drop rare gems to dive all the way to <strong class="text-sky-300 font-mono-num">${getMaxMeters('music').toLocaleString()}m</strong>!`}
        </p>

        <div class="mt-3.5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
          <button id="startDailyBtn" type="button" class="btn-neon w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-2xl font-display font-extrabold text-sm sm:text-base text-white flex items-center justify-center gap-2 whitespace-nowrap">
            <span>${completed ? 'View Today\'s Recap' : (world ? 'Throw Daily Plane' : 'Start Daily Dive')}</span>
            <svg class="w-4 h-4 sm:w-5 sm:h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
          </button>
          <button id="quickUnlimitedBtn" type="button" class="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-2xl font-bold text-sm bg-slate-900/80 hover:bg-slate-800 text-slate-100 border border-slate-600/50 hover:border-sky-400/40 transition-all text-center">
            Play Unlimited
          </button>
        </div>

        ${completed ? `
          <div class="mt-3 p-2.5 sm:p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div class="min-w-0">
              <div class="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">Completed Today</div>
              <div class="text-xs sm:text-sm text-slate-200 mt-0.5 font-medium leading-snug">
                <span class="font-mono-num font-bold text-white">${getCompletedMeters(completed).toLocaleString()}m</span> · ${completed.score}/700 pts · ${getActiveRankInfo(completed.score).rank}
              </div>
            </div>
            <div class="grid grid-cols-7 gap-1.5 w-full sm:w-auto sm:flex sm:items-center sm:gap-1 shrink-0">${completed.results.map(r => `<span class="h-8 sm:w-6 sm:h-6 rounded-lg sm:rounded-md flex items-center justify-center bg-slate-950/75 border border-slate-700/60">${getTierIcon(r.pts, 'w-4 h-4')}</span>`).join('')}</div>
          </div>
        ` : ''}

      <!-- Quick Stats Strip -->
      <div class="mt-3.5 pt-3 border-t border-slate-700/50 grid grid-cols-3 gap-2 sm:gap-3 text-center">
        <div class="rounded-xl bg-slate-900/60 p-2 border border-slate-800">
          <div class="font-mono-num text-base sm:text-lg font-bold text-sky-300">${themeStats.streak}</div>
          <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Streak</div>
        </div>
        <div class="rounded-xl bg-slate-900/60 p-2 border border-slate-800">
          <div class="font-mono-num text-base sm:text-lg font-bold ${world ? 'text-amber-300' : 'text-fuchsia-300'} truncate">${getBestMeters(themeStats).toLocaleString()}m</div>
          <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">${world ? 'Farthest' : 'Deepest'}</div>
        </div>
        <div class="rounded-xl bg-slate-900/60 p-2 border border-slate-800">
          <div class="font-mono-num text-base sm:text-lg font-bold text-teal-300">${themeStats.divesCompleted}</div>
          <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">${world ? 'Flights' : 'Dives'}</div>
        </div>
      </div>
    </section>
    </div>
  `;
}

function renderUnlimitedView() {
  const world = isWorldTheme();
  const prompts = getActivePrompts();
  const deck = getThemeUnlimitedDeck();
  state.targetDepthMeters = world ? 0 : 1800;
  return `
    <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area py-1 pb-4">
    <div class="${world ? 'scenic-spacer-world' : 'scenic-spacer'} shrink-0 pointer-events-none"></div>
    <div class="compact-720-card max-w-2xl min-[1920px]:max-w-3xl w-full min-w-0 mx-auto glass-panel rounded-3xl p-5 sm:p-6 text-center mb-4 sm:mb-8">
      <div class="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${world ? 'from-sky-500/30 to-amber-500/30 border border-amber-400/30' : 'from-sky-500/30 to-fuchsia-500/30 border border-sky-400/30'} flex items-center justify-center mb-4">
        ${getUiIcon('infinity', 'w-8 h-8')}
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white">${world ? 'Unlimited World Flight' : 'Unlimited Crate Dive'}</h1>
      <p class="mt-2 text-slate-300 text-sm sm:text-base max-w-md mx-auto">
        ${world
          ? `Draws 7 non-repeating Grade 1–12 prompts from a shuffled deck of <strong>${prompts.length} subjects &amp; categories</strong> (${prompts.reduce((s, p) => s + p.answers.length, 0).toLocaleString()}+ accepted answers). Fly past World Wonders with zero repeats until the deck finishes.`
          : `Draws 7 non-repeating prompts from a shuffled deck of <strong>${prompts.length} unique music categories</strong> (${prompts.reduce((s, p) => s + p.answers.length, 0).toLocaleString()}+ accepted answers). You won't see a repeat until you've played the entire deck.`}
      </p>
      <div class="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/70 text-xs text-sky-300 font-semibold">
        <span>Fresh deck: ${deck.length ? deck.length : prompts.length} / ${prompts.length} unseen prompts ready</span>
      </div>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <button id="launchUnlimitedBtn" type="button" class="btn-neon px-7 py-3.5 rounded-2xl font-display font-extrabold text-base text-white">
          ${world ? 'Draw 7 Knowledge Prompts' : 'Draw 7 Fresh Prompts'}
        </button>
      </div>
      <div class="mt-6 text-xs text-slate-400">
        Timer: <strong class="text-slate-200">${state.settings.timed ? '25s per prompt' : 'Relaxed (No Timer)'}</strong> · Change anytime in Settings
      </div>
    </div>
    </div>
  `;
}

function renderPacksView() {
  const world = isWorldTheme();
  state.targetDepthMeters = world ? 0 : 3600;
  const packs = getActivePacks();
  const baseGroups = world ? ['Grade Level', 'Subject'] : ['Genre-Based', 'Era-Based', 'Video Game', 'Classic'];
  const groups = ['All', ...baseGroups];
  if (!groups.includes(state.packFilter)) state.packFilter = 'All';
  const visibleGroups = state.packFilter === 'All' ? baseGroups : [state.packFilter];

  return `
    <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area space-y-4 py-1 pb-4">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white">${world ? 'Grade 1–12 Subjects &amp; Packs' : 'Music Packs &amp; Modes'}</h1>
          <p class="text-sm text-slate-400 mt-1">${world ? 'Fly by grade tier (Grades 1–12) or school subject — 7 shuffled prompts per flight.' : 'Dive by genre, era, video game soundtracks, or classic themes — 7 shuffled prompts per run.'}</p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${groups.map(g => {
            const active = state.packFilter === g;
            return `
              <button data-pack-filter="${g}" type="button" class="pack-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                active
                  ? 'bg-sky-500/25 text-sky-200 border-sky-400/50 shadow-sm'
                  : 'bg-slate-900/70 text-slate-400 border-slate-700/60 hover:text-white hover:bg-slate-800/70'
              }">${g}</button>
            `;
          }).join('')}
        </div>
      </div>

      ${visibleGroups.map(groupName => {
        const items = packs.filter(pk => pk.group === groupName);
        if (!items.length) return '';
        const iconName = groupName === 'Genre-Based' ? 'guitar' : groupName === 'Era-Based' ? 'clock' : groupName === 'Video Game' ? 'gamepad' : groupName === 'Grade Level' ? 'sparkle' : groupName === 'Subject' ? 'globe' : 'vinyl';
        const badgeIcon = getUiIcon(iconName, 'w-4 h-4');
        return `
          <section class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="text-base">${badgeIcon}</span>
              <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-300">${groupName} Modes</h2>
              <span class="text-xs text-slate-500 font-mono-num">(${items.length})</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-[1800px]:grid-cols-4 gap-4">
              ${items.map(pk => {
                const count = getPackPrompts(pk).length;
                return `
                  <div class="glass-panel rounded-2xl p-5 border bg-gradient-to-br ${pk.gradient} flex flex-col justify-between gap-4 hover:border-sky-400/40 transition-colors">
                    <div>
                      <div class="flex items-center justify-between gap-2">
                        <span class="w-11 h-11 rounded-xl bg-slate-950/70 border border-slate-700/60 flex items-center justify-center">${getUiIcon(pk.icon, 'w-6 h-6')}</span>
                        <span class="text-[11px] font-mono-num px-2.5 py-1 rounded-full bg-slate-950/60 text-slate-300 border border-slate-700/60">${count} Prompts</span>
                      </div>
                      <h3 class="text-lg font-bold text-white mt-3 leading-snug">${pk.title}</h3>
                      <p class="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">${pk.subtitle}</p>
                    </div>
                    <button data-pack="${pk.id}" type="button" class="pack-start-btn w-full py-2.5 rounded-xl font-bold text-sm bg-slate-950/75 hover:bg-slate-900 text-white border border-slate-600/50 transition-colors">
                      ${world ? 'Launch Flight →' : 'Dive Into Pack →'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;
}

function renderArchiveView() {
  const world = isWorldTheme();
  state.targetDepthMeters = world ? 0 : 4800;
  const archive = getActiveDailyArchive(7);
  const completedMap = getThemeCompleted();
  return `
    <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area py-1 pb-4">
      <div class="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white">${world ? 'Daily Flight Archive' : 'Daily Dive Archive'}</h1>
          <p class="text-sm text-slate-400 mt-1">${world ? 'Replay the past 7 days of Grade 1–12 Daily Flights or review your scorecards.' : 'Replay the past 7 days of local Daily Dives or review your scorecards.'}</p>
        </div>
        <span class="text-xs font-mono-num text-teal-300 bg-slate-900/75 border border-slate-700/60 px-3 py-1.5 rounded-full self-start sm:self-auto">
          Next local reset in <span id="dailyResetCountdown">${formatResetCountdown(getMsUntilLocalMidnight())}</span>
        </span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        ${archive.map((d, idx) => {
          const comp = completedMap[d.id];
          return `
            <div class="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-mono-num font-bold px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30">${world ? `Flight #${d.number}` : `Dive #${d.number}`}</span>
                  <span class="text-xs text-slate-400">${d.dateLabel}</span>
                </div>
                <h2 class="text-lg font-bold text-white mt-2.5">${idx === 0 ? (world ? 'Today\'s Daily Flight' : 'Today\'s Daily Dive') : d.title}</h2>
                ${comp ? `
                  <div class="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300 bg-slate-900/70 px-3 py-2.5 rounded-xl border border-slate-800">
                    <span class="font-mono-num font-bold text-emerald-300">${getCompletedMeters(comp).toLocaleString()}m (${comp.score} pts)</span>
                    <span class="grid grid-cols-7 gap-1 w-full sm:w-auto sm:flex sm:items-center sm:gap-1">${comp.results.map(r => `<span class="h-6 sm:w-5 sm:h-5 rounded bg-slate-950/70 flex items-center justify-center">${getTierIcon(r.pts, 'w-3.5 h-3.5')}</span>`).join('')}</span>
                  </div>
                ` : `
                  <p class="text-xs text-slate-400 mt-2">${world ? '7 Grade 1–12 prompts · Not yet flown' : '7 curated music prompts · Not yet played'}</p>
                `}
              </div>
              <button data-archive-idx="${idx}" type="button" class="archive-start-btn w-full py-2.5 rounded-xl font-bold text-sm ${comp ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-sky-500 hover:bg-sky-400 text-slate-950'} transition-colors">
                ${comp ? 'View Recap' : (world ? 'Fly Challenge' : 'Play Dive')}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderPlaying() {
  const world = isWorldTheme();
  const dive = state.activeDive;
  const promptObj = dive.prompts[dive.index];
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const isMp = dive.mode === 'multiplayer';
  const showTimer = isMp || state.settings.timed;
  const mpRoom = isMp ? state.mp.room : null;
  const opp = mpRoom?.opponent || null;

  return `
    <div class="flex-1 min-h-0 max-w-xl min-[1920px]:max-w-2xl w-full min-w-0 mx-auto flex flex-col justify-between gap-2 sm:gap-3 overflow-y-auto overflow-x-hidden scroll-area">
      <div class="shrink-0 w-full">
        ${renderDepthGauge(totalPts, dive.index, dive.prompts.length)}
      </div>

      <!-- Open Full-Screen Scenic Window Spacer (keeps character, plane & landmarks visible!) -->
      <div class="${world ? 'scenic-spacer-play-world shrink-0' : 'flex-1 min-h-0'} pointer-events-none"></div>

      <!-- Stylized Floating Prompt & Answer Pop-Up -->
      <div id="promptCard" class="shrink-0 glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-sky-400/35 shadow-[0_24px_70px_rgba(2,6,23,0.8)]">
        <div class="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">${promptObj.pack}</span>
            ${isMp && opp ? `
              <span id="mpOpponentBadge" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                !opp.connected
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-400/35'
                  : opp.submittedCurrentRound
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                    : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
              }">
                ${!opp.connected ? `${escapeHtml(opp.name)} reconnecting...` : opp.submittedCurrentRound ? `${escapeHtml(opp.name)} locked in ✓` : `${escapeHtml(opp.name)} is thinking...`}
              </span>
            ` : ''}
          </div>
          ${showTimer ? `
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <span id="timerNum" class="font-mono-num text-lg font-bold ${state.timeLeft <= 5 ? 'text-rose-400 animate-pulse' : 'text-sky-300'}">${state.timeLeft}s</span>
            </div>
          ` : `
            <span class="text-xs px-2.5 py-1 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-400/30 font-semibold">Relaxed Mode</span>
          `}
        </div>

        ${showTimer ? `
          <div id="timerBarWrap" class="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden mb-5">
            <div id="timerBar" class="h-full w-full origin-left rounded-full bg-gradient-to-r ${world ? 'from-sky-400 via-teal-400 to-amber-400' : 'from-sky-400 to-fuchsia-400'} transition-transform duration-1000 linear" style="transform:scaleX(${Math.max(0, Math.min(1, state.timeLeft / 25))})"></div>
          </div>
        ` : ''}

        <h2 class="text-lg sm:text-2xl font-extrabold text-white leading-snug">
          ${promptObj.prompt}
        </h2>
        <p class="text-xs text-slate-400 mt-1.5">Think rare! Minor typos &amp; alternate titles are accepted.</p>

        ${state.pendingConfirmation ? `
          <div class="mt-5 p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-400/40 space-y-3.5 pop-in">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <span class="inline-flex items-center gap-1.5">${getUiIcon('sparkle', 'w-3.5 h-3.5')} Close Match / Spelling Check</span>
                  <span class="px-2 py-0.5 rounded-full bg-slate-900/80 text-[10px] text-sky-300 border border-sky-400/30">Timer Paused</span>
                </div>
                <p class="text-sm text-slate-200 mt-1">
                  You typed <span class="font-semibold text-white">"${escapeHtml(state.pendingConfirmation.userInput)}"</span>. Did you mean:
                </p>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              ${state.pendingConfirmation.suggestions.map((s, idx) => `
                <button data-confirm-idx="${idx}" type="button" class="confirm-suggest-btn w-full px-4 py-3 rounded-xl text-left font-bold text-sm sm:text-base flex items-center justify-between gap-3 transition-all ${
                  idx === 0
                    ? 'bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 shadow-md hover:brightness-110'
                    : 'bg-slate-900/85 hover:bg-slate-800 text-white border border-slate-700/80'
                }">
                  <span class="flex items-center gap-2 flex-wrap">
                    <span>Yes, "${escapeHtml(s.canonical)}"</span>
                    <span class="font-mono-num text-[11px] px-2 py-0.5 rounded-full ${
                      idx === 0 ? 'bg-slate-950/20 text-slate-950' : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                    }">${s.matchPct}% match</span>
                  </span>
                  <span class="text-xs font-semibold shrink-0 ${idx === 0 ? 'text-slate-900/80' : 'text-sky-300'}">${idx === 0 ? 'Confirm (Enter) →' : 'Select →'}</span>
                </button>
              `).join('')}
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              ${!(state.activeDive?.mode === 'multiplayer') && !state.pendingConfirmation.timedOut ? `
                <button id="retypeAnswerBtn" type="button" class="text-xs font-semibold text-sky-300 hover:text-sky-200 transition-colors">
                  ← No, let me retype (${state.timeLeft}s left)
                </button>
              ` : state.activeDive?.mode === 'multiplayer' && !state.pendingConfirmation.timedOut ? `
                <button id="retypeAnswerBtn" type="button" class="text-xs font-semibold text-sky-300 hover:text-sky-200 transition-colors">
                  ← No, let me retype (clock running)
                </button>
              ` : `<span class="text-xs text-slate-400">Clock expired — confirm or dismiss</span>`}
              <button id="declineSuggestionBtn" type="button" class="text-xs font-semibold text-slate-400 hover:text-rose-300 transition-colors">
                No, count as miss (0 pts)
              </button>
            </div>
          </div>
        ` : `
          <form id="guessForm" class="mt-5 space-y-3" autocomplete="off">
            <div class="flex flex-col sm:flex-row gap-2.5">
              <input
                id="guessInput"
                type="text"
                enterkeyhint="go"
                autocapitalize="off"
                autocorrect="off"
                placeholder="Type your answer..."
                class="sonar-input flex-1 px-4 py-3 sm:py-3.5 rounded-2xl bg-slate-950/90 border border-sky-400/30 focus:border-sky-300 focus:outline-none text-white placeholder-slate-500 text-base font-semibold"
                autocomplete="off"
                spellcheck="false"
              />
              <button id="submitGuessBtn" type="submit" class="px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 hover:brightness-110 active:scale-[0.99] transition-all shrink-0">
                Lock In
              </button>
            </div>
            <div id="wrongFeedback" class="hidden text-xs sm:text-sm font-bold text-rose-300 bg-rose-500/15 border border-rose-500/40 rounded-xl px-3.5 py-2 pop-in"></div>
            <div class="flex items-center justify-between pt-0.5">
              <button id="quitDiveBtn" type="button" class="text-xs text-slate-400 hover:text-slate-200 py-1.5 px-2 -ml-2 rounded-lg transition-colors">
                ${isWorldTheme() ? 'Exit flight' : 'Exit dive'}
              </button>
              <button id="skipPromptBtn" type="button" class="text-xs font-semibold text-slate-300 hover:text-rose-300 py-1.5 px-2 -mr-2 rounded-lg transition-colors">
                Skip prompt (0 pts) →
              </button>
            </div>
          </form>
        `}
      </div>
      ${world ? '<div class="flex-1 min-h-2 pointer-events-none"></div>' : ''}
    </div>
  `;
}

function renderCenterRarityBanner(last, tier) {
  const world = isWorldTheme();
  if (last.pts <= 0) {
    const headline = last.timedOut && !last.userInput
      ? "TIME'S UP!"
      : last.userInput
        ? 'MISSED!'
        : 'SKIPPED!';
    return `
      <div class="relative flex flex-col items-center justify-center text-center ${world ? 'py-1 sm:py-2' : 'py-2 sm:py-4'} select-none pointer-events-none max-w-full">
        <div class="rarity-pop flex flex-col items-center max-w-[92vw]">
          <div class="font-mono-num text-[10px] sm:text-xs font-bold tracking-[0.22em] uppercase text-rose-200/90 drop-shadow mb-1">
            ✕ ROUND FAILED ✕
          </div>
          <div class="font-display ${world ? 'text-2xl sm:text-4xl' : 'text-2xl sm:text-5xl'} font-extrabold uppercase tracking-tight bg-gradient-to-r from-rose-200 via-rose-400 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(244,63,94,0.65)] leading-tight px-2 break-words">
            ${headline}
          </div>
          <div class="mt-2 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 rounded-full border backdrop-blur-sm font-mono-num text-[11px] sm:text-sm font-bold shadow-lg bg-rose-500/20 border-rose-400/50 text-rose-100">
            <span>+0 PTS</span>
            <span class="opacity-50">·</span>
            <span>0M ${world ? 'DISTANCE' : 'DEPTH'}</span>
          </div>
        </div>
      </div>
    `;
  }
  const styles = {
    100: {
      anim: 'rarity-slam',
      textGrad: 'from-amber-200 via-fuchsia-300 to-sky-300 holo-text',
      glow: 'drop-shadow-[0_0_28px_rgba(232,121,249,0.85)]',
      ring: 'border-fuchsia-400/80',
      ring2: 'border-amber-300/75',
      sub: 'bg-fuchsia-500/25 border-fuchsia-300/60 text-amber-100',
      kicker: world ? '✦ VALEDICTORIAN ✦' : '✦ LEGENDARY FIND ✦'
    },
    85: {
      anim: 'rarity-slam',
      textGrad: 'from-amber-200 via-orange-400 to-rose-400',
      glow: 'drop-shadow-[0_0_24px_rgba(251,146,60,0.8)]',
      ring: 'border-orange-400/75',
      ring2: 'border-rose-400/60',
      sub: 'bg-orange-500/25 border-orange-300/50 text-amber-100',
      kicker: world ? '✦ HONORS SCHOLAR ✦' : '✦ CRATE DIGGER ✦'
    },
    60: {
      anim: 'rarity-pop',
      textGrad: 'from-teal-200 via-cyan-300 to-sky-300',
      glow: 'drop-shadow-[0_0_20px_rgba(45,212,191,0.7)]',
      ring: 'border-teal-300/70',
      ring2: '',
      sub: 'bg-teal-500/25 border-teal-300/50 text-teal-100',
      kicker: world ? '✦ DEAN\'S LIST ✦' : '✦ RARE CUT ✦'
    },
    30: {
      anim: 'rarity-pop',
      textGrad: 'from-sky-200 via-blue-300 to-indigo-200',
      glow: 'drop-shadow-[0_0_16px_rgba(56,189,248,0.6)]',
      ring: 'border-sky-300/60',
      ring2: '',
      sub: 'bg-sky-500/20 border-sky-300/45 text-sky-100',
      kicker: world ? '✦ HONOR ROLL ✦' : '✦ SOLID PICK ✦'
    },
    15: {
      anim: 'rarity-wobble',
      textGrad: 'from-yellow-200 via-amber-300 to-yellow-100',
      glow: 'drop-shadow-[0_0_16px_rgba(250,204,21,0.65)]',
      ring: 'border-amber-300/60',
      ring2: '',
      sub: 'bg-amber-500/25 border-amber-300/50 text-amber-100',
      kicker: world ? '✦ TRICKY PICK ✦' : '✦ NICE TRY! ✦'
    },
    10: {
      anim: 'rarity-pop',
      textGrad: 'from-slate-100 via-sky-100 to-slate-300',
      glow: 'drop-shadow-[0_0_12px_rgba(148,163,184,0.5)]',
      ring: 'border-slate-300/45',
      ring2: '',
      sub: 'bg-slate-800/75 border-slate-400/40 text-slate-100',
      kicker: world ? '✦ GRADE 1 BASICS ✦' : '✦ SURFACE HIT ✦'
    }
  };
  const st = styles[last.pts] || styles[30];
  return `
    <div class="relative flex flex-col items-center justify-center text-center ${world ? 'py-1 sm:py-2' : 'py-2 sm:py-4'} select-none pointer-events-none max-w-full">
      <div class="absolute left-1/2 top-1/2 w-28 h-28 sm:w-40 sm:h-40 rounded-full border-2 ${st.ring} burst-ring"></div>
      ${st.ring2 ? `<div class="absolute left-1/2 top-1/2 w-20 h-20 sm:w-28 sm:h-28 rounded-full border-2 ${st.ring2} burst-ring" style="animation-delay:0.14s"></div>` : ''}
      <div class="${st.anim} flex flex-col items-center max-w-[92vw]">
        <div class="font-mono-num text-[10px] sm:text-xs font-bold tracking-[0.22em] uppercase text-white/90 drop-shadow mb-1">
          ${st.kicker}
        </div>
        <div class="font-display ${world ? 'text-2xl sm:text-4xl' : 'text-2xl sm:text-5xl'} font-extrabold uppercase tracking-tight bg-gradient-to-r ${st.textGrad} bg-clip-text text-transparent ${st.glow} leading-tight px-2 break-words">
          ${tier.name}!
        </div>
        <div class="mt-2 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 rounded-full border backdrop-blur-md font-mono-num text-[11px] sm:text-sm font-bold shadow-lg ${st.sub}">
          <span>+${last.pts} PTS</span>
          <span class="opacity-50">·</span>
          <span>+${last.meters.toLocaleString()}M ${world ? 'FURTHER' : 'DEEPER'}</span>
        </div>
      </div>
    </div>
  `;
}

function renderRoundReveal() {
  const world = isWorldTheme();
  const dive = state.activeDive;
  const mpFailed = dive.mode === 'multiplayer' ? state.mp.pendingFailedReveal : null;
  const roundIdx = mpFailed ? mpFailed.roundIndex : dive.index;
  const last = mpFailed ? mpFailed.result : dive.results[dive.results.length - 1];
  const tier = getActiveTiers()[last.pts];
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const promptObj = dive.prompts[roundIdx];
  const gems = promptObj ? promptObj.answers.filter(a => a[1] === 100).map(a => a[0]) : [];
  const stepCount = mpFailed ? Math.min(dive.prompts.length, roundIdx + 1) : dive.results.length;

  return `
    <div class="flex-1 min-h-0 max-w-xl min-[1920px]:max-w-2xl w-full min-w-0 mx-auto flex flex-col justify-between gap-2 sm:gap-3 overflow-y-auto overflow-x-hidden scroll-area">
      <div class="shrink-0 w-full">
        ${renderDepthGauge(totalPts, roundIdx, dive.prompts.length)}
      </div>

      <!-- Center-Screen Stylized Rarity Splash over the Live Scene! -->
      <div class="flex-1 min-h-0 ${world ? 'items-end pb-1 sm:pb-2' : 'items-center'} flex justify-center pointer-events-none">
        ${renderCenterRarityBanner(last, tier)}
      </div>

      <!-- Stylized Floating Result Pop-Up -->
      <div id="revealCard" class="shrink-0 glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-5 text-center relative overflow-hidden border border-sky-400/35 shadow-[0_24px_70px_rgba(2,6,23,0.8)] ${
        last.pts === 0 ? 'fail-shake' : last.pts === 100 ? 'legendary-glow' : last.pts >= 60 ? 'success-glow' : ''
      }">
        <div class="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2 relative z-10">
          ${last.prompt}
        </div>

        ${last.pts === 0 ? `
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-extrabold border shadow-lg my-2 relative z-10 ${tier.css} static-flicker">
            ${getTierIcon(last.pts, 'w-4 h-4')}
            <span>${tier.name}</span>
          </div>
        ` : ''}

        <div class="mt-2">
          ${last.matched ? `
            <div class="text-2xl sm:text-3xl font-extrabold text-white">${last.canonical}</div>
            <div class="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm">
              <span class="font-mono-num font-bold text-sky-300">+${last.pts} pts</span>
              <span class="text-slate-600">·</span>
              <span class="font-mono-num font-bold text-teal-300">+${last.meters.toLocaleString()}m ${world ? 'further' : 'deeper'}</span>
              <span class="text-slate-600">·</span>
              <span class="text-slate-300">Picked by ~${last.pickPct}% of players</span>
            </div>
          ` : `
            <div class="text-xl sm:text-2xl font-bold text-slate-300">
              ${last.timedOut && !last.userInput ? 'Time\'s up!' : last.userInput ? `"${escapeHtml(last.userInput)}" wasn't on the list` : 'Skipped'}
            </div>
            <div class="mt-1.5 text-sm text-slate-400">+0 pts · ${world ? 'Glided at current distance' : 'Stayed at current depth'}</div>
          `}
        </div>

        ${last.pts < 100 && gems.length ? `
          <div class="mt-4 inline-block px-3.5 py-2 rounded-xl ${world ? 'bg-amber-500/10 border border-amber-400/25 text-amber-200' : 'bg-fuchsia-500/10 border border-fuchsia-400/25 text-fuchsia-200'} text-xs">
            <span class="inline-flex items-center gap-1.5 align-middle">${getTierIcon(100, 'w-4 h-4')}<span>${world ? 'Valedictorian hint:' : 'One in a Vinylion hint:'}</span></span> <strong>${gems[0]}</strong>
          </div>
        ` : ''}

        <div class="mt-6">
          <button id="nextPromptBtn" type="button" class="btn-neon w-full sm:w-auto px-8 py-3.5 rounded-2xl font-display font-extrabold text-base text-white inline-flex items-center justify-center gap-2.5">
            <span>Continue</span>
            <span class="px-1.5 py-0.5 rounded-md bg-slate-950/30 border border-white/25 font-mono-num text-xs leading-none">↵</span>
            <span class="font-mono-num text-sm opacity-90">${stepCount}/${dive.prompts.length}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderRecap() {
  const world = isWorldTheme();
  const dive = state.activeDive;
  const tiers = getActiveTiers();
  const themeStats = getThemeStats();
  const catalog = getActiveCatchCatalog();
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const totalMeters = getResultsMeters(dive.results);
  const rank = getActiveRankInfo(totalPts);
  const pct = computePercentile(totalPts);
  const iconStrip = dive.results.map(r => `<span class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shadow-md ${tiers[r.pts].css}">${getTierIcon(r.pts, 'w-4 h-4 sm:w-5 sm:h-5')}</span>`).join('');

  return `
    <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area py-1 pb-6">
    <div class="max-w-2xl w-full min-w-0 mx-auto space-y-3">
      <!-- Top Status Pill -->
      <div class="flex items-start justify-center pt-1 pointer-events-none">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/70 backdrop-blur-md border border-sky-400/35 shadow-lg">
          <span class="w-2 h-2 rounded-full bg-amber-300 animate-pulse"></span>
          <span id="liveZoneBadge" class="font-mono-num text-[11px] font-bold tracking-wider uppercase text-amber-200">${dive.caughtFish ? `${world ? 'SOUVENIR' : 'CAUGHT'}: ${dive.caughtFish.rarity.toUpperCase()}!` : (world ? 'FLIGHT COMPLETE' : 'DIVE COMPLETE')}</span>
        </div>
      </div>

      <!-- Stylized Floating Recap Pop-Up -->
      <section class="glass-panel rounded-2xl sm:rounded-3xl overflow-hidden text-center border border-sky-400/35 shadow-[0_24px_70px_rgba(2,6,23,0.82)]">
        <div class="p-4 sm:p-8">
        <div class="text-xs uppercase tracking-widest text-slate-400 font-semibold">${dive.title} · ${dive.subtitle}</div>
        <div class="mt-3 font-mono-num text-4xl sm:text-5xl font-extrabold text-white">
          ${totalMeters.toLocaleString()}<span class="text-xl text-sky-400 ml-1">m</span>
        </div>
        <div class="mt-1 text-sm sm:text-base text-slate-300 font-medium">
          <span class="font-mono-num font-bold text-white">${totalPts} / 700 pts</span> · ${world ? `Outflew <strong class="text-amber-300">${pct}%</strong> of explorers` : `Outscored <strong class="text-sky-300">${pct}%</strong> of divers`}
        </div>

        <div class="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-slate-700 text-sm font-bold" style="color:${rank.color}">
          <span>Rank: ${rank.rank}</span>
          <span class="text-slate-600">·</span>
          <span class="text-slate-300">${rank.name}</span>
        </div>

        <div class="mt-4 sm:mt-5 flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">${iconStrip}</div>

        ${dive.caughtFish ? `
          <button id="inspectSouvenirBtn" type="button" class="mt-5 w-full max-w-md mx-auto p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-900 border border-sky-400/30 hover:border-amber-300/60 text-left flex items-center gap-4 shadow-lg transition-all group cursor-pointer">
            <div class="w-16 h-16 rounded-2xl bg-slate-950/90 border border-sky-400/30 group-hover:border-amber-300/50 flex items-center justify-center p-1.5 shrink-0 shadow-inner transition-colors">
              ${getActiveCatchSVG(dive.caughtFish, 'w-13 h-13')}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-[10px] font-mono-num font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${RARITY_STYLES[dive.caughtFish.rarity] || ''}">${dive.caughtFish.rarity} ${world ? 'Souvenir' : 'Catch'}</span>
                <span class="text-[11px] font-mono-num text-slate-400">${Object.keys(themeStats.caughtSpecies || {}).length} / ${catalog.length} ${world ? 'wonders' : 'species'}</span>
              </div>
              <div class="font-display text-lg font-extrabold text-white mt-0.5 truncate">${dive.caughtFish.name}</div>
              <div class="text-xs text-slate-300 mt-0.5">${dive.caughtFish.desc}</div>
              <div class="text-[11px] font-semibold text-amber-300/90 mt-1 flex items-center gap-1">
                <span>Tap to view ${world ? 'souvenir' : 'catch'} showcase</span>
                <span aria-hidden="true">✦</span>
              </div>
            </div>
          </button>
        ` : ''}

        <div class="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:flex-wrap justify-center gap-2 sm:gap-2.5">
          <button id="copyShareBtn" type="button" class="w-full sm:w-auto px-5 py-3.5 sm:py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 hover:brightness-110 transition-all flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
            Copy Scorecard
          </button>
          <button id="recapUnlimitedBtn" type="button" class="w-full sm:w-auto px-5 py-3.5 sm:py-3 rounded-xl font-semibold text-sm bg-slate-800/85 hover:bg-slate-700 text-white border border-slate-600/50 transition-colors">
            ${world ? 'Play Unlimited Flight' : 'Play Unlimited Dive'}
          </button>
          <button id="recapPacksBtn" type="button" class="w-full sm:w-auto px-5 py-3.5 sm:py-3 rounded-xl font-semibold text-sm bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-colors">
            ${world ? 'Grades &amp; Subjects' : 'Themed Packs'}
          </button>
        </div>
        </div>
      </section>

      <!-- Prompt Breakdown & "See What You Missed" -->
      <section class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4">
          <h2 class="text-base font-bold text-white">${world ? 'Flight Breakdown &amp; Accepted Answers' : 'Dive Breakdown &amp; Accepted Answers'}</h2>
          <span class="text-xs text-slate-400">Tap any round to see what you missed</span>
        </div>

        <div class="space-y-2.5">
          ${dive.results.map((r, idx) => {
            const tier = tiers[r.pts];
            const isExpanded = state.expandedPromptIdx === idx;
            const promptObj = dive.prompts[idx];
            return `
              <div class="rounded-2xl bg-slate-900/65 border border-slate-800 overflow-hidden min-w-0">
                <button data-expand-idx="${idx}" type="button" class="expand-round-btn w-full min-w-0 px-3.5 sm:px-4 py-3 sm:py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-800/40 transition-colors">
                  <div class="min-w-0 flex-1">
                    <div class="text-xs text-slate-400 truncate">${idx + 1}. ${r.prompt}</div>
                    <div class="text-sm sm:text-base font-bold text-white mt-0.5 flex items-center gap-2 flex-wrap">
                      <span>${r.matched ? r.canonical : (r.userInput ? `Miss ("${escapeHtml(r.userInput)}")` : 'Skipped / Timeout')}</span>
                      ${r.matched ? `<span class="text-xs font-normal text-slate-400">(${r.pickPct}% picked)</span>` : ''}
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="px-2.5 py-1 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5 ${tier.css}">${getTierIcon(r.pts, 'w-3.5 h-3.5')} ${r.pts}</span>
                    <svg class="w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
                  </div>
                </button>
                ${isExpanded && promptObj ? renderAnswerExplorer(promptObj, r.canonical) : ''}
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
    </div>
  `;
}

function renderAnswerExplorer(promptObj, userCanonical, oppCanonical = null) {
  const world = isWorldTheme();
  const tierOrder = [100, 85, 60, 30, 15, 10];
  const tiers = getActiveTiers();
  return `
    <div class="px-4 pb-4 pt-2.5 border-t border-slate-800/80 bg-slate-950/50 space-y-3 max-h-96 overflow-y-auto">
      <div class="text-[11px] text-slate-400 font-medium">${promptObj.answers.length} accepted answers in this category</div>
      ${tierOrder.map(tPts => {
        const items = promptObj.answers.filter(a => a[1] === tPts);
        if (!items.length) return '';
        const t = tiers[tPts];
        return `
          <div>
            <div class="flex items-center gap-1.5 text-xs font-bold mb-1.5">
              ${getTierIcon(tPts, 'w-4 h-4')}
              <span class="text-slate-200">${t.name}</span>
              <span class="text-slate-500 font-mono-num">(${tPts} pts)</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${items.map(item => {
                const isMine = userCanonical && item[0] === userCanonical;
                const isOpp = oppCanonical && item[0] === oppCanonical;
                let cls = 'bg-slate-900/90 border-slate-700/70 text-slate-300';
                let tag = '';
                if (isMine && isOpp) {
                  cls = `${t.css} ring-2 ring-amber-300 font-bold`;
                  tag = ' ★◆';
                } else if (isMine) {
                  cls = `${t.css} ring-2 ring-white/70 font-bold`;
                  tag = oppCanonical !== null ? ' ★ You' : ' ★';
                } else if (isOpp) {
                  cls = `${t.css} ring-2 ${world ? 'ring-amber-400/80' : 'ring-fuchsia-400/80'} font-bold`;
                  tag = ' ◆ Opp';
                }
                return `
                  <span class="px-2.5 py-1 rounded-lg text-xs font-medium border ${cls}">
                    ${item[0]}${tag}
                  </span>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderMultiplayerView() {
  const world = isWorldTheme();
  state.targetDepthMeters = world ? 0 : 1200;
  const room = state.mp.room;
  const packs = getActivePacks();
  const prompts = getActivePrompts();
  const allPackValue = world ? 'gk-all' : 'all';
  const defaultPackId = state.mp.selectedPackId;
  const isAllSelected = !defaultPackId || defaultPackId === 'all' || defaultPackId === 'gk-all';

  if (!room) {
    return `
      <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area py-1 pb-6">
      <div class="${world ? 'scenic-spacer-world' : 'scenic-spacer'} shrink-0 pointer-events-none"></div>
      <div class="max-w-2xl min-[1920px]:max-w-3xl w-full min-w-0 mx-auto space-y-4">
        <section class="glass-panel rounded-3xl p-5 sm:p-6 border border-sky-400/30">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${world ? 'bg-amber-500/15 border border-amber-400/35 text-amber-300' : 'bg-fuchsia-500/15 border border-fuchsia-400/35 text-fuchsia-300'} font-mono-num text-[11px] font-bold uppercase tracking-wider">
                ${world ? 'Atlassion · 1v1 Versus' : 'Vinylion · 1v1 Versus'}
              </span>
              <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2">${world ? 'Multiplayer Flight Lobby' : 'Multiplayer Dive Lobby'}</h1>
              <p class="text-xs sm:text-sm text-slate-300 mt-1">
                Play 7 matching prompts from <strong class="text-white">${world ? 'Unlimited &amp; Subjects' : 'Unlimited &amp; Packs'}</strong> (never Dailies). Answers stay secret until both ${world ? 'explorers' : 'divers'} finish all 7 rounds!
              </p>
            </div>
          </div>

          <div class="mt-4">
            <label for="mpNameInput" class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">${world ? 'Your Explorer Name' : 'Your Diver Name'}</label>
            <input
              id="mpNameInput"
              type="text"
              maxlength="20"
              value="${escapeHtml(state.mp.playerName)}"
              placeholder="${world ? 'e.g., Captain Atlas' : 'e.g., Captain Crate'}"
              class="sonar-input w-full px-4 py-2.5 rounded-xl bg-slate-950/85 border border-sky-400/25 focus:border-sky-300 focus:outline-none text-white placeholder-slate-500 text-sm font-semibold"
            />
          </div>

          ${state.mp.error ? `
            <div class="mt-3 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm font-semibold text-rose-200">
              ${escapeHtml(state.mp.error)}
            </div>
          ` : ''}

          <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Create Lobby -->
            <div class="rounded-2xl bg-slate-900/75 border border-sky-400/25 p-4 flex flex-col justify-between gap-3">
              <div class="space-y-2.5">
                <div class="text-xs font-bold uppercase tracking-wider text-sky-300">Host a Match</div>
                <h2 class="text-lg font-extrabold text-white">Create 4-Digit Lobby</h2>
                <div>
                  <label for="mpPackSelect" class="block text-[11px] text-slate-400 font-semibold mb-1">${world ? 'Question Pool (Unlimited / Subjects)' : 'Question Pool (Unlimited / Packs)'}</label>
                  <select id="mpPackSelect" class="w-full px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs sm:text-sm text-white font-semibold focus:border-sky-400 focus:outline-none">
                    <option value="${allPackValue}" ${isAllSelected ? 'selected' : ''}>Unlimited Mix (All ${prompts.length} Prompts)</option>
                    ${packs.map(pk => `<option value="${escapeHtml(pk.id)}" ${defaultPackId === pk.id ? 'selected' : ''}>${escapeHtml(pk.title)} (${pk.group})</option>`).join('')}
                  </select>
                </div>
              </div>
              <button id="mpCreateBtn" type="button" ${state.mp.loading ? 'disabled' : ''} class="btn-neon w-full py-3 rounded-xl font-display font-extrabold text-sm text-white disabled:opacity-60">
                ${state.mp.loading ? 'Creating...' : 'Create Lobby'}
              </button>
            </div>

            <!-- Join Lobby -->
            <form id="mpJoinForm" class="rounded-2xl bg-slate-900/75 border ${world ? 'border-amber-400/25' : 'border-fuchsia-400/25'} p-4 flex flex-col justify-between gap-3">
              <div class="space-y-2.5">
                <div class="text-xs font-bold uppercase tracking-wider ${world ? 'text-amber-300' : 'text-fuchsia-300'}">Enter Friend's Room</div>
                <h2 class="text-lg font-extrabold text-white">Join with 4-Digit Code</h2>
                <div>
                  <label for="mpCodeInput" class="block text-[11px] text-slate-400 font-semibold mb-1">4-Digit Lobby Code</label>
                  <input
                    id="mpCodeInput"
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]*"
                    maxlength="4"
                    placeholder="0000"
                    class="sonar-input w-full px-4 py-2 rounded-xl bg-slate-950/90 border border-slate-700 ${world ? 'focus:border-amber-400' : 'focus:border-fuchsia-400'} focus:outline-none text-center font-mono-num text-xl font-extrabold tracking-[0.35em] text-white placeholder-slate-600"
                    autocomplete="off"
                  />
                </div>
              </div>
              <button id="mpJoinBtn" type="submit" ${state.mp.loading ? 'disabled' : ''} class="w-full py-3 rounded-xl font-display font-extrabold text-sm ${world ? 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25' : 'bg-gradient-to-r from-fuchsia-500 to-indigo-500'} text-white hover:brightness-110 transition-all disabled:opacity-60">
                ${state.mp.loading ? 'Joining...' : 'Join Lobby'}
              </button>
            </form>
          </div>
        </section>
      </div>
      </div>
    `;
  }

  // Room Lobby Waiting Screen (status === 'waiting')
  const you = room.you;
  const opp = room.opponent;
  const isHost = Boolean(you?.isHost);
  const canStart = isHost && Boolean(opp);

  return `
    <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area py-1 pb-6">
    <div class="h-[calc(35dvh-3.75rem)] sm:h-[calc(35dvh-2rem)] min-h-[120px] sm:min-h-[150px] shrink-0 pointer-events-none"></div>
    <div class="max-w-xl w-full min-w-0 mx-auto mb-4">
      <section class="glass-panel rounded-3xl p-5 sm:p-7 border border-sky-400/35 text-center space-y-5">
        <div>
          <div class="text-xs uppercase tracking-widest text-sky-300 font-bold">${world ? '1v1 Atlasion Lobby' : '1v1 Vinylion Lobby'}</div>
          <div class="mt-2 inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-950/90 border border-sky-400/40 shadow-inner">
            <span id="mpLobbyCodeText" class="font-mono-num text-3xl sm:text-4xl font-extrabold tracking-[0.28em] text-white">${escapeHtml(room.code)}</span>
            <button id="mpCopyCodeBtn" type="button" class="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-xs font-bold text-sky-200 transition-colors">
              Copy
            </button>
          </div>
          <p class="text-xs text-slate-400 mt-2">Share this 4-digit code with your opponent to join</p>
        </div>

        <div class="text-left rounded-2xl bg-slate-900/70 border border-slate-800 p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="text-slate-400 font-semibold uppercase tracking-wider">Question Pool</span>
            <span class="text-sky-300 font-bold">Unlimited / Packs (No Dailies)</span>
          </div>
          ${isHost ? `
            <select id="mpLobbyPackSelect" class="w-full px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs sm:text-sm text-white font-semibold focus:border-sky-400 focus:outline-none">
              <option value="${allPackValue}" ${room.packId === 'all' || room.packId === 'gk-all' ? 'selected' : ''}>Unlimited Mix (All ${prompts.length} Prompts)</option>
              ${packs.map(pk => `<option value="${escapeHtml(pk.id)}" ${room.packId === pk.id ? 'selected' : ''}>${escapeHtml(pk.title)} (${pk.group})</option>`).join('')}
            </select>
          ` : `
            <div class="text-sm font-bold text-white">${escapeHtml(room.packTitle)}</div>
          `}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          <div class="rounded-2xl bg-slate-900/80 border border-sky-400/35 p-3.5">
            <div class="text-[10px] uppercase tracking-wider font-bold text-sky-300">${isHost ? 'Player 1 (Host · You)' : 'Player 2 (You)'}</div>
            <div class="text-base font-extrabold text-white mt-1 truncate">${escapeHtml(you?.name || 'You')}</div>
            <div class="text-xs text-emerald-300 font-semibold mt-1">● Ready</div>
          </div>
          <div class="rounded-2xl bg-slate-900/80 border ${opp ? 'border-emerald-400/40' : 'border-slate-700/70 border-dashed'} p-3.5">
            <div class="text-[10px] uppercase tracking-wider font-bold ${opp ? (world ? 'text-amber-300' : 'text-fuchsia-300') : 'text-slate-500'}">${isHost ? 'Player 2 (Opponent)' : 'Player 1 (Host)'}</div>
            ${opp ? `
              <div class="text-base font-extrabold text-white mt-1 truncate">${escapeHtml(opp.name)}</div>
              <div class="text-xs ${opp.connected ? 'text-emerald-300' : 'text-amber-300'} font-semibold mt-1">
                ${opp.connected ? '● Joined & Ready' : '● Reconnecting...'}
              </div>
            ` : `
              <div class="text-sm font-semibold text-slate-400 mt-1 animate-pulse">Waiting for player...</div>
              <div class="text-[11px] text-slate-500 mt-1">1 / 2 ${world ? 'explorers' : 'divers'} in lobby</div>
            `}
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-2.5 pt-1">
          ${isHost ? `
            <button id="mpStartMatchBtn" type="button" ${canStart ? '' : 'disabled'} class="btn-neon flex-1 py-3.5 rounded-2xl font-display font-extrabold text-base text-white disabled:opacity-45 disabled:cursor-not-allowed">
              ${canStart ? (world ? 'Start 1v1 Flight →' : 'Start 1v1 Dive →') : 'Waiting for Opponent...'}
            </button>
          ` : `
            <div class="flex-1 py-3.5 px-4 rounded-2xl bg-slate-900/85 border border-sky-400/30 text-sm font-bold text-sky-200">
              Waiting for ${escapeHtml(opp?.name || 'Host')} to start...
            </div>
          `}
          <button id="mpLeaveBtn" type="button" class="px-5 py-3.5 rounded-2xl font-bold text-sm bg-slate-900/85 hover:bg-slate-800 text-slate-300 border border-slate-700/70 transition-colors">
            Leave
          </button>
        </div>
      </section>
    </div>
    </div>
  `;
}

function renderMultiplayerWaiting() {
  const dive = state.activeDive;
  const room = state.mp.room;
  const you = room?.you;
  const opp = room?.opponent;
  const roundNum = (room?.currentRound ?? dive.index) + 1;
  const totalRounds = dive.prompts.length || 7;
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const last = dive.results[dive.results.length - 1];

  return `
    <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area py-1 pb-4">
    <div class="max-w-xl w-full min-w-0 mx-auto flex flex-col justify-between min-h-full gap-3 sm:gap-4">
      <div class="w-full">
        ${renderDepthGauge(totalPts, dive.index, totalRounds)}
      </div>

      <div class="flex-1 min-h-[100px] sm:min-h-[170px] pointer-events-none"></div>

      <section class="glass-panel rounded-3xl p-6 sm:p-8 text-center border border-sky-400/35 shadow-[0_24px_70px_rgba(2,6,23,0.8)] space-y-4">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
          <span class="w-3 h-3 rounded-full bg-sky-300 animate-ping"></span>
        </div>
        <div>
          <div class="text-xs font-mono-num uppercase tracking-widest text-sky-300 font-bold">
            Round ${roundNum} of ${totalRounds} Locked In
          </div>
          <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
            Waiting for ${escapeHtml(opp?.name || 'Opponent')}...
          </h2>
          <p class="text-xs sm:text-sm text-slate-300 mt-2">
            Both players stay synced on the same question. Answers and scores remain hidden until all 7 rounds are complete!
          </p>
        </div>

        <div class="rounded-2xl bg-slate-900/75 border border-slate-800 px-4 py-3 text-xs sm:text-sm text-slate-300">
          Your pick: <strong class="text-white">${last?.matched ? escapeHtml(last.canonical) : (last?.userInput ? `Miss ("${escapeHtml(last.userInput)}")` : 'Skipped / Timeout')}</strong>
        </div>
        <div id="mpWaitOppStatus" class="text-xs font-semibold text-amber-300 ${opp && !opp.connected ? '' : 'hidden'}">
          ${opp && !opp.connected ? `${escapeHtml(opp.name)} appears disconnected — waiting for them to reconnect...` : ''}
        </div>

        <div class="pt-1 flex justify-center">
          <button id="mpWaitLeaveBtn" type="button" class="text-xs font-semibold text-slate-400 hover:text-rose-300 transition-colors">
            Leave Match
          </button>
        </div>
      </section>
    </div>
    </div>
  `;
}

function renderMultiplayerRecap() {
  const world = isWorldTheme();
  const tiers = getActiveTiers();
  const dive = state.activeDive;
  const mp = dive?.mpResult;
  const room = state.mp.room;
  if (!mp) return '';

  const { you, opponent } = mp;
  const diff = you.score - opponent.score;
  const outcomeTitle = diff > 0
    ? (world ? 'Victory! You Out-Flew Your Rival' : 'Victory! You Out-Dove Your Rival')
    : diff < 0
      ? `${escapeHtml(opponent.name)} Takes the ${world ? 'Flight' : 'Dive'}`
      : 'Dead Heat Tie!';
  const outcomeTone = diff > 0
    ? 'from-emerald-400 via-sky-300 to-amber-300'
    : diff < 0
      ? (world ? 'from-rose-300 via-amber-300 to-orange-300' : 'from-rose-300 via-fuchsia-300 to-indigo-300')
      : (world ? 'from-sky-300 via-teal-200 to-amber-300' : 'from-sky-300 via-teal-200 to-indigo-300');
  const marginText = diff === 0
    ? `Tied at ${you.score} pts (${you.meters.toLocaleString()}m)`
    : `${diff > 0 ? '+' : ''}${diff} pts · ${you.meters >= opponent.meters ? '+' : ''}${(you.meters - opponent.meters).toLocaleString()}m difference`;

  const youVoted = Boolean(room?.you?.wantsRematch);
  const oppVoted = Boolean(room?.opponent?.wantsRematch);
  const rematchLabel = youVoted
    ? `Waiting for ${escapeHtml(opponent.name)} (1/2)...`
    : oppVoted
      ? `Accept Rematch (${escapeHtml(opponent.name)} ready!)`
      : 'Play Rematch';

  const renderPlayerCard = (p, isYou) => {
    const rank = getActiveRankInfo(p.score);
    const strip = p.results.map(r => `<span class="w-7 h-7 rounded-lg border flex items-center justify-center ${tiers[r?.pts || 0].css}">${getTierIcon(r?.pts || 0, 'w-3.5 h-3.5')}</span>`).join('');
    const isWinner = (isYou && diff > 0) || (!isYou && diff < 0);
    return `
      <div class="rounded-2xl p-4 bg-slate-900/80 border ${isWinner ? 'border-amber-400/60 ring-1 ring-amber-400/30' : isYou ? 'border-sky-400/35' : (world ? 'border-amber-400/30' : 'border-fuchsia-400/30')} text-left space-y-2.5 min-w-0">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-mono-num font-bold uppercase tracking-wider ${isYou ? 'text-sky-300' : (world ? 'text-amber-300' : 'text-fuchsia-300')}">${isYou ? 'You' : 'Opponent'}</span>
          ${isWinner ? '<span class="text-[10px] font-mono-num font-extrabold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/40">WINNER</span>' : ''}
        </div>
        <div class="font-display text-lg font-extrabold text-white truncate">${escapeHtml(p.name)}</div>
        <div class="flex items-baseline gap-2">
          <span class="font-mono-num text-2xl sm:text-3xl font-extrabold text-white">${p.score}</span>
          <span class="text-xs text-slate-400">/ 700 pts</span>
          <span class="text-slate-600">·</span>
          <span class="font-mono-num text-sm font-bold text-sky-300">${p.meters.toLocaleString()}m</span>
        </div>
        <div class="text-xs font-semibold" style="color:${rank.color}">${rank.rank}</div>
        <div class="flex items-center gap-1 flex-wrap pt-0.5">${strip}</div>
        ${p.caughtFish ? `
          <div class="mt-2 pt-2 border-t border-slate-800 flex items-center gap-2.5">
            <span class="w-9 h-9 rounded-xl bg-slate-950/90 border border-slate-700/70 flex items-center justify-center p-1 shrink-0">${getActiveCatchSVG(p.caughtFish, 'w-7 h-7')}</span>
            <div class="min-w-0">
              <div class="text-[10px] font-mono-num uppercase tracking-wider" style="color:${p.caughtFish.color}">${p.caughtFish.rarity} ${world ? 'Souvenir' : 'Catch'}</div>
              <div class="text-xs font-bold text-white truncate">${p.caughtFish.name}</div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  };

  return `
    <div class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-area py-1 pb-6">
    <div class="max-w-3xl w-full min-w-0 mx-auto space-y-4 sm:space-y-5">
      <div class="h-24 sm:h-44 flex items-start justify-center pt-1 pointer-events-none">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/70 backdrop-blur-md border border-sky-400/35 shadow-lg">
          <span class="w-2 h-2 rounded-full bg-amber-300 animate-pulse"></span>
          <span id="liveZoneBadge" class="font-mono-num text-[11px] font-bold tracking-wider uppercase text-amber-200">${dive.caughtFish ? `${world ? 'SOUVENIR' : 'CAUGHT'}: ${dive.caughtFish.rarity.toUpperCase()}!` : '1V1 COMPLETE'}</span>
        </div>
      </div>

      <section class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-7 text-center border border-sky-400/35 shadow-[0_24px_70px_rgba(2,6,23,0.82)] space-y-4 sm:space-y-5 min-w-0">
        <div class="min-w-0">
          <div class="text-[11px] sm:text-xs uppercase tracking-widest text-slate-400 font-semibold break-words">${escapeHtml(dive.subtitle)}</div>
          <h1 class="font-display text-xl sm:text-3xl font-extrabold bg-gradient-to-r ${outcomeTone} bg-clip-text text-transparent mt-1.5 leading-tight break-words">
            ${outcomeTitle}
          </h1>
          <div class="text-xs sm:text-sm font-mono-num text-slate-300 mt-1">${marginText}</div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          ${renderPlayerCard(you, true)}
          ${renderPlayerCard(opponent, false)}
        </div>

        <div class="flex flex-col sm:flex-row justify-center gap-2.5 pt-1">
          <button id="mpRematchBtn" type="button" ${youVoted ? 'disabled' : ''} class="btn-neon px-6 py-3 rounded-xl font-display font-extrabold text-sm text-white disabled:opacity-60">
            ${rematchLabel}
          </button>
          <button id="mpCopyShareBtn" type="button" class="px-5 py-3 rounded-xl font-bold text-sm bg-slate-800/85 hover:bg-slate-700 text-white border border-slate-600/50 transition-colors">
            Copy Comparison
          </button>
          <button id="mpLeaveMatchBtn" type="button" class="px-5 py-3 rounded-xl font-semibold text-sm bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-colors">
            Leave Lobby
          </button>
        </div>
      </section>

      <section class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-6 min-w-0">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4">
          <h2 class="text-base font-bold text-white">Round-by-Round Answer Comparison</h2>
          <span class="text-xs text-slate-400">Tap any round to see all accepted answers</span>
        </div>

        <div class="space-y-2.5 min-w-0">
          ${dive.prompts.map((promptObj, idx) => {
            const yr = you.results[idx] || { pts: 0, matched: false };
            const or = opponent.results[idx] || { pts: 0, matched: false };
            const yTier = tiers[yr.pts || 0];
            const oTier = tiers[or.pts || 0];
            const isExpanded = state.expandedPromptIdx === idx;
            return `
              <div class="rounded-2xl bg-slate-900/65 border border-slate-800 overflow-hidden min-w-0">
                <button data-expand-idx="${idx}" type="button" class="expand-round-btn w-full min-w-0 px-3.5 sm:px-4 py-3 sm:py-3.5 text-left hover:bg-slate-800/40 transition-colors space-y-2.5">
                  <div class="flex items-center justify-between gap-2 min-w-0">
                    <div class="text-xs text-slate-400 font-semibold truncate min-w-0 flex-1">${idx + 1}. ${escapeHtml(promptObj.prompt)}</div>
                    <svg class="w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                    <div class="rounded-xl px-3 py-2 bg-slate-950/75 border ${yr.pts > or.pts ? 'border-emerald-400/45' : 'border-slate-800'} flex items-center justify-between gap-2 min-w-0">
                      <div class="min-w-0 flex-1">
                        <div class="text-[10px] uppercase tracking-wider text-sky-300 font-bold truncate">${escapeHtml(you.name)}</div>
                        <div class="text-sm font-bold text-white truncate">${yr.matched ? escapeHtml(yr.canonical) : (yr.userInput ? `Miss ("${escapeHtml(yr.userInput)}")` : 'Skipped / Timeout')}</div>
                      </div>
                      <span class="px-2 py-0.5 rounded-lg text-xs font-bold border inline-flex items-center gap-1 shrink-0 ${yTier.css}">${getTierIcon(yr.pts, 'w-3.5 h-3.5')} ${yr.pts}</span>
                    </div>
                    <div class="rounded-xl px-3 py-2 bg-slate-950/75 border ${or.pts > yr.pts ? 'border-emerald-400/45' : 'border-slate-800'} flex items-center justify-between gap-2 min-w-0">
                      <div class="min-w-0 flex-1">
                        <div class="text-[10px] uppercase tracking-wider ${world ? 'text-amber-300' : 'text-fuchsia-300'} font-bold truncate">${escapeHtml(opponent.name)}</div>
                        <div class="text-sm font-bold text-white truncate">${or.matched ? escapeHtml(or.canonical) : (or.userInput ? `Miss ("${escapeHtml(or.userInput)}")` : 'Skipped / Timeout')}</div>
                      </div>
                      <span class="px-2 py-0.5 rounded-lg text-xs font-bold border inline-flex items-center gap-1 shrink-0 ${oTier.css}">${getTierIcon(or.pts, 'w-3.5 h-3.5')} ${or.pts}</span>
                    </div>
                  </div>
                </button>
                ${isExpanded ? renderAnswerExplorer(promptObj, yr.canonical, or.canonical || '') : ''}
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
    </div>
  `;
}

function escapeHtml(str) {
  return (str || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function render() {
  updateNavStyles();
  if (typeof SoundFX !== 'undefined' && SoundFX.syncIdleMusic) {
    SoundFX.syncIdleMusic();
  }
  const root = document.getElementById('appRoot');

  if (state.phase === 'playing') {
    root.innerHTML = renderPlaying();
    attachPlayingListeners();
  } else if (state.phase === 'round_reveal') {
    root.innerHTML = renderRoundReveal();
    attachRevealListeners();
  } else if (state.phase === 'mp_waiting') {
    root.innerHTML = renderMultiplayerWaiting();
    document.getElementById('mpWaitLeaveBtn')?.addEventListener('click', () => leaveMultiplayerLobby());
  } else if (state.phase === 'mp_recap') {
    root.innerHTML = renderMultiplayerRecap();
    document.getElementById('mpRematchBtn')?.addEventListener('click', requestMultiplayerRematch);
    document.getElementById('mpCopyShareBtn')?.addEventListener('click', () => {
      copyTextToClipboard(buildMultiplayerShareText(state.activeDive));
    });
    document.getElementById('mpLeaveMatchBtn')?.addEventListener('click', () => leaveMultiplayerLobby());
    attachExpandRoundListeners();
  } else if (state.phase === 'recap') {
    root.innerHTML = renderRecap();
    attachRecapListeners();
  } else {
    // Home views per tab
    if (state.view === 'daily') {
      root.innerHTML = renderHomeDaily();
      document.getElementById('throwTodaysPlaneBtn')?.addEventListener('click', triggerWorldSkyPan);
      document.querySelectorAll('.world-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => enterView(btn.dataset.worldMode));
      });
      document.querySelectorAll('.xmas-ornament').forEach(orn => {
        orn.addEventListener('click', () => {
          orn.classList.remove('is-jingling');
          void orn.offsetWidth;
          orn.classList.add('is-jingling');
          if (typeof SoundFX !== 'undefined') SoundFX.tick();
        });
      });
      document.getElementById('startDailyBtn')?.addEventListener('click', () => startDailyDive(0));
      document.getElementById('quickUnlimitedBtn')?.addEventListener('click', () => {
        state.view = 'unlimited';
        startUnlimitedDive();
      });
    } else if (state.view === 'unlimited') {
      root.innerHTML = renderUnlimitedView();
      document.getElementById('launchUnlimitedBtn')?.addEventListener('click', startUnlimitedDive);
    } else if (state.view === 'packs') {
      root.innerHTML = renderPacksView();
      document.querySelectorAll('.pack-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.packFilter = btn.dataset.packFilter;
          render();
        });
      });
      document.querySelectorAll('.pack-start-btn').forEach(btn => {
        btn.addEventListener('click', () => startPackDive(btn.dataset.pack));
      });
    } else if (state.view === 'multiplayer') {
      root.innerHTML = renderMultiplayerView();
      document.getElementById('mpCreateBtn')?.addEventListener('click', () => {
        const name = document.getElementById('mpNameInput')?.value || '';
        const packId = document.getElementById('mpPackSelect')?.value || 'all';
        createMultiplayerLobby(name, packId);
      });
      document.getElementById('mpJoinForm')?.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('mpNameInput')?.value || '';
        const code = document.getElementById('mpCodeInput')?.value || '';
        joinMultiplayerLobby(code, name);
      });
      document.getElementById('mpCodeInput')?.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
      });
      document.getElementById('mpCopyCodeBtn')?.addEventListener('click', () => {
        if (state.mp.room?.code) {
          copyTextToClipboard(state.mp.room.code, `Lobby code ${state.mp.room.code} copied!`);
        }
      });
      document.getElementById('mpLobbyPackSelect')?.addEventListener('change', e => {
        updateMultiplayerPack(e.target.value);
      });
      document.getElementById('mpStartMatchBtn')?.addEventListener('click', startMultiplayerMatch);
      document.getElementById('mpLeaveBtn')?.addEventListener('click', () => leaveMultiplayerLobby());
    } else if (state.view === 'archive') {
      root.innerHTML = renderArchiveView();
      document.querySelectorAll('.archive-start-btn').forEach(btn => {
        btn.addEventListener('click', () => startDailyDive(Number(btn.dataset.archiveIdx)));
      });
    }
  }
}

function attachPlayingListeners() {
  if (state.pendingConfirmation) {
    document.querySelectorAll('.confirm-suggest-btn').forEach(btn => {
      btn.addEventListener('click', () => confirmSuggestedAnswer(Number(btn.dataset.confirmIdx)));
    });
    document.getElementById('retypeAnswerBtn')?.addEventListener('click', rejectSuggestionAndRetype);
    document.getElementById('declineSuggestionBtn')?.addEventListener('click', () => {
      const pc = state.pendingConfirmation;
      finalizeRoundResult(null, pc ? pc.userInput : '', pc ? pc.timedOut : false);
    });
    return;
  }

  const input = document.getElementById('guessInput');
  if (input) {
    if (window.innerWidth >= 640) {
      input.focus();
    }
    input.addEventListener('focus', () => {
      if (window.innerWidth < 640) {
        setTimeout(() => {
          const card = document.getElementById('promptCard');
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 180);
      }
    });
  }
  document.getElementById('guessForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const val = input ? input.value : '';
    submitGuess(val, false);
  });
  input?.addEventListener('input', () => {
    input.classList.remove('input-wrong');
    document.getElementById('promptCard')?.classList.remove('fail-shake');
    document.getElementById('wrongFeedback')?.classList.add('hidden');
  });
  document.getElementById('skipPromptBtn')?.addEventListener('click', () => {
    submitGuess('', false, true);
  });
  document.getElementById('quitDiveBtn')?.addEventListener('click', () => {
    if (state.activeDive?.mode === 'multiplayer') {
      leaveMultiplayerLobby();
      return;
    }
    enterView(state.view);
  });
}

function attachExpandRoundListeners() {
  document.querySelectorAll('.expand-round-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expandIdx);
      state.expandedPromptIdx = state.expandedPromptIdx === idx ? null : idx;
      render();
    });
  });
}

function attachRevealListeners() {
  document.getElementById('nextPromptBtn')?.addEventListener('click', advanceAfterReveal);
}

function attachRecapListeners() {
  document.getElementById('inspectSouvenirBtn')?.addEventListener('click', () => {
    const dive = state.activeDive;
    if (dive && dive.caughtFish) {
      const totalMeters = getResultsMeters(dive.results);
      openSouvenirRevealModal(dive.caughtFish, { isNew: false, meters: totalMeters });
    }
  });
  document.getElementById('copyShareBtn')?.addEventListener('click', () => {
    copyTextToClipboard(buildShareText(state.activeDive));
  });
  document.getElementById('recapUnlimitedBtn')?.addEventListener('click', () => {
    state.view = 'unlimited';
    startUnlimitedDive();
  });
  document.getElementById('recapPacksBtn')?.addEventListener('click', () => enterView('packs'));
  attachExpandRoundListeners();
}

// =========================================================================
// Modals: Souvenir Reveal, How to Play, Stats, Settings
// =========================================================================
function openSouvenirRevealModal(caught, opts = {}) {
  if (!caught) return;
  const world = isWorldTheme();
  const themeStats = getThemeStats();
  const catalog = getActiveCatchCatalog();
  const collectedTotal = Object.keys(themeStats.caughtSpecies || {}).length;
  const countOwned = (themeStats.caughtSpecies || {})[caught.id] || 1;
  const isNew = Boolean(opts.isNew);
  const meters = typeof opts.meters === 'number' ? opts.meters : state.targetDepthMeters;
  const isHighTier = caught.rarity === 'Legendary' || caught.rarity === 'Mythic' || caught.rarity === 'Epic';
  const accent = caught.color || '#fde047';

  const sparkles = [
    { top: '12%', left: '16%', delay: '0s', char: '✦', size: 'text-base' },
    { top: '18%', left: '82%', delay: '0.35s', char: '★', size: 'text-sm' },
    { top: '34%', left: '10%', delay: '0.7s', char: '✧', size: 'text-xs' },
    { top: '30%', left: '88%', delay: '0.2s', char: '✦', size: 'text-lg' },
    { top: '62%', left: '14%', delay: '0.5s', char: '★', size: 'text-sm' },
    { top: '66%', left: '84%', delay: '0.85s', char: '✧', size: 'text-base' },
    { top: '78%', left: '24%', delay: '0.15s', char: '✦', size: 'text-xs' },
    { top: '76%', left: '74%', delay: '0.6s', char: '★', size: 'text-sm' }
  ];

  openModal(`
    <div class="relative text-center pt-1 pb-2 overflow-hidden">
      <!-- Top Eyebrow & Discovery Badge -->
      <div class="flex items-center justify-center gap-2 flex-wrap">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-num font-bold uppercase tracking-widest border bg-slate-900/90 text-amber-200 border-amber-300/40 shadow">
          <span class="w-1.5 h-1.5 rounded-full animate-pulse" style="background:${accent}"></span>
          ${world ? 'Souvenir Discovered!' : 'Deep-Sea Catch!'}
        </span>
        ${isNew ? `
          <span class="px-2.5 py-1 rounded-full text-[10px] font-mono-num font-extrabold uppercase tracking-wider bg-emerald-400/20 text-emerald-200 border border-emerald-300/50 shadow">
            New Discovery!
          </span>
        ` : ''}
      </div>

      <!-- Hero Showcase Stage with Rays, Rings & Sparkles -->
      <div class="relative mx-auto mt-2 w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center">
        <!-- Soft radial glow -->
        <div class="absolute inset-3 rounded-full blur-2xl opacity-55 pointer-events-none" style="background: radial-gradient(circle, ${accent} 0%, transparent 70%)"></div>

        <!-- Rotating conic light rays -->
        <div class="souvenir-rays absolute left-1/2 top-1/2 w-44 h-44 sm:w-48 sm:h-48 rounded-full pointer-events-none opacity-45"
          style="background: repeating-conic-gradient(from 0deg, ${accent}33 0deg 14deg, transparent 14deg 36deg); -webkit-mask-image: radial-gradient(circle, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 70%); mask-image: radial-gradient(circle, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 70%);"></div>

        <!-- Expanding halo rings -->
        <div class="souvenir-ring absolute left-1/2 top-1/2 w-28 h-28 rounded-full border-2 pointer-events-none" style="border-color:${accent}88"></div>
        <div class="souvenir-ring absolute left-1/2 top-1/2 w-28 h-28 rounded-full border pointer-events-none" style="border-color:#fde04788; animation-delay: 0.85s;"></div>

        <!-- Floating sparkles -->
        ${sparkles.map(sp => `
          <span class="souvenir-sparkle absolute pointer-events-none select-none font-bold ${sp.size}"
            style="top:${sp.top}; left:${sp.left}; color:${accent}; animation-delay:${sp.delay}; text-shadow: 0 0 10px ${accent};">${sp.char}</span>
        `).join('')}

        <!-- Center circular pedestal + big SVG illustration -->
        <div class="souvenir-pop relative z-10 w-32 h-32 rounded-full bg-slate-950/85 border-2 flex items-center justify-center p-3 shadow-2xl"
          style="border-color:${accent}99; box-shadow: 0 0 42px ${accent}55, inset 0 0 28px ${accent}22;">
          <div class="souvenir-float flex items-center justify-center">
            ${getActiveCatchSVG(caught, 'w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_10px_18px_rgba(2,6,23,0.75)]')}
          </div>
        </div>
      </div>

      <!-- Rarity & Name -->
      <div class="mt-2 flex items-center justify-center gap-2">
        <span class="text-xs font-mono-num font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border ${RARITY_STYLES[caught.rarity] || ''}">
          ${caught.rarity} ${world ? 'Souvenir' : 'Catch'}
        </span>
      </div>

      <h2 class="mt-1.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight ${
        isHighTier ? 'holo-text bg-gradient-to-r from-amber-200 via-white to-sky-300 bg-clip-text text-transparent' : 'text-white'
      }">
        ${caught.name}
      </h2>

      <p class="mt-1 text-xs sm:text-sm text-slate-300 max-w-sm mx-auto leading-snug">
        ${caught.desc}
      </p>

      <!-- Distance & Collection Stats -->
      <div class="mt-3 grid grid-cols-3 gap-2 max-w-sm mx-auto text-center">
        <div class="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
          <div class="font-mono-num text-sm font-bold text-sky-300">${meters.toLocaleString()}m</div>
          <div class="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">${world ? 'Flight' : 'Depth'}</div>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
          <div class="font-mono-num text-sm font-bold text-amber-300">${collectedTotal} / ${catalog.length}</div>
          <div class="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">${world ? 'Wonders' : 'Species'}</div>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
          <div class="font-mono-num text-sm font-bold text-emerald-300">×${countOwned}</div>
          <div class="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">Found</div>
        </div>
      </div>

      <button id="souvenirCollectBtn" type="button" class="mt-3.5 w-full py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base btn-neon text-slate-950 tracking-wide">
        ${world ? 'Claim Souvenir & View Scorecard' : 'Keep Catch & View Scorecard'}
      </button>
    </div>
  `);

  document.getElementById('souvenirCollectBtn')?.addEventListener('click', closeModal);
  if (typeof triggerSouvenirEffect === 'function') {
    triggerSouvenirEffect(caught);
  }
  if (typeof SoundFX !== 'undefined' && typeof SoundFX.souvenir === 'function') {
    SoundFX.souvenir(caught.rarity);
  }
}

function getHowToConfig(world) {
  if (world) {
    return {
      title: 'How to Play ATLASION',
      badge: state.settings.timed ? '7 Prompts · 25s Each' : '7 Prompts · Relaxed Mode',
      accentText: 'text-amber-300',
      accentBorder: 'border-amber-400/30',
      accentBg: 'bg-amber-500/10',
      hook: 'Answer Grade 1–12 trivia prompts—<strong>think rare</strong> to fly your paper plane farther!',
      steps: [
        { num: '1', title: 'Read Clue', sub: 'K–12 world trivia' },
        { num: '2', title: 'Think Rare', sub: 'Skip Grade 1 picks' },
        { num: '3', title: 'Soar Far', sub: 'Reach World Wonders' }
      ],
      samplePrompt: '"Periodic Table Element"',
      samples: [
        { label: 'Oxygen', pts: 10, reaction: 'Grade 1 classic — glides just down the block!' },
        { label: 'Einsteinium', pts: 15, reaction: 'Trap! Everyone guesses the "smart" element!' },
        { label: 'Bismuth', pts: 100, reaction: 'Valedictorian — rockets across continents!' }
      ],
      tierHints: {
        100: 'Olympiad gem',
        85: 'AP / honors pick',
        60: 'Smart deep cut',
        30: 'Solid classroom pick',
        15: 'Trap! Everyone tries it',
        10: 'Obvious everyday pick'
      },
      tip: 'Typos &amp; alternate names count automatically. Switch between Atlasion &amp; Vinylion anytime via the top-left icon!',
      cta: 'Ready to Fly!'
    };
  }
  return {
    title: 'How to Play VINYLION',
    badge: state.settings.timed ? '7 Prompts · 25s Each' : '7 Prompts · Relaxed Mode',
    accentText: 'text-sky-300',
    accentBorder: 'border-sky-400/30',
    accentBg: 'bg-sky-500/10',
    hook: 'Name a song, artist, album, or music term—<strong>skip the obvious hit</strong> to dive deeper!',
    steps: [
      { num: '1', title: 'Read Prompt', sub: 'Any music category' },
      { num: '2', title: 'Go Obscure', sub: 'Skip radio hits' },
      { num: '3', title: 'Dive Deep', sub: 'Catch rare sea life' }
    ],
    samplePrompt: '"80s Pop Icon"',
    samples: [
      { label: 'Madonna', pts: 10, reaction: 'Mainstream hit — barely leaves the surface!' },
      { label: 'Rick Astley', pts: 15, reaction: 'Trap! Everyone tries the sneaky meme pick!' },
      { label: 'Talk Talk', pts: 100, reaction: 'Hidden gem — plunges straight into the abyss!' }
    ],
    tierHints: {
      100: 'Rarest hidden gem',
      85: 'True crate-digger',
      60: 'Cool deep cut',
      30: 'Well-known favorite',
      15: 'Trap! Everyone tries it',
      10: 'Obvious radio hit'
    },
    tip: 'Typos &amp; alternate titles count automatically. Tap any prompt after your dive to explore all answers!',
    cta: 'Let\'s Dive!'
  };
}

function openHowToModal() {
  const world = isWorldTheme();
  const cfg = getHowToConfig(world);
  const tiers = getActiveTiers();
  const tierOrder = [100, 85, 60, 30, 15, 10];
  let selectedSampleIdx = 0;

  const renderSampleFeedback = idx => {
    const s = cfg.samples[idx] || cfg.samples[0];
    const t = tiers[s.pts];
    return `
      <div class="howto-pop flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border ${t.css}">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-6 h-6 rounded-lg bg-slate-950/60 flex items-center justify-center shrink-0">
            ${getTierIcon(s.pts, 'w-4 h-4')}
          </span>
          <div class="min-w-0 text-left">
            <div class="text-xs font-extrabold leading-tight truncate">${escapeHtml(t.name)}</div>
            <div class="text-[11px] opacity-90 leading-tight truncate">${escapeHtml(s.reaction)}</div>
          </div>
        </div>
        <div class="font-mono-num text-[11px] font-extrabold shrink-0 text-right leading-tight">
          <div>+${s.pts} pts</div>
          <div>+${t.meters.toLocaleString()}m</div>
        </div>
      </div>
    `;
  };

  openModal(`
    <div class="pr-11">
      <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${cfg.accentBg} border ${cfg.accentBorder} ${cfg.accentText} font-mono-num text-[10px] font-bold uppercase tracking-wider mb-1.5">
        <span>${cfg.badge}</span>
      </div>
      <h2 class="text-xl sm:text-2xl font-extrabold text-white tracking-tight">${cfg.title}</h2>
      <p class="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">${cfg.hook}</p>
    </div>

    <!-- 3-Step Visual Loop -->
    <div class="mt-3.5 grid grid-cols-3 gap-2">
      ${cfg.steps.map(st => `
        <div class="rounded-xl bg-slate-900/75 border border-slate-800/90 px-2.5 py-2 text-center">
          <div class="inline-flex items-center justify-center w-5 h-5 rounded-full ${cfg.accentBg} border ${cfg.accentBorder} ${cfg.accentText} font-mono-num text-[10px] font-extrabold mb-1">${st.num}</div>
          <div class="text-xs font-bold text-white leading-tight">${st.title}</div>
          <div class="text-[10px] text-slate-400 leading-tight mt-0.5">${st.sub}</div>
        </div>
      `).join('')}
    </div>

    <!-- Interactive Quick Example -->
    <div class="mt-3.5 rounded-2xl bg-slate-900/75 border border-slate-800 p-3">
      <div class="flex items-center justify-between gap-2 mb-2">
        <span class="text-[11px] font-bold text-slate-300">Try a Pick · <span class="text-white">${cfg.samplePrompt}</span></span>
        <span class="text-[10px] font-semibold ${cfg.accentText} uppercase tracking-wider">Tap to test</span>
      </div>
      <div id="howtoSampleChips" class="grid grid-cols-3 gap-1.5">
        ${cfg.samples.map((s, idx) => `
          <button type="button" data-sample-idx="${idx}" class="howto-sample-btn px-2 py-1.5 rounded-xl border text-xs font-bold transition-all truncate ${
            idx === selectedSampleIdx
              ? `bg-slate-800 text-white ${cfg.accentBorder} shadow-sm`
              : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
          }">
            ${escapeHtml(s.label)}
          </button>
        `).join('')}
      </div>
      <div id="howtoSampleResult" class="mt-2">
        ${renderSampleFeedback(selectedSampleIdx)}
      </div>
    </div>

    <!-- Scoring Ladder -->
    <div class="mt-3.5">
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Rarity Ladder (Tap to hear chime)</span>
        <span class="text-[10px] text-slate-500 font-mono-num">Max ${getMaxMeters().toLocaleString()}m</span>
      </div>
      <div id="howtoTierGrid" class="grid grid-cols-2 gap-1.5">
        ${tierOrder.map(pts => {
          const t = tiers[pts];
          return `
            <button type="button" data-tier-pts="${pts}" class="howto-tier-btn flex items-center gap-2 px-2.5 py-2 rounded-xl bg-slate-900/75 hover:bg-slate-800/85 border border-slate-800 hover:border-slate-600 text-left transition-all group">
              <span class="w-7 h-7 rounded-lg ${t.css} border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                ${getTierIcon(pts, 'w-4 h-4')}
              </span>
              <div class="min-w-0 flex-1">
                <div class="text-xs font-bold text-white leading-tight truncate">${escapeHtml(t.name)}</div>
                <div class="text-[10px] text-slate-400 leading-tight truncate">${cfg.tierHints[pts]}</div>
              </div>
              <div class="font-mono-num text-[10px] font-bold text-right shrink-0 leading-tight">
                <div class="text-slate-200">${pts}p</div>
                <div class="${cfg.accentText}">+${t.meters.toLocaleString()}m</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>

    <p class="mt-3 text-[11px] text-slate-400 leading-relaxed text-center">
      ${cfg.tip}
    </p>

    <button id="howtoPlayNowBtn" type="button" class="mt-3 w-full py-2.5 rounded-xl font-display font-extrabold text-sm text-slate-950 btn-neon tracking-wide">
      ${cfg.cta}
    </button>
  `);

  document.querySelectorAll('#howtoSampleChips .howto-sample-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.sampleIdx);
      if (!Number.isFinite(idx) || !cfg.samples[idx]) return;
      selectedSampleIdx = idx;
      document.querySelectorAll('#howtoSampleChips .howto-sample-btn').forEach((b, i) => {
        const active = i === idx;
        b.className = `howto-sample-btn px-2 py-1.5 rounded-xl border text-xs font-bold transition-all truncate ${
          active
            ? `bg-slate-800 text-white ${cfg.accentBorder} shadow-sm howto-pop`
            : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
        }`;
      });
      const resultEl = document.getElementById('howtoSampleResult');
      if (resultEl) resultEl.innerHTML = renderSampleFeedback(idx);
      if (typeof SoundFX !== 'undefined' && typeof SoundFX.tier === 'function') {
        SoundFX.tier(cfg.samples[idx].pts);
      }
    });
  });

  document.querySelectorAll('#howtoTierGrid .howto-tier-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pts = Number(btn.dataset.tierPts);
      btn.classList.remove('howto-pop');
      void btn.offsetWidth;
      btn.classList.add('howto-pop');
      if (typeof SoundFX !== 'undefined' && typeof SoundFX.tier === 'function') {
        SoundFX.tier(pts);
      }
    });
  });

  document.getElementById('howtoPlayNowBtn')?.addEventListener('click', () => closeModal());
}

function openStatsModal() {
  const world = isWorldTheme();
  const themeStats = getThemeStats();
  const tiers = getActiveTiers();
  const catalog = getActiveCatchCatalog();
  const avg = themeStats.divesCompleted
    ? Math.round(themeStats.totalPoints / themeStats.divesCompleted)
    : 0;
  const totalAns = Object.values(themeStats.tierCounts).reduce((a, b) => a + b, 0) || 1;
  openModal(`
    <div class="flex items-center justify-between gap-2 flex-wrap pr-11">
      <h2 class="text-xl font-extrabold text-white">${world ? 'Your Flight Stats' : 'Your Diving Stats'}</h2>
      ${state.user?.username ? `<span class="text-xs font-mono-num font-bold px-2.5 py-1 rounded-full bg-slate-900/85 border border-sky-400/30 text-sky-300 max-w-full truncate">@${escapeHtml(state.user.username)}</span>` : ''}
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 text-center">
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold text-sky-300">${themeStats.divesCompleted}</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">${world ? 'Flights' : 'Dives'}</div>
      </div>
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold text-amber-300">${themeStats.streak}</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">Streak</div>
      </div>
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold ${world ? 'text-amber-300' : 'text-fuchsia-300'}">${getBestMeters(themeStats).toLocaleString()}m</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">${world ? 'Farthest' : 'Best Depth'}</div>
      </div>
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold text-teal-300">${avg}</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">Avg Pts</div>
      </div>
    </div>
    <h3 class="text-xs uppercase tracking-wider text-slate-400 font-bold mt-5 mb-2.5">Answer Tier Distribution</h3>
    <div class="space-y-2">
      ${[100, 85, 60, 30, 15, 10, 0].map(pts => {
        const count = themeStats.tierCounts[pts] || 0;
        const width = Math.round((count / totalAns) * 100);
        const t = tiers[pts];
        return `
          <div class="flex items-center gap-2 text-xs">
            <span class="w-28 truncate text-slate-300 inline-flex items-center gap-1.5">${getTierIcon(pts, 'w-3.5 h-3.5')}<span>${t.short}</span></span>
            <div class="flex-1 h-4 bg-slate-900 rounded-md overflow-hidden border border-slate-800">
              <div class="h-full ${t.css}" style="width:${count ? Math.max(6, width) : 0}%"></div>
            </div>
            <span class="w-7 text-right font-mono-num text-slate-400">${count}</span>
          </div>
        `;
      }).join('')}
    </div>
    <div class="mt-5 pt-4 border-t border-slate-800">
      <div class="flex items-center justify-between mb-2.5">
        <h3 class="text-xs uppercase tracking-wider text-slate-400 font-bold">${world ? 'World Wonders &amp; Souvenir Log' : 'Deep-Sea Catch Log'}</h3>
        <span class="text-xs font-mono-num text-sky-300 font-bold">${Object.keys(themeStats.caughtSpecies || {}).length} / ${catalog.length} ${world ? 'Collected' : 'Caught'}</span>
      </div>
      <div class="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-1">
        ${catalog.map(f => {
          const cnt = (themeStats.caughtSpecies || {})[f.id] || 0;
          return `
            <div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
              cnt > 0 ? 'bg-slate-900/85 border-slate-700/80 text-white' : 'bg-slate-950/60 border-slate-800/60 text-slate-500'
            }">
              <span class="w-8 h-8 shrink-0 flex items-center justify-center ${cnt > 0 ? '' : 'opacity-25 brightness-0 invert'}">${getActiveCatchSVG(f, 'w-8 h-8')}</span>
              <div class="min-w-0 flex-1">
                <div class="font-semibold truncate">${cnt > 0 ? f.name : '???'}</div>
                <div class="text-[10px] font-mono-num" style="color:${cnt > 0 ? f.color : '#64748b'}">${f.rarity} · ${f.minM}m+</div>
              </div>
              ${cnt > 0 ? `<span class="font-mono-num text-[10px] text-sky-300">×${cnt}</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `);
}

function switchGameTheme(nextTheme, reopenSettings = false) {
  if (state.settings.theme === nextTheme) return;
  if (state.mp.room) {
    leaveMultiplayerLobby(true);
  }
  clearActiveTimers();
  state.settings.theme = nextTheme;
  if (typeof resetWorldSkyState === 'function') resetWorldSkyState();
  state.packFilter = 'All';
  state.mp.selectedPackId = nextTheme === 'world' ? 'gk-all' : 'all';
  resetDiverAnim();
  savePersisted();
  enterDailyView();
  if (reopenSettings) {
    openSettingsModal();
  }
  const switchBtn = document.getElementById('themeSwitchBtn');
  if (switchBtn && !state.settings.reducedMotion) {
    switchBtn.classList.remove('theme-flipping');
    void switchBtn.offsetWidth;
    switchBtn.classList.add('theme-flipping');
    setTimeout(() => switchBtn.classList.remove('theme-flipping'), 520);
  }
  showToast(
    nextTheme === 'world'
      ? 'Theme switched: General Knowledge · World Flight'
      : 'Theme switched: Music · Ocean Dive',
    'success'
  );
}

function getVolumeMoodLabel(pct) {
  if (pct <= 0) return 'Muted';
  if (pct <= 25) return 'Whisper';
  if (pct <= 55) return 'Cozy';
  if (pct <= 85) return 'Festive';
  return 'Jingle Max!';
}

function syncIdleMusicTrackModalUI(activeTrackId) {
  const grid = document.getElementById('idleMusicTrackGrid');
  if (!grid) return;
  const world = isWorldTheme();
  const activeCls = world
    ? ['bg-amber-500/15', 'border-amber-400/70', 'text-white', 'shadow-sm', 'shadow-amber-500/10']
    : ['bg-sky-500/15', 'border-sky-400/70', 'text-white', 'shadow-sm', 'shadow-sky-500/10'];
  const inactiveCls = ['bg-slate-950/60', 'border-slate-800', 'text-slate-400', 'hover:border-slate-600', 'hover:text-white'];
  grid.querySelectorAll('.idle-track-btn').forEach(btn => {
    const isActive = btn.dataset.idleTrack === activeTrackId;
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.classList.remove(...activeCls, ...inactiveCls);
    btn.classList.add(...(isActive ? activeCls : inactiveCls));
    const dot = btn.querySelector('.idle-track-dot');
    if (dot) {
      dot.className = `idle-track-dot w-1.5 h-1.5 rounded-full shrink-0 ${
        isActive ? (world ? 'bg-amber-400' : 'bg-sky-400') : 'bg-slate-700'
      }`;
    }
  });
}

window.addEventListener('vinylion:idle-track-change', e => {
  if (e?.detail?.id) syncIdleMusicTrackModalUI(e.detail.id);
});

function openSettingsModal() {
  const world = isWorldTheme();
  const idleOn = state.settings.idleMusic !== false;
  const autoCycleOn = state.settings.idleMusicAutoCycle !== false;
  const tracks = typeof SoundFX !== 'undefined' && SoundFX.getIdleTracks
    ? SoundFX.getIdleTracks()
    : [{ id: 'jingle_bells', title: 'Jingle Bells', shortTitle: 'Jingle Bells' }];
  const currentTrackId = (typeof SoundFX !== 'undefined' && SoundFX.getCurrentIdleTrack)
    ? SoundFX.getCurrentIdleTrack().id
    : (state.settings.idleMusicTrack || 'jingle_bells');
  const volPct = Math.round((Number.isFinite(Number(state.settings.idleMusicVolume)) ? Number(state.settings.idleMusicVolume) : 0.75) * 100);
  const eqHeights = [34, 52, 42, 68, 50, 82, 60, 92, 70, 98, 66, 86, 56, 74, 48, 62];
  const eqBarsHtml = eqHeights.map((hPct, i) => {
    const threshold = Math.round(((i + 0.5) / eqHeights.length) * 100);
    const lit = volPct >= threshold && volPct > 0;
    const dancing = lit && idleOn && state.settings.sound;
    const litGrad = world
      ? 'linear-gradient(to top, #0ea5e9, #2dd4bf 55%, #fbbf24)'
      : 'linear-gradient(to top, #38bdf8, #818cf8 55%, #f472b6)';
    return `<span class="vol-eq-bar flex-1 rounded-full ${lit ? 'is-lit' : ''} ${dancing ? 'is-dancing' : ''}" data-threshold="${threshold}" style="height:${hPct}%; animation-delay:${(i * 0.08).toFixed(2)}s; ${lit ? `background:${litGrad}; box-shadow: 0 0 8px ${world ? 'rgba(251,191,36,0.35)' : 'rgba(129,140,248,0.4)'};` : 'background:rgba(51,65,85,0.65);'}"></span>`;
  }).join('');
  const trackButtonsHtml = tracks.map(t => {
    const isActive = t.id === currentTrackId;
    const activeCls = world
      ? 'bg-amber-500/15 border-amber-400/70 text-white shadow-sm shadow-amber-500/10'
      : 'bg-sky-500/15 border-sky-400/70 text-white shadow-sm shadow-sky-500/10';
    const inactiveCls = 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white';
    return `
      <button type="button" data-idle-track="${t.id}" title="${escapeHtml(t.title)}" aria-pressed="${isActive ? 'true' : 'false'}" class="idle-track-btn flex items-center gap-2 px-2.5 py-2 rounded-lg border text-left text-xs font-semibold transition-all ${isActive ? activeCls : inactiveCls}">
        <span class="idle-track-dot w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? (world ? 'bg-amber-400' : 'bg-sky-400') : 'bg-slate-700'}"></span>
        <span class="truncate">${escapeHtml(t.shortTitle)}</span>
      </button>
    `;
  }).join('');
  openModal(`
    <h2 class="text-xl font-extrabold text-white pr-11">Settings</h2>
    <div class="mt-4 space-y-3">
      <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-sm font-bold text-white">${state.user?.authUserId ? 'Google Account' : 'Google Account &amp; Sync'}</div>
          <div class="text-xs text-slate-400 truncate">
            ${state.user?.authUserId
              ? (state.user?.username
                  ? `Signed in as <span class="text-sky-300 font-semibold">@${escapeHtml(state.user.username)}</span>${state.user.email ? ` · ${escapeHtml(state.user.email)}` : ''}`
                  : `Signed in${state.user.email ? ` (${escapeHtml(state.user.email)})` : ''} · Pick a username`)
              : 'Not signed in — progress saved locally only'}
          </div>
        </div>
        <button id="settingsAccountBtn" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold ${state.user?.authUserId ? 'bg-slate-800 hover:bg-slate-700 text-sky-200 border border-sky-400/30' : 'bg-white hover:bg-slate-100 text-slate-900'} transition-colors shrink-0">
          ${state.user?.authUserId ? (state.user?.username ? 'Account' : 'Set Username') : 'Sign in'}
        </button>
      </div>
      <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <div class="text-sm font-bold text-white">Theme</div>
          <span class="text-[11px] text-slate-400">Also switchable via top icon</span>
        </div>
        <div class="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Theme">
          <button data-theme-choice="music" type="button" class="theme-choice-btn flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
            !world
              ? 'bg-sky-500/15 border-sky-400/70 text-white shadow-sm shadow-sky-500/15'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
          }">
            <span class="w-7 h-7 rounded-full bg-slate-950 border border-sky-400/50 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none">
                <circle cx="12" cy="12" r="9" stroke="#38bdf8" stroke-width="1.8" />
                <circle cx="12" cy="12" r="3" fill="#f472b6" />
              </svg>
            </span>
            <div class="min-w-0">
              <div class="text-xs font-extrabold tracking-tight truncate">VINYLION</div>
              <div class="text-[10px] text-slate-400 truncate">Music Dive</div>
            </div>
          </button>
          <button data-theme-choice="world" type="button" class="theme-choice-btn flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
            world
              ? 'bg-amber-500/15 border-amber-400/70 text-white shadow-sm shadow-amber-500/15'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
          }">
            <span class="w-7 h-7 rounded-lg bg-slate-950 border border-amber-400/50 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none">
                <path d="M3 13L21 5L16 19L11.5 14.5L3 13Z" fill="#f8fafc" stroke="#f59e0b" stroke-width="1.6" stroke-linejoin="round"/>
              </svg>
            </span>
            <div class="min-w-0">
              <div class="text-xs font-extrabold tracking-tight truncate">ATLASION</div>
              <div class="text-[10px] text-slate-400 truncate">World Flight</div>
            </div>
          </button>
        </div>
      </div>

      <label class="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer">
        <div>
          <div class="text-sm font-bold text-white">25-Second Timer</div>
          <div class="text-xs text-slate-400">${world ? 'Turn off for relaxed, untimed study flight' : 'Turn off for relaxed, untimed crate digging'}</div>
        </div>
        <input id="settingTimed" type="checkbox" ${state.settings.timed ? 'checked' : ''} class="w-5 h-5 accent-sky-400 rounded cursor-pointer" />
      </label>
      <label class="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer">
        <div>
          <div class="text-sm font-bold text-white">Synth Sound Effects</div>
          <div class="text-xs text-slate-400">Chimes &amp; rarity chords</div>
        </div>
        <input id="settingSound" type="checkbox" ${state.settings.sound ? 'checked' : ''} class="w-5 h-5 accent-sky-400 rounded cursor-pointer" />
      </label>
      <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
        <label class="flex items-center justify-between cursor-pointer">
          <div>
            <div class="text-sm font-bold text-white">Christmas Background Music</div>
            <div class="text-xs text-slate-400">Classic carols while diving, flying &amp; minimized</div>
          </div>
          <input id="settingIdleMusic" type="checkbox" ${idleOn ? 'checked' : ''} class="w-5 h-5 accent-sky-400 rounded cursor-pointer" />
        </label>
        <div id="idleMusicVolumeRow" class="pt-3 border-t border-slate-800/80 space-y-2.5 transition-opacity ${idleOn ? '' : 'opacity-45 pointer-events-none'}">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <button id="idleMusicMuteQuickBtn" type="button" title="Quick Mute / Unmute Music" class="w-7 h-7 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 flex items-center justify-center text-sky-300 transition-transform active:scale-90">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z"/>
                </svg>
              </button>
              <span class="text-xs font-semibold text-slate-300">Music Box Level</span>
            </div>
            <div class="flex items-center gap-1.5">
              <span id="idleMusicMoodBadge" class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${world ? 'bg-amber-500/15 text-amber-300 border border-amber-400/30' : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'}">${getVolumeMoodLabel(volPct)}</span>
              <span id="idleMusicVolumeLabel" class="font-mono-num text-xs font-bold text-white w-9 text-right">${volPct}%</span>
            </div>
          </div>
          <div id="idleMusicVolumeTrack" role="slider" tabindex="${idleOn ? '0' : '-1'}" aria-label="Music Volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${volPct}" class="vol-track relative h-9 px-2.5 rounded-xl bg-slate-950/85 border border-slate-800 flex items-end gap-1 py-1.5 cursor-pointer select-none touch-none focus:outline-none focus:ring-2 ${world ? 'focus:ring-amber-400/50' : 'focus:ring-sky-400/50'}">
            ${eqBarsHtml}
            <div id="idleMusicVolumeKnob" class="vol-knob absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 ${world ? 'border-amber-300 bg-slate-950' : 'border-sky-300 bg-slate-950'} shadow-lg flex items-center justify-center pointer-events-none" style="left: ${volPct}%;">
              <span class="w-2.5 h-2.5 rounded-full ${world ? 'bg-gradient-to-tr from-sky-400 to-amber-400' : 'bg-gradient-to-tr from-sky-400 to-fuchsia-400'}"></span>
            </div>
          </div>
          <div class="pt-2 border-t border-slate-800/70 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-slate-300">Holiday Carols</span>
              <div class="flex items-center gap-1.5">
                <button id="idleMusicAutoCycleBtn" type="button" aria-pressed="${autoCycleOn ? 'true' : 'false'}" title="Automatically cycle through all Christmas carols" class="px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors ${
                  autoCycleOn
                    ? (world ? 'bg-amber-500/15 border-amber-400/50 text-amber-200' : 'bg-sky-500/15 border-sky-400/50 text-sky-200')
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                }">
                  ${autoCycleOn ? 'Auto-Cycle: On' : 'Loop One'}
                </button>
                <button id="idleMusicNextBtn" type="button" title="Skip to next Christmas carol" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 text-[11px] font-bold text-slate-200 transition-transform active:scale-95">
                  <span>Next</span>
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 4l10 8-10 8V4zM19 5v14"/>
                  </svg>
                </button>
              </div>
            </div>
            <div id="idleMusicTrackGrid" class="grid grid-cols-2 gap-1.5" role="group" aria-label="Christmas carol selection">
              ${trackButtonsHtml}
            </div>
          </div>
        </div>
      </div>
      <label class="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer">
        <div>
          <div class="text-sm font-bold text-white">Reduced Motion</div>
          <div class="text-xs text-slate-400">Pause floating particles &amp; spinning animations</div>
        </div>
        <input id="settingMotion" type="checkbox" ${state.settings.reducedMotion ? 'checked' : ''} class="w-5 h-5 accent-sky-400 rounded cursor-pointer" />
      </label>
    </div>
    <div class="mt-5 pt-4 border-t border-slate-800 flex justify-end">
      <button id="resetStatsBtn" type="button" class="text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors">
        Reset Local Progress (${world ? 'World Flight' : 'Music Dive'})
      </button>
    </div>
  `);

  document.querySelectorAll('.theme-choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchGameTheme(btn.dataset.themeChoice, true);
    });
  });

  document.getElementById('settingTimed')?.addEventListener('change', e => {
    state.settings.timed = e.target.checked;
    savePersisted();
    if (state.phase === 'playing') {
      if (state.settings.timed) startRoundTimer();
      else clearTimer();
    }
    render();
  });
  document.getElementById('settingSound')?.addEventListener('change', e => {
    state.settings.sound = e.target.checked;
    savePersisted();
    updateNavStyles();
    if (typeof SoundFX !== 'undefined' && SoundFX.syncIdleMusic) {
      SoundFX.syncIdleMusic();
    }
  });
  let lastNonZeroMusicPct = volPct > 0 ? volPct : 75;
  function applyIdleMusicVolumePct(nextPct, persist = false) {
    const pct = Math.max(0, Math.min(100, Math.round(nextPct / 5) * 5));
    if (pct > 0) lastNonZeroMusicPct = pct;
    const vol = pct / 100;
    state.settings.idleMusicVolume = vol;

    const lbl = document.getElementById('idleMusicVolumeLabel');
    const mood = document.getElementById('idleMusicMoodBadge');
    const knob = document.getElementById('idleMusicVolumeKnob');
    const track = document.getElementById('idleMusicVolumeTrack');
    if (lbl) lbl.textContent = `${pct}%`;
    if (mood) mood.textContent = getVolumeMoodLabel(pct);
    if (knob) knob.style.left = `${pct}%`;
    if (track) {
      track.setAttribute('aria-valuenow', String(pct));
      const bars = track.querySelectorAll('.vol-eq-bar');
      const isActive = state.settings.idleMusic !== false && state.settings.sound;
      const litGrad = world
        ? 'linear-gradient(to top, #0ea5e9, #2dd4bf 55%, #fbbf24)'
        : 'linear-gradient(to top, #38bdf8, #818cf8 55%, #f472b6)';
      bars.forEach(bar => {
        const threshold = Number(bar.dataset.threshold || 0);
        const lit = pct >= threshold && pct > 0;
        bar.classList.toggle('is-lit', lit);
        bar.classList.toggle('is-dancing', lit && isActive);
        bar.style.background = lit ? litGrad : 'rgba(51,65,85,0.65)';
        bar.style.boxShadow = lit ? `0 0 8px ${world ? 'rgba(251,191,36,0.35)' : 'rgba(129,140,248,0.4)'}` : 'none';
      });
    }
    if (typeof SoundFX !== 'undefined' && SoundFX.setIdleMusicVolume) {
      SoundFX.setIdleMusicVolume(vol);
    }
    if (persist) savePersisted();
  }

  document.getElementById('settingIdleMusic')?.addEventListener('change', e => {
    state.settings.idleMusic = e.target.checked;
    savePersisted();
    const volRow = document.getElementById('idleMusicVolumeRow');
    const track = document.getElementById('idleMusicVolumeTrack');
    if (volRow) {
      volRow.classList.toggle('opacity-45', !e.target.checked);
      volRow.classList.toggle('pointer-events-none', !e.target.checked);
    }
    if (track) track.tabIndex = e.target.checked ? 0 : -1;
    if (typeof SoundFX !== 'undefined' && SoundFX.syncIdleMusic) {
      SoundFX.syncIdleMusic();
    }
    applyIdleMusicVolumePct(Math.round((state.settings.idleMusicVolume ?? 0.75) * 100), false);
  });

  document.getElementById('idleMusicMuteQuickBtn')?.addEventListener('click', () => {
    const curPct = Math.round((state.settings.idleMusicVolume ?? 0.75) * 100);
    applyIdleMusicVolumePct(curPct > 0 ? 0 : lastNonZeroMusicPct, true);
  });

  const volTrack = document.getElementById('idleMusicVolumeTrack');
  if (volTrack) {
    const pctFromPointer = clientX => {
      const rect = volTrack.getBoundingClientRect();
      if (!rect.width) return 75;
      return Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    };
    let dragging = false;
    volTrack.addEventListener('pointerdown', e => {
      dragging = true;
      volTrack.classList.add('is-dragging');
      volTrack.setPointerCapture(e.pointerId);
      applyIdleMusicVolumePct(pctFromPointer(e.clientX), false);
    });
    volTrack.addEventListener('pointermove', e => {
      if (!dragging) return;
      applyIdleMusicVolumePct(pctFromPointer(e.clientX), false);
    });
    const endDrag = e => {
      if (!dragging) return;
      dragging = false;
      volTrack.classList.remove('is-dragging');
      if (volTrack.hasPointerCapture(e.pointerId)) {
        volTrack.releasePointerCapture(e.pointerId);
      }
      savePersisted();
    };
    volTrack.addEventListener('pointerup', endDrag);
    volTrack.addEventListener('pointercancel', endDrag);
    volTrack.addEventListener('keydown', e => {
      const curPct = Math.round((state.settings.idleMusicVolume ?? 0.75) * 100);
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        applyIdleMusicVolumePct(curPct + 5, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        applyIdleMusicVolumePct(curPct - 5, true);
      }
    });
  }
  document.querySelectorAll('#idleMusicTrackGrid .idle-track-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const trackId = btn.dataset.idleTrack;
      if (!trackId) return;
      state.settings.idleMusicTrack = trackId;
      if (typeof SoundFX !== 'undefined' && SoundFX.setIdleMusicTrack) {
        SoundFX.setIdleMusicTrack(trackId, true);
      } else {
        syncIdleMusicTrackModalUI(trackId);
      }
      savePersisted();
    });
  });

  document.getElementById('idleMusicNextBtn')?.addEventListener('click', () => {
    if (typeof SoundFX !== 'undefined' && SoundFX.nextIdleMusicTrack) {
      SoundFX.nextIdleMusicTrack();
      savePersisted();
    }
  });

  document.getElementById('idleMusicAutoCycleBtn')?.addEventListener('click', () => {
    const nextCycle = !(state.settings.idleMusicAutoCycle !== false);
    state.settings.idleMusicAutoCycle = nextCycle;
    savePersisted();
    const cycleBtn = document.getElementById('idleMusicAutoCycleBtn');
    if (cycleBtn) {
      cycleBtn.setAttribute('aria-pressed', nextCycle ? 'true' : 'false');
      cycleBtn.textContent = nextCycle ? 'Auto-Cycle: On' : 'Loop One';
      const activeCls = world
        ? ['bg-amber-500/15', 'border-amber-400/50', 'text-amber-200']
        : ['bg-sky-500/15', 'border-sky-400/50', 'text-sky-200'];
      const offCls = ['bg-slate-950/60', 'border-slate-800', 'text-slate-400', 'hover:text-white'];
      cycleBtn.classList.remove(...activeCls, ...offCls);
      cycleBtn.classList.add(...(nextCycle ? activeCls : offCls));
    }
  });

  document.getElementById('settingMotion')?.addEventListener('change', e => {
    state.settings.reducedMotion = e.target.checked;
    savePersisted();
    updateNavStyles();
  });
  document.getElementById('settingsAccountBtn')?.addEventListener('click', () => {
    if (!state.user?.authUserId) {
      if (typeof openSignInModal === 'function') openSignInModal();
      return;
    }
    if (!state.user?.username && typeof openUsernameModal === 'function') {
      openUsernameModal({ required: false, mode: 'create' });
      return;
    }
    if (typeof openAccountModal === 'function') {
      openAccountModal();
    }
  });
  document.getElementById('resetStatsBtn')?.addEventListener('click', () => {
    openResetConfirmModal();
  });
}

function openResetConfirmModal() {
  const world = isWorldTheme();
  openModal(`
    <div class="flex items-start gap-3 pr-11">
      <div class="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0 text-rose-400">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
        </svg>
      </div>
      <div>
        <h2 class="text-lg font-extrabold text-white">Reset Local Progress?</h2>
        <p class="text-sm text-slate-300 mt-1.5 leading-relaxed">
          ${world
            ? 'This will permanently erase your World Flight stats, streak, farthest flight, completed flights, and collected World Wonders souvenirs. This action cannot be undone.'
            : 'This will permanently erase your diving stats, streak, best depth, completed dives, and deep-sea catch log. This action cannot be undone.'}
        </p>
      </div>
    </div>
    <div class="mt-5 pt-4 border-t border-slate-800 flex items-center justify-end gap-2.5">
      <button id="cancelResetBtn" type="button" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-900/80 border border-slate-700/70 hover:text-white hover:bg-slate-800 transition-colors">
        Cancel
      </button>
      <button id="confirmResetBtn" type="button" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 border border-rose-400/40 transition-colors shadow-lg shadow-rose-950/40">
        Yes, Reset Progress
      </button>
    </div>
  `);

  document.getElementById('cancelResetBtn')?.addEventListener('click', () => {
    openSettingsModal();
  });
  document.getElementById('confirmResetBtn')?.addEventListener('click', () => {
    setThemeStats(createEmptyStats());
    setThemeCompleted({});
    savePersisted({ immediate: true });
    closeModal();
    showToast(state.user?.authUserId ? 'Progress reset and synced.' : 'Local stats reset.', 'info');
    if (state.phase === 'recap') {
      state.phase = 'home';
      state.activeDive = null;
      state.worldSkyIntro = state.view === 'daily' && isWorldTheme();
    }
    render();
  });
}

