// =========================================================================
// State & Persistence
// =========================================================================
const STORAGE_KEY = 'vinylion_state_v1';

function createDefaultSettings() {
  return {
    sound: true,
    idleMusic: true,
    idleMusicVolume: 0.75,
    idleMusicTrack: 'jingle_bells',
    idleMusicAutoCycle: true,
    timed: true,
    reducedMotion: false,
    theme: 'music'
  };
}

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

function normalizeStats(raw) {
  const base = createEmptyStats();
  if (!raw || typeof raw !== 'object') return base;
  return {
    divesCompleted: Number(raw.divesCompleted) || 0,
    streak: Number(raw.streak) || 0,
    lastDailyDateKey: raw.lastDailyDateKey || null,
    bestScore: Number(raw.bestScore) || 0,
    bestMeters: Number(raw.bestMeters) || 0,
    totalPoints: Number(raw.totalPoints) || 0,
    tierCounts: Object.assign(base.tierCounts, raw.tierCounts && typeof raw.tierCounts === 'object' ? raw.tierCounts : {}),
    caughtSpecies: (raw.caughtSpecies && typeof raw.caughtSpecies === 'object' && !Array.isArray(raw.caughtSpecies))
      ? { ...raw.caughtSpecies }
      : {}
  };
}

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}

function getProgressSnapshot() {
  return {
    settings: { ...createDefaultSettings(), ...state.settings },
    stats: normalizeStats(state.stats),
    completedDives: state.completedDives && typeof state.completedDives === 'object' ? { ...state.completedDives } : {},
    unlimitedDeck: Array.isArray(state.unlimitedDeck) ? [...state.unlimitedDeck] : [],
    lastPlayedIds: Array.isArray(state.lastPlayedIds) ? [...state.lastPlayedIds] : [],
    gkStats: normalizeStats(state.gkStats),
    gkCompletedDives: state.gkCompletedDives && typeof state.gkCompletedDives === 'object' ? { ...state.gkCompletedDives } : {},
    gkUnlimitedDeck: Array.isArray(state.gkUnlimitedDeck) ? [...state.gkUnlimitedDeck] : [],
    gkLastPlayedIds: Array.isArray(state.gkLastPlayedIds) ? [...state.gkLastPlayedIds] : [],
    mpName: typeof state.mp?.playerName === 'string' ? state.mp.playerName : '',
    updatedAt: state.progressUpdatedAt || Date.now()
  };
}

function applyProgressSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return;
  state.settings = Object.assign(createDefaultSettings(), snapshot.settings || {});
  state.stats = normalizeStats(snapshot.stats);
  state.completedDives = (snapshot.completedDives && typeof snapshot.completedDives === 'object' && !Array.isArray(snapshot.completedDives))
    ? { ...snapshot.completedDives }
    : {};
  state.unlimitedDeck = Array.isArray(snapshot.unlimitedDeck) ? [...snapshot.unlimitedDeck] : [];
  state.lastPlayedIds = Array.isArray(snapshot.lastPlayedIds) ? [...snapshot.lastPlayedIds] : [];
  state.gkStats = normalizeStats(snapshot.gkStats);
  state.gkCompletedDives = (snapshot.gkCompletedDives && typeof snapshot.gkCompletedDives === 'object' && !Array.isArray(snapshot.gkCompletedDives))
    ? { ...snapshot.gkCompletedDives }
    : {};
  state.gkUnlimitedDeck = Array.isArray(snapshot.gkUnlimitedDeck) ? [...snapshot.gkUnlimitedDeck] : [];
  state.gkLastPlayedIds = Array.isArray(snapshot.gkLastPlayedIds) ? [...snapshot.gkLastPlayedIds] : [];
  if (typeof snapshot.mpName === 'string' && snapshot.mpName) {
    state.mp.playerName = snapshot.mpName;
  } else if (state.user?.username && !state.mp.playerName) {
    state.mp.playerName = state.user.username;
  }
  state.progressUpdatedAt = Number(snapshot.updatedAt) || Date.now();
}

function hasAnyProgressInSnapshot(p) {
  if (!p || typeof p !== 'object') return false;
  return (
    (Number(p.stats?.divesCompleted) || 0) > 0 ||
    (Number(p.gkStats?.divesCompleted) || 0) > 0 ||
    Object.keys(p.completedDives || {}).length > 0 ||
    Object.keys(p.gkCompletedDives || {}).length > 0
  );
}

function mergeThemeStatsPair(cloudStatsRaw, localStatsRaw) {
  const c = normalizeStats(cloudStatsRaw);
  const l = normalizeStats(localStatsRaw);
  const tierCounts = { 100: 0, 85: 0, 60: 0, 30: 0, 15: 0, 10: 0, 0: 0 };
  for (const k of Object.keys(tierCounts)) {
    tierCounts[k] = (Number(c.tierCounts[k]) || 0) + (Number(l.tierCounts[k]) || 0);
  }
  const caughtSpecies = { ...c.caughtSpecies };
  for (const [spId, cnt] of Object.entries(l.caughtSpecies)) {
    caughtSpecies[spId] = (Number(caughtSpecies[spId]) || 0) + (Number(cnt) || 0);
  }
  let lastDailyDateKey = c.lastDailyDateKey || l.lastDailyDateKey || null;
  let streak = c.streak || 0;
  if (l.lastDailyDateKey && (!c.lastDailyDateKey || l.lastDailyDateKey > c.lastDailyDateKey)) {
    lastDailyDateKey = l.lastDailyDateKey;
    streak = Math.max(c.streak || 0, l.streak || 0);
  } else if (l.lastDailyDateKey && l.lastDailyDateKey === c.lastDailyDateKey) {
    streak = Math.max(c.streak || 0, l.streak || 0);
  }
  return {
    divesCompleted: c.divesCompleted + l.divesCompleted,
    streak,
    lastDailyDateKey,
    bestScore: Math.max(c.bestScore, l.bestScore),
    bestMeters: Math.max(c.bestMeters, l.bestMeters),
    totalPoints: c.totalPoints + l.totalPoints,
    tierCounts,
    caughtSpecies
  };
}

function mergeProgressSnapshots(cloud, local, localOwnerId, currentAuthUserId) {
  const hasCloud = Boolean(cloud && typeof cloud === 'object' && Object.keys(cloud).length > 0);
  const localHasProgress = hasAnyProgressInSnapshot(local);

  // Different Google account previously cached in this browser: never leak its progress into the new account
  if (localOwnerId && localOwnerId !== currentAuthUserId) {
    if (hasCloud) {
      return { merged: cloud, shouldUpload: false };
    }
    return {
      merged: {
        settings: local.settings || createDefaultSettings(),
        stats: createEmptyStats(),
        completedDives: {},
        unlimitedDeck: [],
        lastPlayedIds: [],
        gkStats: createEmptyStats(),
        gkCompletedDives: {},
        gkUnlimitedDeck: [],
        gkLastPlayedIds: [],
        mpName: '',
        updatedAt: Date.now()
      },
      shouldUpload: false
    };
  }

  // First cloud save for this Google account: upload local progress if any exists
  if (!hasCloud) {
    return { merged: local, shouldUpload: localHasProgress };
  }

  // Same Google user cached locally: resolve by timestamp + union of completed dives
  if (localOwnerId === currentAuthUserId) {
    const localTs = Number(local.updatedAt) || 0;
    const cloudTs = Number(cloud.updatedAt) || 0;
    const extraMusicDives = Object.keys(local.completedDives || {}).some(k => !cloud.completedDives?.[k]);
    const extraGkDives = Object.keys(local.gkCompletedDives || {}).some(k => !cloud.gkCompletedDives?.[k]);
    if (localTs > cloudTs && localHasProgress) {
      return {
        merged: {
          ...local,
          completedDives: { ...(cloud.completedDives || {}), ...(local.completedDives || {}) },
          gkCompletedDives: { ...(cloud.gkCompletedDives || {}), ...(local.gkCompletedDives || {}) },
          updatedAt: Date.now()
        },
        shouldUpload: true
      };
    }
    if (extraMusicDives || extraGkDives) {
      return {
        merged: {
          ...cloud,
          completedDives: { ...(local.completedDives || {}), ...(cloud.completedDives || {}) },
          gkCompletedDives: { ...(local.gkCompletedDives || {}), ...(cloud.gkCompletedDives || {}) },
          updatedAt: Date.now()
        },
        shouldUpload: true
      };
    }
    return { merged: cloud, shouldUpload: false };
  }

  // Pure guest played locally, now signing into an existing Google account with cloud progress
  if (!localHasProgress) {
    return { merged: cloud, shouldUpload: false };
  }

  return {
    merged: {
      settings: Object.assign(createDefaultSettings(), local.settings || {}, cloud.settings || {}),
      stats: mergeThemeStatsPair(cloud.stats, local.stats),
      completedDives: { ...(local.completedDives || {}), ...(cloud.completedDives || {}) },
      unlimitedDeck: Array.isArray(cloud.unlimitedDeck) && cloud.unlimitedDeck.length ? cloud.unlimitedDeck : (local.unlimitedDeck || []),
      lastPlayedIds: Array.isArray(cloud.lastPlayedIds) && cloud.lastPlayedIds.length ? cloud.lastPlayedIds : (local.lastPlayedIds || []),
      gkStats: mergeThemeStatsPair(cloud.gkStats, local.gkStats),
      gkCompletedDives: { ...(local.gkCompletedDives || {}), ...(cloud.gkCompletedDives || {}) },
      gkUnlimitedDeck: Array.isArray(cloud.gkUnlimitedDeck) && cloud.gkUnlimitedDeck.length ? cloud.gkUnlimitedDeck : (local.gkUnlimitedDeck || []),
      gkLastPlayedIds: Array.isArray(cloud.gkLastPlayedIds) && cloud.gkLastPlayedIds.length ? cloud.gkLastPlayedIds : (local.gkLastPlayedIds || []),
      mpName: cloud.mpName || local.mpName || '',
      updatedAt: Date.now()
    },
    shouldUpload: true
  };
}

function resetProgressForSignOut() {
  state.ownerAuthUserId = null;
  state.stats = createEmptyStats();
  state.completedDives = {};
  state.unlimitedDeck = [];
  state.lastPlayedIds = [];
  state.gkStats = createEmptyStats();
  state.gkCompletedDives = {};
  state.gkUnlimitedDeck = [];
  state.gkLastPlayedIds = [];
  state.mp.playerName = '';
  state.progressUpdatedAt = Date.now();
}

function savePersisted(opts = {}) {
  const syncCloud = opts.syncCloud !== false;
  const immediate = Boolean(opts.immediate);
  state.progressUpdatedAt = Date.now();
  try {
    const payload = {
      ownerAuthUserId: state.ownerAuthUserId || null,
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
      user: state.user,
      updatedAt: state.progressUpdatedAt
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}

  if (syncCloud && typeof scheduleCloudProgressSave === 'function') {
    scheduleCloudProgressSave(immediate);
  }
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
  settings: Object.assign(createDefaultSettings(), saved?.settings || {}),
  stats: normalizeStats(saved?.stats),
  completedDives: saved?.completedDives || {}, // keyed by diveId -> { score, results, date }
  unlimitedDeck: Array.isArray(saved?.unlimitedDeck) ? saved.unlimitedDeck : [],
  lastPlayedIds: Array.isArray(saved?.lastPlayedIds) ? saved.lastPlayedIds : [],
  gkStats: normalizeStats(saved?.gkStats),
  gkCompletedDives: saved?.gkCompletedDives || {},
  gkUnlimitedDeck: Array.isArray(saved?.gkUnlimitedDeck) ? saved.gkUnlimitedDeck : [],
  gkLastPlayedIds: Array.isArray(saved?.gkLastPlayedIds) ? saved.gkLastPlayedIds : [],
  ownerAuthUserId: typeof saved?.ownerAuthUserId === 'string' ? saved.ownerAuthUserId : null,
  progressUpdatedAt: Number(saved?.updatedAt) || 0,
  user: (saved?.user && typeof saved.user.authUserId === 'string')
    ? {
        authUserId: saved.user.authUserId,
        email: saved.user.email || '',
        fullName: saved.user.fullName || '',
        avatarUrl: saved.user.avatarUrl || '',
        id: saved.user.id ?? null,
        username: typeof saved.user.username === 'string' ? saved.user.username : ''
      }
    : null,
  mp: {
    playerName: typeof saved?.mpName === 'string' && saved.mpName
      ? saved.mpName
      : (saved?.user?.authUserId && typeof saved?.user?.username === 'string' ? saved.user.username : ''),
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
