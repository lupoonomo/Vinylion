// =========================================================================
// Rendering
// =========================================================================
function updateNavStyles() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const active = btn.dataset.nav === state.view;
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
  const pct = Math.min(100, (totalPts / 700) * 100);
  const zone = getRankInfo(totalPts);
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
          <span id="liveZoneBadge" class="font-mono-num text-[9px] sm:text-[10px] font-bold tracking-wider uppercase truncate" style="color:${zone.color}">${displayM < 15 ? 'SURFACE · 0M' : zone.name.toUpperCase()}</span>
        </div>
      </div>
      <div class="relative h-1.5 sm:h-2 rounded-full bg-slate-950/80 border border-slate-700/60 overflow-hidden">
        <div class="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-sky-400 via-teal-400 via-amber-400 to-fuchsia-500" style="width:${Math.max(4, pct)}%"></div>
      </div>
      <div class="flex items-center gap-1 sm:gap-1.5">
        ${Array.from({ length: totalSteps }, (_, i) => {
          const res = state.activeDive?.results[i];
          let cls = 'bg-slate-900/75 border-slate-700/80 text-slate-400';
          let label = i + 1;
          if (res) {
            cls = `${TIERS[res.pts].css} border`;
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
  const today = getDailyArchive(7)[0];
  const completed = state.completedDives[today.id];
  const resetText = formatResetCountdown(getMsUntilLocalMidnight());
  state.targetDepthMeters = completed ? completed.score * 10 : 400;

  return `
    <!-- Open Ocean Window Spacer (35% sky / 65% ocean; keeps boat & fisherman clear of cards) -->
    <div class="h-[calc(35dvh-5.25rem)] sm:h-[calc(35dvh-3.75rem)] min-h-[108px] pointer-events-none"></div>
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start mb-4 sm:mb-6">
      <!-- Hero Card -->
      <section class="lg:col-span-7 glass-panel vinyl-groove-bg rounded-3xl p-4 sm:p-6 pop-in overflow-hidden">
        <div class="inline-flex items-center flex-wrap gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300 font-mono-num text-[11px] font-bold tracking-wider uppercase mb-3">
          <span class="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse"></span>
          <span>Daily Dive #${today.number}</span>
          <span class="text-slate-500">·</span>
          <span>${today.dateLabel}</span>
          <span class="text-slate-500">·</span>
          <span class="text-teal-300">Resets in <span id="dailyResetCountdown">${resetText}</span></span>
        </div>
        <h1 class="font-display text-2xl sm:text-[2.15rem] font-extrabold text-white leading-[1.1]">
          How deep is your <span class="bg-gradient-to-r from-sky-300 via-teal-200 to-fuchsia-400 bg-clip-text text-transparent">music knowledge?</span>
        </h1>
        <p class="mt-2.5 text-slate-300 text-sm leading-relaxed max-w-xl">
          Answer <strong class="text-white">7 music prompts</strong> in 25 seconds each. Obvious Top 40 hits keep you near the surface—dig for rare B-sides and deep cuts to plunge down to <strong class="text-sky-300 font-mono-num">7,000m</strong>.
        </p>

        <div class="mt-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
          <button id="startDailyBtn" type="button" class="btn-neon w-full sm:w-auto px-5 py-3 rounded-2xl font-display font-extrabold text-sm sm:text-base text-white flex items-center justify-center gap-2 whitespace-nowrap">
            <span>${completed ? 'View Today\'s Recap' : 'Start Daily Dive'}</span>
            <svg class="w-4 h-4 sm:w-5 sm:h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
          </button>
          <button id="quickUnlimitedBtn" type="button" class="w-full sm:w-auto px-5 py-3 rounded-2xl font-bold text-sm bg-slate-900/80 hover:bg-slate-800 text-slate-100 border border-slate-600/50 hover:border-sky-400/40 transition-all text-center">
            Play Unlimited
          </button>
        </div>

        ${completed ? `
          <div class="mt-3.5 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div class="min-w-0">
              <div class="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">Completed Today</div>
              <div class="text-xs sm:text-sm text-slate-200 mt-0.5 font-medium leading-snug">
                <span class="font-mono-num font-bold text-white">${(completed.score * 10).toLocaleString()}m</span> · ${completed.score}/700 pts · ${getRankInfo(completed.score).rank}
              </div>
            </div>
            <div class="grid grid-cols-7 gap-1.5 w-full sm:w-auto sm:flex sm:items-center sm:gap-1 shrink-0">${completed.results.map(r => `<span class="h-8 sm:w-6 sm:h-6 rounded-lg sm:rounded-md flex items-center justify-center bg-slate-950/75 border border-slate-700/60">${getTierIcon(r.pts, 'w-4 h-4')}</span>`).join('')}</div>
          </div>
        ` : ''}

        <!-- Quick Stats Strip -->
        <div class="mt-4 pt-3.5 border-t border-slate-700/50 grid grid-cols-3 gap-2 sm:gap-3 text-center">
          <div class="rounded-xl bg-slate-900/60 p-2 sm:p-2.5 border border-slate-800">
            <div class="font-mono-num text-lg font-bold text-sky-300">${state.stats.streak}</div>
            <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Streak</div>
          </div>
          <div class="rounded-xl bg-slate-900/60 p-2 sm:p-2.5 border border-slate-800">
            <div class="font-mono-num text-base sm:text-lg font-bold text-fuchsia-300 truncate">${(state.stats.bestScore * 10).toLocaleString()}m</div>
            <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Deepest</div>
          </div>
          <div class="rounded-xl bg-slate-900/60 p-2 sm:p-2.5 border border-slate-800">
            <div class="font-mono-num text-lg font-bold text-teal-300">${state.stats.divesCompleted}</div>
            <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Dives</div>
          </div>
        </div>
      </section>

      <!-- Rarity Tier Guide Card -->
      <aside class="lg:col-span-5 glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-5 pop-in">
        <div class="flex items-center justify-between flex-wrap gap-1 mb-2.5 sm:mb-3">
          <h2 class="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300">Rarity Scoring Tiers</h2>
          <span class="text-[11px] sm:text-xs text-slate-400">1 pt = 10m depth</span>
        </div>
        <div class="space-y-1.5">
          ${[100, 85, 60, 30, 15, 10, 0].map(pts => {
            const t = TIERS[pts];
            return `
              <div class="tier-row flex items-center justify-between gap-2 px-2.5 py-1.5 sm:py-2 rounded-xl bg-slate-900/70 border border-slate-800/90">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-6 h-6 rounded-lg bg-slate-950/80 border border-slate-700/60 flex items-center justify-center shrink-0">${getTierIcon(pts, 'w-3.5 h-3.5')}</span>
                  <div class="min-w-0">
                    <div class="text-xs sm:text-[13px] font-bold text-white leading-tight">${t.name}</div>
                    <div class="text-[10.5px] sm:text-[11px] text-slate-400 leading-tight mt-0.5">${t.desc}</div>
                  </div>
                </div>
                <div class="text-right shrink-0">
                  <span class="inline-block px-2 py-0.5 rounded-md text-[11px] sm:text-xs font-mono-num font-bold ${t.css}">${t.pts} pts</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </aside>
    </div>
  `;
}

function renderUnlimitedView() {
  state.targetDepthMeters = 900;
  return `
    <div class="h-[calc(35dvh-5.25rem)] sm:h-[calc(35dvh-3.75rem)] min-h-[108px] pointer-events-none"></div>
    <div class="max-w-2xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 text-center pop-in mb-4 sm:mb-6">
      <div class="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-sky-500/30 to-fuchsia-500/30 border border-sky-400/30 flex items-center justify-center mb-4">
        ${getUiIcon('infinity', 'w-8 h-8')}
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white">Unlimited Crate Dive</h1>
      <p class="mt-2 text-slate-300 text-sm sm:text-base max-w-md mx-auto">
        Draws 7 non-repeating prompts from a shuffled deck of <strong>${PROMPTS.length} unique music categories</strong> (${PROMPTS.reduce((s, p) => s + p.answers.length, 0).toLocaleString()}+ accepted answers). You won't see a repeat until you've played the entire deck.
      </p>
      <div class="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/70 text-xs text-sky-300 font-semibold">
        <span>Fresh deck: ${state.unlimitedDeck.length ? state.unlimitedDeck.length : PROMPTS.length} / ${PROMPTS.length} unseen prompts ready</span>
      </div>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <button id="launchUnlimitedBtn" type="button" class="btn-neon px-7 py-3.5 rounded-2xl font-display font-extrabold text-base text-white">
          Draw 7 Fresh Prompts
        </button>
      </div>
      <div class="mt-6 text-xs text-slate-400">
        Timer: <strong class="text-slate-200">${state.settings.timed ? '25s per prompt' : 'Relaxed (No Timer)'}</strong> · Change anytime in Settings
      </div>
    </div>
  `;
}

function renderPacksView() {
  state.targetDepthMeters = 1800;
  const groups = ['All', 'Genre-Based', 'Era-Based', 'Video Game', 'Classic'];
  const visibleGroups = state.packFilter === 'All'
    ? ['Genre-Based', 'Era-Based', 'Video Game', 'Classic']
    : [state.packFilter];

  return `
    <div class="pop-in space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white">Music Packs &amp; Modes</h1>
          <p class="text-sm text-slate-400 mt-1">Dive by genre, era, video game soundtracks, or classic themes — 7 shuffled prompts per run.</p>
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
        const items = PACKS.filter(pk => pk.group === groupName);
        if (!items.length) return '';
        const badgeIcon = getUiIcon(groupName === 'Genre-Based' ? 'guitar' : groupName === 'Era-Based' ? 'clock' : groupName === 'Video Game' ? 'gamepad' : 'vinyl', 'w-4 h-4');
        return `
          <section class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="text-base">${badgeIcon}</span>
              <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-300">${groupName} Modes</h2>
              <span class="text-xs text-slate-500 font-mono-num">(${items.length})</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${items.map(pk => {
                const count = getPackPrompts(pk).length;
                return `
                  <div class="glass-panel rounded-2xl p-5 border bg-gradient-to-br ${pk.gradient} flex flex-col justify-between gap-4 hover:scale-[1.01] transition-transform">
                    <div>
                      <div class="flex items-center justify-between gap-2">
                        <span class="w-11 h-11 rounded-xl bg-slate-950/70 border border-slate-700/60 flex items-center justify-center">${getUiIcon(pk.icon, 'w-6 h-6')}</span>
                        <span class="text-[11px] font-mono-num px-2.5 py-1 rounded-full bg-slate-950/60 text-slate-300 border border-slate-700/60">${count} Prompts</span>
                      </div>
                      <h3 class="text-lg font-bold text-white mt-3 leading-snug">${pk.title}</h3>
                      <p class="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">${pk.subtitle}</p>
                    </div>
                    <button data-pack="${pk.id}" type="button" class="pack-start-btn w-full py-2.5 rounded-xl font-bold text-sm bg-slate-950/75 hover:bg-slate-900 text-white border border-slate-600/50 transition-colors">
                      Dive Into Pack →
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
  state.targetDepthMeters = 2400;
  const archive = getDailyArchive(7);
  return `
    <div class="pop-in">
      <div class="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white">Daily Dive Archive</h1>
          <p class="text-sm text-slate-400 mt-1">Replay the past 7 days of local Daily Dives or review your scorecards.</p>
        </div>
        <span class="text-xs font-mono-num text-teal-300 bg-slate-900/75 border border-slate-700/60 px-3 py-1.5 rounded-full self-start sm:self-auto">
          Next local reset in <span id="dailyResetCountdown">${formatResetCountdown(getMsUntilLocalMidnight())}</span>
        </span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${archive.map((d, idx) => {
          const comp = state.completedDives[d.id];
          return `
            <div class="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-mono-num font-bold px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30">Dive #${d.number}</span>
                  <span class="text-xs text-slate-400">${d.dateLabel}</span>
                </div>
                <h2 class="text-lg font-bold text-white mt-2.5">${idx === 0 ? 'Today\'s Daily Dive' : d.title}</h2>
                ${comp ? `
                  <div class="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300 bg-slate-900/70 px-3 py-2.5 rounded-xl border border-slate-800">
                    <span class="font-mono-num font-bold text-emerald-300">${(comp.score * 10).toLocaleString()}m (${comp.score} pts)</span>
                    <span class="grid grid-cols-7 gap-1 w-full sm:w-auto sm:flex sm:items-center sm:gap-1">${comp.results.map(r => `<span class="h-6 sm:w-5 sm:h-5 rounded bg-slate-950/70 flex items-center justify-center">${getTierIcon(r.pts, 'w-3.5 h-3.5')}</span>`).join('')}</span>
                  </div>
                ` : `
                  <p class="text-xs text-slate-400 mt-2">7 curated music prompts · Not yet played</p>
                `}
              </div>
              <button data-archive-idx="${idx}" type="button" class="archive-start-btn w-full py-2.5 rounded-xl font-bold text-sm ${comp ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-sky-500 hover:bg-sky-400 text-slate-950'} transition-colors">
                ${comp ? 'View Recap' : 'Play Dive'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderPlaying() {
  const dive = state.activeDive;
  const promptObj = dive.prompts[dive.index];
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);

  return `
    <div class="max-w-xl mx-auto flex flex-col justify-between min-h-[calc(100dvh-9.25rem)] sm:min-h-[calc(100dvh-11rem)] gap-3 sm:gap-4">
      <div class="w-full">
        ${renderDepthGauge(totalPts, dive.index, dive.prompts.length)}
      </div>

      <!-- Open Full-Screen Ocean Window Spacer (lets the boat, hook & creatures shine!) -->
      <div class="flex-1 min-h-[76px] sm:min-h-[180px] pointer-events-none"></div>

      <!-- Stylized Floating Prompt & Answer Pop-Up -->
      <div id="promptCard" class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-sky-400/35 shadow-[0_24px_70px_rgba(2,6,23,0.8)] pop-in">
        <div class="flex items-center justify-between gap-2 mb-4">
          <div class="flex items-center gap-2">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">${promptObj.pack}</span>
          </div>
          ${state.settings.timed ? `
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <span id="timerNum" class="font-mono-num text-lg font-bold ${state.timeLeft <= 5 ? 'text-rose-400 animate-pulse' : 'text-sky-300'}">${state.timeLeft}s</span>
            </div>
          ` : `
            <span class="text-xs px-2.5 py-1 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-400/30 font-semibold">Relaxed Mode</span>
          `}
        </div>

        ${state.settings.timed ? `
          <div class="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden mb-5">
            <div id="timerBar" class="h-full rounded-full bg-gradient-to-r from-sky-400 to-fuchsia-400 transition-all duration-1000 linear" style="width:${(state.timeLeft / 25) * 100}%"></div>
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
              ${!state.pendingConfirmation.timedOut ? `
                <button id="retypeAnswerBtn" type="button" class="text-xs font-semibold text-sky-300 hover:text-sky-200 transition-colors">
                  ← No, let me retype (${state.timeLeft}s left)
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
                placeholder="Type a rare song, artist, or term..."
                class="sonar-input flex-1 px-4 py-3 sm:py-3.5 rounded-2xl bg-slate-950/90 border border-sky-400/30 focus:border-sky-300 focus:outline-none text-white placeholder-slate-500 text-base font-semibold"
                autocomplete="off"
                spellcheck="false"
              />
              <button type="submit" class="px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 hover:brightness-110 active:scale-[0.99] transition-all shrink-0">
                Lock In
              </button>
            </div>
            <div id="wrongFeedback" class="hidden text-xs sm:text-sm font-bold text-rose-300 bg-rose-500/15 border border-rose-500/40 rounded-xl px-3.5 py-2 pop-in"></div>
            <div class="flex items-center justify-between pt-0.5">
              <button id="quitDiveBtn" type="button" class="text-xs text-slate-400 hover:text-slate-200 py-1.5 px-2 -ml-2 rounded-lg transition-colors">
                Exit dive
              </button>
              <button id="skipPromptBtn" type="button" class="text-xs font-semibold text-slate-300 hover:text-rose-300 py-1.5 px-2 -mr-2 rounded-lg transition-colors">
                Skip prompt (0 pts) →
              </button>
            </div>
          </form>
        `}
      </div>
    </div>
  `;
}

function renderCenterRarityBanner(last, tier) {
  if (last.pts <= 0) return '';
  const styles = {
    100: {
      anim: 'rarity-slam',
      textGrad: 'from-amber-200 via-fuchsia-300 to-sky-300 holo-text',
      glow: 'drop-shadow-[0_0_28px_rgba(232,121,249,0.85)]',
      ring: 'border-fuchsia-400/80',
      ring2: 'border-amber-300/75',
      sub: 'bg-fuchsia-500/25 border-fuchsia-300/60 text-amber-100',
      kicker: '✦ LEGENDARY FIND ✦'
    },
    85: {
      anim: 'rarity-slam',
      textGrad: 'from-amber-200 via-orange-400 to-rose-400',
      glow: 'drop-shadow-[0_0_24px_rgba(251,146,60,0.8)]',
      ring: 'border-orange-400/75',
      ring2: 'border-rose-400/60',
      sub: 'bg-orange-500/25 border-orange-300/50 text-amber-100',
      kicker: '✦ CRATE DIGGER ✦'
    },
    60: {
      anim: 'rarity-pop',
      textGrad: 'from-teal-200 via-cyan-300 to-sky-300',
      glow: 'drop-shadow-[0_0_20px_rgba(45,212,191,0.7)]',
      ring: 'border-teal-300/70',
      ring2: '',
      sub: 'bg-teal-500/25 border-teal-300/50 text-teal-100',
      kicker: '✦ RARE CUT ✦'
    },
    30: {
      anim: 'rarity-pop',
      textGrad: 'from-sky-200 via-blue-300 to-indigo-200',
      glow: 'drop-shadow-[0_0_16px_rgba(56,189,248,0.6)]',
      ring: 'border-sky-300/60',
      ring2: '',
      sub: 'bg-sky-500/20 border-sky-300/45 text-sky-100',
      kicker: '✦ SOLID PICK ✦'
    },
    15: {
      anim: 'rarity-wobble',
      textGrad: 'from-yellow-200 via-amber-300 to-yellow-100',
      glow: 'drop-shadow-[0_0_16px_rgba(250,204,21,0.65)]',
      ring: 'border-amber-300/60',
      ring2: '',
      sub: 'bg-amber-500/25 border-amber-300/50 text-amber-100',
      kicker: '✦ NICE TRY! ✦'
    },
    10: {
      anim: 'rarity-pop',
      textGrad: 'from-slate-100 via-sky-100 to-slate-300',
      glow: 'drop-shadow-[0_0_12px_rgba(148,163,184,0.5)]',
      ring: 'border-slate-300/45',
      ring2: '',
      sub: 'bg-slate-800/75 border-slate-400/40 text-slate-100',
      kicker: '✦ SURFACE HIT ✦'
    }
  };
  const st = styles[last.pts] || styles[30];
  return `
    <div class="relative flex flex-col items-center justify-center text-center py-2 sm:py-4 select-none pointer-events-none max-w-full">
      <div class="absolute left-1/2 top-1/2 w-28 h-28 sm:w-40 sm:h-40 rounded-full border-2 ${st.ring} burst-ring"></div>
      ${st.ring2 ? `<div class="absolute left-1/2 top-1/2 w-20 h-20 sm:w-28 sm:h-28 rounded-full border-2 ${st.ring2} burst-ring" style="animation-delay:0.14s"></div>` : ''}
      <div class="${st.anim} flex flex-col items-center max-w-[92vw]">
        <div class="font-mono-num text-[10px] sm:text-xs font-bold tracking-[0.22em] uppercase text-white/90 drop-shadow mb-1">
          ${st.kicker}
        </div>
        <div class="font-display text-2xl sm:text-5xl font-extrabold uppercase tracking-tight bg-gradient-to-r ${st.textGrad} bg-clip-text text-transparent ${st.glow} leading-tight px-2 break-words">
          ${tier.name}!
        </div>
        <div class="mt-2 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 rounded-full border backdrop-blur-md font-mono-num text-[11px] sm:text-sm font-bold shadow-lg ${st.sub}">
          <span>+${last.pts} PTS</span>
          <span class="opacity-50">·</span>
          <span>+${last.meters.toLocaleString()}M DEEPER</span>
        </div>
      </div>
    </div>
  `;
}

function renderRoundReveal() {
  const dive = state.activeDive;
  const last = dive.results[dive.results.length - 1];
  const tier = TIERS[last.pts];
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const isLast = dive.index === dive.prompts.length - 1;
  const promptObj = dive.prompts[dive.index];
  const gems = promptObj.answers.filter(a => a[1] === 100).map(a => a[0]);

  return `
    <div class="max-w-xl mx-auto flex flex-col justify-between min-h-[calc(100dvh-9.25rem)] sm:min-h-[calc(100dvh-11rem)] gap-3 sm:gap-4">
      <div class="w-full">
        ${renderDepthGauge(totalPts, dive.index, dive.prompts.length)}
      </div>

      <!-- Center-Screen Stylized Rarity Splash over the Live Plunging Ocean! -->
      <div class="flex-1 min-h-[112px] sm:min-h-[200px] flex items-center justify-center pointer-events-none">
        ${renderCenterRarityBanner(last, tier)}
      </div>

      <!-- Stylized Floating Result Pop-Up -->
      <div class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-7 text-center relative overflow-hidden border border-sky-400/35 shadow-[0_24px_70px_rgba(2,6,23,0.8)] pop-in ${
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
              <span class="font-mono-num font-bold text-teal-300">+${last.meters.toLocaleString()}m deeper</span>
              <span class="text-slate-600">·</span>
              <span class="text-slate-300">Picked by ~${last.pickPct}% of players</span>
            </div>
          ` : `
            <div class="text-xl sm:text-2xl font-bold text-slate-300">
              ${last.timedOut && !last.userInput ? 'Time\'s up!' : last.userInput ? `"${escapeHtml(last.userInput)}" wasn't on the list` : 'Skipped'}
            </div>
            <div class="mt-1.5 text-sm text-slate-400">+0 pts · Stayed at current depth</div>
          `}
        </div>

        ${last.pts < 100 && gems.length ? `
          <div class="mt-4 inline-block px-3.5 py-2 rounded-xl bg-fuchsia-500/10 border border-fuchsia-400/25 text-xs text-fuchsia-200">
            <span class="inline-flex items-center gap-1.5 align-middle">${getTierIcon(100, 'w-4 h-4')}<span>One in a Vinylion hint:</span></span> <strong>${gems[0]}</strong>
          </div>
        ` : ''}

        <div class="mt-6">
          <button id="nextPromptBtn" type="button" class="btn-neon w-full sm:w-auto px-8 py-3.5 rounded-2xl font-display font-extrabold text-base text-white inline-flex items-center justify-center gap-2.5">
            <span>Continue</span>
            <span class="px-1.5 py-0.5 rounded-md bg-slate-950/30 border border-white/25 font-mono-num text-xs leading-none">↵</span>
            <span class="font-mono-num text-sm opacity-90">${dive.results.length}/${dive.prompts.length}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderRecap() {
  const dive = state.activeDive;
  const totalPts = dive.results.reduce((s, r) => s + r.pts, 0);
  const totalMeters = totalPts * 10;
  const rank = getRankInfo(totalPts);
  const pct = computePercentile(totalPts);
  const iconStrip = dive.results.map(r => `<span class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shadow-md ${TIERS[r.pts].css}">${getTierIcon(r.pts, 'w-4 h-4 sm:w-5 sm:h-5')}</span>`).join('');

  return `
    <div class="max-w-2xl mx-auto space-y-5 pop-in">
      <!-- Open Panoramic Top Spacer for Full-Screen Boat & Caught Fish Reveal -->
      <div class="h-40 sm:h-64 flex items-start justify-center pt-1 sm:pt-2 pointer-events-none">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/70 backdrop-blur-md border border-sky-400/35 shadow-lg">
          <span class="w-2 h-2 rounded-full bg-amber-300 animate-pulse"></span>
          <span id="liveZoneBadge" class="font-mono-num text-[11px] font-bold tracking-wider uppercase text-amber-200">${dive.caughtFish ? `CAUGHT: ${dive.caughtFish.rarity.toUpperCase()}!` : 'DIVE COMPLETE'}</span>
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
          <span class="font-mono-num font-bold text-white">${totalPts} / 700 pts</span> · Outscored <strong class="text-sky-300">${pct}%</strong> of divers
        </div>

        <div class="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-slate-700 text-sm font-bold" style="color:${rank.color}">
          <span>Rank: ${rank.rank}</span>
          <span class="text-slate-600">·</span>
          <span class="text-slate-300">${rank.name}</span>
        </div>

        <div class="mt-4 sm:mt-5 flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">${iconStrip}</div>

        ${dive.caughtFish ? `
          <div class="mt-5 max-w-md mx-auto p-4 rounded-2xl bg-slate-900/80 border border-sky-400/30 text-left flex items-center gap-4 shadow-lg">
            <div class="w-16 h-16 rounded-2xl bg-slate-950/90 border border-sky-400/30 flex items-center justify-center p-1.5 shrink-0 shadow-inner">
              ${getCatchSVG(dive.caughtFish, 'w-13 h-13')}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-[10px] font-mono-num font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${RARITY_STYLES[dive.caughtFish.rarity] || ''}">${dive.caughtFish.rarity} Catch</span>
                <span class="text-[11px] font-mono-num text-slate-400">${Object.keys(state.stats.caughtSpecies || {}).length} / ${CATCH_CATALOG.length} species</span>
              </div>
              <div class="font-display text-lg font-extrabold text-white mt-0.5 truncate">${dive.caughtFish.name}</div>
              <div class="text-xs text-slate-300 mt-0.5">${dive.caughtFish.desc}</div>
            </div>
          </div>
        ` : ''}

        <div class="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:flex-wrap justify-center gap-2 sm:gap-2.5">
          <button id="copyShareBtn" type="button" class="w-full sm:w-auto px-5 py-3.5 sm:py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 hover:brightness-110 transition-all flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
            Copy Scorecard
          </button>
          <button id="recapUnlimitedBtn" type="button" class="w-full sm:w-auto px-5 py-3.5 sm:py-3 rounded-xl font-semibold text-sm bg-slate-800/85 hover:bg-slate-700 text-white border border-slate-600/50 transition-colors">
            Play Unlimited Dive
          </button>
          <button id="recapPacksBtn" type="button" class="w-full sm:w-auto px-5 py-3.5 sm:py-3 rounded-xl font-semibold text-sm bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-colors">
            Themed Packs
          </button>
        </div>
        </div>
      </section>

      <!-- Prompt Breakdown & "See What You Missed" -->
      <section class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4">
          <h2 class="text-base font-bold text-white">Dive Breakdown &amp; Accepted Answers</h2>
          <span class="text-xs text-slate-400">Tap any round to see what you missed</span>
        </div>

        <div class="space-y-2.5">
          ${dive.results.map((r, idx) => {
            const tier = TIERS[r.pts];
            const isExpanded = state.expandedPromptIdx === idx;
            const promptObj = dive.prompts[idx];
            return `
              <div class="rounded-2xl bg-slate-900/65 border border-slate-800 overflow-hidden">
                <button data-expand-idx="${idx}" type="button" class="expand-round-btn w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-800/40 transition-colors">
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
  `;
}

function renderAnswerExplorer(promptObj, userCanonical) {
  const tierOrder = [100, 85, 60, 30, 15, 10];
  return `
    <div class="px-4 pb-4 pt-2.5 border-t border-slate-800/80 bg-slate-950/50 space-y-3 max-h-96 overflow-y-auto">
      <div class="text-[11px] text-slate-400 font-medium">${promptObj.answers.length} accepted answers in this category</div>
      ${tierOrder.map(tPts => {
        const items = promptObj.answers.filter(a => a[1] === tPts);
        if (!items.length) return '';
        const t = TIERS[tPts];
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
                return `
                  <span class="px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    isMine
                      ? `${t.css} ring-2 ring-white/70 font-bold`
                      : 'bg-slate-900/90 border-slate-700/70 text-slate-300'
                  }">
                    ${item[0]}${isMine ? ' ★' : ''}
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

function escapeHtml(str) {
  return (str || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function render() {
  updateNavStyles();
  const root = document.getElementById('appRoot');

  if (state.phase === 'playing') {
    root.innerHTML = renderPlaying();
    attachPlayingListeners();
  } else if (state.phase === 'round_reveal') {
    root.innerHTML = renderRoundReveal();
    attachRevealListeners();
  } else if (state.phase === 'recap') {
    root.innerHTML = renderRecap();
    attachRecapListeners();
  } else {
    // Home views per tab
    if (state.view === 'daily') {
      root.innerHTML = renderHomeDaily();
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
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }, 260);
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
    clearTimer();
    state.pendingConfirmation = null;
    state.phase = 'home';
    state.activeDive = null;
    render();
  });
}

function attachRevealListeners() {
  document.getElementById('nextPromptBtn')?.addEventListener('click', advanceAfterReveal);
}

function attachRecapListeners() {
  document.getElementById('copyShareBtn')?.addEventListener('click', () => {
    copyTextToClipboard(buildShareText(state.activeDive));
  });
  document.getElementById('recapUnlimitedBtn')?.addEventListener('click', () => {
    state.view = 'unlimited';
    startUnlimitedDive();
  });
  document.getElementById('recapPacksBtn')?.addEventListener('click', () => {
    state.view = 'packs';
    state.phase = 'home';
    render();
  });
  document.querySelectorAll('.expand-round-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expandIdx);
      state.expandedPromptIdx = state.expandedPromptIdx === idx ? null : idx;
      render();
    });
  });
}

// =========================================================================
// Modals: How to Play, Stats, Settings
// =========================================================================
function openHowToModal() {
  openModal(`
    <h2 class="text-xl font-extrabold text-white">How to Play VINYLION</h2>
    <p class="text-sm text-slate-300 mt-2 leading-relaxed">
      Every dive gives you <strong>7 music prompts</strong> with <strong>25 seconds</strong> per prompt. Type any valid song, artist, instrument, genre, album, or term—but don't go for the obvious answer!
    </p>
    <ul class="mt-4 space-y-2 text-sm text-slate-300">
      <li class="flex items-center gap-2">${getTierIcon(10, 'w-4 h-4')}<span><strong>Top 40 (10 pts):</strong> Famous mainstream picks keep you at the surface.</span></li>
      <li class="flex items-center gap-2">${getTierIcon(15, 'w-4 h-4')}<span><strong>Too Clever (15 pts):</strong> The sneaky "obscure" answer everyone tries!</span></li>
      <li class="flex items-center gap-2">${getTierIcon(60, 'w-4 h-4')}<span><strong>Chart Climber (30 pts) &amp; B-Side (60 pts):</strong> Deeper picks sink you further.</span></li>
      <li class="flex items-center gap-2">${getTierIcon(85, 'w-4 h-4')}<span><strong>Deep Cut (85 pts):</strong> True crate-digger knowledge.</span></li>
      <li class="flex items-center gap-2">${getTierIcon(100, 'w-4 h-4')}<span><strong>One in a Vinylion (100 pts):</strong> The rarest, most satisfying hidden gems (+1,000m!).</span></li>
    </ul>
    <p class="mt-4 text-xs text-slate-400">
      Minor spelling typos, missing punctuation, and alternate titles are automatically recognized. After your dive, tap any prompt to explore every accepted answer!
    </p>
  `);
}

function openStatsModal() {
  const avg = state.stats.divesCompleted
    ? Math.round(state.stats.totalPoints / state.stats.divesCompleted)
    : 0;
  const totalAns = Object.values(state.stats.tierCounts).reduce((a, b) => a + b, 0) || 1;
  openModal(`
    <h2 class="text-xl font-extrabold text-white">Your Diving Stats</h2>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 text-center">
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold text-sky-300">${state.stats.divesCompleted}</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">Dives</div>
      </div>
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold text-amber-300">${state.stats.streak}</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">Streak</div>
      </div>
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold text-fuchsia-300">${(state.stats.bestScore * 10).toLocaleString()}m</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">Best Depth</div>
      </div>
      <div class="rounded-xl bg-slate-900/70 p-3 border border-slate-800">
        <div class="font-mono-num text-xl font-bold text-teal-300">${avg}</div>
        <div class="text-[10px] uppercase text-slate-400 mt-0.5">Avg Pts</div>
      </div>
    </div>
    <h3 class="text-xs uppercase tracking-wider text-slate-400 font-bold mt-5 mb-2.5">Answer Tier Distribution</h3>
    <div class="space-y-2">
      ${[100, 85, 60, 30, 15, 10, 0].map(pts => {
        const count = state.stats.tierCounts[pts] || 0;
        const width = Math.round((count / totalAns) * 100);
        const t = TIERS[pts];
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
        <h3 class="text-xs uppercase tracking-wider text-slate-400 font-bold">Deep-Sea Catch Log</h3>
        <span class="text-xs font-mono-num text-sky-300 font-bold">${Object.keys(state.stats.caughtSpecies || {}).length} / ${CATCH_CATALOG.length} Caught</span>
      </div>
      <div class="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-1">
        ${CATCH_CATALOG.map(f => {
          const cnt = (state.stats.caughtSpecies || {})[f.id] || 0;
          return `
            <div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
              cnt > 0 ? 'bg-slate-900/85 border-slate-700/80 text-white' : 'bg-slate-950/60 border-slate-800/60 text-slate-500'
            }">
              <span class="w-8 h-8 shrink-0 flex items-center justify-center ${cnt > 0 ? '' : 'opacity-25 brightness-0 invert'}">${getCatchSVG(f, 'w-8 h-8')}</span>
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

function openSettingsModal() {
  openModal(`
    <h2 class="text-xl font-extrabold text-white">Settings</h2>
    <div class="mt-4 space-y-3">
      <label class="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer">
        <div>
          <div class="text-sm font-bold text-white">25-Second Timer</div>
          <div class="text-xs text-slate-400">Turn off for relaxed, untimed crate digging</div>
        </div>
        <input id="settingTimed" type="checkbox" ${state.settings.timed ? 'checked' : ''} class="w-5 h-5 accent-sky-400 rounded cursor-pointer" />
      </label>
      <label class="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer">
        <div>
          <div class="text-sm font-bold text-white">Synth Sound Effects</div>
          <div class="text-xs text-slate-400">Musical chimes &amp; rarity chords</div>
        </div>
        <input id="settingSound" type="checkbox" ${state.settings.sound ? 'checked' : ''} class="w-5 h-5 accent-sky-400 rounded cursor-pointer" />
      </label>
      <label class="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer">
        <div>
          <div class="text-sm font-bold text-white">Reduced Motion</div>
          <div class="text-xs text-slate-400">Pause floating notes &amp; spinning animations</div>
        </div>
        <input id="settingMotion" type="checkbox" ${state.settings.reducedMotion ? 'checked' : ''} class="w-5 h-5 accent-sky-400 rounded cursor-pointer" />
      </label>
    </div>
    <div class="mt-5 pt-4 border-t border-slate-800 flex justify-end">
      <button id="resetStatsBtn" type="button" class="text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors">
        Reset Local Progress
      </button>
    </div>
  `);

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
  });
  document.getElementById('settingMotion')?.addEventListener('change', e => {
    state.settings.reducedMotion = e.target.checked;
    savePersisted();
    updateNavStyles();
  });
  document.getElementById('resetStatsBtn')?.addEventListener('click', () => {
    openResetConfirmModal();
  });
}

function openResetConfirmModal() {
  openModal(`
    <div class="flex items-start gap-3 pr-8">
      <div class="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0 text-rose-400">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
        </svg>
      </div>
      <div>
        <h2 class="text-lg font-extrabold text-white">Reset Local Progress?</h2>
        <p class="text-sm text-slate-300 mt-1.5 leading-relaxed">
          This will permanently erase your diving stats, streak, best depth, completed dives, and deep-sea catch log. This action cannot be undone.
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
    state.stats = { divesCompleted: 0, streak: 0, lastDailyDateKey: null, bestScore: 0, totalPoints: 0, tierCounts: { 100: 0, 85: 0, 60: 0, 30: 0, 15: 0, 10: 0, 0: 0 }, caughtSpecies: {} };
    state.completedDives = {};
    savePersisted();
    closeModal();
    showToast('Local stats reset.', 'info');
    if (state.phase === 'recap') {
      state.phase = 'home';
    }
    render();
  });
}

