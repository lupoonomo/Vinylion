// =========================================================================
// State & Persistence
// =========================================================================
const STORAGE_KEY = 'vinylion_state_v1';

function createEmptyStats() {
  return {
    divesCompleted: 0,
    streak: 0,
    lastDailyDateKey: null,
    bestScore: 0,
    bestMeters: 0,
    totalPoints: 0,
    tierCounts: { 100: 0, 85: 0, 60: 0, 30: 0, 15: 0, 10: 0, 0: 0 },
    caughtSpecies: {}
  };
}

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}

function savePersisted() {
  try {
    const payload = {
      settings: state.settings,
      stats: state.stats,
      completedDives: state.completedDives,
      unlimitedDeck: state.unlimitedDeck,
      lastPlayedIds: state.lastPlayedIds,
      gkStats: state.gkStats,
      gkCompletedDives: state.gkCompletedDives,
      gkUnlimitedDeck: state.gkUnlimitedDeck,
      gkLastPlayedIds: state.gkLastPlayedIds,
      mpName: state.mp.playerName
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

const saved = loadPersisted();

const state = {
  view: 'daily', // 'daily' | 'unlimited' | 'packs' | 'archive'
  packFilter: 'All',
  phase: 'home', // 'home' | 'playing' | 'round_reveal' | 'recap'
  activeDive: null, // { id, title, subtitle, mode, prompts: [...], index: 0, results: [...] }
  timeLeft: 25,
  timerId: null,
  targetDepthMeters: 0,
  currentDepthMeters: 0,
  diverAnim: {
    displayDepth: 0,
    fromDepth: 0,
    toDepth: 0,
    plungeStart: 0,
    plungeDuration: 1100,
    activePlunge: false,
    lastPts: null,
    failRecoil: 0,
    creatures: [],
    reelStart: 0,
    reelActive: false,
    caughtFish: null,
    planeTrails: [],
    planeThrowAt: 0,
    planeLandingStart: 0,
    boostEnergy: 0,
    lastBoostAt: 0,
    worldPanning: false,
    worldPanStart: 0,
    worldPanDuration: 980
  },
  worldSkyIntro: true,
  expandedPromptIdx: null,
  pendingConfirmation: null, // { userInput, timedOut, suggestions: [{ canonical, pts }] }
  settings: Object.assign({ sound: true, timed: true, reducedMotion: false, theme: 'music' }, saved?.settings || {}),
  stats: Object.assign(createEmptyStats(), saved?.stats || {}),
  completedDives: saved?.completedDives || {}, // keyed by diveId -> { score, results, date }
  unlimitedDeck: Array.isArray(saved?.unlimitedDeck) ? saved.unlimitedDeck : [],
  lastPlayedIds: Array.isArray(saved?.lastPlayedIds) ? saved.lastPlayedIds : [],
  gkStats: Object.assign(createEmptyStats(), saved?.gkStats || {}),
  gkCompletedDives: saved?.gkCompletedDives || {},
  gkUnlimitedDeck: Array.isArray(saved?.gkUnlimitedDeck) ? saved.gkUnlimitedDeck : [],
  gkLastPlayedIds: Array.isArray(saved?.gkLastPlayedIds) ? saved.gkLastPlayedIds : [],
  mp: {
    playerName: typeof saved?.mpName === 'string' ? saved.mpName : '',
    playerId: null,
    code: null,
    room: null,
    selectedPackId: 'all',
    eventSource: null,
    pollTimer: null,
    loading: false,
    error: ''
  }
};

function isWorldTheme() {
  return state.settings.theme === 'world';
}

function getActivePrompts() {
  return isWorldTheme() ? GK_PROMPTS : PROMPTS;
}

function getActiveDailyPrompts() {
  return isWorldTheme() ? GK_DAILY_PROMPTS : DAILY_PROMPTS;
}

function getActivePacks() {
  return isWorldTheme() ? GK_PACKS : PACKS;
}

function getActiveTiers() {
  return isWorldTheme() ? GK_TIERS : TIERS;
}

function getMaxMeters() {
  return isWorldTheme() && typeof GK_MAX_METERS === 'number' ? GK_MAX_METERS : 7000;
}

function getRoundMeters(pts) {
  const tiers = getActiveTiers();
  const tier = tiers[pts];
  return (tier && typeof tier.meters === 'number') ? tier.meters : pts * 10;
}

function getResultsMeters(results) {
  if (!Array.isArray(results)) return 0;
  return results.reduce((s, r) => s + (typeof r.meters === 'number' ? r.meters : getRoundMeters(r.pts)), 0);
}

function getCompletedMeters(comp) {
  if (!comp) return 0;
  if (typeof comp.meters === 'number') return comp.meters;
  if (Array.isArray(comp.results)) return getResultsMeters(comp.results);
  return (comp.score || 0) * 10;
}

function getBestMeters(themeStats) {
  if (!themeStats) return 0;
  return Math.max(themeStats.bestMeters || 0, (themeStats.bestScore || 0) * 10);
}

function getActiveRankInfo(totalPts) {
  return isWorldTheme() ? getGKRankInfo(totalPts) : getRankInfo(totalPts);
}

function getActiveCatchCatalog() {
  return isWorldTheme() ? GK_CATCH_CATALOG : CATCH_CATALOG;
}

function pickActiveCatch(meters) {
  return isWorldTheme() ? pickGKCatchForDepth(meters) : pickCatchForDepth(meters);
}

function getActiveCatchSVG(item, sizeClass = 'w-12 h-12') {
  return isWorldTheme() ? getGKCatchSVG(item, sizeClass) : getCatchSVG(item, sizeClass);
}

function getActiveDailyArchive(days = 7) {
  return isWorldTheme() ? getGKDailyArchive(days) : getDailyArchive(days);
}

function getActiveDailyDiveForDate(dt, isToday = false) {
  return isWorldTheme() ? getGKDailyDiveForDate(dt, isToday) : getDailyDiveForDate(dt, isToday);
}

function getThemeStats() {
  return isWorldTheme() ? state.gkStats : state.stats;
}

function setThemeStats(nextStats) {
  if (isWorldTheme()) state.gkStats = nextStats;
  else state.stats = nextStats;
}

function getThemeCompleted() {
  return isWorldTheme() ? state.gkCompletedDives : state.completedDives;
}

function setThemeCompleted(nextMap) {
  if (isWorldTheme()) state.gkCompletedDives = nextMap;
  else state.completedDives = nextMap;
}

function getThemeUnlimitedDeck() {
  return isWorldTheme() ? state.gkUnlimitedDeck : state.unlimitedDeck;
}

function setThemeUnlimitedDeck(arr) {
  if (isWorldTheme()) state.gkUnlimitedDeck = arr;
  else state.unlimitedDeck = arr;
}

function getThemeLastPlayedIds() {
  return isWorldTheme() ? state.gkLastPlayedIds : state.lastPlayedIds;
}

function setThemeLastPlayedIds(arr) {
  if (isWorldTheme()) state.gkLastPlayedIds = arr;
  else state.lastPlayedIds = arr;
}

function fisherYatesShuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawNonRepeatingPrompts(count = 7) {
  const pool = getActivePrompts();
  const allIds = pool.map(p => p.id);
  const validSet = new Set(allIds);
  let deck = getThemeUnlimitedDeck().filter(id => validSet.has(id));
  const lastIds = getThemeLastPlayedIds();

  const drawnIds = [];
  while (drawnIds.length < count && deck.length > 0) {
    drawnIds.push(deck.shift());
  }

  if (drawnIds.length < count) {
    const avoid = new Set([...drawnIds, ...lastIds]);
    const freshPool = fisherYatesShuffle(allIds.filter(id => !avoid.has(id)));
    const recentPool = fisherYatesShuffle(allIds.filter(id => avoid.has(id) && !drawnIds.includes(id)));
    deck = [...freshPool, ...recentPool];
    while (drawnIds.length < count && deck.length > 0) {
      drawnIds.push(deck.shift());
    }
  }

  if (deck.length === 0) {
    const drawnSet = new Set(drawnIds);
    const rest = fisherYatesShuffle(allIds.filter(id => !drawnSet.has(id)));
    const tail = fisherYatesShuffle(drawnIds);
    deck = [...rest, ...tail];
  }

  setThemeUnlimitedDeck(deck);
  setThemeLastPlayedIds(drawnIds);
  savePersisted();
  return drawnIds.map(getPromptById).filter(Boolean);
}
