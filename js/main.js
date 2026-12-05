// =========================================================================
// Global Event Listeners & Boot
// =========================================================================
const MP_REMOTE_URL = 'https://vinylion.onrender.com/?view=multiplayer';
const MP_REMOTE_HEALTH_URL = 'https://vinylion.onrender.com/api/mp/health';
let mpLoadAbortController = null;
let mpLoadTimerInterval = null;
let mpLoadTimeoutId = null;

function closeRemoteMultiplayerLoader() {
  if (mpLoadAbortController) {
    mpLoadAbortController.abort();
    mpLoadAbortController = null;
  }
  if (mpLoadTimerInterval) {
    clearInterval(mpLoadTimerInterval);
    mpLoadTimerInterval = null;
  }
  if (mpLoadTimeoutId) {
    clearTimeout(mpLoadTimeoutId);
    mpLoadTimeoutId = null;
  }
  const overlay = document.getElementById('mpLoadingOverlay');
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.classList.remove('flex');
  }
}

async function probeRemoteMultiplayerHealth(signal) {
  try {
    const res = await fetch(MP_REMOTE_HEALTH_URL, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
      signal
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return Boolean(data && data.ok && data.service === 'vinylion-mp');
  } catch {
    return false;
  }
}

async function openRemoteMultiplayerWithLoader() {
  const overlay = document.getElementById('mpLoadingOverlay');
  const statusEl = document.getElementById('mpLoadingStatus');
  const elapsedEl = document.getElementById('mpLoadingElapsed');
  const retryBtn = document.getElementById('mpLoadingRetryBtn');
  const barEl = document.getElementById('mpLoadingBar');

  if (!overlay) {
    window.location.href = MP_REMOTE_URL;
    return;
  }

  closeRemoteMultiplayerLoader();

  const controller = new AbortController();
  mpLoadAbortController = controller;
  let timedOut = false;

  if (statusEl) statusEl.textContent = 'Loading multiplayer server in the background...';
  if (elapsedEl) elapsedEl.textContent = '0s';
  if (retryBtn) retryBtn.classList.add('hidden');
  if (barEl) barEl.classList.remove('hidden');

  overlay.classList.remove('hidden');
  overlay.classList.add('flex');

  const startedAt = Date.now();
  mpLoadTimerInterval = setInterval(() => {
    const sec = Math.floor((Date.now() - startedAt) / 1000);
    if (elapsedEl) elapsedEl.textContent = `${sec}s`;
    if (statusEl) {
      if (sec >= 18) {
        statusEl.textContent = 'Almost there — Render server is spinning up...';
      } else if (sec >= 5) {
        statusEl.textContent = 'Waking up multiplayer server (Render cold start)...';
      }
    }
  }, 1000);

  mpLoadTimeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 65000);

  try {
    const pageWarmupPromise = fetch(MP_REMOTE_URL, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal
    }).catch(() => {});

    let serverReady = await probeRemoteMultiplayerHealth(controller.signal);
    while (!serverReady && !controller.signal.aborted) {
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 1500);
        controller.signal.addEventListener('abort', () => {
          clearTimeout(t);
          resolve();
        }, { once: true });
      });
      if (controller.signal.aborted) break;
      serverReady = await probeRemoteMultiplayerHealth(controller.signal);
    }

    if (controller.signal.aborted) {
      if (timedOut) throw new Error('Timed out');
      return;
    }

    await pageWarmupPromise;
    if (controller.signal.aborted) return;

    if (mpLoadTimerInterval) {
      clearInterval(mpLoadTimerInterval);
      mpLoadTimerInterval = null;
    }
    if (mpLoadTimeoutId) {
      clearTimeout(mpLoadTimeoutId);
      mpLoadTimeoutId = null;
    }
    if (statusEl) statusEl.textContent = 'Server ready! Entering 1v1 lobby...';
    window.location.href = MP_REMOTE_URL;
  } catch (err) {
    if (controller.signal.aborted && !timedOut) return;
    if (mpLoadTimerInterval) {
      clearInterval(mpLoadTimerInterval);
      mpLoadTimerInterval = null;
    }
    if (mpLoadTimeoutId) {
      clearTimeout(mpLoadTimeoutId);
      mpLoadTimeoutId = null;
    }
    if (barEl) barEl.classList.add('hidden');
    if (retryBtn) retryBtn.classList.remove('hidden');
    if (statusEl) {
      statusEl.textContent = timedOut
        ? 'Server took too long to respond. Please try again.'
        : 'Could not reach the 1v1 server. Check your connection and try again.';
    }
  }
}

document.getElementById('mpLoadingCancelBtn')?.addEventListener('click', closeRemoteMultiplayerLoader);
document.getElementById('mpLoadingRetryBtn')?.addEventListener('click', openRemoteMultiplayerWithLoader);

document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetNav = btn.dataset.nav;
    if (targetNav === 'multiplayer') {
      if (isWorldTheme()) return;
      const host = window.location.hostname;
      if (window.location.protocol !== 'file:' && host !== 'localhost' && host !== '127.0.0.1' && host !== 'vinylion.onrender.com') {
        openRemoteMultiplayerWithLoader();
        return;
      }
      clearTimer();
      clearSouvenirPopupTimer();
      cancelWorldSkyPan();
      state.view = 'multiplayer';
      state.worldSkyIntro = false;
      if (state.mp.room) {
        syncMultiplayerRoom(state.mp.room);
      } else {
        state.phase = 'home';
        state.activeDive = null;
        render();
      }
      return;
    }
    if (state.mp.room) {
      leaveMultiplayerLobby(true);
    }
    if (targetNav === 'daily') {
      enterDailyView();
      return;
    }
    clearTimer();
    clearSouvenirPopupTimer();
    cancelWorldSkyPan();
    state.view = targetNav;
    state.phase = 'home';
    state.activeDive = null;
    state.pendingConfirmation = null;
    state.expandedPromptIdx = null;
    state.worldSkyIntro = false;
    render();
  });
});

document.getElementById('brandBtn').addEventListener('click', () => {
  if (state.mp.room) leaveMultiplayerLobby(true);
  enterDailyView();
});

document.getElementById('soundToggleBtn').addEventListener('click', () => {
  state.settings.sound = !state.settings.sound;
  savePersisted();
  updateNavStyles();
  showToast(state.settings.sound ? 'Sound On' : 'Sound Muted', 'info');
});

document.getElementById('statsBtn').addEventListener('click', openStatsModal);
document.getElementById('howToBtn').addEventListener('click', openHowToModal);
document.getElementById('settingsBtn').addEventListener('click', openSettingsModal);
document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target.id === 'modalOverlay') closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    closeRemoteMultiplayerLoader();
    return;
  }
  const modalOpen = !document.getElementById('modalOverlay').classList.contains('hidden')
    || !document.getElementById('mpLoadingOverlay')?.classList.contains('hidden');
  if (!modalOpen && state.phase === 'playing' && state.pendingConfirmation && e.key === 'Enter') {
    e.preventDefault();
    confirmSuggestedAnswer(0);
    return;
  }
  if (!modalOpen && state.phase === 'round_reveal' && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    advanceAfterReveal();
  }
});

let activeLocalDateKey = getLocalDateKey();
function tickDailyResetClock() {
  const now = new Date();
  const countdownEl = document.getElementById('dailyResetCountdown');
  if (countdownEl) {
    countdownEl.textContent = formatResetCountdown(getMsUntilLocalMidnight(now));
  }
  const currentKey = getLocalDateKey(now);
  if (currentKey !== activeLocalDateKey) {
    activeLocalDateKey = currentKey;
    if (state.phase === 'home') {
      render();
      showToast(isWorldTheme() ? 'New Daily Flight is ready!' : 'New Daily Dive is ready!', 'info');
    }
  }
}

window.addEventListener('resize', resizeCanvas);
window.onload = () => {
  resizeCanvas();
  if (animFrameId) cancelAnimationFrame(animFrameId);
  animFrameId = requestAnimationFrame(drawOcean);
  setInterval(tickDailyResetClock, 1000);
  const startView = new URLSearchParams(window.location.search).get('view');
  if (startView === 'multiplayer' && !isWorldTheme()) {
    state.view = 'multiplayer';
    state.phase = 'home';
    state.worldSkyIntro = false;
    render();
  } else {
    enterDailyView();
  }
  if (typeof tryRejoinMultiplayerSession === 'function') {
    tryRejoinMultiplayerSession();
  }
};
