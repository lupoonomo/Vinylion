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
      mpName: state.mp.playerName,
      user: state.user
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function createInitialDiverAnim(overrides = {}) {
  const initialDepth = typeof overrides.displayDepth === 'number' ? overrides.displayDepth : 0;
  return Object.assign({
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
    lastMilestone500: Math.floor(Math.max(0, initialDepth) / 500),
    milestoneFlash: 0,
    milestoneRings: [],
    planeTrails: [],
    planeThrowAt: 0,
    planeLandingStart: 0,
    boostEnergy: 0,
    lastBoostAt: 0,
    worldPanning: false,
    worldPanStart: 0,
    worldPanDuration: 1600
  }, overrides);
}

function resetDiverAnim(overrides = {}, preserveCreatures = true) {
  const creatures = preserveCreatures && Array.isArray(state.diverAnim?.creatures)
    ? state.diverAnim.creatures
    : [];
  Object.assign(state.diverAnim, createInitialDiverAnim({ creatures, ...overrides }));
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
  diverAnim: createInitialDiverAnim(),
  worldSkyIntro: true,
  expandedPromptIdx: null,
  pendingConfirmation: null, // { userInput, timedOut, suggestions: [{ canonical, pts }] }
  settings: Object.assign({ sound: true, idleMusic: true, idleMusicVolume: 0.75, idleMusicTrack: 'jingle_bells', idleMusicAutoCycle: true, timed: true, reducedMotion: false, theme: 'music' }, saved?.settings || {}),
  stats: Object.assign(createEmptyStats(), saved?.stats || {}),
  completedDives: saved?.completedDives || {}, // keyed by diveId -> { score, results, date }
  unlimitedDeck: Array.isArray(saved?.unlimitedDeck) ? saved.unlimitedDeck : [],
  lastPlayedIds: Array.isArray(saved?.lastPlayedIds) ? saved.lastPlayedIds : [],
  gkStats: Object.assign(createEmptyStats(), saved?.gkStats || {}),
  gkCompletedDives: saved?.gkCompletedDives || {},
  gkUnlimitedDeck: Array.isArray(saved?.gkUnlimitedDeck) ? saved.gkUnlimitedDeck : [],
  gkLastPlayedIds: Array.isArray(saved?.gkLastPlayedIds) ? saved.gkLastPlayedIds : [],
  user: (saved?.user && typeof saved.user.username === 'string' && typeof saved.user.token === 'string')
    ? {
        id: saved.user.id ?? null,
        username: saved.user.username,
        token: saved.user.token
      }
    : null,
  mp: {
    playerName: typeof saved?.mpName === 'string' && saved.mpName
      ? saved.mpName
      : (typeof saved?.user?.username === 'string' ? saved.user.username : ''),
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

const THEME_CONFIG = {
  music: {
    prompts: PROMPTS,
    dailyPrompts: DAILY_PROMPTS,
    packs: PACKS,
    tiers: TIERS,
    maxMeters: typeof MUSIC_MAX_METERS === 'number' ? MUSIC_MAX_METERS : 14000,
    getRankInfo,
    catchCatalog: CATCH_CATALOG,
    pickCatch: pickCatchForDepth,
    getCatchSVG,
    getDailyArchive,
    getDailyDiveForDate,
    keys: {
      stats: 'stats',
      completed: 'completedDives',
      deck: 'unlimitedDeck',
      lastPlayed: 'lastPlayedIds'
    }
  },
  world: {
    prompts: GK_PROMPTS,
    dailyPrompts: GK_DAILY_PROMPTS,
    packs: GK_PACKS,
    tiers: GK_TIERS,
    maxMeters: typeof GK_MAX_METERS === 'number' ? GK_MAX_METERS : 7000,
    getRankInfo: getGKRankInfo,
    catchCatalog: GK_CATCH_CATALOG,
    pickCatch: pickGKCatchForDepth,
    getCatchSVG: getGKCatchSVG,
    getDailyArchive: getGKDailyArchive,
    getDailyDiveForDate: getGKDailyDiveForDate,
    keys: {
      stats: 'gkStats',
      completed: 'gkCompletedDives',
      deck: 'gkUnlimitedDeck',
      lastPlayed: 'gkLastPlayedIds'
    }
  }
};

function isWorldTheme(theme = state.settings.theme) {
  return theme === 'world';
}

function getThemeConfig(theme = state.settings.theme) {
  return THEME_CONFIG[theme] || THEME_CONFIG.music;
}

function getActivePrompts(theme = state.settings.theme) { return getThemeConfig(theme).prompts; }
function getActiveDailyPrompts(theme = state.settings.theme) { return getThemeConfig(theme).dailyPrompts; }
function getActivePacks(theme = state.settings.theme) { return getThemeConfig(theme).packs; }
function getActiveTiers(theme = state.settings.theme) { return getThemeConfig(theme).tiers; }
function getMaxMeters(theme = state.settings.theme) { return getThemeConfig(theme).maxMeters; }
function getActiveRankInfo(totalPts, theme = state.settings.theme) { return getThemeConfig(theme).getRankInfo(totalPts); }
function getActiveCatchCatalog(theme = state.settings.theme) { return getThemeConfig(theme).catchCatalog; }
function pickActiveCatch(meters, theme = state.settings.theme) { return getThemeConfig(theme).pickCatch(meters); }
function getActiveCatchSVG(item, sizeClass = 'w-12 h-12', theme = state.settings.theme) { return getThemeConfig(theme).getCatchSVG(item, sizeClass); }
function getActiveDailyArchive(days = 7, theme = state.settings.theme) { return getThemeConfig(theme).getDailyArchive(days); }
function getActiveDailyDiveForDate(dt, isToday = false, theme = state.settings.theme) { return getThemeConfig(theme).getDailyDiveForDate(dt, isToday); }

function getRoundMeters(pts, theme = state.settings.theme) {
  const tier = getActiveTiers(theme)[pts];
  if (tier && typeof tier.meters === 'number') return tier.meters;
  return Math.round((pts / 700) * getMaxMeters(theme));
}

function getResultsMeters(results) {
  if (!Array.isArray(results)) return 0;
  return results.reduce((s, r) => s + (typeof r.meters === 'number' ? r.meters : getRoundMeters(r.pts)), 0);
}

function getCompletedMeters(comp) {
  if (!comp) return 0;
  if (typeof comp.meters === 'number') return comp.meters;
  if (Array.isArray(comp.results)) return getResultsMeters(comp.results);
  return Math.round(((comp.score || 0) / 700) * getMaxMeters());
}

function getBestMeters(themeStats) {
  if (!themeStats) return 0;
  return Math.max(themeStats.bestMeters || 0, (themeStats.bestScore || 0) * 10);
}

function getThemeState(key, theme = state.settings.theme) {
  return state[getThemeConfig(theme).keys[key]];
}

function setThemeState(key, value, theme = state.settings.theme) {
  state[getThemeConfig(theme).keys[key]] = value;
}

function getThemeStats(theme = state.settings.theme) { return getThemeState('stats', theme); }
function setThemeStats(nextStats, theme = state.settings.theme) { setThemeState('stats', nextStats, theme); }
function getThemeCompleted(theme = state.settings.theme) { return getThemeState('completed', theme); }
function setThemeCompleted(nextMap, theme = state.settings.theme) { setThemeState('completed', nextMap, theme); }
function getThemeUnlimitedDeck(theme = state.settings.theme) { return getThemeState('deck', theme); }
function setThemeUnlimitedDeck(arr, theme = state.settings.theme) { setThemeState('deck', arr, theme); }
function getThemeLastPlayedIds(theme = state.settings.theme) { return getThemeState('lastPlayed', theme); }
function setThemeLastPlayedIds(arr, theme = state.settings.theme) { setThemeState('lastPlayed', arr, theme); }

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
  return drawnIds.map(id => getPromptById(id)).filter(Boolean);
}
