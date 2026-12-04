// =========================================================================
// Fuzzy Answer Matcher
// =========================================================================
function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/^(the|a|an)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function computeLetterMatchPct(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 100;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  const dist = levenshtein(a, b);
  return Math.max(0, Math.round(((maxLen - dist) / maxLen) * 100));
}

function evaluateAnswer(promptObj, userInput) {
  const cleaned = normalizeText(userInput);
  if (!cleaned) return { exact: null, suggestions: [] };

  const threshold = 80;
  const candidatesMap = new Map();

  for (const entry of promptObj.answers) {
    const canonical = entry[0];
    const pts = entry[1];
    const variants = [canonical, ...entry.slice(2)];

    for (const v of variants) {
      const normCand = normalizeText(v);
      if (!normCand) continue;

      // 100% exact normalized match -> lock in immediately
      if (cleaned === normCand) {
        return { exact: { canonical, pts }, suggestions: [] };
      }

      // Require >= 3 letters to compute percentage match
      if (cleaned.length < 3) continue;

      const matchPct = computeLetterMatchPct(cleaned, normCand);
      if (matchPct >= threshold) {
        const prev = candidatesMap.get(canonical);
        if (!prev || matchPct > prev.matchPct) {
          candidatesMap.set(canonical, { canonical, pts, matchPct });
        }
      }
    }
  }

  const suggestions = Array.from(candidatesMap.values())
    .sort((a, b) => b.matchPct - a.matchPct)
    .slice(0, 3);

  return { exact: null, suggestions };
}

// Deterministic pseudo-percentage for how many players picked an answer
function getAnswerPickPct(promptId, canonical, pts) {
  const tiers = typeof getActiveTiers === 'function' ? getActiveTiers() : TIERS;
  const tier = tiers[pts];
  if (!tier || pts === 0) return 0;
  let hash = 0;
  const key = promptId + ':' + canonical;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) - hash) + key.charCodeAt(i);
    hash |= 0;
  }
  const frac = (Math.abs(hash) % 1000) / 1000;
  const val = tier.pctRange[0] + frac * (tier.pctRange[1] - tier.pctRange[0]);
  return Math.round(val * 10) / 10;
}

function computePercentile(totalPts) {
  // Smooth realistic curve from 0 to 700
  if (totalPts <= 0) return 1;
  if (totalPts >= 600) return 99;
  const pct = Math.round(100 / (1 + Math.exp(-(totalPts - 245) / 72)));
  return Math.max(2, Math.min(99, pct));
}

