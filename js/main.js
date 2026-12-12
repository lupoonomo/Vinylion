// =========================================================================
// Global Event Listeners & Boot
// =========================================================================

document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => enterView(btn.dataset.nav));
});

document.getElementById('themeSwitchBtn')?.addEventListener('click', () => {
  switchGameTheme(isWorldTheme() ? 'music' : 'world');
});
document.getElementById('brandBtn').addEventListener('click', () => enterView('daily'));

document.getElementById('soundToggleBtn').addEventListener('click', () => {
  state.settings.sound = !state.settings.sound;
  savePersisted();
  updateNavStyles();
  if (typeof SoundFX !== 'undefined' && SoundFX.syncIdleMusic) {
    SoundFX.syncIdleMusic();
  }
  showToast(state.settings.sound ? 'Sound On' : 'Sound Muted', 'info');
});

document.getElementById('signInBtn')?.addEventListener('click', () => {
  if (typeof openSignInModal === 'function') {
    openSignInModal();
  }
});

document.getElementById('userProfileBtn')?.addEventListener('click', () => {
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
document.getElementById('statsBtn').addEventListener('click', openStatsModal);
document.getElementById('howToBtn').addEventListener('click', openHowToModal);
document.getElementById('settingsBtn').addEventListener('click', openSettingsModal);
document.getElementById('modalCloseBtn').addEventListener('click', () => closeModal());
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
    const nextText = formatResetCountdown(getMsUntilLocalMidnight(now));
    if (countdownEl.textContent !== nextText) {
      countdownEl.textContent = nextText;
    }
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

let resizeRafId = null;
window.addEventListener('resize', () => {
  if (resizeRafId) return;
  resizeRafId = requestAnimationFrame(() => {
    resizeRafId = null;
    resizeCanvas();
  });
}, { passive: true });

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !animFrameId && typeof drawOcean === 'function') {
    lastOceanTs = 0;
    lastWorldTs = 0;
    animFrameId = requestAnimationFrame(drawOcean);
  }
});
window.onload = () => {
  resizeCanvas();
  if (animFrameId) cancelAnimationFrame(animFrameId);
  animFrameId = requestAnimationFrame(drawOcean);
  setInterval(tickDailyResetClock, 1000);
  const startView = new URLSearchParams(window.location.search).get('view');
  enterView(startView === 'multiplayer' ? 'multiplayer' : 'daily');
  if (typeof tryRejoinMultiplayerSession === 'function') {
    tryRejoinMultiplayerSession();
  }
  if (typeof initUserAuth === 'function') {
    initUserAuth();
  }
};
