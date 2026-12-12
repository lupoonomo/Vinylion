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

function levenshtein(a, b, maxDist = Infinity) {
  if (a === b) return 0;
  let m = a.length;
  let n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > maxDist) return maxDist + 1;
  if (m < n) {
    const tmp = a; a = b; b = tmp;
    const tmpL = m; m = n; n = tmpL;
  }
  const row = new Uint16Array(n + 1);
  for (let j = 0; j <= n; j++) row[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = i;
    let rowMin = i;
    const ai = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ai === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(row[j] + 1, prev + 1, row[j - 1] + cost);
      row[j - 1] = prev;
      prev = val;
      if (val < rowMin) rowMin = val;
    }
    row[n] = prev;
    if (rowMin > maxDist) return maxDist + 1;
  }
  return row[n];
}

function computeLetterMatchPct(a, b, threshold = 80) {
  if (!a || !b) return 0;
  if (a === b) return 100;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  const maxDist = Math.floor(maxLen * (1 - threshold / 100));
  const dist = levenshtein(a, b, maxDist);
  if (dist > maxDist) return 0;
  return Math.max(0, Math.round(((maxLen - dist) / maxLen) * 100));
}

function getNormalizedPromptEntries(promptObj) {
  if (promptObj._normEntries) return promptObj._normEntries;
  const entries = [];
  for (const entry of promptObj.answers) {
    const canonical = entry[0];
    const pts = entry[1];
    const normVariants = [];
    for (let i = 0; i < entry.length; i++) {
      if (i === 1) continue;
      const normCand = normalizeText(entry[i]);
      if (normCand) normVariants.push(normCand);
    }
    entries.push({ canonical, pts, normVariants });
  }
  promptObj._normEntries = entries;
  return entries;
}

function evaluateAnswer(promptObj, userInput) {
  const cleaned = normalizeText(userInput);
  if (!cleaned) return { exact: null, suggestions: [] };

  const threshold = 80;
  const candidatesMap = new Map();
  const entries = getNormalizedPromptEntries(promptObj);

  for (const { canonical, pts, normVariants } of entries) {
    for (const normCand of normVariants) {
      // 100% exact normalized match -> lock in immediately
      if (cleaned === normCand) {
        return { exact: { canonical, pts }, suggestions: [] };
      }

      // Require >= 3 letters to compute percentage match
      if (cleaned.length < 3) continue;

      const matchPct = computeLetterMatchPct(cleaned, normCand, threshold);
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

