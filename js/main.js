// =========================================================================
// Global Event Listeners & Boot
// =========================================================================
document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    clearTimer();
    state.view = btn.dataset.nav;
    state.phase = 'home';
    state.activeDive = null;
    render();
  });
});

document.getElementById('brandBtn').addEventListener('click', () => {
  clearTimer();
  state.view = 'daily';
  state.phase = 'home';
  state.activeDive = null;
  render();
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

window.addEventListener('resize', resizeCanvas);
window.onload = () => {
  resizeCanvas();
  if (animFrameId) cancelAnimationFrame(animFrameId);
  animFrameId = requestAnimationFrame(drawOcean);
  render();
};
