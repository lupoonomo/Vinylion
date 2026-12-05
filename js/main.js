// =========================================================================
// Global Event Listeners & Boot
// =========================================================================
document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetNav = btn.dataset.nav;
    if (targetNav === 'multiplayer') {
      if (isWorldTheme()) return;
      const host = window.location.hostname;
      if (window.location.protocol !== 'file:' && host !== 'localhost' && host !== '127.0.0.1' && host !== 'vinylion.onrender.com') {
        window.location.href = 'https://vinylion.onrender.com/?view=multiplayer';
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
    return;
  }
  const modalOpen = !document.getElementById('modalOverlay').classList.contains('hidden');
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
