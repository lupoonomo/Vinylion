// =========================================================================
// State & Persistence
// =========================================================================
const STORAGE_KEY = 'vinylion_state_v1';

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
      lastPlayedIds: state.lastPlayedIds
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

const saved = loadPersisted();

const state = {
  view: 'daily', // 'daily' | 'unlimited' | 'packs' | 'archive'
  packFilter: 'All', // 'All' | 'Genre-Based' | 'Era-Based' | 'Video Game' | 'Classic'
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
    caughtFish: null
  },
  expandedPromptIdx: null,
  pendingConfirmation: null, // { userInput, timedOut, suggestions: [{ canonical, pts }] }
  settings: Object.assign({ sound: true, timed: true, reducedMotion: false }, saved?.settings || {}),
  stats: Object.assign({
    divesCompleted: 0,
    streak: 0,
    lastDailyDateKey: null,
    bestScore: 0,
    totalPoints: 0,
    tierCounts: { 100: 0, 85: 0, 60: 0, 30: 0, 15: 0, 10: 0, 0: 0 },
    caughtSpecies: {}
  }, saved?.stats || {}),
  completedDives: saved?.completedDives || {}, // keyed by diveId -> { score, results, date }
  unlimitedDeck: Array.isArray(saved?.unlimitedDeck) ? saved.unlimitedDeck : [],
  lastPlayedIds: Array.isArray(saved?.lastPlayedIds) ? saved.lastPlayedIds : []
};

function fisherYatesShuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawNonRepeatingPrompts(count = 7) {
  const allIds = PROMPTS.map(p => p.id);
  const validSet = new Set(allIds);
  state.unlimitedDeck = state.unlimitedDeck.filter(id => validSet.has(id));

  const drawnIds = [];
  while (drawnIds.length < count && state.unlimitedDeck.length > 0) {
    drawnIds.push(state.unlimitedDeck.shift());
  }

  if (drawnIds.length < count) {
    const avoid = new Set([...drawnIds, ...state.lastPlayedIds]);
    const freshPool = fisherYatesShuffle(allIds.filter(id => !avoid.has(id)));
    const recentPool = fisherYatesShuffle(allIds.filter(id => avoid.has(id) && !drawnIds.includes(id)));
    state.unlimitedDeck = [...freshPool, ...recentPool];
    while (drawnIds.length < count && state.unlimitedDeck.length > 0) {
      drawnIds.push(state.unlimitedDeck.shift());
    }
  }

  if (state.unlimitedDeck.length === 0) {
    const drawnSet = new Set(drawnIds);
    const rest = fisherYatesShuffle(allIds.filter(id => !drawnSet.has(id)));
    const tail = fisherYatesShuffle(drawnIds);
    state.unlimitedDeck = [...rest, ...tail];
  }

  state.lastPlayedIds = drawnIds;
  savePersisted();
  return drawnIds.map(getPromptById).filter(Boolean);
}

