// =========================================================================
// Global Event Listeners & Boot
// =========================================================================
document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.nav === 'daily') {
      enterDailyView();
      return;
    }
    clearTimer();
    clearSouvenirPopupTimer();
    cancelWorldSkyPan();
    state.view = btn.dataset.nav;
    state.phase = 'home';
    state.activeDive = null;
    state.pendingConfirmation = null;
    state.expandedPromptIdx = null;
    state.worldSkyIntro = false;
    render();
  });
});

document.getElementById('brandBtn').addEventListener('click', enterDailyView);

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
  enterDailyView();
};
