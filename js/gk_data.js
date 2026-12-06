// =========================================================================
// ATLASION / WORLD FLIGHT — Grade 1 to Grade 12 General Knowledge Mode
// =========================================================================

const GK_MAX_METERS = 9100;

const GK_TIERS = {
  100: { name: 'Valedictorian',  short: 'Genius',  pts: 100, meters: 1300, emoji: '🎓', css: 'tier-100', desc: 'AP / Olympiad brilliance! Soars across continents.', pctRange: [0.2, 1.4] },
  85:  { name: 'Honors Scholar', short: 'Honors',  pts: 85,  meters: 1100, emoji: '🏆', css: 'tier-85',  desc: 'High-school mastery & deep trivia.',                pctRange: [1.5, 4.8] },
  60:  { name: 'Dean\'s List',   short: 'Scholar', pts: 60,  meters: 800,  emoji: '📜', css: 'tier-60',  desc: 'Strong middle-to-high-school knowledge.',           pctRange: [5.0, 12.5] },
  30:  { name: 'Honor Roll',     short: 'Solid',   pts: 30,  meters: 450,  emoji: '📖', css: 'tier-30',  desc: 'Well-known classroom favorite.',                    pctRange: [13.0, 27.0] },
  15:  { name: 'Tricky Pick',    short: 'Clever',  pts: 15,  meters: 250,  emoji: '💡', css: 'tier-15',  desc: 'The "smart" answer everyone guesses first!',        pctRange: [18.0, 31.0] },
  10:  { name: 'Grade 1 Basics', short: 'Basics',  pts: 10,  meters: 150,  emoji: '✏️', css: 'tier-10',  desc: 'Everyday elementary pick. Crisp street glide!',     pctRange: [28.0, 58.0] },
  0:   { name: 'Paper Jam',      short: 'Miss',    pts: 0,   meters: 0,    emoji: '⬛', css: 'tier-0',   desc: 'No valid match before landing.',                    pctRange: [0, 0] }
};

function getGKTierIcon(pts, sizeClass = 'w-5 h-5') {
  const svgs = {
    100: `<defs><linearGradient id="gWorld100" x1="2" y1="3" x2="22" y2="19" gradientUnits="userSpaceOnUse"><stop stop-color="#fde047"/><stop offset="0.55" stop-color="#f0abfc"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs><path d="M6 10.5v4.9c0 1.9 2.7 3.4 6 3.4s6-1.5 6-3.4v-4.9l-6 3-6-3z" fill="#3b0764" stroke="#e9d5ff" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 3.5L2 8.5l10 5 10-5-10-5z" fill="url(#gWorld100)" stroke="#fef08a" stroke-width="1.3" stroke-linejoin="round"/><path d="M20 9.5v6.2" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="17" r="1.4" fill="#fde047"/><circle cx="12" cy="8.5" r="1.2" fill="#ffffff"/>`,
    85:  `<defs><linearGradient id="gWorld85" x1="6" y1="3" x2="18" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#fef08a"/><stop offset="0.5" stop-color="#fb923c"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs><path d="M7 5.5H4.4a1.4 1.4 0 00-1.4 1.4v1.1c0 2 1.5 3.6 3.5 3.8l.9.1M17 5.5h2.6a1.4 1.4 0 011.4 1.4v1.1c0 2-1.5 3.6-3.5 3.8l-.9.1" stroke="#fed7aa" stroke-width="1.6" stroke-linecap="round"/><path d="M12 14.5v3.5M8 20.5h8M9.5 18h5" stroke="#fed7aa" stroke-width="1.7" stroke-linecap="round"/><path d="M6.8 4h10.4v5.3a5.2 5.2 0 01-10.4 0V4z" fill="url(#gWorld85)" stroke="#fef08a" stroke-width="1.35" stroke-linejoin="round"/><path d="M12 6.4l.7 1.4 1.5.2-1.1 1.1.3 1.5L12 9.9l-1.4.7.3-1.5-1.1-1.1 1.5-.2.7-1.4z" fill="#fffbeb"/>`,
    60:  `<rect x="4.5" y="3.5" width="13.5" height="17" rx="2" fill="#082f49" stroke="#2dd4bf" stroke-width="1.6"/><path d="M7.8 8h7M7.8 11.2h5.2M7.8 14.4h3.5" stroke="#bae6fd" stroke-width="1.45" stroke-linecap="round"/><path d="M15.6 17.5l-.8 3.6 1.7-1.1 1.7 1.1-.8-3.6" fill="#0284c7" stroke="#fde047" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16.5" cy="15.5" r="3" fill="#2dd4bf" stroke="#ecfeff" stroke-width="1.3"/><circle cx="16.5" cy="15.5" r="1.1" fill="#042f2e"/>`,
    30:  `<path d="M2.5 5.5c3-.8 6.4-.3 9.5 1.7v12.3c-3.1-1.7-6.5-2.1-9.5-1.3V5.5z" fill="#1e3a8a" stroke="#7dd3fc" stroke-width="1.6" stroke-linejoin="round"/><path d="M21.5 5.5c-3-.8-6.4-.3-9.5 1.7v12.3c3.1-1.7 6.5-2.1 9.5-1.3V5.5z" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/><path d="M5.2 9.4c1.5-.2 2.9 0 4.2.5M5.2 12.8c1.5-.2 2.9 0 4.2.5M14.6 9.9c1.3-.5 2.7-.7 4.2-.5M14.6 13.3c1.3-.5 2.7-.7 4.2-.5" stroke="#e0f2fe" stroke-width="1.25" stroke-linecap="round"/>`,
    15:  `<path d="M12 2v2M4.8 5.2l1.4 1.4M19.2 5.2l-1.4 1.4M3 11h2M19 11h2" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/><path d="M8.4 14.4a5.3 5.3 0 117.2 0c-.7.7-1.1 1.5-1.2 2.6H9.6c-.1-1.1-.5-1.9-1.2-2.6z" fill="#fef08a" stroke="#d97706" stroke-width="1.45" stroke-linejoin="round"/><path d="M10.4 12.4l1.6 1.6 1.6-1.6M12 14v2.8" stroke="#92400e" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/><rect x="9.5" y="17.2" width="5" height="3.6" rx="1.2" fill="#334155" stroke="#cbd5e1" stroke-width="1.2"/>`,
    10:  `<path d="M16.4 3.8a1.7 1.7 0 012.4 0l1.4 1.4a1.7 1.7 0 010 2.4l-1.5 1.5-3.8-3.8 1.5-1.5z" fill="#fb7185" stroke="#ffe4e6" stroke-width="1.2" stroke-linejoin="round"/><path d="M14.9 5.3l3.8 3.8-1.4 1.4-3.8-3.8 1.4-1.4z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.1" stroke-linejoin="round"/><path d="M13.5 6.7l3.8 3.8-7.6 7.6-3.8-3.8 7.6-7.6z" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.25" stroke-linejoin="round"/><path d="M5.9 14.3l3.8 3.8-5.2 1.4 1.4-5.2z" fill="#fde68a" stroke="#e2e8f0" stroke-width="1.2" stroke-linejoin="round"/><path d="M4.5 19.5l2-.5-1.5-1.5-.5 2z" fill="#0f172a"/>`,
    0:   `<path d="M6 3.5h8.2L18.5 7.8V20a1.5 1.5 0 01-1.5 1.5H6A1.5 1.5 0 014.5 20V5A1.5 1.5 0 016 3.5z" fill="#1e293b" stroke="#64748b" stroke-width="1.5" stroke-linejoin="round"/><path d="M14.2 3.5V7.8h4.3" stroke="#94a3b8" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 11.5l5 5M14 11.5l-5 5" stroke="#f87171" stroke-width="2" stroke-linecap="round"/>`
  };
  return `<svg viewBox="0 0 24 24" class="${sizeClass} inline-block shrink-0" fill="none" aria-hidden="true">${svgs[pts] || svgs[0]}</svg>`;
}

const GK_FLIGHT_ZONES = [
  { min: 0,    max: 150, name: 'Neighborhood Block',    rank: 'Paper Folder',   color: '#38bdf8' },
  { min: 151,  max: 250, name: 'City Boulevard',        rank: 'Street Flyer',   color: '#60a5fa' },
  { min: 251,  max: 350, name: 'Capital Skyline',       rank: 'Globe Trotter',  color: '#2dd4bf' },
  { min: 351,  max: 449, name: 'Wonders Corridor',      rank: 'World Scholar',  color: '#fb923c' },
  { min: 450,  max: 700, name: 'Seven Wonders Horizon', rank: 'Grand Explorer', color: '#e879f9' }
];

function getGKRankInfo(totalPts) {
  for (const z of GK_FLIGHT_ZONES) {
    if (totalPts >= z.min && totalPts <= z.max) return z;
  }
  return GK_FLIGHT_ZONES[GK_FLIGHT_ZONES.length - 1];
}

// --- 28 World Wonders & Famous Places Collectibles (Common -> Mythic) ---
const GK_CATCH_CATALOG = [
  // Common (0m - 980m)
  { id: 'paper-glider',     name: 'Sidewalk Paper Glider',    emoji: '✈️', rarity: 'Common',    minM: 0,    maxM: 240,  color: '#94a3b8', desc: 'Landed just past the corner mailbox on your street.' },
  { id: 'yellow-cab',       name: 'Midtown Yellow Cab',       emoji: '🚕', rarity: 'Common',    minM: 70,   maxM: 440,  color: '#94a3b8', desc: 'Glided beside a bustling avenue crosswalk.' },
  { id: 'double-decker',    name: 'London Double-Decker',     emoji: '🚌', rarity: 'Common',    minM: 200,  maxM: 620,  color: '#94a3b8', desc: 'Cruised past crimson buses along Piccadilly.' },
  { id: 'cafe-croissant',   name: 'Montmartre Café Stamp',    emoji: '🥐', rarity: 'Common',    minM: 360,  maxM: 780,  color: '#94a3b8', desc: 'Touchdown outside a sunny Parisian sidewalk bistro.' },
  { id: 'venice-gondola',   name: 'Grand Canal Gondola',      emoji: '🛶', rarity: 'Common',    minM: 550,  maxM: 980,  color: '#94a3b8', desc: 'Skimmed gently over Venetian canal bridges.' },

  // Uncommon (850m - 2400m)
  { id: 'eiffel-crest',     name: 'Eiffel Tower Pin',         emoji: '🗼', rarity: 'Uncommon',  minM: 850,  maxM: 1360, color: '#38bdf8', desc: 'Caught the breeze high above the Champ de Mars.' },
  { id: 'big-ben-bell',     name: 'Elizabeth Tower Chime',    emoji: '🕰️', rarity: 'Uncommon',  minM: 1070, maxM: 1660, color: '#38bdf8', desc: 'Sailed right past the Westminster clock face.' },
  { id: 'liberty-torch',    name: 'Liberty Torch Emblem',     emoji: '🗽', rarity: 'Uncommon',  minM: 1360, maxM: 1950, color: '#38bdf8', desc: 'Rode harbor updrafts over New York Bay.' },
  { id: 'pisa-tilt',        name: 'Leaning Tower of Pisa',    emoji: '🏛️', rarity: 'Uncommon',  minM: 1620, maxM: 2210, color: '#38bdf8', desc: 'Banked at a jaunty 4-degree angle over Tuscany.' },
  { id: 'golden-gate',      name: 'Golden Gate Span',         emoji: '🌉', rarity: 'Uncommon',  minM: 1880, maxM: 2400, color: '#38bdf8', desc: 'Soared through San Francisco bay fog in International Orange.' },

  // Rare (2200m - 4350m)
  { id: 'colosseum-arch',   name: 'Roman Colosseum Seal',     emoji: '🏟️', rarity: 'Rare',      minM: 2200, maxM: 2920, color: '#2dd4bf', desc: 'Circled the ancient travertine arches of Rome.' },
  { id: 'parthenon-pillar', name: 'Acropolis Parthenon',      emoji: '🏛️', rarity: 'Rare',      minM: 2660, maxM: 3440, color: '#2dd4bf', desc: 'Glided over marble Doric columns in Athens.' },
  { id: 'fuji-pagoda',      name: 'Mt. Fuji & Chureito',      emoji: '🗻', rarity: 'Rare',      minM: 3050, maxM: 3840, color: '#2dd4bf', desc: 'Soared across cherry-blossom winds toward Japan\'s sacred peak.' },
  { id: 'sydney-sails',     name: 'Sydney Opera Sails',       emoji: '⛵', rarity: 'Rare',      minM: 3440, maxM: 4160, color: '#2dd4bf', desc: 'Dipped above Bennelong Point\'s gleaming white shells.' },
  { id: 'stonehenge-ring',  name: 'Stonehenge Solstice',      emoji: '🪨', rarity: 'Rare',      minM: 3700, maxM: 4350, color: '#2dd4bf', desc: 'Threaded the ancient sarsen stones of Salisbury Plain.' },

  // Epic (4030m - 6440m)
  { id: 'petra-treasury',   name: 'Petra Rose Treasury',      emoji: '🏜️', rarity: 'Epic',      minM: 4030, maxM: 4880, color: '#fb923c', desc: 'Emerged through the narrow Siq into Jordan\'s rose-red wonder.' },
  { id: 'christ-redeemer',  name: 'Corcovado Redeemer',       emoji: '⛰️', rarity: 'Epic',      minM: 4550, maxM: 5400, color: '#fb923c', desc: 'Soared over Rio\'s mountain crest above Guanabara Bay.' },
  { id: 'chichen-itza',     name: 'El Castillo of Chichén',   emoji: '🔺', rarity: 'Epic',      minM: 5070, maxM: 5920, color: '#fb923c', desc: 'Glided above the feathered serpent steps in Yucatán.' },
  { id: 'angkor-wat',       name: 'Angkor Wat Lotus Spires',  emoji: '🏯', rarity: 'Epic',      minM: 5590, maxM: 6440, color: '#fb923c', desc: 'Crossed Cambodia\'s ancient moat at golden hour.' },

  // Legendary (6110m - 7860m)
  { id: 'great-wall',       name: 'Great Wall Watchtower',    emoji: '🧱', rarity: 'Legendary', minM: 6110, maxM: 6960, color: '#e879f9', desc: 'Rode mountain thermals along thousands of miles of stone.' },
  { id: 'taj-mahal',        name: 'Taj Mahal Ivory Dome',     emoji: '🕌', rarity: 'Legendary', minM: 6560, maxM: 7340, color: '#e879f9', desc: 'Mirrored in the Yamuna reflection pool at twilight.' },
  { id: 'machu-picchu',     name: 'Machu Picchu Citadel',     emoji: '🏔️', rarity: 'Legendary', minM: 6960, maxM: 7670, color: '#e879f9', desc: 'Reached the cloud-wrapped Inca terraces high in the Andes.' },
  { id: 'burj-spire',       name: 'Burj Khalifa Cloudspire',  emoji: '🏙️', rarity: 'Legendary', minM: 7280, maxM: 7860, color: '#e879f9', desc: 'Cleared the tallest skyscraper on Earth under desert stars.' },

  // Mythic (7600m - 9100m)
  { id: 'great-pyramid',    name: 'Great Pyramid of Giza',    emoji: '🔺', rarity: 'Mythic',    minM: 7600, maxM: 8380, color: '#fde047', desc: 'The oldest of the Seven Wonders, glowing under cosmic skies.' },
  { id: 'moai-easter',      name: 'Rapa Nui Moai Monolith',   emoji: '🗿', rarity: 'Mythic',    minM: 7930, maxM: 8650, color: '#fde047', desc: 'Crossed the Pacific horizon to Easter Island\'s ancient statues.' },
  { id: 'hanging-gardens',  name: 'Hanging Gardens Crown',    emoji: '🌿', rarity: 'Mythic',    minM: 8320, maxM: 8900, color: '#fde047', desc: 'Mythic terraced oasis floating high in ancient Babylon.' },
  { id: 'world-compass',    name: 'Grand Atlas Compass',      emoji: '🧭', rarity: 'Mythic',    minM: 8650, maxM: 9100, color: '#fde047', desc: 'Master of K–12 knowledge—circumnavigated the Wonders Horizon!' }
];

function pickGKCatchForDepth(meters) {
  const m = Math.max(0, Math.min(GK_MAX_METERS, meters));
  const matching = GK_CATCH_CATALOG.filter(f => m >= f.minM && m <= f.maxM);
  if (matching.length > 0) {
    return matching[Math.floor(Math.random() * matching.length)];
  }
  let closest = GK_CATCH_CATALOG[0];
  let bestDist = Infinity;
  for (const f of GK_CATCH_CATALOG) {
    const mid = (f.minM + f.maxM) / 2;
    const d = Math.abs(m - mid);
    if (d < bestDist) { bestDist = d; closest = f; }
  }
  return closest;
}

function getGKCatchSVG(item, sizeClass = 'w-12 h-12') {
  const id = item ? item.id : 'paper-glider';
  const shapes = {
    'paper-glider': `
      <path d="M8 34L54 14L40 50L28 38L8 34Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/>
      <path d="M54 14L28 38L27 49L34 41" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6" stroke-linejoin="round"/>`,
    'yellow-cab': `
      <rect x="10" y="30" width="44" height="16" rx="5" fill="#facc15" stroke="#fef08a" stroke-width="1.8"/>
      <path d="M18 30l5-10h18l5 10" fill="#fde047" stroke="#fef08a" stroke-width="1.6"/>
      <rect x="27" y="16" width="10" height="4" rx="1" fill="#0f172a" stroke="#fef08a" stroke-width="1"/>
      <circle cx="20" cy="46" r="5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
      <circle cx="44" cy="46" r="5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>`,
    'double-decker': `
      <rect x="12" y="16" width="40" height="30" rx="5" fill="#e11d48" stroke="#fda4af" stroke-width="1.8"/>
      <rect x="16" y="20" width="9" height="7" rx="1.5" fill="#e0f2fe"/><rect x="28" y="20" width="9" height="7" rx="1.5" fill="#e0f2fe"/><rect x="40" y="20" width="8" height="7" rx="1.5" fill="#e0f2fe"/>
      <rect x="16" y="32" width="12" height="8" rx="1.5" fill="#bae6fd"/><rect x="32" y="32" width="12" height="8" rx="1.5" fill="#bae6fd"/>
      <circle cx="21" cy="48" r="4.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.4"/><circle cx="43" cy="48" r="4.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.4"/>`,
    'cafe-croissant': `
      <path d="M14 38c4-14 32-14 36 0-6 5-30 5-36 0z" fill="#f59e0b" stroke="#fde68a" stroke-width="1.8"/>
      <path d="M24 27l-2 12M32 25v15M40 27l2 12" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>`,
    'venice-gondola': `
      <path d="M8 34c8 10 40 10 48-2l-6 10c-12 6-30 6-40-2z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
      <path d="M8 34l-3-9 5 4" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
      <path d="M24 34h16v-5H24z" fill="#e11d48"/>
      <path d="M14 48c8-2 28-2 36 0" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>`,
    'eiffel-crest': `
      <path d="M32 8l3 14 11 32h-7l-4-10h-6l-4 10h-7l11-32 3-14z" fill="#64748b" stroke="#fde68a" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M25 32h14M22 41h20" stroke="#fbbf24" stroke-width="1.8"/>`,
    'big-ben-bell': `
      <rect x="24" y="20" width="16" height="36" fill="#d97706" stroke="#fde68a" stroke-width="1.6"/>
      <path d="M24 20l8-13 8 13z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.4"/>
      <circle cx="32" cy="30" r="5.5" fill="#fef9c3" stroke="#78350f" stroke-width="1.4"/>
      <path d="M32 27v3l2 2" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>`,
    'liberty-torch': `
      <path d="M32 10c4 4 6 9 0 14-6-5-4-10 0-14z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.5"/>
      <path d="M25 26h14l-3 7H28l-3-7z" fill="#2dd4bf" stroke="#99f6e4" stroke-width="1.6"/>
      <rect x="29" y="33" width="6" height="22" rx="2" fill="#14b8a6" stroke="#99f6e4" stroke-width="1.5"/>`,
    'pisa-tilt': `
      <g transform="rotate(9 32 34)">
        <rect x="24" y="13" width="16" height="40" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>
        <path d="M24 21h16M24 29h16M24 37h16M24 45h16" stroke="#64748b" stroke-width="1.5"/>
        <rect x="27" y="8" width="10" height="5" fill="#cbd5e1" stroke="#64748b" stroke-width="1.2"/>
      </g>`,
    'golden-gate': `
      <path d="M18 14v40M46 14v40" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
      <path d="M6 40h52" stroke="#f87171" stroke-width="3"/>
      <path d="M6 22c6 12 8 18 12 18M18 16c9 18 19 18 28 0M46 16c4 0 6 6 12 24" fill="none" stroke="#fca5a5" stroke-width="1.8"/>`,
    'colosseum-arch': `
      <path d="M10 48V24c12-4 32-4 44 0v24H10z" fill="#d6b48c" stroke="#fef3c7" stroke-width="1.7"/>
      <path d="M10 26l20-8v28H10z" fill="#b8926a"/>
      <path d="M16 46v-7a3 3 0 016 0v7M29 46v-7a3 3 0 016 0v7M42 46v-7a3 3 0 016 0v7" fill="#1e293b"/>
      <path d="M16 33v-5a3 3 0 016 0v5M29 33v-5a3 3 0 016 0v5M42 33v-5a3 3 0 016 0v5" fill="#1e293b"/>`,
    'parthenon-pillar': `
      <path d="M10 24l22-11 22 11H10z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.6"/>
      <rect x="13" y="24" width="38" height="4" fill="#cbd5e1"/>
      <path d="M17 28v20M24.5 28v20M32 28v20M39.5 28v20M47 28v20" stroke="#e2e8f0" stroke-width="3.2"/>
      <rect x="10" y="48" width="44" height="5" rx="1" fill="#94a3b8"/>`,
    'fuji-pagoda': `
      <path d="M8 50L27 20h10l19 30H8z" fill="#334155" stroke="#93c5fd" stroke-width="1.6"/>
      <path d="M27 20h10l5 8-5-2-5 3-5-3-5 2z" fill="#f8fafc"/>
      <path d="M36 28h14l-2 4H38zM37 36h12l-2 4H39z" fill="#e11d48"/>
      <rect x="40" y="28" width="6" height="22" fill="#be123c" stroke="#fda4af" stroke-width="1"/>`,
    'sydney-sails': `
      <path d="M10 48c3-16 14-26 22-28-2 10 0 20 2 28H10z" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.6"/>
      <path d="M24 48c4-14 14-22 22-24-2 9-1 17 1 24H24z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.6"/>
      <path d="M38 48c3-10 10-16 16-17-1 6-1 12 0 17H38z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.4"/>
      <path d="M8 50h48" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>`,
    'stonehenge-ring': `
      <rect x="14" y="28" width="7" height="22" rx="1" fill="#64748b" stroke="#cbd5e1" stroke-width="1.3"/>
      <rect x="28" y="24" width="8" height="26" rx="1" fill="#475569" stroke="#cbd5e1" stroke-width="1.3"/>
      <rect x="43" y="28" width="7" height="22" rx="1" fill="#64748b" stroke="#cbd5e1" stroke-width="1.3"/>
      <rect x="12" y="22" width="24" height="6" rx="1.5" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.3"/>
      <rect x="34" y="22" width="18" height="6" rx="1.5" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.3"/>`,
    'petra-treasury': `
      <rect x="14" y="16" width="36" height="36" rx="2" fill="#e11d48" fill-opacity="0.7" stroke="#fda4af" stroke-width="1.6"/>
      <path d="M20 24l12-7 12 7" fill="#fb7185" stroke="#ffe4e6" stroke-width="1.4"/>
      <path d="M20 26v24M28 26v24M36 26v24M44 26v24" stroke="#fecdd3" stroke-width="2.4"/>
      <rect x="29" y="38" width="6" height="12" fill="#1e293b"/>`,
    'christ-redeemer': `
      <path d="M16 52l16-22 16 22H16z" fill="#065f46" stroke="#34d399" stroke-width="1.5"/>
      <path d="M29 20h6v18h-6z" fill="#e2e8f0" stroke="#f8fafc" stroke-width="1.3"/>
      <path d="M14 23h36v4H14z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.3"/>
      <circle cx="32" cy="15" r="4" fill="#f8fafc"/>`,
    'chichen-itza': `
      <path d="M10 50h44l-4-8H14z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.3"/>
      <path d="M15 42h34l-4-8H19z" fill="#cbd5e1" stroke="#f1f5f9" stroke-width="1.3"/>
      <path d="M20 34h24l-4-8H24z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.3"/>
      <rect x="25" y="18" width="14" height="8" fill="#64748b" stroke="#fde68a" stroke-width="1.3"/>
      <path d="M28 50l4-24 4 24" fill="#475569"/>`,
    'angkor-wat': `
      <path d="M14 48V34l4-10 4 10v14zM27 48V24l5-14 5 14v24zM42 48V34l4-10 4 10v14z" fill="#b45309" stroke="#fde68a" stroke-width="1.5"/>
      <rect x="10" y="46" width="44" height="6" fill="#78350f" stroke="#fbbf24" stroke-width="1.2"/>`,
    'great-wall': `
      <path d="M8 46c10-12 18 4 28-10 8-10 14-8 20-4v18H8z" fill="#64748b" stroke="#e2e8f0" stroke-width="1.5"/>
      <rect x="28" y="22" width="12" height="14" fill="#475569" stroke="#fde68a" stroke-width="1.4"/>
      <path d="M28 22h3v-3h3v3h3v-3h3v3" stroke="#fde68a" stroke-width="1.4"/>`,
    'taj-mahal': `
      <rect x="14" y="46" width="36" height="6" fill="#f8fafc" stroke="#bae6fd" stroke-width="1.3"/>
      <path d="M22 30c0-10 10-16 10-16s10 6 10 16H22z" fill="#f8fafc" stroke="#7dd3fc" stroke-width="1.6"/>
      <rect x="20" y="30" width="24" height="16" fill="#f1f5f9" stroke="#7dd3fc" stroke-width="1.4"/>
      <path d="M28 46v-8a4 4 0 018 0v8" fill="#0284c7" fill-opacity="0.45"/>
      <rect x="14" y="24" width="3.5" height="22" fill="#e2e8f0"/><rect x="46.5" y="24" width="3.5" height="22" fill="#e2e8f0"/>`,
    'machu-picchu': `
      <path d="M6 52L22 22l10 14 14-22 12 38H6z" fill="#059669" stroke="#6ee7b7" stroke-width="1.6"/>
      <path d="M18 46h22M20 40h18M23 34h12" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>`,
    'burj-spire': `
      <path d="M32 6l2 20 4 12 4 14H22l4-14 4-12 2-20z" fill="#38bdf8" fill-opacity="0.7" stroke="#e0f2fe" stroke-width="1.6"/>
      <path d="M32 6v46" stroke="#fde047" stroke-width="1.4"/>`,
    'great-pyramid': `
      <path d="M8 50L28 16l20 34H8z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.8"/>
      <path d="M28 16l20 34H36z" fill="#b45309" opacity="0.65"/>
      <path d="M36 50l12-20 10 20H36z" fill="#d97706" stroke="#fde68a" stroke-width="1.5"/>`,
    'moai-easter': `
      <path d="M24 14h16l2 22-2 14H22l2-14V14z" fill="#64748b" stroke="#e2e8f0" stroke-width="1.8"/>
      <path d="M26 22h12M32 22v12l-3 2" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      <path d="M27 40h10" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>`,
    'hanging-gardens': `
      <rect x="14" y="42" width="36" height="8" rx="1" fill="#d97706" stroke="#fde68a" stroke-width="1.4"/>
      <rect x="19" y="32" width="26" height="8" rx="1" fill="#f59e0b" stroke="#fde68a" stroke-width="1.4"/>
      <rect x="24" y="22" width="16" height="8" rx="1" fill="#fbbf24" stroke="#fef08a" stroke-width="1.4"/>
      <path d="M16 42c-2-5 4-8 6-3M44 32c2-5 6-4 5 1M26 22c2-6 10-6 12 0" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
    'world-compass': `
      <circle cx="32" cy="32" r="20" fill="#1e1b4b" stroke="#fde047" stroke-width="2.2"/>
      <path d="M32 14l5 13 13 5-13 5-5 13-5-13-13-5 13-5 5-13z" fill="#38bdf8" stroke="#fef08a" stroke-width="1.4"/>
      <circle cx="32" cy="32" r="4" fill="#fde047"/>`
  };
  const inner = shapes[id] || shapes['paper-glider'];
  return `<svg viewBox="0 0 64 64" class="${sizeClass}" fill="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

const gkCatchImageCache = {};
function getGKCatchCanvasImage(item) {
  if (!item) return null;
  if (gkCatchImageCache[item.id]) return gkCatchImageCache[item.id];
  const svgStr = getGKCatchSVG(item, '').replace('class=""', 'width="84" height="84"');
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  gkCatchImageCache[item.id] = img;
  return img;
}

// =========================================================================
// Curated Grade 1 to Grade 12 General Knowledge Prompt Database
// =========================================================================
const GK_PROMPTS = [
  // ==================== GRADES 1–4: PRIMARY EXPLORER ====================
  buildPrompt('gk-solar-system', 'Grades 1–4', 'Name a planet, dwarf planet, moon, or comet in our solar system', 'e.g., Mars, Saturn, Europa, Ceres, Enceladus, Bennu...', {
    10: 'Mars|Earth|Jupiter|Saturn|Venus|Mercury|Moon~the moon|Sun~the sun',
    15: 'Pluto|Uranus|Neptune',
    30: 'Titan|Europa|Io|Phobos|Deimos|Triton|Ceres|Halley\'s Comet~halleys comet|Asteroid Belt|Kuiper Belt|Comet Hale-Bopp~hale bopp|Comet NEOWISE~neowise',
    60: 'Ganymede|Callisto|Enceladus|Charon|Eris|Makemake|Haumea|Titania|Oberon|Rhea|Iapetus|Dione|Tethys|Oort Cloud|Shoemaker-Levy 9|Comet Hyakutake|Vesta|Bennu|Ryugu|Eros|Apophis',
    85: 'Miranda|Ariel|Umbriel|Mimas|Hyperion|Phoebe|Nereid|Proteus|Sedna|Quaoar|Orcus|Gonggong|Pallas|Juno|Hygiea|Arrokoth|Ultima Thule|Psyche|16 Psyche|Ida|Dactyl|Mathilde|Itokawa|Churyumov-Gerasimenko|Tempel 1|Wild 2|Borrelly|Encke|Swift-Tuttle|Comet Encke',
    100: 'Amalthea|Thebe|Metis|Adrastea|Pan|Daphnis|Atlas|Prometheus|Pandora|Epimetheus|Janus|Telesto|Calypso|Helene|Nix|Hydra|Styx|Kerberos|Dysnomia|Salacia|Varuna|Ixion|Chaos|Vanth|Weywot|Hi\'iaka|Namaka|Actaea|Chariklo|Chiron|Hidalgo|Toutatis|Cruithne|Phaethon|Kamo\'oalewa|Larissa|Galatea|Despina|Thalassa|Naiad|Puck'
  }),

  buildPrompt('gk-continents-oceans', 'Grades 1–4', 'Name a continent, ocean, sea, gulf, or major bay on Earth', 'e.g., Asia, Pacific Ocean, Mediterranean Sea, Bay of Biscay, Sargasso Sea...', {
    10: 'Asia|Africa|Europe|North America|South America|Australia|Antarctica|Pacific Ocean~pacific|Atlantic Ocean~atlantic|Indian Ocean~indian',
    15: 'Arctic Ocean~arctic|Southern Ocean~antarctic ocean|Oceania',
    30: 'Mediterranean Sea~mediterranean|Caribbean Sea~caribbean|Red Sea|Black Sea|Dead Sea|Baltic Sea|North Sea|Arabian Sea|South China Sea|Bering Sea|Caspian Sea|Gulf of Alaska|Gulf of California|Bay of Biscay|Chesapeake Bay|San Francisco Bay|Sea of Galilee',
    60: 'Adriatic Sea|Aegean Sea|Coral Sea|Tasman Sea|Philippine Sea|Sea of Japan|Yellow Sea|East China Sea|Andaman Sea|Bay of Bengal|Persian Gulf|Gulf of Mexico|Hudson Bay|Baffin Bay|Weddell Sea|Ross Sea|Gulf of Thailand|Gulf of Aden|Gulf of Oman|Gulf of Guinea|Gulf of Finland|Gulf of Bothnia|Gulf of St. Lawrence|Bay of Fundy|Tampa Bay|Puget Sound|Norwegian Sea|Greenland Sea|Labrador Sea|Great Australian Bight',
    85: 'Sargasso Sea|Tyrrhenian Sea|Ionian Sea|Ligurian Sea|Sea of Azov|White Sea|Barents Sea|Kara Sea|Laptev Sea|Beaufort Sea|Chukchi Sea|Celebes Sea|Sulu Sea|Banda Sea|Timor Sea|Arafura Sea|Java Sea|Sea of Okhotsk|Gulf of Carpentaria|Gulf of Tonkin|Gulf of Riga|Bohai Sea|Sea of Crete|Iceland Sea|Bismarck Sea|Solomon Sea|Koro Sea|Gulf of Aqaba|Gulf of Suez|Spencer Gulf',
    100: 'Alboran Sea|Balearic Sea|Levantine Sea|Marmara Sea~sea of marmara|Wadden Sea|Irish Sea|Celtic Sea|Hebridean Sea|Pechora Sea|East Siberian Sea|Amundsen Sea|Bellingshausen Sea|Scotia Sea|Flores Sea|Molucca Sea|Halmahera Sea|Lincoln Sea|Wandel Sea|Savu Sea|Ceram Sea|Seram Sea|Visayan Sea|Sibuyan Sea|Bohol Sea|Camotes Sea|Seto Inland Sea|Thracian Sea|Myrtoan Sea|Gulf of Sidra|Gulf of Gabes'
  }),

  buildPrompt('gk-shapes-geometry', 'Grades 1–4', 'Name a 2D or 3D geometric shape or mathematical curve', 'e.g., Circle, Triangle, Cube, Dodecahedron, Torus, Cardioid...', {
    10: 'Circle|Square|Triangle|Rectangle|Star|Heart|Oval|Cube|Sphere',
    15: 'Diamond|Octagon|Pyramid|Cylinder|Cone',
    30: 'Pentagon|Hexagon|Heptagon|Nonagon|Decagon|Trapezoid|Trapezium|Rhombus|Parallelogram|Prism|Rectangular Prism|Triangular Prism|Kite|Semicircle|Ellipse|Crescent|Ring|Spiral|Helix|Arc',
    60: 'Tetrahedron|Octahedron|Dodecahedron|Icosahedron|Torus|Hemisphere|Frustum|Quadrilateral|Polygon|Isosceles Triangle|Equilateral Triangle|Scalene Triangle|Right Triangle|Hexagonal Prism|Pentagonal Pyramid|Annulus|Polyhedron|Obtuse Triangle|Acute Triangle|Regular Polygon|Square Pyramid|Triangular Pyramid|Hexagonal Pyramid|Truncated Cone|Sector|Segment|Chord',
    85: 'Dodecagon|Hendecagon|Undecagon|Icosagon|Tridecagon|Tetradecagon|Pentadecagon|Hexadecagon|Heptadecagon|Octadecagon|Nonadecagon|Parallelepiped|Ellipsoid|Paraboloid|Hyperboloid|Möbius Strip~mobius strip|Klein Bottle|Hexagram|Pentagram|Octagram|Hendecagram|Cycloid|Parabola|Hyperbola|Spheroid|Oblate Spheroid|Prolate Spheroid|Conic Section',
    100: 'Rhombicuboctahedron|Truncated Icosahedron|Snub Cube|Cuboctahedron|Icosidodecahedron|Rhombic Dodecahedron|Tesseract|Hypercube|Reuleaux Triangle|Cardioid|Epicycloid|Hypocycloid|Astroid|Lemniscate|Catenoid|Helicoid|Great Icosahedron|Small Stellated Dodecahedron|Truncated Tetrahedron|Truncated Cube|Truncated Octahedron|Truncated Dodecahedron|Snub Dodecahedron|Deltoidal Icositetrahedron|Pentagonal Icositetrahedron|Enneacontagon|Chiliagon|Myriagon|Apeirogon|Oloid|Gomboc'
  }),

  buildPrompt('gk-weather-clouds', 'Grades 1–4', 'Name a weather phenomenon, storm, wind, or cloud type', 'e.g., Rain, Tornado, Cumulonimbus, Virga, Derecho, Petrichor...', {
    10: 'Rain|Snow|Wind|Sun|Sunshine|Storm|Thunderstorm|Lightning|Thunder|Tornado|Hurricane|Rainbow|Cloud|Fog',
    15: 'Hail|Blizzard|Tsunami|Cyclone|Typhoon|Sleet',
    30: 'Drizzle|Frost|Dew|Mist|Ice Storm|Freezing Rain|Heat Wave|Drought|Monsoon|Gale|Breeze|Cumulus|Stratus|Cirrus|Nimbus|Dust Storm|Sandstorm|Waterspout|Smog|Haze|Overcast|Downpour|Squall|Gust|Cold Snap|Humidity',
    60: 'Cumulonimbus|Stratocumulus|Altostratus|Altocumulus|Cirrostratus|Cirrocumulus|Nimbostratus|Graupel|Freezing Fog|Microburst|Supercell|Squall Line|Nor\'easter~noreaster|Chinook|Santa Ana Winds|Haboob~habooob|Black Ice|Rime Ice|Hoarfrost|Sun Dog|Halo|Double Rainbow|Moonbow|Fogbow|Derecho|Trade Winds|Jet Stream|Westerlies|Doldrums',
    85: 'Virga|Mammatus|Lenticular|Lenticular Cloud|Asperitas|Kelvin-Helmholtz|Noctilucent|Polar Stratospheric|Bomb Cyclone|Atmospheric River|Polar Vortex|El Niño~el nino|La Niña~la nina|Katabatic Wind|Foehn|Mistral|Sirocco|Macroburst|Gustnado|Landspout|Fire Whirl|Firenado|Steam Devil|Dust Devil|Snow Squall|Ice Fog|Nacreous Cloud|Wall Cloud|Funnel Cloud',
    100: 'Pyrocumulus|Pyrocumulonimbus|Pileus|Fallstreak Hole|Morning Glory Cloud|Arcus|Shelf Cloud|Roll Cloud|St. Elmo\'s Fire~st elmos fire|Ball Lightning|Sprite|Red Sprite|Blue Jet|Thundersnow|Diamond Dust|Petrichor|Fulgurite|Pannus|Scud|Velum|Incudus|Castellanus|Floccus|Uncinus|Fibratus|Spissatus|Undulatus|Mackerel Sky|Brinicle|Frost Flower'
  }),

  buildPrompt('gk-animals-ocean-land', 'Grades 1–4', 'Name a wild mammal, bird, reptile, or sea animal', 'e.g., Lion, Penguin, Komodo Dragon, Platypus, Okapi, Saola...', {
    10: 'Lion|Tiger|Elephant|Giraffe|Bear|Wolf|Dog|Cat|Monkey|Dolphin|Whale|Shark|Eagle|Penguin|Snake|Turtle',
    15: 'Platypus|Cheetah|Narwhal|Panda|Axolotl',
    30: 'Zebra|Hippopotamus~hippo|Rhinoceros~rhino|Kangaroo|Koala|Gorilla|Chimpanzee|Orangutan|Leopard|Jaguar|Fox|Deer|Moose|Bison|Buffalo|Camel|Polar Bear|Grizzly Bear|Octopus|Squid|Sea Turtle|Crocodile|Alligator|Flamingo|Owl|Hawk|Falcon|Seal|Sea Lion|Ostrich|Peacock|Swan|Pelican|Stingray|Eel|Lobster|Crab|Starfish',
    60: 'Komodo Dragon|Armadillo|Sloth|Anteater|Aardvark|Meerkat|Hyena|Wolverine|Badger|Otter|Beaver|Porcupine|Hedgehog|Lynx|Bobcat|Cougar|Puma|Snow Leopard|Capybara|Tapir|Lemur|Chameleon|Iguana|Gecko|Manatee|Walrus|Beluga|Orca|Albatross|Puffin|Gazelle|Antelope|Impala|Wildebeest|Baboon|Macaque|Gibbon|Opossum|Raccoon|Skunk|Ferret|Mink|Stoat',
    85: 'Okapi|Pangolin|Quokka|Wombat|Echidna|Tasmanian Devil|Fossa|Binturong|Kinkajou|Coati|Ocelot|Caracal|Serval|Gharial|Tuatara|Caiman|Vaquita|Dugong|Coelacanth|Nautilus|Cassowary|Shoebill|Kakapo|Kiwi|Secretary Bird|Hoopoe|Gila Monster|Basilisk|Anaconda|Cobra|Mamba|Python|Viper|Monitor Lizard|Axolotl Salamander|Hellbender|Sea Otter|Manta Ray',
    100: 'Saola|Aye-Aye|Tarsier|Slow Loris|Colugo|Tenrec|Solenodon|Numbat|Bilby|Quoll|Babirusa|Markhor|Ibex|Chamois|Dik-Dik|Klipspringer|Gerenuk|Bongo|Kudu|Nyala|Addax|Oryx|Proboscis Monkey|Mandrill|Gelada|Pygmy Hippo|Irrawaddy Dolphin|Amazon River Dolphin|Boto|Gaur|Takin|Serow|Saiga|Pronghorn|Vicuna|Guanaco|Mara|Patagonian Mara'
  }),

  buildPrompt('gk-fruits-veggies', 'Grades 1–4', 'Name a fruit, vegetable, or culinary grain', 'e.g., Apple, Broccoli, Dragonfruit, Kohlrabi, Durian, Teff...', {
    10: 'Apple|Banana|Orange|Strawberry|Grape|Watermelon|Carrot|Potato|Tomato|Corn|Broccoli|Lettuce|Onion',
    15: 'Avocado|Pineapple|Mango|Pumpkin|Cucumber',
    30: 'Blueberry|Raspberry|Blackberry|Cherry|Peach|Pear|Plum|Kiwi|Lemon|Lime|Grapefruit|Papaya|Coconut|Spinach|Kale|Cabbage|Cauliflower|Celery|Bell Pepper|Zucchini|Eggplant|Sweet Potato|Radish|Beet|Peas|Green Beans|Garlic|Rice|Wheat|Oats|Tangerine|Clementine|Mandarin|Jalapeno|Chili Pepper|Mushroom|Ginger|Yam',
    60: 'Pomegranate|Fig|Date|Guava|Passion Fruit|Lychee|Starfruit|Persimmon|Apricot|Nectarine|Cantaloupe|Honeydew|Cranberry|Mulberry|Artichoke|Asparagus|Brussels Sprouts|Leek|Shallot|Turnip|Parsnip|Rutabaga|Okra|Squash|Butternut Squash|Acorn Squash|Quinoa|Barley|Rye|Millet|Rhubarb|Arugula|Watercress|Collard Greens|Mustard Greens|Scallion|Chives|Spaghetti Squash|Kabocha|Plantains',
    85: 'Dragonfruit~dragon fruit~pitaya|Durian|Jackfruit|Rambutan|Mangosteen|Kumquat|Yuzu|Pomelo|Tamarind|Plantain|Breadfruit|Soursop|Cherimoya|Feijoa|Gooseberry|Currant|Elderberry|Kohlrabi|Bok Choy|Daikon|Jicama|Salsify|Celeriac|Fennel|Endive|Radicchio|Chard|Swiss Chard|Sorghum|Buckwheat|Spelt|Boysenberry|Loganberry|Cloudberry|Huckleberry|Quince|Medlar|Napa Cabbage|Tomatillo|Chayote Squash',
    100: 'Romanesco|Chayote|Bitter Melon|Longan|Loquat|Sapodilla|Mamey|Jabuticaba|Ackee|Salak|Snake Fruit|Ugli Fruit|Buddha\'s Hand|Finger Lime|Horned Melon|Kiwano|Taro|Cassava|Yuca|Lotus Root|Water Chestnut|Nopales|Fiddlehead|Crosne|Oca|Teff|Amaranth|Freekeh|Farro|Kamut|Einkorn|Emmer|Triticale|Fonios~fonio|Miracle Fruit|Cupuacu|Camu Camu|Salsola|Samphire|Sea Buckthorn|Prickly Pear|Pawpaw|Jujube'
  }),

  buildPrompt('gk-human-body-basic', 'Grades 1–4', 'Name a bone, muscle, or external part of the human body', 'e.g., Skull, Femur, Bicep, Clavicle, Sternocleidomastoid...', {
    10: 'Head|Arm|Leg|Hand|Foot|Finger|Toe|Eye|Ear|Nose|Mouth|Tooth|Teeth|Heart|Brain|Skin|Skull|Rib|Spine',
    15: 'Funny Bone|Femur|Bicep|Kneecap|Tongue',
    30: 'Neck|Shoulder|Elbow|Wrist|Knee|Ankle|Hip|Chest|Back|Stomach|Lung|Liver|Kidney|Jaw|Jawbone|Collarbone|Backbone|Pelvis|Shin|Calf|Thigh|Forearm|Thumb|Heel|Palm|Cheek|Chin|Forehead|Eyebrow|Eyelash|Lip|Lips|Eyelid|Nostril|Knuckle|Fingernail|Toenail|Navel|Belly Button|Waist|Torso|Sole|Arch',
    60: 'Clavicle|Scapula|Sternum|Humerus|Radius|Ulna|Tibia|Fibula|Patella|Cranium|Mandible|Maxilla|Vertebra|Vertebrae|Sacrum|Coccyx|Phalanges|Metacarpals|Metatarsals|Tricep|Triceps|Quadriceps|Hamstring|Deltoid|Pectoral|Abdominals|Diaphragm|Tendon|Ligament|Cartilage|Ribcage|Breastbone|Shoulder Blade|Tailbone|Shinbone|Achilles Tendon|Obliques|Glutes|Calves',
    85: 'Carpals|Tarsals|Calcaneus|Talus|Ilium|Ischium|Pubis|Zygomatic|Temporal Bone|Occipital|Parietal|Frontal Bone|Sphenoid|Ethmoid|Malleus|Incus|Stapes|Gastrocnemius|Soleus|Trapezius|Latissimus Dorsi|Gluteus Maximus|Sartorius|Masseter|Biceps Brachii|Rectus Abdominis|Vomer|Nasal Bone|Lacrimal Bone|Palatine Bone|Rhomboid|Buccinator|Orbicularis Oculi|Temporalis',
    100: 'Sternocleidomastoid|Brachioradialis|Serratus Anterior|Pectoralis Major|Rectus Femoris|Vastus Lateralis|Tensor Fasciae Latae|Piriformis|Subscapularis|Infraspinatus|Supraspinatus|Teres Minor|Hyoid|Pisiform|Triquetrum|Lunate|Scaphoid|Trapezium|Trapezoid|Capitate|Hamate|Navicular|Cuboid|Cuneiform|Medial Cuneiform|Intermediate Cuneiform|Lateral Cuneiform|Gracilis|Adductor Magnus|Psoas Major|Iliopsoas|Erector Spinae|Levator Scapulae'
  }),

  buildPrompt('gk-colors-gems', 'Grades 1–4', 'Name a color, shade, or natural mineral/gemstone', 'e.g., Blue, Emerald, Turquoise, Alexandrite, Lapis Lazuli...', {
    10: 'Red|Blue|Yellow|Green|Orange|Purple|Pink|Black|White|Brown|Gray|Grey|Gold|Silver|Diamond|Ruby',
    15: 'Turquoise|Emerald|Sapphire|Violet|Indigo',
    30: 'Cyan|Magenta|Teal|Maroon|Navy|Beige|Cream|Ivory|Lavender|Lilac|Coral|Salmon|Peach|Crimson|Scarlet|Amber|Bronze|Copper|Pearl|Opal|Amethyst|Topaz|Jade|Garnet|Quartz|Tan|Rose|Plum|Lime|Sky Blue|Royal Blue|Forest Green|Hot Pink|Charcoal|Slate',
    60: 'Aquamarine|Peridot|Onyx|Obsidian|Jasper|Agate|Malachite|Citrine|Tourmaline|Zircon|Moonstone|Sunstone|Chartreuse|Cerulean|Vermilion|Ochre|Sienna|Umber|Burgundy|Fuchsia|Periwinkle|Mauve|Taupe|Khaki|Olive|Mint|Cobalt|Azure|Turquoise Blue|Sepia|Rust|Mustard|Mustard Yellow|Sage|Emerald Green|Bloodstone|Tiger\'s Eye|Tigers Eye|Rose Quartz|Smoky Quartz',
    85: 'Lapis Lazuli|Tanzanite|Alexandrite|Morganite|Kunzite|Spinel|Chrysoberyl|Rhodochrosite|Labradorite|Amazonite|Aventurine|Carnelian|Chalcedony|Chrysocolla|Kyanite|Sodalite|Fluorite|Pyrite|Beryl|Heliodor|Viridian|Celadon|Puce|Ecru|Cinnabar|Carmine|Ultramarine|Gamboge|Jet|Rhodonite|Prehnite|Apatite|Hematite|Diopside|Malahite|Teal Blue|Persimmon',
    100: 'Benitoite|Painite|Taaffeite|Jeremejevite|Grandidierite|Poudretteite|Serendibite|Musgravite|Red Beryl|Bixbite|Paraiba Tourmaline|Padparadscha|Demantoid|Tsavorite|Spessartite|Iolite|Zoisite|Larimar|Charoite|Sugilite|Smalt|Zaffre|Caput Mortuum|Sarcoline|Coquelicot|Glaucous|Fulvous|Wenge|Vantablack|Eigengrau|Feldgrau|Smaragdine|Aureolin|Tyrian Purple|Egyptian Blue|Han Purple|Orpiment'
  }),

  // ==================== GRADES 5–8: MIDDLE SCHOOL & WORLD ====================
  buildPrompt('gk-world-wonders', 'World & Wonders', 'Name a Wonder of the World or famous global landmark', 'e.g., Eiffel Tower, Great Wall, Petra, Angkor Wat, Machu Picchu...', {
    10: 'Eiffel Tower|Great Wall of China~great wall|Statue of Liberty|Pyramids of Giza~great pyramid~pyramids|Taj Mahal|Big Ben|Colosseum|Golden Gate Bridge|Mount Rushmore',
    15: 'Leaning Tower of Pisa|Stonehenge|Machu Picchu|Christ the Redeemer|Sydney Opera House',
    30: 'Petra|Chichen Itza~chichén itzá|Parthenon|Acropolis|Angkor Wat|Empire State Building|Burj Khalifa|Mount Fuji|Grand Canyon|Niagara Falls|Victoria Falls|Great Barrier Reef|Louvre|Notre Dame|Buckingham Palace|Tower of London|Sagrada Familia|Hagia Sophia|Kremlin|Red Square|Forbidden City|Mount Everest|Easter Island~moai|Hollywood Sign|Space Needle|CN Tower|Brooklyn Bridge|Hoover Dam',
    60: 'Alhambra|Neuschwanstein Castle|Brandenburg Gate|St. Peter\'s Basilica|Trevi Fountain|Pantheon|Versailles|Palace of Versailles|Mont Saint-Michel|Tower Bridge|Westminster Abbey|Edinburgh Castle|Pompeii|Mount Vesuvius|Teotihuacan|Tikal|Mesa Verde|Uluru|Ayers Rock|Kilimanjaro|Matterhorn|Table Mountain|Terracotta Army|Potala Palace|Borobudur|Bagan|Shwedagon Pagoda|Blue Mosque|Arc de Triomphe|Burj Al Arab|Petronas Towers|Marina Bay Sands|Taj Mahal Palace|Christ the King|Gateway Arch|Golden Temple',
    85: 'Colossus of Rhodes|Hanging Gardens of Babylon|Lighthouse of Alexandria|Temple of Artemis|Statue of Zeus at Olympia|Mausoleum at Halicarnassus|Abu Simbel|Karnak|Valley of the Kings|Luxor Temple|Persepolis|Baalbek|Palmyra|Gobekli Tepe~gobleki tepe|Chichen Itza El Castillo|Sacsayhuaman|Nazca Lines|Sigiriya|Ellora Caves|Ajanta Caves|Meenakshi Temple|Himeji Castle|Itsukushima Shrine|Fushimi Inari|Golden Pavilion|Kinkaku-ji|Gyeongbokgung|Palenque|Copan|Carcassonne|Pont du Gard|Al-Khazneh|Batu Caves|Prague Castle|Charles Bridge|Schonbrunn Palace',
    100: 'Newgrange|Skara Brae|Nan Madol|Lalibela|Rock-Hewn Churches of Lalibela|Great Zimbabwe|Timbuktu|Sankore Madrasah|Derinkuyu|Cappadocia|Meteora|Knossos|Mycenae|Ephesus|Pamukkale|Sukhothai|Prambanan|Banaue Rice Terraces|Mohenjo-daro|Sanchi Stupa|Konark Sun Temple|Khajuraho|Hampi|Samarkand Registan|Registan|Leptis Magna|Volubilis|Timgad|Ait Benhaddou|Chan Chan|Caral|Tiwanaku|Kuelap|Djenne|Meroe|Aksum|Bara Imambara|Rani ki Vav'
  }),

  buildPrompt('gk-world-capitals', 'World & Wonders', 'Name a capital city (past or present) of any country or territory', 'e.g., Tokyo, Paris, Ottawa, Reykjavik, Thimphu, Kyoto...', {
    10: 'Washington, D.C.~washington dc~washington|London|Paris|Tokyo|Rome|Berlin|Madrid|Beijing|Moscow|Ottawa',
    15: 'Canberra|Brasilia~brasília|Bern|Cairo|Athens',
    30: 'Seoul|Bangkok|New Delhi|Mexico City|Buenos Aires|Lima|Santiago|Bogota|Havana|Lisbon|Dublin|Amsterdam|Brussels|Vienna|Prague|Warsaw|Stockholm|Oslo|Copenhagen|Helsinki|Ankara|Riyadh|Tehran|Baghdad|Jerusalem|Nairobi|Pretoria|Cape Town|Wellington|Singapore|Jakarta|Manila|Hanoi|Kuala Lumpur|Taipei|San Juan|Kyoto|Rio de Janeiro|Istanbul|Constantinople',
    60: 'Reykjavik|Budapest|Bucharest|Sofia|Belgrade|Zagreb|Ljubljana|Bratislava|Tallinn|Riga|Vilnius|Kyiv|Kiev|Minsk|Tbilisi|Yerevan|Baku|Astana|Tashkent|Kathmandu|Dhaka|Colombo|Islamabad|Kabul|Doha|Abu Dhabi|Muscat|Amman|Beirut|Damascus|Addis Ababa|Accra|Abuja|Dakar|Rabat|Tunis|Algiers|Khartoum|Kampala|Kigali|Dar es Salaam|Lusaka|Harare|Windhoek|Gaborone|Maputo|Antananarivo|Panama City|San Jose|San Salvador|Guatemala City|Tegucigalpa|Managua|Quito|Caracas|Montevideo|Asuncion|La Paz|Sucre|The Hague|Bonn|Yangon|Lagos|Almaty|Kolkata|Saint Petersburg|Nanjing|Tel Aviv',
    85: 'Thimphu|Ulaanbaatar|Bishkek|Dushanbe|Ashgabat|Vientiane|Phnom Penh|Naypyidaw|Bandar Seri Begawan|Dili|Port Moresby|Suva|Apia|Nuku\'alofa|Port Vila|Honiara|Valletta|Nicosia|Luxembourg City|Monaco|Vaduz|Andorra la Vella|San Marino|Podgorica|Skopje|Tirana|Pristina|Sarajevo|Chisinau|Asmara|Djibouti|Mogadishu|Juba|Bangui|N\'Djamena|Niamey|Bamako|Ouagadougou|Conakry|Freetown|Monrovia|Yamoussoukro|Lome|Porto-Novo|Libreville|Brazzaville|Kinshasa|Luanda|Malabo|Lilongwe|Maseru|Mbabane|Port Louis|Victoria|Moroni|Praia|Bissau|Banjul|Belmopan|Georgetown|Paramaribo|Nassau|Kingston|Port-au-Prince|Santo Domingo|Bridgetown|Port of Spain|Castries|Kingstown|St. George\'s|Roseau|Basseterre|St. John\'s|Putrajaya|Valparaiso|Cotonou|Abidjan|Bujumbura|Torshavn|Hamilton|Oranjestad|Willemstad|Cayenne|Papeete|Noumea|Gibraltar|Ramallah',
    100: 'Palikir|Majuro|Yaren|Funafuti|Tarawa|Ngerulmud|Sri Jayawardenepura Kotte|Dodoma|Gitega|Bloemfontein|Yamassoukro|Sri Jayawardenepura|São Tomé~sao tome|Lobamba|Tiraspol|Nuuk|Karachi|Saipan|Hagatna|Pago Pago|Stanley|George Town|Philipsburg|Road Town|Cockburn Town|St. Helier|St. Peter Port|Douglas|Longyearbyen|Avarua|Alofi|Adamstown|Flying Fish Cove|West Island|Sukhumi'
  }),

  buildPrompt('gk-us-states-regions', 'Grades 1–4', 'Name a U.S. state, Canadian province/territory, or famous North American region', 'e.g., Texas, California, Ontario, Nunavut, Cape Cod, Everglades...', {
    10: 'California|Texas|Florida|New York|Hawaii|Alaska|Ohio|Illinois|Georgia|Washington',
    15: 'Rhode Island|Delaware|Wyoming|Ontario|Quebec',
    30: 'Alabama|Arizona|Arkansas|Colorado|Connecticut|Idaho|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|North Carolina|North Dakota|Oklahoma|Oregon|Pennsylvania|South Carolina|South Dakota|Tennessee|Utah|Vermont|Virginia|West Virginia|Wisconsin|British Columbia|Alberta|Manitoba|Saskatchewan|Nova Scotia|Everglades|Silicon Valley|New England|Pacific Northwest|Midwest|Great Plains|Mojave Desert',
    60: 'New Brunswick|Newfoundland and Labrador|Newfoundland|Prince Edward Island|PEI|Yukon|Northwest Territories|Nunavut|District of Columbia|Puerto Rico|Guam|U.S. Virgin Islands|American Samoa|Northern Mariana Islands|Cape Cod|Outer Banks|Hudson Valley|Finger Lakes|Adirondacks|Catskills|Ozarks|Black Hills|Napa Valley|Central Valley|Sonoran Desert|Great Basin|Puget Sound|Canadian Shield|Maritimes',
    85: 'Upper Peninsula|Acadia|Labrador|Cape Breton|Vancouver Island|Baffin Island|Ellesmere Island|Haida Gwaii|Long Island|Maui|Oahu|Kauai|Big Island|Martha\'s Vineyard|Nantucket|Key West|Florida Keys|Willamette Valley|Texas Hill Country|Death Valley|Chihuahuan Desert|Niagara Peninsula|Laurentians|Gaspé Peninsula~gaspe peninsula|Muskoka|Kawartha|Bayou|Lowcountry|Bluegrass|Shenandoah Valley',
    100: 'Aroostook|Delmarva|Driftless Area|Four Corners|Piedmont|Tidewater|Appalachia|Cascadia|Palouse|Mesabi Range|Klondike|Ungava|Hudson Bay Lowlands|Okanagan Valley|Fraser Valley|Annapolis Valley|Eastern Townships|Cypress Hills|Red River Valley|Sandhills|Llano Estacado|Edwards Plateau|Pine Barrens|Boundary Waters|Door County|Kenai Peninsula|Matanuska-Susitna|Tongass|Keweenaw Peninsula'
  }),

  buildPrompt('gk-periodic-elements', 'Grades 5–8', 'Name a chemical element (including Latin, isotope, or historical IUPAC names)', 'e.g., Oxygen, Gold, Tungsten, Molybdenum, Deuterium, Oganesson...', {
    10: 'Oxygen|Hydrogen|Carbon|Gold|Silver|Iron|Helium|Nitrogen|Copper|Calcium',
    15: 'Sodium|Potassium|Mercury|Neon|Uranium',
    30: 'Aluminum|Aluminium|Lead|Tin|Zinc|Nickel|Platinum|Titanium|Magnesium|Chlorine|Sulfur|Sulphur|Phosphorus|Silicon|Argon|Lithium|Boron|Fluorine|Iodine|Cobalt|Chromium|Manganese|Barium|Radium|Plutonium|Quicksilver|Brimstone',
    60: 'Tungsten|Beryllium|Scandium|Vanadium|Gallium|Germanium|Arsenic|Selenium|Bromine|Krypton|Rubidium|Strontium|Yttrium|Zirconium|Molybdenum|Palladium|Cadmium|Indium|Antimony|Tellurium|Xenon|Cesium|Caesium|Osmium|Iridium|Bismuth|Polonium|Radon|Thorium|Deuterium|Tritium|Protium|Wolfram',
    85: 'Niobium|Technetium|Ruthenium|Rhodium|Lanthanum|Cerium|Praseodymium|Neodymium|Promethium|Samarium|Europium|Gadolinium|Terbium|Dysprosium|Holmium|Erbium|Thulium|Ytterbium|Lutetium|Hafnium|Tantalum|Rhenium|Thallium|Astatine|Francium|Actinium|Protactinium|Neptunium|Americium|Curium|Berkelium|Californium|Einsteinium|Natrium|Kalium|Ferrum|Cuprum|Argentum|Aurum|Plumbum|Stannum|Stibium|Hydrargyrum|Azote',
    100: 'Oganesson|Tennessine|Livermorium|Moscovium|Flerovium|Nihonium|Copernicium|Roentgenium|Darmstadtium|Meitnerium|Hassium|Bohrium|Seaborgium|Dubnium|Rutherfordium|Lawrencium|Nobelium|Mendelevium|Fermium|Columbium|Glucinum|Masurium|Illinium|Alabamine|Virginium|Cassiopeium|Kurchatovium|Hahnium|Joliotium|Unnilennium|Ununbium|Ununtrium|Ununquadium|Ununpentium|Ununhexium|Ununseptium|Ununoctium|Eka-silicon|Eka-aluminum|Eka-boron'
  }),

  buildPrompt('gk-ancient-civilizations', 'Grades 5–8', 'Name an ancient civilization, empire, or historical dynasty', 'e.g., Ancient Egypt, Roman Empire, Mesopotamia, Aksum, Gupta...', {
    10: 'Ancient Egypt~egypt|Roman Empire~ancient rome~rome|Ancient Greece~greece|Maya|Mayan|Aztec|Inca|China|Ancient China',
    15: 'Mesopotamia|Vikings|Sparta|Athens',
    30: 'Babylon|Babylonian|Sumer|Sumeria|Sumerian|Persia|Persian Empire|Ottoman Empire|Mongol Empire|Byzantine Empire|Byzantium|Han Dynasty|Ming Dynasty|Tang Dynasty|Qing Dynasty|Zhou Dynasty|Shang Dynasty|Qin Dynasty|British Empire|Macedon|Macedonia|Phoenicia|Carthage|Assyria|Song Dynasty|Yuan Dynasty|Achaemenid Empire|Holy Roman Empire|Austro-Hungarian Empire|Russian Empire|Spanish Empire|Portuguese Empire',
    60: 'Akkad|Akkadian Empire|Hittite|Hittites|Minoan|Mycenaean|Etruscan|Olmec|Zapotec|Toltec|Teotihuacan|Maurya Empire|Mauryan|Gupta Empire|Mughal Empire|Chola Dynasty|Khmer Empire|Songhai Empire|Mali Empire|Ghana Empire|Kush|Kingdom of Kush|Nubia|Parthia|Sassanid|Sasanian|Seleucid|Ptolemaic|Abbasid Caliphate|Umayyad Caliphate|Fatimid Caliphate|Rashidun|Carolingian Empire|Frankish Empire|Ayyubid|Mamluk Sultanate',
    85: 'Aksum|Axum|Kingdom of Aksum|Indus Valley|Harappa|Mohenjo-daro|Elam|Urartu|Lydia|Phrygia|Nabataea|Nabataean|Palmyrene|Goguryeo|Silla|Baekje|Joseon|Goryeo|Tokugawa|Meiji|Yamato|Srivijaya|Majapahit|Chavin|Moche|Nazca|Tiwanaku|Wari|Cahokia|Mississippian|Haudenosaunee|Iroquois|Sui Dynasty|Jin Dynasty|Timurid Empire|Safavid Empire|Qajar Dynasty|Seljuk Empire|Kievan Rus|Polish-Lithuanian Commonwealth',
    100: 'Dilmun|Mitanni|Kassite|Sabaean|Himyarite|Sogdia|Bactria|Greco-Bactrian|Kushan Empire|Satavahana|Pala Empire|Rashtrakuta|Vijayanagara|Kanem-Bornu|Great Zimbabwe|Mapungubwe|Benin Empire|Oyo Empire|Nok Culture|Garama|Garamantes|Caral-Supe|Norte Chico|Valdivia|Chimu|Avar Khaganate|Gokturk Khaganate|Khazar Khaganate|Scythia|Sarmatia|Dacia|Thrace|Illyria|Pagan Kingdom|Champa|Funan'
  }),

  buildPrompt('gk-human-organs-systems', 'Grades 5–8', 'Name an internal human organ, gland, or body system', 'e.g., Heart, Liver, Pancreas, Nervous System, Pineal Gland...', {
    10: 'Heart|Brain|Lungs~lung|Stomach|Liver|Kidney|Kidneys|Skin|Blood|Digestive System|Nervous System',
    15: 'Appendix|Pancreas|Spleen|Gallbladder',
    30: 'Small Intestine|Large Intestine|Colon|Esophagus|Trachea|Bladder|Urinary Bladder|Thyroid|Pituitary|Muscular System|Skeletal System|Respiratory System|Circulatory System|Immune System|Cardiovascular System|Endocrine System|Reproductive System|Intestines|Voice Box|Windpipe|Spinal Cord|Diaphragm|Lymphatic System|Urinary System',
    60: 'Adrenal Gland|Adrenal|Hypothalamus|Thymus|Pineal Gland|Parathyroid|Prostate|Ovaries|Testes|Uterus|Rectum|Duodenum|Jejunum|Ileum|Bronchi|Bronchioles|Alveoli|Larynx|Pharynx|Lymph Nodes|Bone Marrow|Integumentary System|Excretory System|Pituitary Gland|Sweat Gland|Sebaceous Gland|Lacrimal Gland|Mammary Gland|Placenta|Ureter|Urethra|Cecum|Appendix Vermiformis',
    85: 'Cerebellum|Cerebrum|Brainstem|Medulla Oblongata|Hippocampus|Amygdala|Thalamus|Corpus Callosum|Salivary Glands|Parotid|Submandibular|Tonsils|Adenoids|Cornea|Retina|Cochlea|Vestibular System|Aorta|Vena Cava|Pericardium|Pleura|Mesentery|Pons|Midbrain|Basal Ganglia|Sublingual Gland|Epiglottis|Sinus|Eustachian Tube|Semicircular Canals|Fallopian Tubes|Epididymis',
    100: 'Islets of Langerhans|Nephron|Glomerulus|Loop of Henle|Bowman\'s Capsule|Sinoatrial Node|AV Node|Purkinje Fibers|Peyer\'s Patches|Brunner\'s Glands|Bartholin\'s Glands|Cowper\'s Gland|Bulbourethral Gland|Organ of Corti|Macula|Fovea Centralis|Pinealocyte|Substantia Nigra|Peritoneum|Omentum|Cisterna Chyli|Thoracic Duct|Meibomian Gland|Ceruminous Gland|Olfactory Bulb|Zona Pellucida|Corpus Luteum|Anterior Pituitary'
  }),

  buildPrompt('gk-inventions-inventors', 'Grades 5–8', 'Name a famous inventor or world-changing invention', 'e.g., Light Bulb, Thomas Edison, Printing Press, Ada Lovelace, Haber Process...', {
    10: 'Light Bulb|Telephone|Airplane|Internet|Wheel|Electricity|Computer|Television|Car|Automobile|Thomas Edison|Alexander Graham Bell|Wright Brothers',
    15: 'Nikola Tesla|Printing Press|Compass|Steam Engine|Wheelbarrow',
    30: 'Johannes Gutenberg|James Watt|Benjamin Franklin|Marie Curie|Albert Einstein|Isaac Newton|Galileo|Galileo Galilei|Leonardo da Vinci|Henry Ford|Steve Jobs|Tim Berners-Lee|Alan Turing|Grace Hopper|Telescope|Microscope|Radio|Telegraph|Camera|Photography|Penicillin|Vaccine|X-Ray|Battery|Transistor|Refrigerator|Sewing Machine|Smartphone|Rocket|Train|Locomotive|Submarine|Helicopter|Wheel and Axle|Paper|Gunpowder',
    60: 'Ada Lovelace|Charles Babbage|Michael Faraday|Alessandro Volta|Guglielmo Marconi|John Logie Baird|Philo Farnsworth|Louis Pasteur|Alexander Fleming|Edward Jenner|Jonas Salk|George Washington Carver|Garrett Morgan|Granville Woods|Madam C.J. Walker|Stephanie Kwolek|Hedy Lamarr|Katherine Johnson|Cotton Gin|Eli Whitney|Spinning Jenny|Bessemer Process|Dynamite|Alfred Nobel|Internal Combustion Engine|Jet Engine|GPS|MRI|CT Scan|Laser|Radar|Sonar|Microwave Oven|Air Conditioning',
    85: 'Carl Benz|Gottlieb Daimler|Rudolf Diesel|Nikolaus Otto|Frank Whittle|Robert Goddard|Wernher von Braun|Konstantin Tsiolkovsky|Willis Carrier|Clarence Birdseye|John Deere|Cyrus McCormick|Samuel Morse|Elisha Otis|William Shockley|John Bardeen|Walter Brattain|Jack Kilby|Robert Noyce|Gordon Moore|Vint Cerf|Bob Kahn|Linus Torvalds|Kevlar|Vulcanized Rubber|Charles Goodyear|Bakelite|Leo Baekeland|Elihu Thomson|George Westinghouse|Henry Bessemer|James Hargreaves|Richard Arkwright|John Kay|Flying Shuttle',
    100: 'Fritz Haber|Carl Bosch|Haber Process|Claude Shannon|Information Theory|Niels Bohr|Lise Meitner|Rosalind Franklin|Kary Mullis|PCR|Jennifer Doudna|Emmanuelle Charpentier|CRISPR|Tu Youyou|Artemisinin|Percy Spencer|Magnetron|Philo T. Farnsworth|Vladimir Zworykin|Al-Jazari|Hero of Alexandria|Aeolipile|Antikythera Mechanism|Cai Lun|Bi Sheng|Stephanie Kwolek Kevlar|Willem Einthoven|Electrocardiograph|Gerd Binnig|Scanning Tunneling Microscope|Shuji Nakamura|Blue LED'
  }),

  buildPrompt('gk-classic-books', 'Grades 5–8', 'Name a classic novel, play, or children\'s book taught in school', 'e.g., To Kill a Mockingbird, 1984, The Odyssey, Crime and Punishment, Siddhartha...', {
    10: 'To Kill a Mockingbird|1984|The Great Gatsby|Romeo and Juliet|Hamlet|Harry Potter|Charlotte\'s Web|The Cat in the Hat|Green Eggs and Ham|The Hunger Games',
    15: 'Animal Farm|Lord of the Flies|The Catcher in the Rye|Of Mice and Men|The Outsiders',
    30: 'Macbeth|Othello|King Lear|A Midsummer Night\'s Dream|The Odyssey|The Iliad|Pride and Prejudice|Jane Eyre|Wuthering Heights|Frankenstein|Dracula|Moby-Dick~moby dick|The Scarlet Letter|Huckleberry Finn|Adventures of Huckleberry Finn|Tom Sawyer|Little Women|The Giver|A Wrinkle in Time|Hatchet|Holes|The Hobbit|Fahrenheit 451|Brave New World|The Crucible|A Raisin in the Sun|Their Eyes Were Watching God|The Old Man and the Sea|The Grapes of Wrath|The Lord of the Rings|Alice in Wonderland|The Chronicles of Narnia|The Lion, the Witch and the Wardrobe|Matilda|Charlie and the Chocolate Factory|The Little Prince|Where the Red Fern Grows|Bridge to Terabithia',
    60: 'Great Expectations|Oliver Twist|A Tale of Two Cities|David Copperfield|Crime and Punishment|The Brothers Karamazov|War and Peace|Anna Karenina|Don Quixote|Les Misérables~les miserables|The Count of Monte Cristo|The Picture of Dorian Gray|Heart of Darkness|Things Fall Apart|Invisible Man|Beloved|The Color Purple|Slaughterhouse-Five|Catch-22|The Bell Jar|The Awakening|Ethan Frome|Billy Budd|Beowulf|The Canterbury Tales|Dante\'s Inferno|Inferno|Paradise Lost|Antigone|Oedipus Rex|Waiting for Godot|Death of a Salesman|A Streetcar Named Desire|The Glass Menagerie|Julius Caesar|The Tempest|Twelfth Night|Much Ado About Nothing|Dr. Jekyll and Mr. Hyde|Treasure Island',
    85: 'Mrs. Dalloway|To the Lighthouse|Ulysses|Dubliners|A Portrait of the Artist as a Young Man|The Sound and the Fury|As I Lay Dying|Light in August|One Hundred Years of Solitude|Love in the Time of Cholera|The Stranger|The Plague|The Metamorphosis|The Trial|Siddhartha|Steppenwolf|Madame Bovary|Candide|Gulliver\'s Travels|Robinson Crusoe|Middlemarch|Tess of the d\'Urbervilles|Jude the Obscure|Persuasion|Sense and Sensibility|Emma|The Sun Also Rises|A Farewell to Arms|For Whom the Bell Tolls|East of Eden|Native Son|The Joy Luck Club|Song of Solomon|A Clockwork Orange|Dune|The Handmaid\'s Tale|Cry, the Beloved Country',
    100: 'In Search of Lost Time|Swann\'s Way|Finnegans Wake|Gravity\'s Rainbow|The Crying of Lot 49|Infinite Jest|The Master and Margarita|Notes from Underground|Fathers and Sons|Eugene Onegin|Dead Souls|The Tale of Genji|Dream of the Red Chamber|Journey to the West|Romance of the Three Kingdoms|The Divine Comedy|Purgatorio|Paradiso|Gilgamesh|Epic of Gilgamesh|The Aeneid|Metamorphoses|Medea|Lysistrata|Doctor Zhivago|The Tin Drum|The Magic Mountain|Buddenbrooks|The Name of the Rose|Invisible Cities|Pedro Paramo|Ficciones|Hopscotch'
  }),

  buildPrompt('gk-mythology', 'Grades 5–8', 'Name a god, goddess, hero, or creature from world mythology', 'e.g., Zeus, Thor, Anubis, Quetzalcoatl, Amaterasu...', {
    10: 'Zeus|Poseidon|Hades|Athena|Apollo|Aphrodite|Thor|Odin|Loki|Hercules|Heracles|Medusa|Pegasus|Dragon|Unicorn',
    15: 'Achilles|Perseus|Anubis|Minotaur|Phoenix',
    30: 'Hera|Artemis|Hermes|Ares|Hephaestus|Dionysus|Demeter|Hestia|Persephone|Odysseus|Theseus|Jason|Icarus|Cerberus|Centaur|Cyclops|Siren|Hydra|Kraken|Griffin|Ra|Osiris|Isis|Horus|Bastet|Set|Freya|Freyr|Baldur|Valkyrie|Fenrir|Jormungandr|Midas|King Midas|Narcissus|Pandora|Helios|Selene|Eros|Cupid|Gorgon|Harpy|Sphinx|Vampire|Werewolf|Mermaid',
    60: 'Jupiter|Neptune|Pluto|Minerva|Mars|Venus|Mercury|Diana|Bacchus|Vulcan|Juno|Ceres|Vesta|Janus|Kronos|Cronus|Rhea|Gaia|Uranus|Prometheus|Atlas|Pan|Nike|Nemesis|Hecate|Morpheus|Thoth|Ptah|Sobek|Sekhmet|Hathor|Amun|Nephthys|Quetzalcoatl|Huitzilopochtli|Tlaloc|Tezcatlipoca|Amaterasu|Susanoo|Tsukuyomi|Izanagi|Izanami|Raijin|Fujin|Sun Wukong|Monkey King|Brahma|Vishnu|Shiva|Ganesha|Krishna|Rama|Hanuman|Durga|Kali|Lakshmi|Saraswati|Indra',
    85: 'Cú Chulainn~cu chulainn|Lugh|Brigid|Morrigan|Dagda|Nuada|Cernunnos|Tyr|Heimdall|Frigg|Hel|Skadi|Njord|Ymir|Sleipnir|Gilgamesh|Enkidu|Ishtar|Marduk|Tiamat|Enki|Enlil|Shamash|Anansi|Ogun|Shango|Oya|Yemoja|Eshu|Mawu|Pele|Maui|Tangaroa|Tane|Rangi|Papa|Kitsune|Tengu|Kappa|Tanuki|Oni|Orochi|Banshee|Kelpie|Selkie|Hector|Ajax|Agamemnon|Menelaus|Priam|Cassandra|Aeneas|Orpheus|Eurydice|Bellerophon|Chimera',
    100: 'Ahura Mazda|Ahriman|Mithra|Anahita|Perun|Veles|Baba Yaga|Koschei|Svarog|Mokosh|Chernobog|Vainamoinen|Ukko|Louhi|Aino|Inti|Viracocha|Pachamama|Mama Quilla|Supay|Kukulkan|Chaac|Ixchel|Hunab Ku|Xolotl|Mictlantecuhtli|Coatlicue|Coyolxauhqui|Sedna|Nanabozho|Coyote|Thunderbird|Wendigo|Chupacabra|Guanyin|Nezha|Jade Emperor|Pangu|Nuwa|Fuxi|Erlang Shen|Inari|Hachiman|Benzaiten|Izanami-no-Mikoto|Kagutsuchi'
  }),

  buildPrompt('gk-rivers-waterways', 'Grades 5–8', 'Name a major river, strait, canal, or famous lake', 'e.g., Nile, Amazon, Danube, Lake Baikal, Strait of Malacca...', {
    10: 'Nile|Amazon|Mississippi|Thames|Seine|Panama Canal|Suez Canal|Lake Superior|Lake Michigan|Dead Sea',
    15: 'Ganges|Yangtze|Danube|Loch Ness|Lake Victoria',
    30: 'Yellow River|Mekong|Indus|Tigris|Euphrates|Jordan River|Congo River|Niger River|Zambezi|Volga|Rhine|Rhone|Loire|Po|Tiber|Rio Grande|Colorado River|Missouri River|Columbia River|Hudson River|St. Lawrence|Yukon River|Mackenzie River|Orinoco|Parana|Lake Huron|Lake Erie|Lake Ontario|Great Salt Lake|Lake Tahoe|Lake Titicaca|Great Lakes|Crater Lake|Loch Lomond|East River|Charles River',
    60: 'Lake Baikal|Lake Tanganyika|Lake Malawi|Lake Chad|Lake Geneva|Lake Como|Lake Garda|Lake Constance|Lake Balaton|Aral Sea|Caspian Sea|Strait of Gibraltar|English Channel|Bosphorus|Dardanelles|Strait of Hormuz|Strait of Malacca|Bering Strait|Strait of Magellan|Drake Passage|Kiel Canal|Erie Canal|Dnieper|Don|Elbe|Oder|Vistula|Tagus|Douro|Ebro|Guadalquivir|Shannon|Severn|Grand Canal|Welland Canal|Soo Locks|Lake Champlain|Mono Lake|Salton Sea|Lake Okeechobee',
    85: 'Irrawaddy|Salween|Brahmaputra|Godavari|Krishna|Narmada|Amur|Ob|Yenisei|Lena|Kolyma|Murray River|Darling River|Waikato|Limpopo|Orange River|Okavango|Volta|Senegal River|Gambia River|São Francisco|Uruguay River|Magdalena|Fraser River|Saskatchewan River|Churchill River|Nelson River|Snake River|Ohio River|Tennessee River|Arkansas River|Red River|Platte River|Potomac|Delaware River|Susquehanna|Kaveri|Yamuna|Sutlej|Chenab|Jhelum|Ravi|Chao Phraya|Red River Vietnam|Syr Darya|Amu Darya',
    100: 'Bab-el-Mandeb|Torres Strait|Bass Strait|Cook Strait|Davis Strait|Denmark Strait|Kerch Strait|Oresund|Skagerrak|Kattegat|Mozambique Channel|Formosa Strait|Taiwan Strait|Korea Strait|Tsushima Strait|Tsugaru Strait|Sunda Strait|Lombok Strait|Makassar Strait|Lake Balkhash|Lake Issyk-Kul|Lake Vostok|Lake Maracaibo|Lake Nicaragua|Lake Winnipeg|Great Bear Lake|Great Slave Lake|Lake Athabasca|Reindeer Lake|Lake Vanern|Lake Vattern|Lake Ladoga|Lake Onega|Lake Peipus|Lake Turkana|Lake Albert|Lake Edward|Lake Kivu|Lake Tana|Palk Strait|Cabot Strait|Strait of Belle Isle'
  }),

  buildPrompt('gk-ecosystems-biomes', 'Grades 5–8', 'Name a biome, ecosystem, or major geographic landform', 'e.g., Rainforest, Tundra, Archipelago, Fjord, Karst...', {
    10: 'Desert|Forest|Rainforest|Jungle|Ocean|Mountain|Island|Valley|River|Lake|Beach|Volcano|Cave|Swamp',
    15: 'Tundra|Savanna|Glacier|Canyon|Peninsula',
    30: 'Taiga|Boreal Forest|Grassland|Prairie|Steppe|Wetland|Marsh|Bog|Estuary|Coral Reef|Mangrove|Temperate Forest|Deciduous Forest|Coniferous Forest|Plateau|Plain|Hill|Cliff|Dune|Sand Dune|Delta|Oasis|Waterfall|Geyser|Archipelago|Isthmus|Strait|Bay|Gulf|Fjord|Basin|Ridge|Trench|Volcanic Island|Cove|Harbor|Lagoon~coastal lagoon|Gorge|Ravine',
    60: 'Chaparral|Mediterranean Scrub|Alpine|Alpine Tundra|Cloud Forest|Kelp Forest|Hydrothermal Vent|Intertidal Zone|Abyssal Plain|Salt Marsh|Fen|Peatland|Floodplain|Alluvial Fan|Meander|Oxbow Lake|Moraine|Cirque|Arete|Horn|Mesa|Butte|Escarpment|Rift Valley|Atoll|Lagoon|Seamount|Continental Shelf|Caldera|Riparian Zone|Tide Pool|Pelagic Zone|Benthic Zone|Continental Slope|Sound|Bight|Cape|Headland|Promontory',
    85: 'Karst|Sinkhole|Cenote|Pampas|Llanos|Cerrado|Veldt|Veld|Outback|Maquis|Garrigue|Fynbos|Heath|Moorland|Muskeg|Permafrost|Pingos|Drumlin|Esker|Kettle Lake|Talus|Scree|Badlands|Hoodoos|Yardang|Inselberg|Monadnock|Guyot|Bajada|Playa|Aphotic Zone|Photic Zone|Epipelagic|Mesopelagic|Bathypelagic|Abyssopelagic|Hadal Zone|Brine Pool|Cold Seep|Mangrove Swamp',
    100: 'Peneplain|Cuesta|Hogback|Horst|Graben|Anticline|Syncline|Tepui|Polje|Doline|Uvala|Tombolo|Spit|Barrier Island|Barchan|Seif Dune|Sabkha|Chott|Salar|Tarn|Paternoster Lake|Kame|Outwash Plain|Roche Moutonnee|Loess|Turlough|Vlei|Polder|Wadi|Arroyo|Coulee|Chasm|Massif|Cordillera|Skerry|Firth|Ria|Estuarine|Montane|Subalpine'
  }),

  buildPrompt('gk-volcanoes-rocks', 'Grades 5–8', 'Name a rock type, mineral, or famous mountain/volcano', 'e.g., Granite, Basalt, Mount Fuji, Krakatoa, Obsidian...', {
    10: 'Mount Everest|Volcano|Rock|Granite|Marble|Diamond|Gold|Lava|Magma|Mount Fuji|Mount St. Helens',
    15: 'Obsidian|Pumice|Krakatoa|Mount Vesuvius|Kilimanjaro',
    30: 'Igneous|Sedimentary|Metamorphic|Basalt|Limestone|Sandstone|Slate|Quartz|Shale|Coal|Chalk|Clay|Gypsum|Salt|Halite|Talc|Mica|Feldspar|K2|Matterhorn|Mont Blanc|Mount Olympus|Mount Rainier|Mount Etna|Mauna Loa|Kilauea|Mount Kilimanjaro|Denali|Mount McKinley|Andes|Himalayas|Alps|Rockies|Gravel|Pebble|Boulder|Gemstone|Graphite|Sulfur|Iron Ore',
    60: 'Gneiss|Schist|Quartzite|Conglomerate|Breccia|Rhyolite|Andesite|Diorite|Gabbro|Peridotite|Dolomite|Travertine|Flint|Chert|Calcite|Fluorite|Apatite|Orthoclase|Corundum|Topaz|Pyrite|Galena|Magnetite|Hematite|Bauxite|Mount Pinatubo|Mount Tambora|Mount Pelee|Cotopaxi|Popocatepetl|Aconcagua|Elbrus|Vinson Massif|Kosciuszko|Mount Hood|Mount Shasta|Mount Baker|Mount Erebus|Mount Merapi|Mount Agung|Mount Yasur',
    85: 'Kimberlite|Pegmatite|Tuff|Scoria|Komatiite|Anorthosite|Syenite|Monzonite|Hornfels|Phyllite|Migmatite|Eclogite|Serpentinite|Soapstone|Steatite|Oolite|Arkose|Greywacke|Siltstone|Mudstone|Olivine|Pyroxene|Amphibole|Hornblende|Biotite|Muscovite|Plagioclase|Sphalerite|Chalcopyrite|Bornite|Cinnabar|Cassiterite|Mauna Kea|Olympus Mons|Eyjafjallajokull|Stromboli|Paricutin|Laki|Hekla|Katla|Mount Nyiragongo|Ol Doinyo Lengai|Erta Ale',
    100: 'Toba|Lake Toba|Yellowstone Caldera|Santorini|Thera|Mount Mazama|Nevado del Ruiz|Mount Unzen|Novarupta|Taupo|Ojos del Salado|Kangchenjunga|Lhotse|Makalu|Cho Oyu|Dhaulagiri|Manaslu|Nanga Parbat|Annapurna|Gasherbrum|Broad Peak|Shishapangma|Porphyry|Trachyte|Phonolite|Nepheline|Wollastonite|Kyanite|Sillimanite|Andalusite|Staurolite|Garnet Schist|Blueschist|Greenschist|Granodiorite|Tonalite|Dunite|Harzburgite|Lherzolite|Arkose Sandstone|Coquina|Oolitic Limestone|Alabaster|Jadeite|Nephrite|Rhodochrosite|Spodumene|Lepidolite|Chromite|Ilmenite|Rutile'
  }),

  // ==================== GRADES 9–12: HIGH SCHOOL & AP/HONORS ====================
  buildPrompt('gk-physics-laws', 'Grades 9–12', 'Name a physics law, SI unit, force, or subatomic particle', 'e.g., Gravity, Newton, Ohm\'s Law, Quark, Neutrino, Joule...', {
    10: 'Gravity|Force|Energy|Speed|Velocity|Mass|Light|Electricity|Magnetism|Atom|Proton|Neutron|Electron|Watt|Volt',
    15: 'Newton|Joule|Friction|Inertia|Photon|Ohm',
    30: 'Momentum|Acceleration|Work|Power|Torque|Pressure|Density|Frequency|Wavelength|Ampere|Amp|Coulomb|Hertz|Tesla|Kelvin|Pascal|Meter|Kilogram|Second|Mole|Candela|Newton\'s Laws|Ohm\'s Law|Hooke\'s Law|Boyle\'s Law|Charles\'s Law|Thermodynamics|Kinetic Energy|Potential Energy|Centripetal Force|Nuclear Force|Impulse|Angular Momentum|Buoyancy|Tension|Normal Force|Magnetic Force',
    60: 'Quark|Gluon|Boson|Fermion|Lepton|Muon|Tau|Neutrino|Positron|Antiproton|Higgs Boson|Up Quark|Down Quark|Graviton|Faraday|Henry|Weber|Sievert|Becquerel|Gray|Lumen|Lux|Steradian|Radian|Coulomb\'s Law|Faraday\'s Law|Lenz\'s Law|Ampere\'s Law|Gauss\'s Law|Snell\'s Law|Bernoulli\'s Principle|Archimedes\' Principle|Pascal\'s Law|Kepler\'s Laws|Conservation of Energy|Conservation of Momentum|Entropy|Enthalpy|Ideal Gas Law|Avogadro\'s Law|Gay-Lussac\'s Law|First Law of Thermodynamics|Second Law of Thermodynamics|Third Law of Thermodynamics|Zeroth Law of Thermodynamics',
    85: 'Charm Quark|Strange Quark|Top Quark|Bottom Quark|W Boson|Z Boson|Meson|Baryon|Hadron|Pion|Kaon|Delta Baryon|Gravitational Constant|Planck\'s Constant|Boltzmann Constant|Avogadro\'s Number|Heisenberg Uncertainty Principle|Pauli Exclusion Principle|Schrodinger Equation|Dirac Equation|Maxwell\'s Equations|Biot-Savart Law|Stefan-Boltzmann Law|Wien\'s Displacement Law|Doppler Effect|Photoelectric Effect|Compton Scattering|Special Relativity|General Relativity|Noether\'s Theorem|Electron Volt|Electronvolt|Curie|Roentgen|Gauss|Poise|Stokes|Diopter|Dalton\'s Law|Kirchhoff\'s Laws',
    100: 'Casimir Effect|Cherenkov Radiation|Hawking Radiation|Aharonov-Bohm Effect|Zeeman Effect|Stark Effect|Hall Effect|Quantum Hall Effect|Meissner Effect|Josephson Effect|Fermi-Dirac Statistics|Bose-Einstein Condensate|Goldstone Boson|Majorana Fermion|Axion|Tachyon|Skyrmion|Polariton|Exciton|Magnon|Phonon|Lagrange Equations|Hamiltonian Mechanics|Navier-Stokes Equations|Bragg\'s Law|Rayleigh Scattering|Bose-Einstein Statistics|Klein-Gordon Equation|Feynman Diagram|Lamb Shift|Unruh Effect|Bell\'s Theorem|Mach\'s Principle'
  }),

  buildPrompt('gk-chemistry-terms', 'Grades 9–12', 'Name an acid, base, chemical bond, functional group, or reaction', 'e.g., Covalent Bond, Hydrochloric Acid, Ester, Oxidation, Titration...', {
    10: 'Acid|Base|Water|Salt|Atom|Molecule|Ion|Chemical Reaction|pH|Solid|Liquid|Gas|Rust|Combustion',
    15: 'Covalent Bond|Ionic Bond|Catalyst|Hydrochloric Acid|Sodium Hydroxide',
    30: 'Metallic Bond|Hydrogen Bond|Polar Covalent|Nonpolar|Isotope|Cation|Anion|Solution|Solvent|Solute|Mixture|Compound|Oxidation|Reduction|Redox|Neutralization|Precipitation|Photosynthesis|Respiration|Endothermic|Exothermic|Polymer|Monomer|Sulfuric Acid|Nitric Acid|Acetic Acid|Citric Acid|Ammonia|Baking Soda|Sodium Bicarbonate|Methane|Ethanol|Vinegar|Bleach|pOH|Electrolyte|Sublimation|Condensation|Evaporation',
    60: 'Alcohol|Aldehyde|Ketone|Carboxylic Acid|Ester|Ether|Amine|Amide|Alkane|Alkene|Alkyne|Aromatic|Benzene|Hydrocarbon|Titration|Buffer|Molarity|Molality|Stoichiometry|Limiting Reactant|Activation Energy|Equilibrium|Le Chatelier\'s Principle|Electrolysis|Galvanic Cell|Electrolytic Cell|Phosphoric Acid|Carbonic Acid|Hydrofluoric Acid|Potassium Hydroxide|Calcium Hydroxide|Saponification|Esterification|Polymerization|Formic Acid|Lactic Acid|Oxalic Acid|Tartaric Acid|Magnesium Hydroxide|Ammonium Hydroxide|Double Replacement|Single Replacement',
    85: 'Van der Waals|London Dispersion|Dipole-Dipole|Pi Bond|Sigma Bond|Hybridization|sp3|VSEPR|Enantiomer|Stereoisomer|Chirality|Isomer|Enthalpy|Gibbs Free Energy|Hess\'s Law|Raoult\'s Law|Henry\'s Law|Arrhenius Equation|Rate Law|Half-Life|Nernst Equation|Nitrile|Thiol|Sulfhydryl|Acyl Halide|Anhydride|Phenol|Peroxide|Hydrobromic Acid|Hydroiodic Acid|Perchloric Acid|Aqua Regia|Grignard Reaction|Diastereomer|Meso Compound|Racemic Mixture|Carbocation|Carbanion|Nucleophile|Electrophile',
    100: 'Diels-Alder|Friedel-Crafts|Aldol Condensation|Wittig Reaction|SN1|SN2|E1|E2|Suzuki Coupling|Heck Reaction|Clemmensen Reduction|Wolff-Kishner|Markovnikov\'s Rule|Zaitsev\'s Rule|Huckel\'s Rule|Woodward-Hoffmann Rules|Zwitterion|Tautomer|Epoxide|Lactone|Lactam|Imine|Enamine|Organometallic|Ferrocene|Born-Haber Cycle|Jahn-Teller Effect|Fajans\' Rules|Cannizzaro Reaction|Claisen Condensation|Michael Addition|Sonogashira Coupling|Swern Oxidation|Ozonolysis|Hydroboration|Buchwald-Hartwig|Sharpless Epoxidation|Stille Coupling|Negishi Coupling|Kumada Coupling|Ullmann Reaction|Beckmann Rearrangement|Hofmann Rearrangement|Curtius Rearrangement|Baeyer-Villiger'
  }),

  buildPrompt('gk-cell-genetics', 'Grades 9–12', 'Name a cell organelle, biomolecule, or genetics/biology term', 'e.g., Mitochondria, DNA, Ribosome, CRISPR, Okazaki Fragment...', {
    10: 'Cell|DNA|RNA|Gene|Protein|Nucleus|Mitochondria|Mitochondrion|Chloroplast|Cell Wall|Cell Membrane|Blood Cell|Bacteria|Virus',
    15: 'Ribosome|Chromosome|Mitosis|Meiosis|Photosynthesis',
    30: 'Cytoplasm|Vacuole|Lysosome|Golgi Apparatus|Golgi Body|Endoplasmic Reticulum|Smooth ER|Rough ER|Plasma Membrane|Carbohydrate|Lipid|Nucleic Acid|Amino Acid|Enzyme|Glucose|ATP|Osmosis|Diffusion|Active Transport|Allele|Dominant|Recessive|Genotype|Phenotype|Punnett Square|Mutation|Evolution|Natural Selection|Homeostasis|Cellular Respiration|Nucleotide|Double Helix|Base Pair|Adenine|Thymine|Cytosine|Guanine|Uracil',
    60: 'Peroxisome|Centrosome|Centriole|Cytoskeleton|Microtubule|Microfilament|Flagellum|Cilia|Cilium|Plasmodesmata|Desmosome|Tight Junction|Gap Junction|Phospholipid Bilayer|mRNA|tRNA|rRNA|Codon|Anticodon|Transcription|Translation|Replication|Helicase|DNA Polymerase|RNA Polymerase|Ligase|Crispr~crispr|Plasmid|Operon|Epigenetics|Histone|Telomere|Centromere|Chromatid|Homozygous|Heterozygous|Incomplete Dominance|Codominance|Polygenic|Crossing Over|Cytokinesis|Interphase|Prophase|Metaphase|Anaphase|Telophase',
    85: 'Cristae|Thylakoid|Stroma|Grana|Matrix|Nuclear Pore|Nucleolus|Chromatin|Euchromatin|Heterochromatin|Spliceosome|Intron|Exon|Promoter|Enhancer|Silencer|Lac Operon|Trp Operon|Okazaki Fragment|Leading Strand|Lagging Strand|Topoisomerase|Primase|Telomerase|Reverse Transcriptase|Ribozymes|Chaperonin|Ubiquitin|Proteasome|Glycolysis|Krebs Cycle|Citric Acid Cycle|Calvin Cycle|Electron Transport Chain|Chemiosmosis|ATP Synthase|Pyruvate|NADH|FADH2|RuBisCO|Start Codon|Stop Codon|Frameshift Mutation|Point Mutation',
    100: 'Wobble Hypothesis|Shine-Dalgarno Sequence|Kozak Sequence|TATA Box|Pribnow Box|Holliday Junction|Transposon|Retrotransposon|Zinc Finger|Leucine Zipper|Homeobox|Hox Gene|Morphogen|Apoptosis|Caspase|Autophagy|Endosymbiotic Theory|Hardy-Weinberg Equilibrium|Allopatric Speciation|Sympatric Speciation|Cladistics|Phylogenetics|Parsimony|Monophyletic|Paraphyletic|Polyphyletic|CpG Island|Methylation|Acetylation|miRNA|siRNA|RNA Interference|CRISPR-Cas9|Sanger Sequencing|Northern Blot|Southern Blot|Western Blot'
  }),

  buildPrompt('gk-math-calculus', 'Grades 9–12', 'Name a math, algebra, trigonometry, calculus, or statistics concept', 'e.g., Addition, Pythagorean Theorem, Derivative, Eigenvalue, Bayes\' Theorem...', {
    10: 'Addition|Subtraction|Multiplication|Division|Fraction|Decimal|Percent|Percentage|Algebra|Geometry|Angle|Number|Equation|Graph|Average|Mean',
    15: 'Pi|Pythagorean Theorem|Slope|Square Root|Calculus',
    30: 'Median|Mode|Range|Ratio|Proportion|Exponent|Logarithm|Polynomial|Quadratic|Linear Equation|Function|Variable|Constant|Sine|Cosine|Tangent|Hypotenuse|Perimeter|Area|Volume|Circumference|Radius|Diameter|Prime Number|Integer|Rational Number|Irrational Number|Probability|Permutation|Combination|Matrix|Vector|Set|Derivative|Integral|Quadratic Formula|Inequality|Absolute Value|Factorial~n factorial|Square|Cube Root',
    60: 'Secant|Cosecant|Cotangent|Arcsine|Arccosine|Arctangent|Asymptote|Parabola|Hyperbola|Ellipse|Conic Section|Complex Number|Imaginary Number|Factorial|Binomial Theorem|Pascal\'s Triangle|Arithmetic Sequence|Geometric Sequence|Limit|Continuity|Chain Rule|Product Rule|Quotient Rule|Integration by Parts|U-Substitution|Fundamental Theorem of Calculus|Standard Deviation|Variance|Normal Distribution|Z-Score|P-Value|Hypothesis Testing|Correlation|Regression|Antiderivative|Inflection Point|Local Maximum|Local Minimum|Riemann Sum|Trapezoidal Rule|Simpson\'s Rule',
    85: 'Eigenvalue|Eigenvector|Determinant|Dot Product|Cross Product|Gradient|Divergence|Curl|Laplacian|Jacobian|Hessian|Taylor Series|Maclaurin Series|Fourier Series|Fourier Transform|Laplace Transform|Differential Equation|Partial Derivative|L\'Hopital\'s Rule|Mean Value Theorem|Intermediate Value Theorem|Rolle\'s Theorem|Green\'s Theorem|Stokes\' Theorem|Divergence Theorem|Bayes\' Theorem|Central Limit Theorem|Poisson Distribution|Chi-Square|ANOVA|Confidence Interval|Binomial Distribution|Geometric Distribution|Markov Chain|Linear Programming|Simplex Method|Gram-Schmidt|Singular Value Decomposition',
    100: 'Riemann Hypothesis|Euler\'s Identity|Euler\'s Formula|Cauchy-Schwarz Inequality|Holder\'s Inequality|Banach Space|Hilbert Space|Lebesgue Integral|Measure Theory|Topological Space|Homeomorphism|Homotopy|Manifold|Tensor|Christoffel Symbol|Galois Theory|Sylow Theorems|Noetherian Ring|Fermat\'s Last Theorem|Godel\'s Incompleteness Theorem|Cantor\'s Diagonal Argument|P vs NP|Navier-Stokes|Stokes Theorem|Radon-Nikodym Theorem|Brouwer Fixed-Point Theorem|Zorn\'s Lemma|Axiom of Choice|Isomorphism|Homomorphism|Eigenbasis|Spectral Theorem|Jordan Normal Form|Cayley-Hamilton Theorem|Picard-Lindelof Theorem|Hahn-Banach Theorem|Fubini\'s Theorem|Parseval\'s Identity|Plancherel Theorem|Riesz Representation Theorem|Noether\'s Ring~noetherian|Chinese Remainder Theorem|Dirichlet\'s Theorem|Prime Number Theorem'
  }),

  buildPrompt('gk-world-history', 'Grades 9–12', 'Name a major historical war, revolution, treaty, or era', 'e.g., World War II, Renaissance, Magna Carta, Treaty of Westphalia, Meiji Restoration...', {
    10: 'World War I~ww1~world war 1|World War II~ww2~world war 2|American Revolution|Civil War|American Civil War|Cold War|Renaissance|Industrial Revolution|French Revolution|Middle Ages',
    15: 'Vietnam War|Korean War|Magna Carta|Great Depression|Roaring Twenties',
    30: 'Bronze Age|Iron Age|Stone Age|Age of Exploration|Age of Enlightenment|Enlightenment|Scientific Revolution|Reformation|Protestant Reformation|Crusades|Black Death|Victorian Era|Gilded Age|Progressive Era|Harlem Renaissance|Space Race|Gulf War|War of 1812|Spanish-American War|Mexican-American War|Seven Years\' War|Thirty Years\' War|Hundred Years\' War|Napoleonic Wars|Russian Revolution|Chinese Revolution|Cuban Missile Crisis|Treaty of Versailles|Declaration of Independence|Constitution|Emancipation Proclamation|Reconstruction|Dust Bowl|New Deal|Civil Rights Movement|Apartheid',
    60: 'Treaty of Westphalia|Peace of Westphalia|Treaty of Tordesillas|Treaty of Paris|Treaty of Ghent|Treaty of Guadalupe Hidalgo|Treaty of Nanking|Treaty of Waitangi|Congress of Vienna|Marshall Plan|Truman Doctrine|Bretton Woods|Yalta Conference|Potsdam Conference|Berlin Airlift|Berlin Wall|Fall of Constantinople|Battle of Hastings|Battle of Waterloo|Battle of Gettysburg|Battle of Saratoga|Battle of Stalingrad|Battle of Midway|D-Day|Normandy|Meiji Restoration|Boxer Rebellion|Taiping Rebellion|Opium Wars|Boer War|Crimean War|Korean Armistice|Camp David Accords|Oslo Accords|Falklands War|Suez Crisis|Iran-Iraq War',
    85: 'Haitian Revolution|Glorious Revolution|English Civil War|War of the Roses|Peloponnesian War|Punic Wars|Greco-Persian Wars|War of the Spanish Succession|War of the Austrian Succession|Russo-Japanese War|Franco-Prussian War|Austro-Prussian War|Scramble for Africa|Berlin Conference|Partition of India|Indian Rebellion of 1857|Sepoy Mutiny|Spanish Civil War|Greek War of Independence|Revolutions of 1848|Springtime of Nations|Paris Commune|Dreyfus Affair|Edict of Nantes|Peace of Augsburg|Treaty of Brest-Litovsk|Sykes-Picot Agreement|Balfour Declaration|Young Turk Revolution|Xinhai Revolution|May Fourth Movement|Cultural Revolution|Great Leap Forward|Prague Spring|Velvet Revolution',
    100: 'Defenestration of Prague|Pragmatic Sanction|Investiture Controversy|Concordat of Worms|Treaty of Verdun|Council of Nicaea|Council of Trent|Battle of Tours|Battle of Lepanto|Battle of Manzikert|Battle of Talas|Battle of Actium|Battle of Salamis|Battle of Thermopylae|Battle of Marathon|Battle of Cannae|Battle of Zama|Battle of Gaugamela|Battle of Kadesh|An Lushan Rebellion|Yellow Turban Rebellion|Shimabara Rebellion|Imjin War|Boshin War|Satsuma Rebellion|Hussite Wars|Schmalkaldic War|Livonian War|Great Northern War|War of Jenkins\' Ear|Treaty of Karlowitz|Peace of Utrecht|Peace of Ryswick|Treaty of Aix-la-Chapelle|Treaty of Campo Formio|Treaty of Tilsit|Treaty of Shimonoseki|Treaty of San Stefano|Treaty of Lausanne|Battle of Sekigahara|Battle of Mohacs|Battle of Kosovo|Battle of Grunwald|Battle of Agincourt|Battle of Crecy|Battle of Poitiers'
  }),

  buildPrompt('gk-philosophy-art', 'Grades 9–12', 'Name a famous philosopher, painter, sculptor, or art movement', 'e.g., Socrates, Leonardo da Vinci, Impressionism, Kierkegaard, Bauhaus...', {
    10: 'Leonardo da Vinci|Michelangelo|Pablo Picasso|Vincent van Gogh|Claude Monet|Socrates|Plato|Aristotle|Renaissance|Impressionism',
    15: 'Salvador Dali|Frida Kahlo|Andy Warhol|Confucius|Descartes',
    30: 'Raphael|Donatello|Rembrandt|Johannes Vermeer|Botticelli|Edvard Munch|Gustav Klimt|Henri Matisse|Georgia O\'Keeffe|Jackson Pollock|Banksy|Norman Rockwell|Bob Ross|Baroque|Rococo|Romanticism|Realism|Cubism|Surrealism|Pop Art|Abstract Expressionism|Immanuel Kant|John Locke|Thomas Hobbes|Jean-Jacques Rousseau|Voltaire|Friedrich Nietzsche|Karl Marx|Niccolo Machiavelli|Sun Tzu|Laozi|Jean-Michel Basquiat|Keith Haring|Roy Lichtenstein|Auguste Rodin',
    60: 'Caravaggio|Artemisia Gentileschi|Diego Velazquez|Francisco Goya|Peter Paul Rubens|J.M.W. Turner|Eugene Delacroix|Gustave Courbet|Edouard Manet|Edgar Degas|Pierre-Auguste Renoir|Paul Cezanne|Georges Seurat|Paul Gauguin|Wassily Kandinsky|Piet Mondrian|Marc Chagall|Joan Miro|Rene Magritte|Marcel Duchamp|Edward Hopper|Grant Wood|Mary Cassatt|Soren Kierkegaard|David Hume|Baruch Spinoza|Gottfried Leibniz|Arthur Schopenhauer|Georg Hegel|Martin Heidegger|Jean-Paul Sartre|Simone de Beauvoir|Albert Camus|Hannah Arendt|Michel Foucault|Bertrand Russell|Ludwig Wittgenstein|John Stuart Mill|Jeremy Bentham|Adam Smith|Post-Impressionism|Pointillism|Gothic',
    85: 'Titian|Tintoretto|El Greco|Hieronymus Bosch|Pieter Bruegel|Albrecht Durer|Jan van Eyck|Hans Holbein|Jacques-Louis David|Jean-Auguste-Dominique Ingres|Caspar David Friedrich|John Constable|Jean-Francois Millet|Camille Pissarro|Berthe Morisot|Toulouse-Lautrec|Egon Schiele|Amedeo Modigliani|Constantin Brancusi|Alberto Giacometti|Henry Moore|Alexander Calder|Louise Bourgeois|Yayoi Kusama|Takashi Murakami|Ai Weiwei|Fauvism|Expressionism|Dadaism|Dada|Futurism|Constructivism|Minimalism|Art Nouveau|Art Deco|Bauhaus|De Stijl|Neoclassicism|Mannerism|Epicurus|Zeno of Citium|Marcus Aurelius|Seneca|Thomas Aquinas|Averroes|Ibn Sina|Avicenna|Maimonides|Stoicism|Existentialism|Nihilism|Empiricism|Rationalism',
    100: 'Hilma af Klint|Kazimir Malevich|Suprematism|El Lissitzky|Lyubov Popova|Natalia Goncharova|Umberto Boccioni|Giorgio de Chirico|Yves Klein|Mark Rothko|Willem de Kooning|Franz Kline|Cy Twombly|Helen Frankenthaler|Lee Krasner|Bridget Riley|Op Art|Kinetic Art|Arte Povera|Fluxus|CoBrA|Ashcan School|Hudson River School|Pre-Raphaelites|Baruch|Heraclitus|Parmenides|Democritus|Pythagoras|Diogenes|Hypatia|Plotinus|Duns Scotus|William of Ockham|Gilles Deleuze|Jacques Derrida|Maurice Merleau-Ponty|Edmund Husserl|Gottlob Frege|Saul Kripke|Martha Nussbaum|Judith Butler|Giotto|Fra Angelico|Masaccio|Piero della Francesca|Andrea Mantegna|Bellini|Veronese|Giorgione|Parmigianino|Pontormo|Bronzino|Cimabue|Duccio|Simone Martini|Sandro Botticelli|Filippo Lippi|Donato Bramante|Gian Lorenzo Bernini|Francesco Borromini|Alvaro Siza|Ludwig Wittgenstein Tractatus~tractatus|Thales|Anaximander|Anaximenes'
  }),

  buildPrompt('gk-gov-econ', 'Grades 9–12', 'Name a form of government, economic term, or civic concept', 'e.g., Democracy, Inflation, GDP, Oligarchy, Quantitative Easing...', {
    10: 'Democracy|Monarchy|Dictatorship|Republic|Communism|Capitalism|Socialism|Taxes|Tax|Money|Inflation|Supply and Demand|Vote|Voting|President|Congress',
    15: 'Oligarchy|Anarchy|Monopoly|Recession|GDP',
    30: 'Federalism|Parliament|Senate|House of Representatives|Supreme Court|Constitution|Bill of Rights|Checks and Balances|Separation of Powers|Executive Branch|Legislative Branch|Judicial Branch|Authoritarianism|Totalitarianism|Fascism|Theocracy|Aristocracy|Autocracy|Market Economy|Command Economy|Mixed Economy|Tariff|Subsidy|Interest Rate|Stock Market|Bond|Deficit|Surplus|National Debt|Unemployment|Minimum Wage|Trade Deficit|Depression|Budget|Election|Campaign|Lobbying|Veto Power',
    60: 'Representative Democracy|Direct Democracy|Constitutional Monarchy|Absolute Monarchy|Parliamentary System|Presidential System|Electoral College|Gerrymandering|Filibuster|Veto|Impeachment|Judicial Review|Due Process|Habeas Corpus|Suffrage|Macroeconomics|Microeconomics|Fiscal Policy|Monetary Policy|Federal Reserve|Central Bank|Oligopoly|Monopolistic Competition|Perfect Competition|Opportunity Cost|Marginal Utility|Elasticity|Price Ceiling|Price Floor|GNP|CPI|Consumer Price Index|Stagflation|Deflation|Hyperinflation|Keynesian|Laissez-Faire|Scarcity|Incentive|Liquidity|Collateral|Venture Capital|Dividends|Capital Gains',
    85: 'Plutocracy|Kleptocracy|Technocracy|Meritocracy|Timocracy|Gerontocracy|Kakistocracy|Confederation|Unitary State|Bicameral|Unicameral|Proportional Representation|Ranked-Choice Voting|Cloture|Amicus Curiae|Writ of Certiorari|Stare Decisis|Eminent Domain|Ex Post Facto|Quantitative Easing|Comparative Advantage|Absolute Advantage|Gini Coefficient|Lorenz Curve|Deadweight Loss|Externalities|Public Goods|Free Rider Problem|Moral Hazard|Adverse Selection|Nash Equilibrium|Game Theory|Pareto Efficiency|Phillips Curve|Laffer Curve|Mercantilism|Feudalism|Protectionism|Free Trade|Cartel|Dumping|Arbitrage',
    100: 'Monopsony|Duopoly|Bertrand Competition|Cournot Competition|Stackelberg|Ricardian Equivalence|Mundell-Fleming|IS-LM Model|Solow Growth Model|Okun\'s Law|Gresham\'s Law|Say\'s Law|Engel\'s Law|Triffin Dilemma|Dutch Disease|Tobin Tax|Pigouvian Tax|Coase Theorem|Arrow\'s Impossibility Theorem|Condorcet Paradox|Duverger\'s Law|Consociationalism|Corporatism|Syndicalism|Minarchism|Distributism|Georgism|Sovereign Wealth Fund|Bretton Woods System|Cantillon Effect|Veblen Good|Giffen Good|Walrasian Equilibrium|Kaldor-Hicks Efficiency|Zero-Sum Game|Hotelling\'s Law|Tiebout Model|Lindahl Equilibrium|Stolper-Samuelson Theorem|Heckscher-Ohlin Model|Lucas Critique|Goodhart\'s Law|Campbell\'s Law|Ramsey Pricing|Baumol\'s Cost Disease'
  }),

  buildPrompt('gk-astronomy-space', 'Grades 9–12', 'Name a star, constellation, galaxy, nebula, or space mission', 'e.g., Orion, Milky Way, Apollo 11, Betelgeuse, Voyager 1, Pillars of Creation...', {
    10: 'Sun|Milky Way|North Star|Polaris|Big Dipper|Orion|Black Hole|Supernova|Apollo 11|Hubble|NASA|SpaceX|International Space Station~iss',
    15: 'Andromeda|Betelgeuse|Halley\'s Comet|James Webb~jwst|Voyager',
    30: 'Sirius|Alpha Centauri|Proxima Centauri|Vega|Rigel|Altair|Aldebaran|Antares|Arcturus|Capella|Ursa Major|Ursa Minor|Cassiopeia|Scorpius|Leo|Taurus|Gemini|Aries|Libra|Sagittarius|Capricornus|Aquarius|Pisces|Virgo|Cancer|Draco|Cygnus|Lyra|Pegasus|Andromeda Galaxy|Crab Nebula|Orion Nebula|Apollo 13|Apollo 8|Voyager 1|Voyager 2|Cassini|Curiosity|Perseverance|Sputnik|Challenger|Columbia|Artemis|Little Dipper|Apollo 1|Gemini Program|Mercury Program|Skylab',
    60: 'Canopus|Rigil Kentaurus|Spica|Pollux|Fomalhaut|Deneb|Regulus|Castor|Bellatrix|Procyon|Achernar|Hadar|Canis Major|Canis Minor|Centaurus|Crux|Southern Cross|Perseus|Bootes|Hercules|Ophiuchus|Aquila|Triangulum Galaxy|Whirlpool Galaxy|Sombrero Galaxy|Pinwheel Galaxy|Ring Nebula|Horsehead Nebula|Eagle Nebula|Pillars of Creation|Helix Nebula|Rosette Nebula|Carina Nebula|Lagoon Nebula|Kuiper Belt|Oort Cloud|Event Horizon|Neutron Star|Pulsar|Quasar|White Dwarf|Red Giant|Red Supergiant|Mariner|Viking|Pioneer 10|Galileo|Juno|New Horizons|Kepler|TESS|Chandra|Spitzer|Opportunity|Spirit|Sojourner',
    85: 'UY Scuti|VY Canis Majoris|Stephenson 2-18|Barnard\'s Star|Wolf 359|Gliese 581|TRAPPIST-1|51 Pegasi|HD 189733b|Sagittarius A*|M87|M87*|Messier 31|Messier 42|Messier 1|Large Magellanic Cloud|Small Magellanic Cloud|Hoag\'s Object|Cartwheel Galaxy|Centaurus A|Antennae Galaxies|Tarantula Nebula|Veil Nebula|Cat\'s Eye Nebula|Boomerang Nebula|Dumbbell Nebula|Chandrasekhar Limit|Hertzsprung-Russell Diagram|Schwarzschild Radius|Hawking Radiation|Gravitational Lensing|Parker Solar Probe|OSIRIS-REx|Hayabusa|Rosetta|Philae|Venera|Luna 2|Vostok 1|Alnilam|Alnitak|Mintaka|Albireo|Algol|Mira|Epsilon Eridani|Tau Ceti',
    100: 'TON 618|Phoenix A|IC 1101|GN-z11|JADES-GS-z14-0|Earendel|Methuselah Star|HD 140283|Tabby\'s Star|KIC 8462852|Przybylski\'s Star|Thorne-Zytkow Object|Magnetar|Blazar|Seyfert Galaxy|Kugelblitz|Tolman-Oppenheimer-Volkoff Limit|Eddington Luminosity|Jeans Instability|Roche Limit|Lagrange Point|Hohmann Transfer|Oberth Effect|BepiColombo|JUICE|DART|Lucy|Psyche|Euclid|Gaia|Cosmic Microwave Background|CMB|Lyman-Alpha Blob|Bootes Void|Great Attractor|Laniakea|Shapley Supercluster|Wolf-Rayet Star|Herbig-Haro Object|Bok Globule|T Tauri Star|RR Lyrae|Cepheid Variable|Blue Straggler|Carbon Star|S-Type Star|Barium Star|Fomalhaut b|HR 8799|55 Cancri e|Gliese 667Cc'
  }),

  // ==================== WORLD, LANGUAGES, ARTS & MISC ====================
  buildPrompt('gk-countries-all', 'World & Wonders', 'Name any country, sovereign state, or historic nation', 'e.g., France, Japan, Bhutan, Suriname, Liechtenstein, Taiwan...', {
    10: 'United States~usa~america|Canada|Mexico|Brazil|United Kingdom~uk~england|France|Germany|Italy|Spain|China|Japan|India|Australia|Russia|Egypt',
    15: 'Iceland|Switzerland|Norway|South Africa|Thailand',
    30: 'Argentina|Chile|Colombia|Peru|Venezuela|Cuba|Jamaica|Ireland|Portugal|Netherlands|Belgium|Sweden|Denmark|Finland|Poland|Greece|Turkey|Ukraine|Austria|South Korea|North Korea|Vietnam|Philippines|Indonesia|Malaysia|Singapore|Pakistan|Bangladesh|Saudi Arabia|Israel|Iran|Iraq|Nigeria|Kenya|Morocco|Ethiopia|Ghana|New Zealand|Afghanistan|Syria|Yemen|Libya|Sudan|Scotland|Wales|Taiwan',
    60: 'Croatia|Serbia|Hungary|Romania|Bulgaria|Czechia~czech republic|Slovakia|Slovenia|Estonia|Latvia|Lithuania|Belarus|Georgia|Armenia|Azerbaijan|Kazakhstan|Uzbekistan|Mongolia|Nepal|Sri Lanka|Cambodia|Laos|Myanmar|Jordan|Lebanon|Oman|Qatar|Kuwait|UAE~united arab emirates|Tunisia|Algeria|Senegal|Tanzania|Uganda|Rwanda|Botswana|Namibia|Zimbabwe|Zambia|Madagascar|Ecuador|Bolivia|Uruguay|Paraguay|Panama|Costa Rica|Guatemala|Honduras|Nicaragua|El Salvador|Dominican Republic|Haiti|Bahrain|Somalia|Democratic Republic of the Congo~drc|Republic of the Congo~congo|Palestine|Kosovo|Northern Ireland|Greenland|Puerto Rico',
    85: 'Bhutan|Brunei|Timor-Leste|Maldives|Kyrgyzstan|Tajikistan|Turkmenistan|Moldova|Bosnia and Herzegovina|Montenegro|Albania|North Macedonia|Malta|Cyprus|Luxembourg|Andorra|Monaco|Liechtenstein|San Marino|Vatican City|Suriname|Guyana|Belize|Barbados|Bahamas|Trinidad and Tobago|Mauritius|Seychelles|Cabo Verde|Cape Verde|Eritrea|Djibouti|Gabon|Cameroon|Ivory Coast|Cote d\'Ivoire|Mali|Niger|Chad|Burkina Faso|Benin|Togo|Sierra Leone|Liberia|Guinea|Malawi|Mozambique|Angola|Fiji|Samoa|Tonga|Papua New Guinea|Mauritania|Burma|Siam|Persia|Ceylon|Soviet Union~ussr|Yugoslavia|Czechoslovakia',
    100: 'Eswatini|Lesotho|Comoros|Sao Tome and Principe|Equatorial Guinea|Guinea-Bissau|The Gambia|Burundi|South Sudan|Central African Republic|Vanuatu|Solomon Islands|Kiribati|Tuvalu|Nauru|Palau|Marshall Islands|Micronesia|Federated States of Micronesia|St. Kitts and Nevis|St. Lucia|St. Vincent and the Grenadines|Antigua and Barbuda|Dominica|Grenada|Cook Islands|Niue|Western Sahara|Somaliland|Prussia|Bohemia|Zaire|Rhodesia|East Germany|West Germany|Abyssinia|Tanganyika|Zanzibar|Manchukuo|Tibet'
  }),

  buildPrompt('gk-languages-scripts', 'World & Wonders', 'Name a human language or writing script', 'e.g., English, Mandarin, Arabic, Hangul, Cyrillic, Sanskrit...', {
    10: 'English|Spanish|French|German|Italian|Chinese|Mandarin|Japanese|Korean|Arabic|Russian|Portuguese|Hindi',
    15: 'Latin|Sign Language|ASL|Swahili|Greek',
    30: 'Cantonese|Vietnamese|Thai|Indonesian|Malay|Tagalog|Filipino|Turkish|Persian|Farsi|Hebrew|Urdu|Bengali|Punjabi|Tamil|Telugu|Polish|Dutch|Swedish|Norwegian|Danish|Finnish|Ukrainian|Czech|Romanian|Hungarian|Irish|Welsh|Scottish Gaelic|Braille|Morse Code|Hieroglyphics|Hieroglyphs|Pig Latin|British Sign Language~bsl|Klingon',
    60: 'Sanskrit|Pali|Tibetan|Mongolian|Nepali|Sinhala|Burmese|Khmer|Lao|Kazakh|Uzbek|Georgian|Armenian|Azerbaijani|Amharic|Yoruba|Igbo|Hausa|Zulu|Xhosa|Afrikaans|Somali|Quechua|Guarani|Nahuatl|Maori|Hawaiian|Samoan|Icelandic|Estonian|Latvian|Lithuanian|Basque|Catalan|Esperanto|Hangul|Cyrillic|Kanji|Hiragana|Katakana|Devanagari|Cuneiform|Serbian|Croatian|Slovak|Bulgarian|Slovenian|Albanian|Macedonian|Maltese',
    85: 'Ancient Greek|Old English|Anglo-Saxon|Old Norse|Aramaic|Syriac|Akkadian|Sumerian|Coptic|Classical Chinese|Manchu|Uighur|Uyghur|Pashto|Kurdish|Dari|Tajik|Marathi|Gujarati|Kannada|Malayalam|Odia|Assamese|Javanese|Sundanese|Cebuano|Ilocano|Malagasy|Kinyarwanda|Shona|Tigrinya|Wolof|Bambara|Aymara|Cherokee|Navajo|Inuktitut|Linear B|Runic|Runes|Futhark|Ogham|Glagolitic|Ge\'ez|Ethiopic|Tifinagh|Yiddish|Ladino|Romani|Sindhi|Kashmiri|Konkani|Maithili|Bhojpuri',
    100: 'Linear A|Rongorongo|Indus Script|Voynich|Etruscan|Tocharian|Hittite|Luwian|Elamite|Phoenician|Ugaritic|Nabataean|Sogdian|Brahmi|Kharoshthi|Siddham|Grantha|Baybayin|Meiteilon (Manipuri)~meiteilon~manipuri~meitei~meitei lon|Meitei Mayek~meitei script|N\'Ko|Osmanya|Cherokee Syllabary|Cree Syllabary|Deseret|Shavian|Toki Pona|Lojban|Ithkuil|Piraha|Xun|Taa|Ubykh|Ainu|Burushaski|Ket|Gothic|Avestan|Old Church Slavonic|Manichaean|Pahlavi|Tangut|Jurchen|Nushu|Kana|Phoenician Alphabet|Proto-Sinaitic|Old South Arabian|Ge\'ez Script|Thaana|Tibetan Script|Mongolian Script|Pallava|Sharada|Modi Script'
  }),

  buildPrompt('gk-mountain-ranges', 'World & Wonders', 'Name a mountain or mountain range on Earth', 'e.g., Himalayas, Andes, Everest, Drakensberg, Zagros...', {
    10: 'Mount Everest|Himalayas|Andes|Alps|Rocky Mountains~rockies|Mount Fuji|Mount Kilimanjaro|Appalachian Mountains~appalachians',
    15: 'K2|Matterhorn|Mount Olympus|Denali|Mount Rushmore',
    30: 'Sierra Nevada|Cascade Range|Cascades|Coast Mountains|Ural Mountains|Urals|Caucasus|Pyrenees|Apennines|Carpathians|Atlas Mountains|Great Dividing Range|Southern Alps|Mount Rainier|Mount St. Helens|Mount Whitney|Pikes Peak|Mount Hood|Mount Shasta|Mont Blanc|Mount Elbrus|Aconcagua|Mauna Kea|Mauna Loa|Mount Vesuvius|Mount Etna|Mount Washington|Grand Teton|Teton Range|White Mountains|Green Mountains|Black Hills',
    60: 'Hindu Kush|Karakoram|Pamir Mountains|Tian Shan|Kunlun Mountains|Altai Mountains|Zagros Mountains|Taurus Mountains|Elburz|Alborz|Drakensberg|Ethiopian Highlands|Rwenzori|Pennines|Grampians|Scottish Highlands|Scandinavian Mountains|Balkan Mountains|Dinaric Alps|Cantabrian Mountains|Sierra Madre|Laurentian Mountains|Adirondacks|Catskills|Blue Ridge|Great Smoky Mountains|Ozarks|Kangchenjunga|Annapurna|Cotopaxi|Chimborazo|Ojos del Salado|Vinson Massif|Table Mountain|Mount Kosciuszko|Aoraki~mount cook|Mount Damavand|Mount Ararat',
    85: 'Dolomites|Tatras|High Tatras|Rhodope Mountains|Pindus|Sayan Mountains|Stanovoy Range|Verkhoyansk Range|Chersky Range|Western Ghats|Eastern Ghats|Vindhya|Satpura|Aravalli|Barisan Mountains|Owen Stanley Range|Tibesti|Hoggar|Ahaggar|Simien Mountains|Virunga Mountains|Mount Kenya|Mount Meru|Pico de Orizaba|Popocatepetl|Iztaccihuatl|Huascaran|Fitz Roy|Cerro Torre|Torres del Paine|Mount Logan|Mount Robson|Mount Erebus|Mount Terror|Mount Elbert|Mount Mitchell|Mount Marcy|Mount Katahdin|Mount Adams|Mount Baker|Mount Mazama',
    100: 'Gangkhar Puensum|Machapuchare|Nanda Devi|Kailash|Mount Kailash|Jebel Toubkal|Mulhacen|Grossglockner|Zugspitze|Eiger|Jungfrau|Monch|Triglav|Musala|Rysy|Gerlachovsky Stit|Galdhopiggen|Kebnekaise|Ben Nevis|Snowdon|Scafell Pike|Carrauntoohil|Puncak Jaya|Carstensz Pyramid|Mount Wilhelm|Mount Kinabalu|Fansipan|Yushan|Jade Mountain|Hallasan|Baekdu|Mount Paektu|Kamet|Trisul|Kula Kangri|Chomolhari|Ama Dablam|Noshaq|Tirich Mir|Pik Pobedy|Jengish Chokusu|Khan Tengri|Ismoil Somoni Peak|Lenin Peak|Korzhenevskaya|Muztagh Ata|Kongur Tagh|Mount Damavand Peak~damavand|Mount Kazbek|Shkhara|Dufourspitze|Dom'
  }),

  buildPrompt('gk-literary-devices', 'Math & Literature', 'Name a literary device, figure of speech, or grammar term', 'e.g., Metaphor, Simile, Noun, Onomatopoeia, Synecdoche, Zeugma...', {
    10: 'Noun|Verb|Adjective|Adverb|Pronoun|Simile|Metaphor|Rhyme|Poem|Poetry|Story|Plot|Character|Setting',
    15: 'Onomatopoeia|Alliteration|Hyperbole|Irony|Sarcasm',
    30: 'Personification|Idiom|Pun|Oxymoron|Foreshadowing|Flashback|Symbolism|Imagery|Theme|Tone|Mood|Conflict|Climax|Protagonist|Antagonist|Narrator|Point of View|Dialogue|Monologue|Soliloquy|Stanza|Sonnet|Haiku|Preposition|Conjunction|Interjection|Subject|Predicate|Clause|Phrase|Synonym|Antonym|Homophone|Article|Adverbial|Exclamation|Rhetorical Question|Moral|Fable|Myth',
    60: 'Assonance|Consonance|Allusion|Allegory|Analogy|Satire|Parody|Juxtaposition|Paradox|Euphemism|Cliché~cliche|Repetition|Anaphora|Parallelism|Epiphany|Diction|Syntax|Meter|Iambic Pentameter|Blank Verse|Free Verse|Couplet|Enjambment|Caesura|Gerund|Participle|Infinitive|Appositive|Subordinate Clause|Active Voice|Passive Voice|Subjunctive|Imperative|Homonym|Homograph|Palindrome|Acronym|Anachronism|Archetype|Motif|Foil|Flat Character|Round Character',
    85: 'Metonymy|Synecdoche|Chiasmus|Antithesis|Polysyndeton|Asyndeton|Epistrophe|Epanalepsis|Anadiplosis|Litotes|Meiosis|Apostrophe|Anthropomorphism|Zoomorphism|Pathetic Fallacy|Stream of Consciousness|Bildungsroman|Epistolary|In Medias Res|Deus Ex Machina|Catharsis|Hamartia|Hubris|Peripeteia|Anagnorisis|Verisimilitude|Malapropism|Spoonerism|Trochee|Dactyl|Anapest|Spondee|Iamb|Villanelle|Sestina|Terza Rima|Heroic Couplet|Ottava Rima',
    100: 'Zeugma|Syllepsis|Hypophora|Aposiopesis|Tmesis|Hendiadys|Hypallage|Transferred Epithet|Antimetabole|Diacope|Symploce|Polyptoton|Isocolon|Tricolon|Pleonasm|Tautology|Catachresis|Synesthesia|Ekphrasis|Paralepsis|Apophasis|Praeteritio|Prolepsis|Anacoluthon|Paronomasia|Antonomasia|Periphrasis|Circumlocution|Epanorthosis|Aporia|Bdelygmia|Chreia|Enthymeme|Prozeugma'
  }),

  buildPrompt('gk-music-arts-instruments', 'Math & Literature', 'Name a classical/traditional musical instrument or art material', 'e.g., Piano, Violin, Watercolor, Charcoal, Harpsichord, Tempera...', {
    10: 'Piano|Guitar|Violin|Drums|Flute|Trumpet|Paint|Pencil|Crayon|Marker|Brush|Canvas|Clay',
    15: 'Cello|Harp|Watercolor|Oil Paint|Charcoal',
    30: 'Clarinet|Saxophone|Trombone|Tuba|French Horn|Oboe|Bassoon|Viola|Double Bass|Xylophone|Marimba|Tambourine|Accordion|Banjo|Ukulele|Mandolin|Acrylic|Pastel|Oil Pastel|Ink|Chalk|Graphite|Sculpture|Marble|Bronze|Wood|Plaster|Easel|Palette|Keyboard|Organ|Harmonica|Triangle|Cymbals|Snare Drum|Bass Drum|Bongo|Conga|Recorder',
    60: 'Harpsichord|Pipe Organ|Piccolo|English Horn|Cor Anglais|Timpani|Glockenspiel|Vibraphone|Celesta|Sitar|Tabla|Erhu|Koto|Shamisen|Bagpipes|Oud|Lute|Mandola|Balalaika|Didgeridoo|Djembe|Gouache|Tempera|Fresco|Encaustic|Linocut|Woodcut|Etching|Lithograph|Terracotta|Porcelain|Alabaster|Bass Clarinet|Alto Saxophone|Tenor Saxophone|Baritone Horn|Castanets|Pan Flute|Ocarina|Steelpan|Steel Drum',
    85: 'Theremin|Glass Harmonica|Hurdy-Gurdy|Nyckelharpa|Viola da Gamba|Theorbo|Archlute|Crumhorn|Shawm|Serpent|Ophicleide|Sackbut|Basset Horn|Contrabassoon|Sousaphone|Euphonium|Flugelhorn|Balafon|Kalimba|Mbira|Kora|Santoor|Sarangi|Bansuri|Shehnai|Duduk|Zurna|Silverpoint|Sanguine|Conté Crayon|Chiaroscuro|Sfumato|Impasto|Clavichord|Spinet|Virginal|Melodica|Autoharp|Hammered Dulcimer|Appalachian Dulcimer|Bodhran',
    100: 'Ondes Martenot|Trautonium|Bandoneon|Concertina|Uilleann Pipes|Gamelan|Angklung|Guqin|Guzheng|Pipa|Suona|Shakuhachi|Biwa|Sho|Morin Khuur|Domra|Gusli|Hardanger Fiddle|Saz|Baglama|Kemenche|Qanun|Ney|Egg Tempera|Casein|Grisaille|Mezzotint|Aquatint|Drypoint|Pyrography|Baryton|Lirone|Chitarrone|Rackett|Gemshorn|Zink|Cornett|Natural Horn|Keyed Bugle|Wagner Tuba'
  }),

  buildPrompt('gk-us-presidents-leaders', 'History & Civics', 'Name a U.S. President or iconic world leader in history', 'e.g., George Washington, Abraham Lincoln, Cleopatra, Nelson Mandela, Hatshepsut...', {
    10: 'George Washington|Abraham Lincoln|Thomas Jefferson|John F. Kennedy~jfk|Barack Obama|Donald Trump|Joe Biden|Franklin D. Roosevelt~fdr|Theodore Roosevelt|Cleopatra|Julius Caesar|Queen Elizabeth|Napoleon',
    15: 'Alexander the Great|Martin Luther King Jr.|Nelson Mandela|Mahatma Gandhi|Winston Churchill',
    30: 'John Adams|James Madison|Andrew Jackson|Ulysses S. Grant|Woodrow Wilson|Harry S. Truman|Dwight D. Eisenhower|Lyndon B. Johnson|Richard Nixon|Jimmy Carter|Ronald Reagan|Bill Clinton|George W. Bush|Queen Victoria|Queen Elizabeth I|King Henry VIII|Charlemagne|Genghis Khan|Kublai Khan|Augustus|Constantine|Peter the Great|Catherine the Great|Louis XIV|Marie Antoinette|Simon Bolivar|Ho Chi Minh|Mao Zedong|Mikhail Gorbachev|Joan of Arc|Rosa Parks|Harriet Tubman|Frederick Douglass|Susan B. Anthony|Cesar Chavez|Angela Merkel|Jacinda Ardern',
    60: 'James Monroe|John Quincy Adams|Martin Van Buren|William Henry Harrison|John Tyler|James K. Polk|Zachary Taylor|Millard Fillmore|Franklin Pierce|James Buchanan|Andrew Johnson|Rutherford B. Hayes|James A. Garfield|Chester A. Arthur|Grover Cleveland|Benjamin Harrison|William McKinley|William Howard Taft|Warren G. Harding|Calvin Coolidge|Herbert Hoover|Gerald Ford|George H.W. Bush|Hatshepsut|Ramses II|Tutankhamun|Akhenaten|Cyrus the Great|Darius the Great|Ashoka|Akbar|Suleiman the Magnificent|Saladin|Mansa Musa|Shaka Zulu|Haile Selassie|Otto von Bismarck|Charles de Gaulle|Margaret Thatcher|Indira Gandhi|Golda Meir|Lee Kuan Yew|Jawaharlal Nehru|B.R. Ambedkar|Desmond Tutu|Corazon Aquino|Benazir Bhutto',
    85: 'Pericles|Themistocles|Trajan|Hadrian|Marcus Aurelius|Diocletian|Justinian|Theodora|Harun al-Rashid|Mehmed II|Shah Abbas|Nader Shah|Tokugawa Ieyasu|Oda Nobunaga|Toyotomi Hideyoshi|Emperor Meiji|Qin Shi Huang|Emperor Wu of Han|Wu Zetian|Kangxi|Qianlong|Sejong the Great|Sun Yat-sen|Chiang Kai-shek|Mustafa Kemal Ataturk|Gamal Abdel Nasser|Kwame Nkrumah|Jomo Kenyatta|Julius Nyerere|Patrice Lumumba|Toussaint Louverture|Benito Juarez|Lazaro Cardenas|Jose de San Martin|Bernardo O\'Higgins|Eleanor of Aquitaine|Elizabeth Bathory|Catherine de Medici|Isabella of Castile|Ferdinand of Aragon|Philip II|Ivan the Terrible|Lech Walesa|Vaclav Havel|Kofi Annan',
    100: 'Hammurabi|Sargon of Akkad|Nebuchadnezzar II|Ashurbanipal|Tiglath-Pileser|Croesus|Zenobia|Boudica|Vercingetorix|Arminius|Hannibal Barca|Scipio Africanus|Cincinnatus|Cleisthenes|Solon|Lycurgus|Alaric|Attila|Clovis I|Charles Martel|Alfred the Great|Brian Boru|Canute|Cnut|Frederick Barbarossa|Frederick the Great|Maria Theresa|Gustavus Adolphus|Charles XII|Sundiata Keita|Askia Muhammad|Nzinga of Ndongo|Yaa Asantewaa|Amina of Zazzau|Tamar of Georgia|Seondeok of Silla|Trung Sisters|Lakshmibai|Rani of Jhansi|Chandragupta Maurya|Samudragupta|Jayavarman VII|Pachacuti|Montezuma II|Atahualpa'
  }),

  buildPrompt('gk-dinosaurs-fossils', 'Science & Nature', 'Name a dinosaur or prehistoric creature', 'e.g., T-Rex, Triceratops, Velociraptor, Anomalocaris, Therizinosaurus...', {
    10: 'T-Rex~tyrannosaurus rex~tyrannosaurus|Triceratops|Stegosaurus|Velociraptor|Brachiosaurus|Pterodactyl|Woolly Mammoth|Saber-Toothed Tiger',
    15: 'Brontosaurus|Spinosaurus|Pteranodon|Megalodon|Dodo',
    30: 'Diplodocus|Allosaurus|Ankylosaurus|Stegoceras|Iguanodon|Parasaurolophus|Pachycephalosaurus|Dilophosaurus|Giganotosaurus|Carnotaurus|Apatosaurus|Archaeopteryx|Plesiosaur|Mosasaurus|Ichthyosaur|Dimetrodon|Smilodon|Dire Wolf|Mastodon|Giant Ground Sloth|Megatherium|Gallimimus~gallimimus dinosaur|Coelophysis~coelophysis dinosaur|Deinonychus~deinonychus dinosaur|Woolly Rhinoceros|Irish Elk',
    60: 'Compsognathus|Oviraptor|Protoceratops|Styracosaurus|Maiasaura|Corythosaurus|Edmontosaurus|Baryonyx|Ceratosaurus|Utahraptor|Argentinosaurus|Dreadnoughtus|Patagotitan|Quetzalcoatlus|Dunkleosteus|Trilobite|Ammonite|Eurypterid|Sea Scorpion|Terror Bird|Glyptodon|Paraceratherium|Indricotherium|Camarasaurus|Supersaurus|Struthiomimus|Ornithomimus|Suchomimus|Megalosaurus|Chalicotherium|Short-Faced Bear|Cave Bear|Moa|Elephant Bird|Thylacine|Tasmanian Tiger',
    85: 'Therizinosaurus|Deinocheirus|Carcharodontosaurus|Acrocanthosaurus|Mapusaurus|Albertosaurus|Daspletosaurus|Gorgosaurus|Tarbosaurus|Microraptor|Troodon|Sinornithosaurus|Pachyrhinosaurus|Chasmosaurus|Torosaurus|Kentrosaurus|Tuojiangosaurus|Euoplocephalus|Nodosaurus|Plateosaurus|Herrerasaurus|Eoraptor|Liopleurodon|Kronosaurus|Elasmosaurus|Anomalocaris|Hallucigenia|Opabinia|Tiktaalik|Edaphosaurus|Gorgonopsid|Inostrancevia|Postosuchus|Tanystropheus|Dimorphodon|Rhamphorhynchus|Belemnite|Crinoid',
    100: 'Yi qi|Sinosauropteryx|Yutyrannus|Concavenator|Borealopelta|Zuul|Nigersaurus|Amargasaurus|Bajadasaurus|Mamenchisaurus|Sauroposeidon|Spicomellus|Halszkaraptor|Austroraptor|Balaur|Epidexipteryx|Scansoriopteryx|Drepanosaurus|Helicoprion|Tullimonstrum|Tully Monster|Wiwaxia~wiwaaxia|Dickinsonia|Charnia|Hatzegopteryx|Arambourgiania|Leedsichthys|Shonisaurus|Shastasaurus|Basilosaurus|Ambulocetus|Pakicetus|Jaekelopterus|Arthropleura|Meganeura|Pulmonoscorpius'
  }),

  buildPrompt('gk-currencies-world', 'World & Wonders', 'Name a world currency (past or present)', 'e.g., Dollar, Euro, Yen, Rupee, Baht, Zloty, Kip...', {
    10: 'Dollar|US Dollar|Euro|Pound|British Pound|Yen|Peso|Rupee|Yuan|Franc|Bitcoin',
    15: 'Canadian Dollar|Australian Dollar|Swiss Franc|Won|Ruble',
    30: 'Renminbi|Pound Sterling|Krona|Krone|Lira|Indian Rupee|Pakistani Rupee|Dirham|Riyal|Dinar|Shekel|Baht|Ringgit|Rupiah|Dong|Rand|Naira|Shilling|Real|Brazilian Real|Sol|Bolivar|Quetzal|Colon|New Zealand Dollar|Hong Kong Dollar|Singapore Dollar|Mexican Peso|Argentine Peso|Philippine Peso|Egyptian Pound|Turkish Lira|Korean Won',
    60: 'Zloty|Forint|Koruna|Leu|Lev|Hryvnia|Tenge|Som|Manat|Lari|Dram|Taka|Kyat|Riel|Kip|Tugrik|Birr|Cedi|Kwacha|Pula|Dalasi|Leone|Nakfa|Kwanza|Metical|Ariary|Cordoba|Lempira|Balboa|Guarani|Boliviano|Gourde|Kina|Vatu|Tala|Pa\'anga|Nepalese Rupee|Sri Lankan Rupee|Qatari Riyal|Omani Rial|Kuwaiti Dinar|Bahraini Dinar|Jordanian Dinar|Moroccan Dirham|Kenyan Shilling|Ethiopian Birr',
    85: 'Deutsche Mark|French Franc|Italian Lira|Spanish Peseta|Greek Drachma|Dutch Guilder|Belgian Franc|Austrian Schilling|Portuguese Escudo|Irish Punt|Finnish Markka|Croatian Kuna|Slovak Koruna|Slovenian Tolar|Estonian Kroon|Latvian Lats|Lithuanian Litas|Ngultrum|Rufiyaa|Afghani|Pataca|New Taiwan Dollar|Ouguiya|Lilangeni|Loti|Dobra|Cypriot Pound|Maltese Lira|Luxembourg Franc|Icelandic Krona|Norwegian Krone|Danish Krone|Swedish Krona|Belarusian Ruble|Moldovan Leu|Azerbaijani Manat',
    100: 'Denarius|Sestertius|Aureus|Solidus|Bezant|Florin|Ducat|Guilder|Thaler|Pieces of Eight|Spanish Dollar|Doubloon|Groat|Farthing|Guinea|Sovereign|Crown|Cowrie Shell|Rai Stones|Yap Stones|Koku|Ryo|Wampum|Mark Banco|Drachma|Obol|Stater|Shekel (Ancient)|Daric|Siglos|Mina|Talent|As|Antoninianus|Dirham (Silver)|Toman|Qiran|Akce|Kurus|Piastra|Livres|Sous'
  }),

  buildPrompt('gk-scientists-nobel', 'Science & Nature', 'Name a famous scientist, mathematician, or Nobel laureate', 'e.g., Albert Einstein, Marie Curie, Euler, Emmy Noether, Srinivasa Ramanujan...', {
    10: 'Albert Einstein|Isaac Newton|Marie Curie|Charles Darwin|Galileo Galilei~galileo|Stephen Hawking|Nikola Tesla|Thomas Edison|Neil deGrasse Tyson|Carl Sagan',
    15: 'Alan Turing|Rosalind Franklin|Richard Feynman|Archimedes|Pythagoras',
    30: 'Johannes Kepler|Nicolaus Copernicus|Louis Pasteur|Gregor Mendel|Alexander Fleming|Michael Faraday|James Clerk Maxwell|Niels Bohr|Max Planck|Werner Heisenberg|Erwin Schrodinger|Edwin Hubble|Jane Goodall|Rachel Carson|Katherine Johnson|Ada Lovelace|Euclid|Carl Friedrich Gauss|Leonhard Euler|Blaise Pascal|Rene Descartes|Pierre de Fermat|Robert Hooke|Antonie van Leeuwenhoek|Antoine Lavoisier|Dmitri Mendeleev|John Dalton|Robert Boyle|Daniel Bernoulli|Alessandro Volta|Georg Ohm|Andre-Marie Ampere|Heinrich Hertz|Wilhelm Rontgen|Pierre Curie|Grace Murray Hopper',
    60: 'Ernest Rutherford|J.J. Thomson|James Chadwick|Enrico Fermi|J. Robert Oppenheimer|Paul Dirac|Wolfgang Pauli|Murray Gell-Mann|Chien-Shiung Wu|Lise Meitner|Maria Goeppert Mayer|Emmy Noether|Srinivasa Ramanujan|Henri Poincare|David Hilbert|Bernhard Riemann|Georg Cantor|Kurt Godel|John von Neumann|Grace Hopper|Barbara McClintock|Linus Pauling|Francis Crick|James Watson|Edward Jenner|Jonas Salk|William Harvey|Carl Linnaeus|Alfred Wegener|Charles Lyell|Mary Anning|Tu Youyou|Tim Berners-Lee|Claude Shannon|Kip Thorne|Peter Higgs|Donna Strickland|Jennifer Doudna|Emmanuelle Charpentier',
    85: 'Ibn al-Haytham|Alhazen|Al-Khwarizmi|Omar Khayyam|Aryabhata|Brahmagupta|Bhaskara|Subrahmanyan Chandrasekhar|C.V. Raman|Satyendra Nath Bose|Homi Bhabha|Hideki Yukawa|Shin\'ichiro Tomonaga|Abdus Salam|Vera Rubin|Cecilia Payne-Gaposchkin|Henrietta Swan Leavitt|Annie Jump Cannon|Jocelyn Bell Burnell|Subrahmanyan|Evariste Galois|Niels Henrik Abel|Augustin-Louis Cauchy|Joseph Fourier|Pierre-Simon Laplace|Joseph-Louis Lagrange|Sophus Lie|Sofia Kovalevskaya|Sophie Germain|Maryam Mirzakhani|Meghnad Saha|Jagadish Chandra Bose|P.C. Mahalanobis|Har Gobind Khorana|Venkatraman Ramakrishnan|Ahmed Zewail|Mario Molina',
    100: 'Hypatia of Alexandria|Eratosthenes|Hipparchus|Hero of Alexandria|Zhang Heng|Shen Kuo|Su Song|Tycho Brahe|Christiaan Huygens|Ole Romer|Henry Cavendish|Amedeo Avogadro|Josiah Willard Gibbs|Ludwig Boltzmann|Svante Arrhenius|Fritz Haber|Dorothy Hodgkin|Gerty Cori|Rita Levi-Montalcini|Katalin Kariko|Venki Ramakrishnan|Roger Penrose|Terence Tao|Grigori Perelman|Andrew Wiles|Shing-Tung Yau|Edward Witten|Alain Aspect|John Clauser|Anton Zeilinger|Svante Paabo|Kary Mullis|Frederick Sanger|Max Perutz|John Kendrew'
  }),

  buildPrompt('gk-famous-paintings', 'Math & Literature', 'Name a famous painting, sculpture, or architectural masterpiece', 'e.g., Mona Lisa, Starry Night, Guernica, The Night Watch, Las Meninas...', {
    10: 'Mona Lisa|The Starry Night~starry night|The Scream|The Last Supper|American Gothic|Girl with a Pearl Earring|Statue of David~david',
    15: 'The Birth of Venus|Guernica|The Persistence of Memory|Water Lilies|The Thinker',
    30: 'Sunflowers|Cafe Terrace at Night|The Kiss|Nighthawks|Sunday Afternoon on the Island of La Grande Jatte~sunday afternoon|Creation of Adam|Sistine Chapel|Pieta|Winged Victory of Samothrace|Venus de Milo|The Great Wave off Kanagawa~the great wave|Liberty Leading the People|The Night Watch|Impression, Sunrise|Whistler\'s Mother|Campbell\'s Soup Cans|The Son of Man|The Treachery of Images|Starry Night Over the Rhone|Bedroom in Arles|Irises|Almond Blossoms|Washington Crossing the Delaware|Marilyn Diptych|Balloon Girl|Girl with Balloon',
    60: 'Las Meninas|The Garden of Earthly Delights|The School of Athens|Arnolfini Portrait|The Third of May 1808|Saturn Devouring His Son|Wanderer above the Sea of Fog|The Fighting Temeraire|Rain, Steam and Speed|The Hay Wain|Olympia|Le Dejeuner sur l\'Herbe|Bal du moulin de la Galette|A Bar at the Folies-Bergere|The Card Players|The Sleeping Gypsy|Les Demoiselles d\'Avignon|No. 5, 1948|Composition VIII|Broadway Boogie Woogie|Christina\'s World|The Two Fridas|The Gleaners|The Angelus|Luncheon of the Boating Party|Flaming June|Ophelia|Lady of Shalott|Napoleon Crossing the Alps|The Weeping Woman|Self-Portrait with Thorn Necklace',
    85: 'The Raft of the Medusa|Oath of the Horatii|The Death of Marat|The Swing|The Milkmaid|View of Delft|The Anatomy Lesson of Dr. Nicolaes Tulp|The Ambassadors|Melencolia I|Knight, Death and the Devil|Hunters in the Snow|Tower of Babel|Primavera|The Tempest|Judith Slaying Holofernes|Ecstasy of Saint Teresa|Apollo and Daphne|Discobolus|Laocoon and His Sons|Terracotta Warriors|Along the River During the Qingming Festival|Nymphs Listening to the Songs of Orpheus|Whistlejacket|The Blue Boy|Pinkie|A Friend in Need|Dogs Playing Poker|Night Watch|Lady with an Ermine|Portrait of Adele Bloch-Bauer I|The Kiss (Hayez)|The Nightmare|Ghost of a Flea',
    100: 'Flagellation of Christ|The Ghent Altarpiece|Isenheim Altarpiece|Bayeux Tapestry|Book of Kells|Black Square|Fountain|Nude Descending a Staircase|Large Glass|Spiral Jetty|The Gates|Cloud Gate|Fallingwater|Villa Savoye|Guggenheim Bilbao|Barcelona Pavilion|Sainte-Chapelle|Chartres Cathedral|Dome of the Rock|Maesta|Scrovegni Chapel|Brancacci Chapel|Tempesta|The Conversion of Saint Paul|The Calling of Saint Matthew|Las Hilanderas|The Rokeby Venus|The Surrender of Breda|Wanderer|Der Wanderer'
  }),

  buildPrompt('gk-festivals-holidays', 'World & Wonders', 'Name a cultural festival, holiday, or global celebration', 'e.g., Christmas, Diwali, Lunar New Year, Songkran, Inti Raymi...', {
    10: 'Christmas|Halloween|Thanksgiving|New Year\'s Day~new years|Easter|Valentine\'s Day|Fourth of July~independence day|Hanukkah|Diwali|Ramadan|Eid',
    15: 'Chinese New Year~lunar new year|St. Patrick\'s Day|Cinco de Mayo|Oktoberfest|Mardi Gras',
    30: 'Eid al-Fitr|Eid al-Adha|Passover|Rosh Hashanah|Yom Kippur|Holi|Navratri|Durga Puja|Vesak|Songkran|Mid-Autumn Festival|Dragon Boat Festival|Obon|Cherry Blossom Festival|Hanami|Chuseok|Day of the Dead|Dia de los Muertos|Carnival|Rio Carnival|Venice Carnival|Kwanzaa|Juneteenth|Memorial Day|Veterans Day|Labor Day|Boxing Day|Bastille Day|Guy Fawkes Night|Bonfire Night|Mother\'s Day|Father\'s Day|Earth Day|April Fools\' Day|New Year\'s Eve|Good Friday|Palm Sunday|Pentecost',
    60: 'Nowruz|Purim|Sukkot|Shavuot|Pongal|Onam|Baisakhi|Vaisakhi|Makar Sankranti|Raksha Bandhan|Ganesh Chaturthi|Thaipusam|Loy Krathong|Yi Peng|Tet|Seollal|Setsubun|Tanabata|Shichi-Go-San|Inti Raymi|Las Fallas|La Tomatina|Running of the Bulls|San Fermin|Up Helly Aa|Walpurgis Night|Midsommar|Beltane|Samhain|Imbolc|Ostara|Yule|Bihu|Ugadi|Gudi Padwa|Lohri|Karwa Chauth|Janmashtami|Maha Shivaratri|Ram Navami|Simchat Torah|Tu BiShvat|Tisha B\'Av|Epiphany|All Saints\' Day',
    85: 'Kumbh Mela|Pushkar Camel Fair|Hornbill Festival|Hemis Festival|Boryeong Mud Festival|Sapporo Snow Festival|Nebuta Matsuri|Gion Matsuri|Awa Odori|Qingming Festival|Double Ninth Festival|Lantern Festival|Hungry Ghost Festival|Meskel|Timkat|Enkutatash|Gerewol|Odwira|Homowo|Yam Festival|Junkanoo|Crop Over|Notting Hill Carnival|Guelaguetza~guelaguetzta|Feria de Abril|Festa Junina|Kwanzaa Festival|Solstice|Winter Solstice|Summer Solstice|Equinox|Chhath Puja|Teej|Thrissur Pooram|Losar|Saga Dawa|Tsechu',
    100: 'Naadam|Tsagaan Sar|Sabantuy|Maslenitsa|Ivan Kupala|Kolyada|Krampusnacht|Perchtenlauf|Fasnacht|Sinterklaas|Takanakuy|Pachamama Raymi|Paucartambo|Dambulla Esala|Kandy Esala Perahera|Ati-Atihan|Sinulog|Dinagyang|Pahiyas|Nyepi|Galungan|Kuningan|Gawai Dayak|Kaamatan|Thaipusam Batu Caves|Yi Peng Lantern|Tazaungdaing|Thingyan|Boun Bang Fai|Rocket Festival|Pchum Ben|Bon Om Touk|Water Festival|Odunde|Eyo Festival|Durbar Festival'
  }),

  buildPrompt('gk-animals-collective', 'Grades 5–8', 'Name a collective noun for a group of animals (e.g., Pride, Flock, Murder...)', 'e.g., Pack, School, Pride, Murder, Parliament, Shiver...', {
    10: 'Pack|Herd|Flock|School|Swarm|Colony|Pride|Pod',
    15: 'Murder|Gaggle|Litter|Army|Brood',
    30: 'Shoal|Troop|Band|Mob|Huddle|Rookery|Nest|Hive|Den|Clan|Family|Team|Pair|Drove|String|Stubbornness|Clutch|Flock of Birds|Pack of Wolves|Herd of Cattle|School of Fish|Swarm of Bees|Colony of Ants|Pod of Dolphins|Pod of Whales',
    60: 'Parliament|Crash|Tower|Dazzle|Bloat|Zeal|Cackle|Skulk|Sleuth|Sloth|Shiver|Smack|Fever|Ambush|Streak|Leap|Coalition|Convocation|Conspiracy|Committee|Congress|Cloud|Cluster|Ledge|Plague|Knot|Waddle|Raft|Pride of Lions|Murder of Crows|Gaggle of Geese|Parliament of Owls|Crash of Rhinos|Tower of Giraffes|Dazzle of Zebras|Bloat of Hippos|Cackle of Hyenas',
    85: 'Exaltation|Charm|Murmuration|Unkindness|Tiding|Ostentation|Muster|Deceit|Descent|Kettle|Cast|Wake|Bale|Creep|Bed|Business|Clowder|Glaring|Pounce|Dray|Scurry|Flamboyance|Blaze|Memory|Parade|Obstinacy|Sounder|Drift|Passel|Flamboyance of Flamingos|Memory of Elephants|Business of Ferrets|Bale of Turtles|Murmuration of Starlings|Exaltation of Larks|Charm of Finches|Ostentation of Peacocks|Unkindness of Ravens|Clowder of Cats',
    100: 'Pandemonium|Implausibility|Cete|Gaze|Richness|Chattering|Pitying|Nye|Covey|Bevy|Sedge|Siege|Bouquet|Walk|Wisp|Spring|Rasp|Trembling|Aurora|Bask|Float|Congregation|Lounge|Mess|Romp|Rumpus|Bask of Crocodiles|Congregation of Alligators|Lounge of Lizards|Implausibility of Gnus|Pandemonium of Parrots|Kaleidoscope of Butterflies|Flutter of Butterflies|Intrusion of Cockroaches|Scourge of Mosquitoes|Grist of Bees|Kine|Quiver of Cobras'
  }),

  buildPrompt('gk-world-flags-symbols', 'World & Wonders', 'Name an animal, plant, or object featured on a national flag', 'e.g., Maple Leaf, Eagle, Cedar Tree, Dragon, AK-47, Compass...', {
    10: 'Star|Stars|Sun|Moon|Crescent|Eagle|Maple Leaf|Cross|Lion|Dragon',
    15: 'Crown|Anchor|Wheel|Snake|Sword',
    30: 'Bald Eagle|Golden Eagle|Double-Headed Eagle|Olive Branch|Laurel Wreath|Cedar Tree|Oak Leaf|Shamrock|Thistle|Union Jack|Hammer and Sickle|Scimitar|Trident|Key|Keys|Shield|Coat of Arms|Castle|Tower|Horse|Condor|Quetzal|Kangaroo|Emu|Kiwi|Southern Cross|Stripe|Stripes|Triangle|Circle|Diamond|Ring|Crescent Moon|Star and Crescent|Rising Sun',
    60: 'Ashoka Chakra|Chakra|Dharma Wheel|Star of David|Yin Yang|Taegeuk|Taijitu|Lotus|Chrysanthemum|Rose|Tulip|Palm Tree|Coconut Palm|Pineapple|Banana|Cocoa|Coffee|Wheat|Rice|Cotton|Cactus|Saguaro|Beaver|Llama|Vicuna|Jaguar|Toucan|Macaw|Peacock|Crane|Falcon|Hawk|Leopard|Elephant|Buffalo|Bull|Camel|Deer|Stag|Bear|Wolf|Fox|Swan|Dove|Pelican|Albatross',
    85: 'AK-47|Kalashnikov|Rifle|Cannon|Machete|Bow and Arrow|Spear|Halberd|Battleaxe|Book|Open Book|Bible|Gear|Cogwheel|Torch|Candle|Globe|Compass|Sextant|Armillary Sphere|Pyramid|Volcano|Mountain|Bridge|Ship|Boat|Dhow|Canoe|Bird of Paradise|Raggiana|Dodo|Crowned Crane|Hammer|Sickle|Hoe|Pickaxe|Shovel|Compass and Square|Plow|Anchor and Chain|Trigram|Eight Trigrams|Soyombo|Khamsa|Hand of Fatima',
    100: 'Nutmeg|Clove|Breadfruit|Pomegranate|Fig|Cypress|Banyan|Baobab|Welwitschia|Protea|Edelweiss|Gentian|Fleur-de-lis|Fasces|Phrygian Cap|Liberty Cap|Caduceus|Staff of Asclepius|Ouroboros|Garuda|Naga|Simurgh|Snow Lion|Druk|Thunder Dragon|Tudor Rose|Red Hand of Ulster|Koru|Silver Fern|Kangaroo Paw|Strelitzia|Sisserou Parrot|Kestrel|Goshawk|Osprey|Sable Antelope|Gemsbok'
  }),

  buildPrompt('gk-anatomy-diseases-med', 'Grades 9–12', 'Name a human blood type, vitamin, hormone, or neurotransmitter', 'e.g., Vitamin C, Insulin, Dopamine, O Negative, Melatonin, GABA...', {
    10: 'Vitamin A|Vitamin B|Vitamin C|Vitamin D|Vitamin E|Vitamin K|Insulin|Adrenaline|Testosterone|Estrogen|Type A|Type B|Type O|Type AB',
    15: 'Dopamine|Serotonin|Melatonin|O Negative|AB Positive',
    30: 'Vitamin B12|Vitamin B6|Folic Acid|Folate|Biotin|Niacin|Riboflavin|Thiamine|Epinephrine|Norepinephrine|Cortisol|Oxytocin|Endorphin|Endorphins|Progesterone|Thyroxine|Growth Hormone|Glucagon|Histamine|A Positive|A Negative|B Positive|B Negative|O Positive|AB Negative|Human Growth Hormone|HGH|Thyroid Hormone|Noradrenaline|Vitamin D3|Vitamin B2|Vitamin B3|Vitamin B1|Vitamin B9',
    60: 'Acetylcholine|GABA|Glutamate|Glycine|Pantothenic Acid|Vitamin B5|Vitamin B7|Retinol|Ascorbic Acid|Calciferol|Tocopherol|Phylloquinone|Erythropoietin|EPO|Aldosterone|Vasopressin|ADH|Prolactin|Leptin|Ghrelin|Parathyroid Hormone|Calcitonin|Triiodothyronine|T3|T4|Beta-Carotene|Vitamin K1|Vitamin K2|Vitamin D2|Melanocyte|Estradiol|Estriol|Estrone|DHEA|Androgen|Rh Positive|Rh Negative',
    85: 'Cobalamin|Pyridoxine|Corticotropin|ACTH|Follicle-Stimulating Hormone|FSH|Luteinizing Hormone|LH|TSH|GnRH|Somatostatin|Melanocyte-Stimulating Hormone|Atrial Natriuretic Peptide|ANP|Renin|Angiotensin|Cholecystokinin|CCK|Secretin|Gastrin|Motilin|Bradykinin|Serotonin 5-HT|Substance P|Anandamide|Nitric Oxide|Aspartate|Serine|Taurine|Adenosine|Enkephalin|Dynorphin|Beta-Endorphin|Relaxin|Human Chorionic Gonadotropin|hCG|Incretin|GLP-1',
    100: 'Bombay Blood Group|Hh Blood Group|Rh-null|Golden Blood|Duffy Antigen|Kell Antigen|Kidd Antigen|MNS Antigen|Lewis Antigen|Vasoactive Intestinal Peptide|VIP|Neuropeptide Y|Orexin|Hypocretin|Kisspeptin|Activin|Inhibin|Mullerian Inhibiting Substance|AMH|Heptadecanoic|Menaquinone|Ergocalciferol|Cholecalciferol|Tocotrienol|Methylcobalamin|Cyanocobalamin|Tetrahydrofolate|Tetrahydrobiopterin|Pregnenolone|Aldosterone Synthase|Brain-Derived Neurotrophic Factor|BDNF|Somatotropin|Thrombopoietin|Amylin|Peptide YY'
  }),

  buildPrompt('gk-sports-olympics', 'Grades 1–4', 'Name an Olympic sport or classic school gym game', 'e.g., Soccer, Swimming, Fencing, Curling, Modern Pentathlon, Sepak Takraw...', {
    10: 'Soccer|Football|Basketball|Baseball|Tennis|Swimming|Running|Track|Gymnastics|Volleyball|Golf|Hockey|Boxing|Dodgeball',
    15: 'Curling|Fencing|Badminton|Ping Pong|Table Tennis|Archery',
    30: 'Cycling|Rowing|Sailing|Wrestling|Judo|Karate|Taekwondo|Weightlifting|Diving|Water Polo|Figure Skating|Speed Skating|Ice Hockey|Skiing|Snowboarding|Bobsled|Luge|Skeleton|Handball|Rugby|Cricket|Softball|Lacrosse|Bowling|Kickball|Four Square|Tug of War|Tag|Freeze Tag|Hide and Seek|Hopscotch|Jump Rope|Red Light Green Light|Capture the Flag|Track and Field|Relay Race',
    60: 'Triathlon|Decathlon|Heptathlon|Modern Pentathlon|Equestrian|Dressage|Show Jumping|Eventing|Synchronized Swimming|Artistic Swimming|Rhythmic Gymnastics|Trampoline|Shot Put|Discus|Javelin|Hammer Throw|Pole Vault|High Jump|Long Jump|Triple Jump|Hurdles|Steeplechase|Marathon|Race Walking|Biathlon|Cross-Country Skiing|Ski Jumping|Nordic Combined|Short Track|Canoeing|Kayaking|Slalom|Field Hockey|Beach Volleyball|Rugby Sevens|Alpine Skiing|Freestyle Skiing|Moguls|Aerials|Halfpipe',
    85: 'Squash|Racquetball|Jai Alai|Pelota|Sepak Takraw|Kabaddi|Korfball|Netball|Australian Rules Football|Gaelic Football|Hurling|Camogie|Polo|Water Skiing|Wakeboarding|Surfing|Skateboarding|Sport Climbing|Breakdancing|Breaking|BMX|Keirin|Omnium|Madison|Greco-Roman Wrestling|Freestyle Wrestling|Sambo|Sumo|Kendo|Wushu|Ski Mountaineering|Kayak Cross|Open Water Swimming|3x3 Basketball|BMX Freestyle|BMX Racing|Track Cycling|Mountain Biking',
    100: 'Bandy|Floorball|Pesapallo|Fistball|Tchoukball|Bossaball|Cycle-Ball|Artistic Cycling|Canoe Polo|Underwater Hockey|Octopush|Fin Swimming|Roque|Croquet|Jeu de Paume|Real Tennis|Rackets|Eton Fives|Rugby Fives|Buzkashi|Caber Toss|Pato|Cornhole|Bocce|Petanque|Lawn Bowls|Quidditch|Quadball|Goalball|Sitting Volleyball|Wheelchair Rugby|Boccia'
  }),

  // ==================== NEW ATLASION QUESTIONS (15) ====================
  buildPrompt('gk-birds-insects', 'Grades 1–4', 'Name a bird, butterfly, bee, or other flying insect', 'e.g., Robin, Monarch Butterfly, Bumblebee, Peregrine Falcon, Atlas Moth...', {
    10: 'Eagle|Owl|Robin|Duck|Chicken|Pigeon|Crow|Bee|Honeybee|Butterfly|Ladybug|Dragonfly|Mosquito|Fly',
    15: 'Hummingbird|Bald Eagle|Monarch Butterfly|Bumblebee|Firefly',
    30: 'Hawk|Falcon|Sparrow|Blue Jay|Cardinal|Woodpecker|Parrot|Swan|Goose|Seagull|Pelican|Flamingo|Penguin|Ostrich|Peacock|Dove|Pigeon|Raven|Magpie|Wasp|Hornet|Moth|Grasshopper|Cricket|Cicada|Beetle|Praying Mantis|Housefly',
    60: 'Peregrine Falcon|Golden Eagle|Barn Owl|Snowy Owl|Great Horned Owl|Kingfisher|Toucan|Macaw|Cockatoo|Puffin|Albatross|Crane|Heron|Egret|Stork|Ibis|Vulture|Condor|Kestrel|Osprey|Swallow|Swift|Starling|Oriole|Goldfinch|Chickadee|Nuthatch|Mockingbird|Swallowtail|Morpho Butterfly|Luna Moth|Carpenter Bee|Yellowjacket|Damselfly|Katydid|June Bug',
    85: 'Quetzal|Resplendent Quetzal|Bird of Paradise|Lyrebird|Bowerbird|Secretary Bird|Shoebill|Hoopoe|Cassowary|Kiwi|Kakapo|Kookaburra|Cormorant|Gannet|Frigatebird|Shearwater|Petrel|Tern|Plover|Sandpiper|Curlew|Avocet|Spoonbill|Jacana|Potoo|Nightjar|Whip-poor-will|Atlas Moth|Cecropia Moth|Hercules Beetle|Stag Beetle|Jewel Beetle|Bombardier Beetle',
    100: 'Bearded Vulture|Lammergeier|Andean Condor|California Condor|Philippine Eagle|Harpy Eagle|Martial Eagle|Crowned Eagle|Bar-headed Goose|Arctic Tern|Wandering Albatross|Sooty Shearwater|Hoatzin|Oilbird|Kagu|Takahē~takahe|Satin Bowerbird|Superb Bird-of-Paradise|Raggiana Bird-of-Paradise|Glasswing Butterfly|Greta oto|Orchid Mantis|Tarantula Hawk|Cuckoo Wasp|Giant Weta|Tsetse Fly|Botfly|Sphinx Moth|Death\'s-head Hawkmoth'
  }),

  buildPrompt('gk-animals-breeds-babies', 'Grades 1–4', 'Name a dog breed, cat breed, or baby animal name', 'e.g., Golden Retriever, Siamese, Puppy, Joey, Cygnet, Puggle...', {
    10: 'Puppy|Kitten|Calf|Foal|Lamb|Chick|Duckling|Piglet|Cub|Golden Retriever|Labrador|Poodle|Bulldog|German Shepherd|Chihuahua',
    15: 'Joey|Tadpole|Beagle|Siamese|Persian',
    30: 'Fawn|Kid|Gosling|Colt|Filly|Kitten|Bunny|Kit|Cygnet|Owlet|Hatchling|Caterpillar|Larva|Dachshund|Pug|Boxer|Husky|Siberian Husky|Corgi|Pembroke Welsh Corgi|Rottweiler|Doberman|Border Collie|Australian Shepherd|Pomeranian|Shih Tzu|Yorkshire Terrier|Great Dane|Dalmatian|Maine Coon|Tabby|Ragdoll|Bengal|Sphynx',
    60: 'Eaglet|Fledgling|Nestling|Fry|Fingerling|Elver|Leveret|Hoglet|Calf~whale calf|Pup|Whelp|Criollo|Shiba Inu|Akita|Samoyed|Alaskan Malamute|Bernese Mountain Dog|Saint Bernard|Newfoundland|Basset Hound|Bloodhound|Greyhound|Whippet|Jack Russell|Bull Terrier|Cavalier King Charles|Bichon Frise|Maltese|Scottish Fold|British Shorthair|Russian Blue|Abyssinian|Burmese',
    85: 'Puggle|Puggle~baby platypus|Porcupette|Shoat|Squeaker|Eyass|Squab|Poults|Cockerel|Pullet|Yearling|Gilt|Barrow|Stirk|Weanling|Basenji|Rhodesian Ridgeback|Weimaraner|Vizsla|Irish Setter|Chow Chow|Shar Pei|Lhasa Apso|Papillon|Borzoi|Saluki|Afghan Hound|Irish Wolfhound|Komondor|Norwegian Forest Cat|Birman|Tonkinese|Siberian|Chartreux|Devon Rex|Cornish Rex',
    100: 'Elver~baby eel|Leptocephalus|Ammocoete|Glochidium|Trochophore|Planula|Zoea|Megalopa|Nauplius|Pluteus|Alevin|Smolt|Parr|Flapper|Nymph|Instar|Azawakh|Sloughi|Xoloitzcuintli|Lundehund|Norwegian Lundehund|Lagotto Romagnolo|Schipperke|Keeshond|Chinook|Canaan Dog|Carolina Dog|Khao Manee|Sokoke|Korat|Singapura|LaPerm|Selkirk Rex|Lykoi'
  }),

  buildPrompt('gk-jobs-careers', 'Grades 1–4', 'Name a job, career, or profession', 'e.g., Teacher, Doctor, Astronaut, Architect, Actuary, Cartographer...', {
    10: 'Teacher|Doctor|Nurse|Firefighter|Police Officer|Chef|Cook|Pilot|Astronaut|Farmer|Artist|Singer|Actor|Dentist|Lawyer',
    15: 'Veterinarian~vet|Scientist|Engineer|Architect|Judge',
    30: 'Baker|Butcher|Barber|Hairdresser|Mechanic|Plumber|Electrician|Carpenter|Painter|Photographer|Journalist|Reporter|Writer|Author|Librarian|Accountant|Banker|Cashier|Waiter|Server|Bus Driver|Truck Driver|Mail Carrier|Postman|Pharmacist|Surgeon|Paramedic|Coach|Referee|Musician|Dancer|Designer|Programmer|Developer',
    60: 'Astronomer|Biologist|Chemist|Physicist|Geologist|Meteorologist|Archaeologist|Anthropologist|Historian|Economist|Psychologist|Sociologist|Politician|Diplomat|Ambassador|Detective|Forensic Scientist|Physical Therapist|Occupational Therapist|Optometrist|Dermatologist|Pediatrician|Cardiologist|Neurologist|Anesthesiologist|Radiologist|Civil Engineer|Mechanical Engineer|Aerospace Engineer|Software Engineer|Data Scientist|Urban Planner|Surveyor|Paralegal',
    85: 'Actuary|Cartographer|Cryptographer|Epidemiologist|Entomologist|Ornithologist|Ichthyologist|Herpetologist|Paleontologist|Volcanologist|Seismologist|Oceanographer|Hydrologist|Botanist|Mycologist|Agronomist|Sommelier|Curator|Archivist|Restorer|Conservator|Actuarial Analyst|Pathologist|Oncologist|Endocrinologist|Audiologist|Speech Pathologist|Podiatrist|Chiropractor|Shipwright|Blacksmith|Farrier|Cooper',
    100: 'Horologist|Vexillologist|Lexicographer|Etymologist|Psephologist|Numismatist|Philatelist|Luthier|Foley Artist|Colorist|Cinematographer|Steadicam Operator|Gaffer|Best Boy|Haruspex|Oenologist|Viticulturist|Apiarist|Falconer|Taxidermist|Cartomancer|Paleographer|Epigrapher|Dendrochronologist|Palynologist|Glaciologist|Speleologist|Limnologist|Cetologist|Primatologist'
  }),

  buildPrompt('gk-tools-machines', 'Grades 1–4', 'Name a simple machine, hand tool, or measurement instrument', 'e.g., Hammer, Lever, Pulley, Thermometer, Caliper, Theodolite...', {
    10: 'Hammer|Screwdriver|Saw|Wrench|Pliers|Drill|Scissors|Ruler|Clock|Scale|Thermometer|Wheel|Compass|Knife',
    15: 'Lever|Pulley|Wedge|Inclined Plane|Screw',
    30: 'Wheel and Axle|Tape Measure|Level|Spirit Level|Crowbar|Pry Bar|Chisel|Mallet|Axe|Hatchet|Shovel|Spade|Rake|Hoe|Trowel|Pickaxe|Sledgehammer|Clamp|Vise|Socket Wrench|Allen Wrench|Hex Key|Sandpaper|File|Rasp|Microscope|Telescope|Magnifying Glass|Stopwatch|Protractor|Balance Scale|Measuring Cup',
    60: 'Caliper|Vernier Caliper|Micrometer|Voltmeter|Ammeter|Multimeter|Ohmmeter|Barometer|Anemometer|Hygrometer|Rain Gauge|Seismograph|Geiger Counter|Oscilloscope|Spectrometer|Centrifuge|Pipette|Burette|Graduated Cylinder|Erlenmeyer Flask|Bunsen Burner|Lathe|Milling Machine|Band Saw|Jigsaw|Circular Saw|Router|Planer|Torque Wrench|Soldering Iron|Block and Tackle|Jackscrew',
    85: 'Theodolite|Total Station|Sextant|Astrolabe|Planimeter|Pantograph|Tachometer|Dynamometer|Piezometer|Manometer|Pitot Tube|Venturi Meter|Hydrometer|Pyrometer|Bolometer|Calorimeter|Polarimeter|Refractometer|Interferometer|Mass Spectrometer|Chromatograph|Dial Indicator|Feeler Gauge|Thread Gauge|Depth Gauge|Spokeshave|Adze|Awl|Gimlet|Drawknife',
    100: 'Goniometer|Spherometer|Tensiometer|Viscometer|Rheometer|Nephelometer|Turbidimeter|Densitometer|Actinometer|Pyrheliometer|Pyranometer|Lysimeter|Ceilometer|Radiosonde|Magnetometer|Gravimeter|Inclinometer|Clinometer|Stadiometer|Ophthalmoscope|Otoscope|Spirometer|Sphygmomanometer|Cathetometer|Ellipsometer|Dilatometer|Torsion Balance|Galvanometer|Wheatstone Bridge'
  }),

  buildPrompt('gk-deserts-forests', 'World & Wonders', 'Name a famous desert, forest, canyon, or plateau on Earth', 'e.g., Sahara, Amazon Rainforest, Grand Canyon, Atacama, Tibetan Plateau...', {
    10: 'Sahara|Sahara Desert|Amazon Rainforest~amazon|Grand Canyon|Gobi Desert~gobi|Mojave Desert~mojave|Redwood Forest|Black Forest',
    15: 'Atacama Desert~atacama|Kalahari|Death Valley|Antarctic Desert|Arctic',
    30: 'Arabian Desert|Sonoran Desert|Chihuahuan Desert|Great Victoria Desert|Patagonian Desert|Syrian Desert|Thar Desert|Namib Desert|Great Basin Desert|Painted Desert|Bryce Canyon|Zion Canyon|Antelope Canyon|Congo Rainforest|Daintree Rainforest|Tongass National Forest|Sherwood Forest|Boreal Forest|Colorado Plateau|Tibetan Plateau|Deccan Plateau|Great Sandy Desert|Simpson Desert|Negev Desert|Sinai Desert',
    60: 'Taklamakan Desert|Karakum Desert|Kyzylkum Desert|Rub\' al Khali|Empty Quarter|Dasht-e Kavir|Dasht-e Lut|Sechura Desert|Gibson Desert|Tanami Desert|Yucatan Jungle|Lacandon Jungle|Borneo Rainforest|Sundarbans|Bialowieza Forest|Aokigahara|Hoia Baciu|Olympic Rainforest|Valdivian Rainforest|Fish River Canyon|Copper Canyon|Colca Canyon|Cotahuasi Canyon|Waimea Canyon|Palo Duro Canyon|Kings Canyon|Blyde River Canyon|Gorges du Verdon|Altiplano|Anatolian Plateau',
    85: 'Danakil Desert|Registan Desert|Thal Desert|Cholistan Desert|Rann of Kutch|Ordos Desert|Tengger Desert|Badain Jaran|Lop Desert|Monte Desert|Chaco|Gran Chaco|Cerrado|Pantanal|Okavango Delta|Ituri Rainforest|Mau Forest|Sinharaja Forest|Tarkine|Yakushima|Shirakami-Sanchi|Jiuzhaigou|Zhangjiajie|Shilin Stone Forest|Kimberly Plateau|Barkly Tableland|Massif Central|Meseta Central|Ethiopian Plateau|Loess Plateau',
    100: 'White Desert|Farafra|Erg Chebbi|Tanezrouft|Tenere|Bodélé Depression|Bodele|Chalbi Desert|Kaisut Desert|Karoo|Nama Karoo|Succulent Karoo|Kaokoveld|Wahiba Sands|Sharqiya Sands|Nafud|An-Nafud|Ad-Dahna|Betpak-Dala|Ustyurt Plateau|Putorana Plateau|Aldan Highlands|Vitim Plateau|Borborema Plateau|Guiana Shield|Tepui Plateau|Yarlung Tsangpo Grand Canyon|Kali Gandaki Gorge|Tara River Canyon|Cheddar Gorge'
  }),

  buildPrompt('gk-explorers-navigators', 'History & Civics', 'Name a famous explorer, navigator, astronaut, or mountaineer', 'e.g., Christopher Columbus, Neil Armstrong, Marco Polo, Ibn Battuta, Junko Tabei...', {
    10: 'Christopher Columbus|Neil Armstrong|Buzz Aldrin|Marco Polo|Amelia Earhart|Lewis and Clark|Ferdinand Magellan|Vasco da Gama|James Cook|Yuri Gagarin',
    15: 'Edmund Hillary|Tenzing Norgay|Roald Amundsen|Ernest Shackleton|Sally Ride',
    30: 'Amerigo Vespucci|Hernan Cortes|Francisco Pizarro|Juan Ponce de Leon|Henry Hudson|John Cabot|Jacques Cartier|Samuel de Champlain|Francis Drake|Sir Walter Raleigh|Zheng He|Leif Erikson|Erik the Red|Robert Peary|Matthew Henson|Robert Falcon Scott|Richard Byrd|Michael Collins|John Glenn|Alan Shepard|Valentina Tereshkova|Mae Jemison|Chris Hadfield|Charles Lindbergh|Jacques Cousteau|Sacagawea',
    60: 'Ibn Battuta|Xuanzang|Faxian|Al-Biruni|Bartolomeu Dias|Pedro Alvares Cabral|Afonso de Albuquerque|Vasco Nunez de Balboa|Francisco Vasquez de Coronado|Hernando de Soto|Cabeza de Vaca|Rene-Robert Cavelier|La Salle|Alexander von Humboldt|David Livingstone|Henry Morton Stanley|Richard Francis Burton|John Hanning Speke|Mary Kingsley|Gertrude Bell|Freya Stark|Isabella Bird|Nellie Bly|Junko Tabei|Reinhold Messner|Nimsdai Purja|Alexei Leonov|Jim Lovell',
    85: 'Pytheas|Hanno the Navigator|Scylax|Brendan the Navigator|Ahmad ibn Fadlan|Giovanni da Pian del Carpine|William of Rubruck|Afanasy Nikitin|Abel Tasman|Willem Janszoon|Willem Barentsz|Vitus Bering|Semyon Dezhnev|George Vancouver|Meriwether Lewis|William Clark|Zebulon Pike|John C. Fremont|John Wesley Powell|Fridtjof Nansen|Otto Sverdrup|Douglas Mawson|Tom Crean|Apsley Cherry-Garrard|Annie Smith Peck|Fanny Bullock Workman|Sylvia Earle|Robert Ballard|Victor Vescovo',
    100: 'Al-Idrisi|Piri Reis|Rabban Bar Sauma|Odoric of Pordenone|Niccolo de\' Conti|Ludovico di Varthema|Fernao Mendes Pinto|Alvaro de Mendana|Pedro Fernandes de Queiros|Luis Vaz de Torres|Jean-Francois de La Perouse|Louis Antoine de Bougainville|Antoine Bruni d\'Entrecasteaux|Matthew Flinders|Bass~george bass|Nicolas Baudin|Pyotr Semyonov|Nikolai Przhevalsky|Sven Hedin|Aurel Stein|Francis Younghusband|Alexandra David-Neel|Wanda Rutkiewicz|Pasang Lhamu Sherpa|Pasang Lhamu|Tupaia|Kupe'
  }),

  buildPrompt('gk-ocean-creatures-zones', 'Science & Nature', 'Name an ocean zone, marine invertebrate, or deep-sea creature', 'e.g., Starfish, Jellyfish, Nautilus, Anglerfish, Hadal Zone, Siphonophore...', {
    10: 'Jellyfish|Starfish|Sea Star|Octopus|Squid|Crab|Lobster|Shrimp|Clam|Oyster|Coral|Sponge|Sea Urchin|Sand Dollar',
    15: 'Anglerfish|Giant Squid|Nautilus|Sea Anemone|Barnacle',
    30: 'Cuttlefish|Sea Cucumber|Sea Slug|Nudibranch|Conch|Scallop|Mussel|Snail|Hermit Crab|Horseshoe Crab|Krill|Plankton|Zooplankton|Phytoplankton|Coral Reef|Kelp|Seaweed|Sunlight Zone|Twilight Zone|Midnight Zone|Abyss|Trenches|Mariana Trench|Tide Pool|Sea Fan|Brain Coral|Staghorn Coral|Portuguese Man o\' War|Box Jellyfish|Moon Jellyfish|Vampire Squid|Oarfish',
    60: 'Epipelagic Zone|Mesopelagic Zone|Bathypelagic Zone|Abyssopelagic Zone|Hadal Zone|Pelagic Zone|Benthic Zone|Intertidal Zone|Neritic Zone|Oceanic Zone|Aphotic Zone|Photic Zone|Hydrothermal Vent|Colossal Squid|Goblin Shark|Frilled Shark|Coelacanth|Dumbo Octopus|Chambered Nautilus|Spider Crab|Yeti Crab|Mantis Shrimp|Pistol Shrimp|Cleaner Shrimp|Blue-Ringed Octopus|Mimic Octopus|Crown-of-Thorns|Feather Star|Sea Lily|Brittle Star|Tube Worm|Riftia|Comb Jelly|Ctenophore',
    85: 'Barreleye|Pacific Barreleye|Gulper Eel|Pelican Eel|Black Dragonfish|Viperfish|Fangtooth|Hatchetfish|Lanternfish|Siphonophore|Praya dubia|Sea Angel|Clione|Sea Butterfly|Chiton|Abalone|Geoduck|Shipworm|Brachiopod|Bryozoan|Tunicate|Sea Squirt|Salp|Pyrosome|Arrow Worm|Chaetognath|Peanut Worm|Spoon Worm|Ribbon Worm|Bootlace Worm|Sea Spider|Pycnogonid|Isopod|Giant Isopod|Amphipod|Copepod|Tardigrade',
    100: 'Xenophyophore|Foraminifera|Radiolarian|Diatom|Dinoflagellate|Coccolithophore|Vampiroteuthis|Chiroteuthis|Magnapinna|Bigfin Squid|Snailfish|Mariana Snailfish|Cusk Eel|Grenadier|Rattail|Chimaera|Ghost Shark|Megamouth Shark|Greenland Shark|Sixgill Shark|Basking Shark|Cuvier\'s Beaked Whale|Scaly-foot Gastropod|Kiwa hirsuta|Hoff Crab|Bobbit Worm|Eunice aphroditois|Pompeii Worm|Alvinella|Bone-eating Worm|Osedax|Polychaete|Pogonophora|Monoplacophoran|Neopilina|Crinoid|Echinoid'
  }),

  buildPrompt('gk-architecture-styles', 'Math & Literature', 'Name an architectural style, building element, or structure type', 'e.g., Arch, Dome, Gothic, Baroque, Flying Buttress, Ziggurat, Brutalism...', {
    10: 'Arch|Dome|Column|Pillar|Tower|Bridge|Castle|Pyramid|Temple|Church|Mosque|Cathedral|Skyscraper|Bridge|Roof',
    15: 'Gothic|Baroque|Pagoda|Ziggurat|Stained Glass',
    30: 'Doric|Ionic|Corinthian|Classical|Neoclassical|Renaissance|Victorian|Modern|Art Deco|Art Nouveau|Romanesque|Byzantine|Islamic Architecture|Gargoyle|Spire|Steeple|Minaret|Cupola|Rotunda|Colonnade|Portico|Pediment|Balcony|Terrace|Courtyard|Atrium|Foyer|Vault|Barrel Vault|Buttress|Flying Buttress|Gable|Eaves|Beam|Truss|Cantilever|Pavilion|Gazebo|Amphitheater|Aqueduct',
    60: 'Brutalism|Bauhaus|Minimalism|Postmodernism|Deconstructivism|Prairie School|Craftsman|Arts and Crafts|Tudor|Georgian|Federal|Palladian|Rococo|Beaux-Arts|Streamline Moderne|Googie|Mid-Century Modern|International Style|High-Tech|Organic Architecture|Groin Vault|Rib Vault|Fan Vault|Pointed Arch|Horseshoe Arch|Lancet Arch|Rose Window|Clerestory|Triforium|Nave|Transept|Apse|Narthex|Pendentive|Squinch|Frieze|Architrave|Cornice|Entablature|Capital|Plinth',
    85: 'Caryatid|Atlantes|Pilaster|Loggia|Peristyle|Hypostyle|Stoa|Agora|Basilica|Stupa|Chaitya|Vihara|Gopuram|Shikhara|Vimana|Torana|Torii|Iwan|Muqarnas|Mashrabiya|Hypocaust|Oculus|Coffered Ceiling|Coffer|Crenellation|Battlement|Machicolation|Portcullis|Keep|Motte-and-Bailey|Barbican|Bartizan|Oriel Window|Bay Window|Dormer|Mansard Roof|Gambrel Roof|Hip Roof|Truss Bridge|Suspension Bridge|Cable-Stayed',
    100: 'Metabolism|Constructivism|Suprematism|Futurism|Expressionism|Amsterdam School|De Stijl|Jugendstil|Secession|Plateresque|Churrigueresque|Mudéjar~mudejar|Manueline|Mozarabic|Carolingian|Ottonian|Flamboyant Gothic|Perpendicular Gothic|Rayonnant|Brise Soleil|Pilotis|Fenêtre en Longueur|Triglyph|Metope|Acroterion|Antefix|Volute|Modillion|Dentil|Egg-and-Dart|Tympanum|Spandrel|Voussoir|Keystone|Impost|Extrados|Intrados|Soffit'
  }),

  buildPrompt('gk-earth-atmosphere-layers', 'Science & Nature', 'Name a layer of Earth, atmospheric layer, or geological era/period', 'e.g., Crust, Mantle, Troposphere, Jurassic, Cambrian, Anthropocene...', {
    10: 'Crust|Mantle|Core|Outer Core|Inner Core|Atmosphere|Ozone Layer|Jurassic|Cretaceous|Ice Age|Stone Age|Fossil',
    15: 'Troposphere|Stratosphere|Mesosphere|Thermosphere|Exosphere',
    30: 'Lithosphere|Asthenosphere|Ionosphere|Magnetosphere|Biosphere|Hydrosphere|Cryosphere|Geosphere|Continental Crust|Oceanic Crust|Upper Mantle|Lower Mantle|Tectonic Plate|Pangaea|Gondwana|Laurasia|Triassic|Mesozoic|Paleozoic|Cenozoic|Precambrian|Cambrian|Ordovician|Silurian|Devonian|Carboniferous|Permian|Pleistocene|Holocene|Quaternary|Neogene|Paleogene',
    60: 'Hadean|Archean|Proterozoic|Phanerozoic|Ediacaran|Cryogenian|Tonian|Mississippian|Pennsylvanian|Paleocene|Eocene|Oligocene|Miocene|Pliocene|Anthropocene|Tropopause|Stratopause|Mesopause|Thermopause|Exobase|Karman Line|Van Allen Belts|Jet Stream Layer~jet stream|Ozone|Ozonosphere|Mesopelagic|Mohorovicic Discontinuity|Moho|Gutenberg Discontinuity|Lehmann Discontinuity|Transition Zone|D-Double-Prime',
    85: 'Llanvirn|Llandovery|Wenlock|Ludlow|Pridoli|Lochkovian|Pragian|Emsian|Eifelian|Givetian|Frasnian|Famennian|Tournaisian|Visean|Serpukhovian|Bashkirian|Moscovian|Kasimovian|Gzhelian|Asselian|Sakmarian|Artinskian|Kungurian|Roadian|Wordian|Capitanian|Wuchiapingian|Changhsingian|Induan|Olenekian|Anisian|Ladinian|Carnian|Norian|Rhaetian|Hettangian|Sinemurian|Pliensbachian|Toarcian|Aalenian|Bajocian|Bathonian',
    100: 'Callovian|Oxfordian|Kimmeridgian|Tithonian|Berriasian|Valanginian|Hauterivian|Barremian|Aptian|Albian|Cenomanian|Turonian|Coniacian|Santonian|Campanian|Maastrichtian|Danian|Selandian|Thanetian|Ypresian|Lutetian|Bartonian|Priabonian|Rupelian|Chattian|Aquitanian|Burdigalian|Langhian|Serravallian|Tortonian|Messinian|Zanclean|Piacenzian|Gelasian|Calabrian|Chibanian|Greenlandian|Northgrippian|Meghalayan|Siderian|Rhyacian|Orosirian|Statherian'
  }),

  buildPrompt('gk-computer-science', 'Grades 9–12', 'Name a programming language, algorithm, or computer science concept', 'e.g., Python, Binary, Algorithm, Recursion, Dijkstra\'s Algorithm, Turing Machine...', {
    10: 'Python|Java|JavaScript|C++|HTML|CSS|Binary|Code|Coding|Algorithm|Variable|Loop|Function|Array|Bug|Internet|Wi-Fi',
    15: 'C|SQL|Recursion|Boolean|Database|AI|Artificial Intelligence',
    30: 'C#|Ruby|PHP|Swift|Kotlin|Go|Rust|TypeScript|R|Perl|Assembly|Scratch|Bit|Byte|CPU|RAM|ROM|GPU|Compiler|Interpreter|Debugging|Syntax|String|Integer|Float|List|Dictionary|Object|Class|Inheritance|Stack|Queue|Linked List|Tree|Graph|Hash Table|Sorting|Binary Search|Bubble Sort|Merge Sort|Quick Sort|Machine Learning|Neural Network',
    60: 'Haskell|Scala|Elixir|Erlang|Clojure|Lisp|Scheme|Fortran|COBOL|Pascal|Ada|Lua|Dart|Julia|MATLAB|Prolog|OCaml|F#|WebAssembly|Big O Notation|Time Complexity|Space Complexity|Dynamic Programming|Greedy Algorithm|Divide and Conquer|Depth-First Search|DFS|Breadth-First Search|BFS|Dijkstra\'s Algorithm|A* Search|Heap|Priority Queue|Binary Search Tree|AVL Tree|Red-Black Tree|Trie|Directed Acyclic Graph|DAG|API|REST|HTTP|TCP/IP|Encryption',
    85: 'Brainfuck|Smalltalk|Erlang/OTP|APL|Racket|Zig|Nim|Crystal|Solidity|Verilog|VHDL|CUDA|Bellman-Ford|Floyd-Warshall|Kruskal\'s Algorithm|Prim\'s Algorithm|Topological Sort|KMP Algorithm|Rabin-Karp|Boyer-Moore|Timsort|Radix Sort|Counting Sort|Heap Sort|Fenwick Tree|Segment Tree|Disjoint Set|Union-Find|B-Tree|Bloom Filter|Skip List|Turing Machine|Finite Automaton|Regular Expression|Regex|Context-Free Grammar|Lambda Calculus|Halting Problem|NP-Complete|P vs NP|RSA|Diffie-Hellman|SHA-256',
    100: 'Malbolge|Whitespace|Piet|Chef|Befunge|Idris|Agda|Coq|Lean|Isabelle|Dafny|Curry-Howard Correspondence|Hindley-Milner|Church-Turing Thesis|Rice\'s Theorem|Cook-Levin Theorem|Tarjan\'s Algorithm|Kosaraju\'s Algorithm|Ford-Fulkerson|Edmonds-Karp|Dinic\'s Algorithm|Aho-Corasick|Suffix Automaton|Suffix Array|Burrows-Wheeler Transform|Splay Tree|Treap|van Emde Boas Tree|Consistent Hashing|Raft|Paxos|Byzantine Fault Tolerance|Zero-Knowledge Proof|Homomorphic Encryption|Shor\'s Algorithm|Grover\'s Algorithm'
  }),

  buildPrompt('gk-psychology-terms', 'Grades 9–12', 'Name a psychology concept, cognitive bias, or famous experiment', 'e.g., Classical Conditioning, Placebo Effect, Cognitive Dissonance, Pavlov, Dunning-Kruger...', {
    10: 'Memory|Dream|Dreams|Stress|Anxiety|Depression|IQ|Personality|Emotion|Habit|Motivation|Fear|Phobia|Brain|Sleep',
    15: 'Placebo Effect|Pavlov|Classical Conditioning|Introvert|Extrovert',
    30: 'Operant Conditioning|Positive Reinforcement|Negative Reinforcement|Punishment|Nature vs Nurture|Short-Term Memory|Long-Term Memory|Working Memory|Subconscious|Unconscious|Ego|Id|Superego|Sigmund Freud|Carl Jung|B.F. Skinner|Ivan Pavlov|Abraham Maslow|Maslow\'s Hierarchy|Self-Actualization|Cognitive Dissonance|Confirmation Bias|Bystander Effect|Peer Pressure|Groupthink|Conformity|Obedience|Milgram Experiment|Stanford Prison Experiment|Fight or Flight|Empathy|Resilience|Attention|Perception',
    60: 'Dunning-Kruger Effect|Halo Effect|Horn Effect|Anchoring Bias|Availability Heuristic|Representativeness Heuristic|Sunk Cost Fallacy|Gambler\'s Fallacy|Hindsight Bias|Self-Serving Bias|Fundamental Attribution Error|Actor-Observer Bias|In-Group Bias|Out-Group Homogeneity|Spotlighting|Spotlight Effect|Framing Effect|Loss Aversion|Status Quo Bias|Bandwagon Effect|Barnum Effect|Forer Effect|Pygmalion Effect|Rosenthal Effect|Hawthorne Effect|Little Albert|Asch Conformity|Harlow\'s Monkeys|Bobo Doll|Jean Piaget|Erik Erikson|Lawrence Kohlberg',
    85: 'Schema|Assimilation|Accommodation|Object Permanence|Zone of Proximal Development|Lev Vygotsky|Noam Chomsky|Elizabeth Loftus|Misinformation Effect|Flashbulb Memory|Episodic Memory|Semantic Memory|Procedural Memory|Encoding Specificity|Serial Position Effect|Primacy Effect|Recency Effect|Zeigarnik Effect|Stroop Effect|McGurk Effect|Hollow Mask Illusion|Rubber Hand Illusion|Cocktail Party Effect|Inattentional Blindness|Change Blindness|Just-World Hypothesis|Terror Management Theory|Learned Helplessness|Martin Seligman|Flow State|Mihaly Csikszentmihalyi',
    100: 'Capgras Delusion|Cotard\'s Syndrome|Fregoli Delusion|Prosopagnosia|Aphantasia|Synesthesia|Savant Syndrome|Korsakoff Syndrome|Anterograde Amnesia|Retrograde Amnesia|H.M.|Patient HM|Split-Brain|Roger Sperry|Michael Gazzaniga|Dual-Process Theory|System 1|System 2|Prospect Theory|Daniel Kahneman|Amos Tversky|Heuristics|Conjunctive Fallacy|Linda Problem|Base Rate Fallacy|Muller-Lyer Illusion|Ganzfeld Effect|Ebbinghaus Forgetting Curve|Spacing Effect|Yerkes-Dodson Law|Weber-Fechner Law|Stevens\' Power Law|Kluver-Bucy Syndrome'
  }),

  buildPrompt('gk-constitutions-rights', 'History & Civics', 'Name a landmark court case, constitutional amendment, or legal term', 'e.g., First Amendment, Miranda Rights, Brown v. Board, Habeas Corpus, Marbury v. Madison...', {
    10: 'First Amendment|Second Amendment|Bill of Rights|Freedom of Speech|Freedom of Religion|Jury|Judge|Trial|Guilty|Innocent|Verdict|Bail|Law|Court|Supreme Court',
    15: 'Miranda Rights|Fifth Amendment|Thirteenth Amendment|Fourteenth Amendment|Nineteenth Amendment',
    30: 'Third Amendment|Fourth Amendment|Sixth Amendment|Seventh Amendment|Eighth Amendment|Ninth Amendment|Tenth Amendment|Eighteenth Amendment|Twenty-First Amendment|Brown v. Board of Education|Roe v. Wade|Miranda v. Arizona|Marbury v. Madison|Gideon v. Wainwright|Tinker v. Des Moines|Loving v. Virginia|Obergefell v. Hodges|Due Process|Equal Protection|Double Jeopardy|Self-Incrimination|Probable Cause|Search Warrant|Subpoena|Perjury|Felony|Misdemeanor|Plaintiff|Defendant|Prosecutor|Appeal|Precedent|Testimony|Cross-Examination',
    60: 'Plessy v. Ferguson|Dred Scott v. Sandford|McCulloch v. Maryland|Gibbons v. Ogden|Schenck v. United States|Korematsu v. United States|Mapp v. Ohio|Engel v. Vitale|New York Times v. Sullivan|Griswold v. Connecticut|Brandenburg v. Ohio|United States v. Nixon|Texas v. Johnson|Citizens United|District of Columbia v. Heller|Habeas Corpus|Ex Post Facto|Bill of Attainder|Eminent Domain|Judicial Review|Injunction|Indictment|Arraignment|Plea Bargain|Statute of Limitations|Burden of Proof|Reasonable Doubt|Preponderance of Evidence|Tort|Negligence|Libel|Slander|Defamation',
    85: 'Writ of Certiorari|Amicus Curiae|Stare Decisis|Amicus Brief|Voir Dire|Mens Rea|Actus Reus|Res Ipsa Loquitur|Quid Pro Quo|Pro Bono|Prima Facie|Nolo Contendere|Alford Plea|Chevron Deference|Incorporation Doctrine|Strict Scrutiny|Intermediate Scrutiny|Rational Basis|Establishment Clause|Free Exercise Clause|Commerce Clause|Supremacy Clause|Necessary and Proper Clause|Full Faith and Credit|Exclusionary Rule|Fruit of the Poisonous Tree|Worcester v. Georgia|Lochner v. New York|West Virginia v. Barnette|Heart of Atlanta Motel|Bakke|Regents of UC v. Bakke',
    100: 'Writ of Mandamus|Quo Warranto|Coram Nobis|In Loco Parentis|Parens Patriae|Nolle Prosequi|Res Judicata|Collateral Estoppel|Abstention Doctrine|Political Question Doctrine|Chevron v. NRDC|Loper Bright|Slaughter-House Cases|Barron v. Baltimore|Gitlow v. New York|Palko v. Connecticut|Near v. Minnesota|Katz v. United States|Terry v. Ohio|Brady v. Maryland|Batson v. Kentucky|Daubert Standard|Frye Standard|Penn Central|Kelo v. City of New London|Wickard v. Filburn|United States v. Lopez|Youngstown Sheet & Tube|Steel Seizure Case'
  }),

  buildPrompt('gk-world-religions-traditions', 'World & Wonders', 'Name a world religion, philosophical tradition, or sacred text', 'e.g., Buddhism, Christianity, Islam, Hinduism, Stoicism, Vedas, Tao Te Ching...', {
    10: 'Christianity|Islam|Judaism|Hinduism|Buddhism|Bible|Quran|Koran|Torah|Prayer|Church|Mosque|Temple|Synagogue|Heaven',
    15: 'Sikhism|Taoism|Daoism|Confucianism|Atheism',
    30: 'Catholicism|Protestantism|Eastern Orthodox|Sunni|Shia|Jainism|Shinto|Zoroastrianism|Baha\'i|Agnosticism|New Testament|Old Testament|Gospel|Psalms|Talmud|Bhagavad Gita|Vedas|Upanishads|Tripitaka|Tao Te Ching|Analects|Guru Granth Sahib|Nirvana|Karma|Reincarnation|Dharma|Moksha|Salvation|Pilgrimage|Meditation|Monastery|Monk|Priest|Imam|Rabbi',
    60: 'Theravada|Mahayana|Vajrayana|Zen|Tibetan Buddhism|Pure Land|Sufism|Wahhabism|Ismailism|Hasidism|Reform Judaism|Orthodox Judaism|Conservative Judaism|Lutheranism|Calvinism|Anglicanism|Methodism|Baptist|Quakerism|Unitarianism|Mormonism|Book of Mormon|Ramayana|Mahabharata|Puranas|Dhammapada|Lotus Sutra|Heart Sutra|Hadith|Sunnah|Kabbalah|Zohar|Avesta|Zend-Avesta|Guru Nanak|Siddhartha Gautama|Buddha|Zoroaster|Zarathustra|Laozi|Mencius',
    85: 'Animism|Shamanism|Paganism|Polytheism|Monotheism|Pantheism|Panentheism|Deism|Stoicism|Epicureanism|Cynicism|Skepticism|Neoplatonism|Scholasticism|Humanism|Transcendentalism|Advaita Vedanta|Dvaita|Samkhya|Yoga Sutras|Nyaya|Vaisheshika|Mimamsa|Carvaka|Legalism|Mohism|Neo-Confucianism|I Ching|Zhuangzi|Kojiki|Nihon Shoki|Agamas|Tattvartha Sutra|Yazidism|Druze|Mandaeism|Rastafari|Santeria|Vodou|Yoruba Religion|Candomble|Tenrikyo',
    100: 'Gnosticism|Manichaeism|Catharism|Bogomilism|Arianism|Nestorianism|Monophysitism|Pelagianism|Zoroastrian Zurvanism|Mazdakism|Sikh Khalsa|Dasam Granth|Adi Granth|Madhyamaka|Yogacara|Huayan|Tiantai|Nichiren|Shingon|Tendai|Dzogchen|Bon|Bön|Ayyavazhi|Shakta|Shaivism|Vaishnavism|Smartism|Upanishad Chandogya|Brihadaranyaka|Rigveda|Samaveda|Yajurveda|Atharvaveda|Nag Hammadi|Dead Sea Scrolls~qumran|Didache|Pistis Sophia|Corpus Hermeticum|Hermeticism'
  }),

  buildPrompt('gk-ecology-botany', 'Grades 9–12', 'Name a biological process, ecological term, or plant structure', 'e.g., Photosynthesis, Pollination, Xylem, Phloem, Symbiosis, Mycorrhiza...', {
    10: 'Photosynthesis|Root|Roots|Stem|Leaf|Leaves|Flower|Seed|Pollen|Fruit|Bark|Branch|Soil|Food Chain|Habitat',
    15: 'Pollination|Germination|Chlorophyll|Ecosystem|Food Web',
    30: 'Transpiration|Respiration|Xylem|Phloem|Petal|Sepal|Stamen|Pistil|Carpel|Anther|Filament|Stigma|Style|Ovary|Ovule|Bulb|Tuber|Rhizome|Spore|Cone|Stomata|Stoma|Guard Cell|Cuticle|Epidermis|Chloroplast|Symbiosis|Mutualism|Commensalism|Parasitism|Predation|Competition|Producer|Consumer|Decomposer|Herbivore|Carnivore|Omnivore|Biodiversity|Extinction|Conservation|Invasive Species|Trophic Level',
    60: 'Nitrogen Fixation|Carbon Cycle|Water Cycle|Phosphorus Cycle|Ecological Succession|Primary Succession|Secondary Succession|Pioneer Species|Climax Community|Keystone Species|Indicator Species|Umbrella Species|Flagship Species|Carrying Capacity|Limiting Factor|Bioaccumulation|Biomagnification|Eutrophication|Algal Bloom|Nitrogen Cycle|Mycorrhiza|Mycorrhizae|Lichen|Epiphyte|Taproot|Fibrous Root|Adventitious Root|Meristem|Apical Meristem|Cambium|Vascular Cambium|Cork Cambium|Palisade Mesophyll|Spongy Mesophyll|Auxin|Gibberellin|Cytokinin|Ethylene|Abscisic Acid',
    85: 'Phototropism|Gravitropism|Geotropism|Thigmotropism|Photoperiodism|Vernalization|Dormancy|Stratification|Scarification|Apomixis|Parthenocarpy|Double Fertilization|Endosperm|Cotyledon|Monocot|Dicot|Angiosperm|Gymnosperm|Bryophyte|Pteridophyte|Alternation of Generations|Sporophyte|Gametophyte|Archegonium|Antheridium|C3 Photosynthesis|C4 Photosynthesis|CAM Photosynthesis|Photorespiration|RuBisCO|Calvin Cycle|Kranz Anatomy|Casparian Strip|Root Pressure|Cohesion-Tension Theory|Turgor Pressure|Plasmolysis',
    100: 'Allelopathy|Chemosynthesis|Methanogenesis|Denitrification|Nitrification|Anammox|Ammonification|Ectomycorrhiza|Arbuscular Mycorrhiza|Endophyte|Rhizosphere|Phyllosphere|Phytochrome|Cryptochrome|Phototropin|Florigen|Strigolactone|Brassinosteroid|Jasmonic Acid|Salicylic Acid|Systemic Acquired Resistance|Hypersensitive Response|Aerenchyma|Pneumatophore|Haustorium|Velamen|Pericycle|Endodermis|Parenchyma|Collenchyma|Sclerenchyma|Tracheid|Vessel Element|Sieve Tube|Companion Cell|Plasmodesmata'
  }),

  buildPrompt('gk-world-ports-cities', 'World & Wonders', 'Name a famous non-capital world city (cultural, historic, or port city)', 'e.g., New York City, Sydney, Istanbul, Kyoto, Venice, Timbuktu, Samarkand...', {
    10: 'New York City~new york|Los Angeles|Chicago|Miami|San Francisco|Las Vegas|Sydney|Toronto|Dubai|Istanbul|Venice|Milan|Barcelona|Munich|Shanghai|Hong Kong|Mumbai|Rio de Janeiro',
    15: 'Kyoto|Osaka|Melbourne|Vancouver|Montreal',
    30: 'Boston|Seattle|Philadelphia|New Orleans|Houston|Dallas|Atlanta|Detroit|San Diego|Honolulu|Manchester|Liverpool|Edinburgh|Glasgow|Marseille|Lyon|Nice|Florence|Naples|Seville|Granada|Frankfurt|Hamburg|Cologne|Zurich|Geneva|Rotterdam|Antwerp|Krakow|St. Petersburg|Saint Petersburg|Yokohama|Busan|Guangzhou|Shenzhen|Chengdu|Xi\'an|Kolkata|Bengaluru|Bangalore|Chennai|Cape Town|Johannesburg|Casablanca|Marrakesh|Alexandria|Auckland|Sao Paulo|Medellin|Cusco|Cancun',
    60: 'Timbuktu|Samarkand|Bukhara|Petra|Pompeii|Bruges|Ghent|Salzburg|Innsbruck|Dubrovnik|Split|Thessaloniki|Izmir|Antalya|Bodrum|Jeddah|Mecca|Medina|Isfahan|Shiraz|Lahore|Karachi|Varanasi|Jaipur|Udaipur|Agra|Kochi|Chiang Mai|Luang Prabang|Siem Reap|Ho Chi Minh City|Saigon|Da Nang|Penang|George Town|Surabaya|Yogyakarta|Cebu|Davao|Sapporo|Nagasaki|Hiroshima|Nara|Kanazawa|Incheon|Gyeongju|Macau|Kaohsiung|Mombasa|Zanzibar City|Lagos|Durban',
    85: 'Carthage|Ephesus|Miletus|Byzantium|Alexandria Troas|Palmyra|Antioch|Edessa|Nisibis|Basra|Mosul|Aleppo|Byblos|Sidon|Tyre|Acre|Akko|Fez|Tangier|Essaouira|Chefchaouen|Kairouan|Sousse|Djenne|Gondar|Lalibela|Axum|Aksum|Kilwa Kisiwani|Sofala|Lamu|Ouro Preto|Salvador|Olinda|Cartagena|Valparaiso|Ushuaia|Bariloche|Arequipa|Potosi|Sucre~historic sucre|Oaxaca|Guanajuato|San Miguel de Allende|Puebla|Merida|Quetzaltenango|Antigua Guatemala|Quebec City|Halifax|Victoria BC',
    100: 'Mohenjo-daro|Harappa|Lothal|Dholavira|Taxila|Pataliputra|Kanchipuram|Madurai|Hampi|Thanjavur|Sukhothai|Ayutthaya|Bagan|Mrauk U|Anuradhapura|Polonnaruwa|Galle|Malacca|Melaka|Banda Aceh|Ternate|Tidore|Srivijaya|Palembang|Quanzhou|Dunhuang|Kashgar|Turpan|Khiva|Merv|Balkh|Herat|Ghazni|Nisa|Ecbatana|Susa|Pasargadae|Ctesiphon|Persepolis|Nineveh|Babylon|Ur|Uruk|Lagash|Mari|Ebla|Ugarit|Knossos|Mycenae|Syracuse|Tarentum|Massalia|Gades|Toledo|Cordoba'
  })
];

// --- Dedicated Daily Flight Question Pool (Separate from Unlimited & Packs) ---
const GK_DAILY_PROMPTS = [
  buildPrompt('gk-daily-currencies-nicknames', 'Daily Flight', 'Name a famous world landmark or UNESCO World Heritage Site', 'e.g., Grand Canyon, Angkor Wat, Petra, Alhambra, Serengeti, Galapagos...', {
    10: 'Eiffel Tower|Great Wall of China|Statue of Liberty|Pyramids of Giza|Taj Mahal|Colosseum|Grand Canyon|Machu Picchu|Stonehenge',
    15: 'Acropolis|Parthenon|Petra|Angkor Wat|Galapagos Islands',
    30: 'Chichen Itza|Christ the Redeemer|Sydney Opera House|Big Ben|Westminster Abbey|Tower of London|Notre Dame|Versailles|Alhambra|Pompeii|Hagia Sophia|Venice|Great Barrier Reef|Yellowstone|Yosemite|Victoria Falls|Serengeti|Kilimanjaro|Mount Fuji|Forbidden City|Terracotta Army|Kremlin|Red Square|Sagrada Familia|Teotihuacan|Iguazu Falls|Niagara Falls|Golden Gate Bridge|Acropolis of Athens|Mount Rushmore|Trevi Fountain',
    60: 'Borobudur|Prambanan|Bagan|Sigiriya|Ellora Caves|Ajanta Caves|Abu Simbel|Karnak|Valley of the Kings|Persepolis|Baalbek|Palmyra|Himeji Castle|Mont Saint-Michel|Carcassonne|Pont du Gard|Cinque Terre|Amalfi Coast|Meteora|Delphi|Ephesus|Troy|Knossos|Plitvice Lakes|Banaue Rice Terraces|Tikal|Palenque|Nazca Lines|Easter Island|Rapa Nui|Alhambra of Granada|Cordoba Mosque-Cathedral|Mezquita|Neuschwanstein|Edinburgh Castle|Giant\'s Causeway|Table Mountain|Robben Island|Uluru|Kakadu',
    85: 'Lalibela|Great Zimbabwe|Timbuktu|Djenne|Meroe|Aksum|Samarkand|Bukhara|Khiva|Itchan Kala|Cappadocia|Goreme|Pamukkale|Nemrut Dagi|Gobekli Tepe|Hattusa|Derinkuyu|Skara Brae|Newgrange|Brú na Bóinne|Thingvellir|Surtsey|Geirangerfjord|Bryggen|Hallstatt|Krakow|Auschwitz|Wieliczka Salt Mine|Cesky Krumlov|Kotor|Dubrovnik|Split|Diocletian\'s Palace|Ohrid|Rila Monastery|Sighisoara|Wadi Rum|Masada|Byblos|Tyre',
    100: 'Nan Madol|Leptis Magna|Sabratha|Cyrene|Timgad|Volubilis|Ait Benhaddou|Chinguetti|Tsodilo|Mapungubwe|Matobo Hills|Khami|Gondar|Fasil Ghebbi|Danakil|Socotra|Bahrain Fort|Qal\'at al-Bahrain|Al-Hijr|Hegra|Madain Saleh|Merv|Kunya-Urgench|Nisa|Takht-e Soleyman|Shushtar|Pasargadae|Bisotun|Bam Citadel|Susa|Chogha Zanbil|Ur|Uruk|Mari|Ebla|Apamea|Bosra|Krak des Chevaliers'
  }),

  buildPrompt('gk-daily-us-states-capitals', 'Daily Flight', 'Name a U.S. state or territorial capital city (past or present)', 'e.g., Austin, Sacramento, Albany, Montpelier, Pierre, Williamsburg...', {
    10: 'Austin|Sacramento|Boston|Atlanta|Phoenix|Denver|Nashville|Honolulu|Salt Lake City|Indianapolis',
    15: 'Albany|Springfield|Columbus|Tallahassee|Richmond',
    30: 'Montgomery|Juneau|Little Rock|Hartford|Dover|Boise|Des Moines|Topeka|Frankfort|Baton Rouge|Augusta|Annapolis|Lansing|Saint Paul|St. Paul|Jackson|Jefferson City|Helena|Lincoln|Carson City|Concord|Trenton|Santa Fe|Raleigh|Bismarck|Oklahoma City|Salem|Harrisburg|Providence|Columbia|Pierre|Madison|Cheyenne|Charleston|Olympia|Philadelphia|New York City|Savannah|New Orleans',
    60: 'Montpelier|Boise City|Salt Lake|Baton Rouge (LA)|Annapolis (MD)|Lansing (MI)|Jefferson City (MO)|Carson City (NV)|Concord (NH)|Trenton (NJ)|Bismarck (ND)|Pierre (SD)|Cheyenne (WY)|San Juan|Charlotte Amalie|Hagatna|Pago Pago|Saipan|Williamsburg|Jamestown|New Haven|Newport|Portsmouth|Detroit|St. Augustine|San Antonio',
    85: 'Montpelier Vermont|Pierre South Dakota|Frankfort Kentucky|Augusta Maine|Dover Delaware|Helena Montana|Topeka Kansas|Salem Oregon|Olympia Washington|Concord New Hampshire|Trenton New Jersey|Harrisburg Pennsylvania|Wheeling|New Bern|Fayetteville|Knoxville|Murfreesboro|Huntsville|Natchez|Monterey|Oregon City|Tucson|Sitka|Lahaina',
    100: 'Kaskaskia|Vandalia|Chillicothe|Zanesville|Corydon|Vincennes|Guthrie|Tahlequah|Milledgeville|Cahaba|Tuscaloosa|St. Charles|New Echota|Lecompton|Benicia|Vallejo|San Jose (CA)|Fillmore (UT)|Prescott (AZ)|Lewiston (ID)|Yankton|Omaha (NE)|Iowa City|Lancaster (PA)|York (PA)|Burlington (IA)|Exeter|Windsor|Perth Amboy|Belmont|Donaldsonville|Opelousas|Fort Smith|Virginia City|Bannack|Marietta|St. Mary\'s City|Old Washington'
  }),

  buildPrompt('gk-daily-periodic-metals', 'Daily Flight', 'Name a metal or alloy (pure element or human-made)', 'e.g., Iron, Gold, Steel, Brass, Pewter, Nitinol, Electrum...', {
    10: 'Gold|Silver|Iron|Copper|Steel|Aluminum|Aluminium|Bronze|Brass|Platinum|Titanium|Lead|Tin|Zinc|Nickel',
    15: 'Mercury|Stainless Steel|Chrome|Chromium|Tungsten|Pewter',
    30: 'Cobalt|Magnesium|Sodium|Potassium|Calcium|Lithium|Uranium|Plutonium|Cast Iron|Wrought Iron|Sterling Silver|Rose Gold|White Gold|Solder|Galvanized Steel|Carbon Steel|Manganese|Beryllium|Gallium|Cadmium|Bismuth|Palladium|Rhodium|Iridium|Osmium|Pig Iron|Tool Steel|Spring Steel|Mild Steel|Alnico Magnet~alnico alloy|Copper-Nickel|Yellow Gold|Green Gold',
    60: 'Electrum|Amalgam|Duralumin|Invar|Nichrome|Cupronickel|German Silver|Nickel Silver|Gunmetal|Bell Metal|Babbitt|Alnico|Permalloy|Monel|Hastelloy|Inconel|Mischmetal|Scandium|Vanadium|Zirconium|Niobium|Molybdenum|Tantalum|Rhenium|Ruthenium|Indium|Thallium|Cesium|Rubidium|Strontium|Barium|Britannia Metal|Constantan|Manganin|Kanthal|Chromel|Alumel|Ferrochrome|Ferrosilicon|Ferromanganese',
    85: 'Nitinol|Shape Memory Alloy|Damascus Steel|Wootz Steel|Crucible Steel|Cor-Ten|Weathering Steel|Zamak|Tombac|Orichalcum|Shakudo|Shibuichi|Mokume-gane|Tumbaga|Billon|Nordic Gold|Spelter|Type Metal|Wood\'s Metal|Field\'s Metal|Galinstan|NaK|Lanthanum|Cerium|Neodymium|Gadolinium|Dysprosium|Ytterbium|Hafnium|Technetium|Cerrobend|Cerrosafe|Devarda\'s Alloy|Raney Nickel|Spiegeleisen|Phosphor Bronze|Silicon Bronze|Aluminum Bronze|Beryllium Copper',
    100: 'Kovar|Maraging Steel|Stellite|Vitalium|Vitallium|Elgiloy|Cunife|Mu-Metal|Permendur|Samarium-Cobalt|Terfenol-D|Galfenol|Heusler Alloy|Zircaloy|Incoloy|Waspaloy|Rene 41|Udimet|Nimonic|Cantor Alloy|High-Entropy Alloy|Bulk Metallic Glass|Vitreloy|Awaruite|Kamacite|Taenite|Hepatizon|Corinthian Bronze|Speculum Metal|Ormolu|Pinchbeck|Packfong|Paktong|Tantiron|Silumin|Magnalium|Elektron|Hydronalium'
  }),

  buildPrompt('gk-daily-planets-moons-stars', 'Daily Flight', 'Name an invention from before the year 1800', 'e.g., Wheel, Compass, Printing Press, Abacus, Astrolabe, Aeolipile...', {
    10: 'Wheel|Fire|Compass|Printing Press|Paper|Gunpowder|Clock|Telescope|Microscope|Plow|Boat|Sail|Bow and Arrow|Sword',
    15: 'Abacus|Steam Engine|Lightning Rod|Spectacles|Eyeglasses|Windmill',
    30: 'Sundial|Water Clock|Clepsydra|Sandglass|Hourglass|Mechanical Clock|Pendulum Clock|Pocket Watch|Thermometer|Barometer|Hot Air Balloon|Parachute|Submarine|Spinning Wheel|Loom|Cotton Gin|Waterwheel|Aqueduct|Arch|Dome|Concrete|Papyrus|Parchment|Ink|Quill|Calendar|Map|Coin|Currency|Bifocals|Vaccine|Smallpox Vaccine|Wheelbarrow|Scissors|Needle|Saw|Hammer|Chisel',
    60: 'Astrolabe|Sextant|Octant|Quadrant|Magnetic Compass|Dry Compass|Crossbow|Trebuchet|Catapult|Ballista|Battering Ram|Stirrup|Horseshoe|Collar Harness|Pulley|Lever|Screw|Archimedes Screw|Windlass|Capstan|Crane|Watermill|Blast Furnace|Cast Iron|Porcelain|Silk|Glass|Mirror|Lens|Camera Obscura|Magic Lantern|Spinning Jenny|Water Frame|Flying Shuttle|Seed Drill|Jethro Tull|Air Pump|Vacuum Pump|Diving Suit|Franklin Stove|Fireworks',
    85: 'Antikythera Mechanism|Baghdad Battery|Aeolipile|Hero\'s Engine|Seismoscope|Zhang Heng Seismoscope|South-Pointing Chariot|Chain Pump|Noria|Shadoof|Qanat|Archimedes Claw|Greek Fire|Repeating Crossbow|Chu Ko Nu|Rocket|Fire Arrow|Movable Type|Woodblock Printing|Decimal System|Zero|Algebra|Trigonometry|Leyden Jar|Electrostatic Generator|Voltaic Pile|Diving Bell|Marine Chronometer|John Harrison|Pedometer|Wind Vane|Weathervane|Spinning Mule|Power Loom|Guillotine|Semaphore|Optical Telegraph',
    100: 'Jacquard Loom|Pascaline|Leibniz Wheel|Stepped Reckoner|Napier\'s Bones|Slide Rule|Torquetum|Armillary Sphere|Planisphere|Dioptra|Groma|Chorobates|Hodometer|Odometer|Automaton|Vaucanson\'s Duck|Ktesibios Water Organ|Hydraulis|Byzantine Beacon|Pharos|Hippocrates|Trepanation|Inoculation|Variolation|Equatorium|Nocturnal|Kamal|Cross-Staff|Backstaff|Davis Quadrant|Coke Smelting|Newcomen Engine|Savery Engine|Cugnot Steam Wagon|Fardier|Argand Lamp|Bramah Lock|Chronometer|Mariner\'s Astrolabe|Quadrant Compass|Gunter\'s Chain|Vernier Scale|Theodolite|Pantograph|Volvelle'
  }),

  buildPrompt('gk-daily-authors-writers', 'Daily Flight', 'Name a famous author, playwright, or poet from history', 'e.g., Shakespeare, Maya Angelou, Dostoevsky, Murasaki Shikibu, Sappho...', {
    10: 'William Shakespeare|Shakespeare|Charles Dickens|Jane Austen|Mark Twain|J.K. Rowling|Stephen King|Ernest Hemingway|F. Scott Fitzgerald|George Orwell|Dr. Seuss|Roald Dahl|Edgar Allan Poe',
    15: 'Agatha Christie|Maya Angelou|J.R.R. Tolkien|Harper Lee|Mary Shelley',
    30: 'Leo Tolstoy|Fyodor Dostoevsky|Anton Chekhov|Homer|Virgil|Dante|Dante Alighieri|Geoffrey Chaucer|John Milton|William Blake|William Wordsworth|Samuel Taylor Coleridge|Lord Byron|Percy Bysshe Shelley|John Keats|Emily Dickinson|Walt Whitman|Robert Frost|Langston Hughes|T.S. Eliot|Virginia Woolf|James Joyce|Oscar Wilde|Bram Stoker|Arthur Conan Doyle|H.G. Wells|Jules Verne|Victor Hugo|Alexandre Dumas|Miguel de Cervantes|Charlotte Bronte|Emily Bronte|Louisa May Alcott|Nathaniel Hawthorne|Herman Melville|John Steinbeck|Ray Bradbury|Kurt Vonnegut|Toni Morrison|C.S. Lewis|Beatrix Potter|A.A. Milne|Lewis Carroll|Robert Louis Stevenson|Jack London|Shel Silverstein',
    60: 'Gabriel Garcia Marquez|Jorge Luis Borges|Pablo Neruda|Isabel Allende|Octavio Paz|Franz Kafka|Thomas Mann|Hermann Hesse|Johann Wolfgang von Goethe|Friedrich Schiller|Bertolt Brecht|Gustave Flaubert|Honore de Balzac|Emile Zola|Marcel Proust|Albert Camus|Jean-Paul Sartre|Simone de Beauvoir|Moliere|Voltaire|Henrik Ibsen|August Strindberg|Hans Christian Andersen|Sophocles|Euripides|Aeschylus|Aristophanes|Ovid|Horace|Chinua Achebe|Wole Soyinka|Chimamanda Ngozi Adichie|Salman Rushdie|Rabindranath Tagore|Haruki Murakami|Yukio Mishima|Kazuo Ishiguro|Zora Neale Hurston|James Baldwin|Ralph Ellison|Sylvia Plath|Flannery O\'Connor|William Faulkner|Aldous Huxley|Rudyard Kipling|George Bernard Shaw|Tennessee Williams|Arthur Miller|Eugene O\'Neill|Margaret Atwood',
    85: 'Murasaki Shikibu|Sei Shonagon|Matsuo Basho|Ryunosuke Akutagawa|Natsume Soseki|Osamu Dazai|Lu Xun|Cao Xueqin|Li Bai|Du Fu|Wang Wei|Rumi|Hafez|Saadi|Ferdowsi|Omar Khayyam|Sappho|Pindar|Hesiod|Herodotus|Thucydides|Tacitus|Cicero|Juvenal|Catullus|Apuleius|Petronius|Giovanni Boccaccio|Petrarch|Ludovico Ariosto|Torquato Tasso|Christopher Marlowe|Ben Jonson|John Donne|Andrew Marvell|Alexander Pope|Jonathan Swift|Daniel Defoe|Samuel Johnson|Laurence Sterne|George Eliot|Thomas Hardy|Joseph Conrad|E.M. Forster|D.H. Lawrence|W.B. Yeats|Seamus Heaney|Samuel Beckett|Rainer Maria Rilke|Federico Garcia Lorca|Lope de Vega|Pedro Calderon de la Barca|Francois Rabelais|Michel de Montaigne',
    100: 'Italo Calvino|Umberto Eco|Primo Levi|Elsa Morante|Clarice Lispector|Machado de Assis|Fernando Pessoa|Jose Saramago|Mikhail Bulgakov|Alexander Pushkin|Nikolai Gogol|Ivan Turgenev|Boris Pasternak|Anna Akhmatova|Marina Tsvetaeva|Osip Mandelstam|Vladimir Nabokov|Wislawa Szymborska|Czeslaw Milosz|Adam Mickiewicz|Jaroslav Hasek|Karel Capek|Milan Kundera|Bohumil Hrabal|Halldor Laxness~halldor laxness|Knut Hamsun|Selma Lagerlof|Astrid Lindgren|Tove Jansson|Naguib Mahfouz|Tayeb Salih|Assia Djebar|Ngugi wa Thiong\'o|Bessie Head|Dambudzo Marechera|Sor Juana Ines de la Cruz|Ruben Dario|Cesar Vallejo|Gabriela Mistral|Eugenio Montale|Giacomo Leopardi|Ugo Foscolo|Sandor Petofi|Imre Kertesz|Danilo Kis|Ivo Andric'
  }),

  buildPrompt('gk-daily-trees-plants', 'Daily Flight', 'Name a tree, flower, or plant species', 'e.g., Oak, Rose, Sunflower, Redwood, Ginkgo Biloba, Welwitschia...', {
    10: 'Oak|Pine|Maple|Rose|Sunflower|Daisy|Tulip|Lily|Dandelion|Grass|Cactus|Palm Tree|Bamboo|Apple Tree',
    15: 'Venus Flytrap|Sequoia|Redwood|Cherry Blossom|Orchid',
    30: 'Birch|Willow|Weeping Willow|Cedar|Red Cedar|Spruce|Fir|Douglas Fir|Cypress|Elm|Ash|Beech|Walnut|Chestnut|Hickory|Sycamore|Poplar|Aspen|Banyan|Baobab|Eucalyptus|Olive Tree|Fig Tree|Magnolia|Dogwood|Daffodil|Iris|Peony|Carnation|Chrysanthemum|Marigold|Lavender|Jasmine|Hibiscus|Lotus|Water Lily|Fern|Moss|Ivy|Clover|Buttercup|Bluebell|Lilac|Gardenia|Honeysuckle|Mint|Basil|Rosemary',
    60: 'Ginkgo|Ginkgo Biloba|Bristlecone Pine|Joshua Tree|Saguaro|Prickly Pear|Aloe Vera|Agave|Yucca|Acacia|Mangrove|Mahogany|Teak|Ebony|Sandalwood|Rhododendron|Azalea|Camellia|Hydrangea|Wisteria|Bougainvillea|Poppy|Snapdragon|Pansy|Violet|Foxglove|Dahlia|Zinnia|Aster|Geranium|Begonia|Poinsettia|Mistletoe|Holly|Juniper|Yew|Larch|Hemlock|Alder|Hornbeam|Linden|Basswood|Rowan|Hawthorn|Chestnut Oak|Live Oak|Ponderosa Pine|Sugar Maple|Japanese Maple|Jacaranda|Plumeria|Frangipani',
    85: 'Monkey Puzzle Tree|Araucaria|Dragon Blood Tree|Dracaena|Wollemia|Wollemi Pine|Dawn Redwood|Metasequoia|Bald Cypress|Tupelo|Sweetgum|Sassafras|Catalpa|Pawpaw|Persimmon|Mulberry|Gorse|Heather|Bracken|Horsetail|Clubmoss|Cycad|Pitcher Plant|Sundew|Drosera|Bladderwort|Nepenthes|Corpse Flower|Rafflesia|Titan Arum|Bird of Paradise|Strelitzia|Protea|Edelweiss|Saffron Crocus|Nightshade|Belladonna|Mandrake|Digitalis|Euphorbia|Borage|Chamomile|Yarrow|Valerian|Heliconia|Anthurium',
    100: 'Welwitschia|Welwitschia mirabilis|Victoria amazonica|Giant Water Lily|Banyan Ficus|Kauri|Agathis australis|Pando|Quaking Aspen|Socotra Dragon Tree|Silk Floss Tree|Ceiba|Kapok|Cannonball Tree|Couroupita|Rainbow Eucalyptus|Eucalyptus deglupta|Jabuticaba|Strangler Fig|Ghost Orchid|Dendrophylax|Jade Vine|Strongylodon|Middlemist Red|Franklinia|Pennantia baylisiana|Encephalartos woodii|Amorphophallus titanum|Lodoicea maldivica|Coco de Mer|Rafflesia arnoldii|Erythronium|Trillium|Lady\'s Slipper|Cypripedium|Silphium|Baobab Adansonia|Boab|Pachypodium'
  }),

  buildPrompt('gk-daily-anatomy-muscles', 'Daily Flight', 'Name a type of energy, wave, or natural force', 'e.g., Solar, Kinetic, Sound Wave, Gamma Ray, Strong Nuclear Force...', {
    10: 'Solar Energy~solar|Wind Energy~wind|Gravity|Light|Heat|Thermal|Sound|Electricity|Magnetic|Magnetism|Nuclear|Water|Hydroelectric',
    15: 'Kinetic Energy~kinetic|Potential Energy~potential|Geothermal|Microwave|X-Ray',
    30: 'Chemical Energy|Mechanical Energy|Electrical Energy|Radiant Energy|Elastic Potential|Gravitational Potential|Tidal Energy|Biomass|Fossil Fuel|Coal|Natural Gas|Radio Wave|Infrared|Ultraviolet|UV|Gamma Ray|Visible Light|Ocean Wave|Tsunami|Seismic Wave|P-Wave|S-Wave|Friction|Tension|Normal Force|Buoyancy|Air Resistance|Drag|Lift|Thrust|Wave Energy|Biofuel|Ethanol|Spring Force|Applied Force',
    60: 'Electromagnetic Wave|Electromagnetic Force|Strong Nuclear Force|Weak Nuclear Force|Electrostatic Force|Centripetal Force|Coriolis Force|Van der Waals Force|Hydrogen Bonding|Ionizing Radiation|Alpha Radiation|Beta Radiation|Gamma Radiation|Acoustic Wave|Longitudinal Wave|Transverse Wave|Standing Wave|Shock Wave|Surface Wave|Rayleigh Wave|Love Wave|Fusion|Nuclear Fusion|Nuclear Fission|Dark Energy|Zero-Point Energy|Hydropower|Osmotic Power|Centrifugal Force|Capillary Force|Surface Tension|Magnetic Flux|Static Friction|Kinetic Friction',
    85: 'Casimir Force|Lorentz Force|Magnus Effect|Coanda Effect|Bernoulli Force|Tidal Force|Frame Dragging|Gravitational Wave|De Broglie Wave|Matter Wave|Pilot Wave|Alfven Wave|Rossby Wave|Kelvin Wave|Gravity Wave|Tsunami Soliton|Soliton|Acoustic Levitation|Thermoelectric|Piezoelectric|Triboelectric|Photovoltaic|Magnetohydrodynamic|Beta Decay|Alpha Decay|Cherenkov|London Dispersion Force|Dipole-Dipole Force|Ion-Dipole Force|Electroosmosis|Magnetostriction',
    100: 'Yukawa Interaction|Electroweak Force|Color Force|Quantum Chromodynamics|QCD|Higgs Field|Inflaton Field|Torsion|D\'Alembert Force|Fictitious Force|Euler Force|Ponderomotive Force|Casimir-Polder|Abraham-Lorentz|Radiation Pressure|Poynting Flux|Evaporation Energy|Gibbs Energy|Helmholtz Free Energy|Exergy|Anergy|Lamb Wave|Scholte Wave|Stonely Wave|Evanescent Wave|Bloch Wave|Spin Wave|Magnon Wave|Phonon Energy|Stokes Wave|Cnoidal Wave|Internal Wave|Seiche|Baroclinic Wave|Poincare Wave|Yanai Wave|Equatorial Kelvin Wave|Acoustic-Gravity Wave|Shock Front|Mach Wave|Bow Shock|Alfven-Magnetosonic Wave|Langmuir Wave|Ion Acoustic Wave'
  }),

  buildPrompt('gk-daily-math-shapes-numbers', 'Daily Flight', 'Name a famous mathematical constant, sequence, or special number', 'e.g., Pi, Zero, Fibonacci, Golden Ratio, Graham\'s Number, Aleph-Null...', {
    10: 'Zero|0|One|1|Pi|Infinity|Hundred|Thousand|Million|Billion|Trillion|Prime|Even|Odd',
    15: 'Golden Ratio|Fibonacci|Googol|Imaginary Number|i|Square Root of 2',
    30: 'Euler\'s Number|e|Tau|Phi|Googolplex|Quadrillion|Quintillion|Negative Number|Decimal|Fraction|Percentage|Whole Number|Natural Number|Integer|Rational Number|Irrational Number|Real Number|Complex Number|Composite Number|Square Number|Cube Number|Perfect Square|Factor|Multiple|Avogadro\'s Number|Speed of Light|c|Sextillion|Septillion|Octillion|Nonillion|Decillion|Dozen|Gross',
    60: 'Fibonacci Sequence|Lucas Numbers|Pascal\'s Triangle|Prime Number|Twin Prime|Mersenne Prime|Perfect Number|Fermat Number|Triangular Number|Catalan Number|Harmonic Series|Geometric Series|Arithmetic Sequence|Pythagorean Triple|Feigenbaum Constant|Euler-Mascheroni Constant|Gamma|Planck\'s Constant|Gravitational Constant|Boltzmann Constant|Rydberg Constant|Fine-Structure Constant|Centillion|Square Root of 3|Square Root of 5|Cube Root of 2|Tribonacci|Tetranacci|Bell Numbers|Factorial Numbers',
    85: 'Graham\'s Number|TREE(3)|Skewes\' Number|Rayo\'s Number|Busy Beaver|Champernowne Constant|Liouville Number|Apéry\'s Constant|Khinchin\'s Constant|Glaisher-Kinkelin Constant|Plastic Number|Silver Ratio|Supergolden Ratio|Ramanujan\'s Constant|Taxicab Number|1729|Hardy-Ramanujan Number|Kaprekar\'s Constant|6174|Narcissistic Number|Armstrong Number|Amicable Numbers|Sociable Numbers|Gaussian Prime|Eisenstein Prime|Sophie Germain Prime|Sexy Prime|Cousin Prime|Palindromic Prime|Emirp|Harshad Number|Niven Number|Happy Number|Deficient Number|Abundant Number',
    100: 'Aleph-Null|Aleph-Zero|Aleph-One|Beth-Null|Chaitin\'s Constant|Omega|Conway\'s Constant|Golomb-Dickman Constant|Meissel-Mertens Constant|Mills\' Constant|Brun\'s Constant|Landau-Ramanujan Constant|Niven\'s Constant|Porter\'s Constant|Sierpinski\'s Constant|Viswanath\'s Constant|Erdoes-Borwein Constant|Gauss\'s Constant|Lemniscate Constant|Ramanujan-Soldner Constant|Eddington Number|Shannon Number|Moser\'s Number|Mega|Megiston|Reciprocal Fibonacci Constant|Copeland-Erdos Constant|Catalan\'s Constant|Cahen\'s Constant|Dottie Number|Backhouse\'s Constant|Artin\'s Constant|Feigenbaum Alpha|Feigenbaum Delta|Prouhet-Thue-Morse Constant|Fransen-Robinson Constant|Baxter\'s Four-Coloring Constant|Lieb\'s Square Ice Constant|Bernstein\'s Constant|Hafner-Sarnak-McCurley Constant|twin Prime Constant|Brun\'s Constant for Prime Quadruplets'
  }),

  buildPrompt('gk-daily-world-islands', 'Daily Flight', 'Name an island or island nation anywhere in the world', 'e.g., Hawaii, Madagascar, Iceland, Socotra, Tristan da Cunha, Svalbard...', {
    10: 'Hawaii|Australia|Greenland|Iceland|Japan|Great Britain|Britain|Ireland|Madagascar|Cuba|Jamaica|Puerto Rico|Sicily|Bali',
    15: 'Easter Island|Galapagos|Borneo|Tasmania|New Zealand',
    30: 'Sumatra|Java|Honshu|Hokkaido|Kyushu|Shikoku|Taiwan|Sri Lanka|Philippines|Luzon|Mindanao|Maldives|Mauritius|Seychelles|Fiji|Tahiti|Bora Bora|Samoa|Tonga|New Guinea|Papua New Guinea|Cyprus|Crete|Malta|Corsica|Sardinia|Mallorca|Ibiza|Tenerife|Canary Islands|Azores|Bermuda|Bahamas|Barbados|Trinidad|Hispaniola|Manhattan|Long Island|Vancouver Island|Baffin Island|Key West|Martha\'s Vineyard|Nantucket|Majorca|Menorca|Capri',
    60: 'Zanzibar|Socotra|Cape Verde|Reunion|Comoros|Mayotte|Sao Tome|St. Helena|Ascension Island|Falkland Islands|Falklands|South Georgia|Tierra del Fuego|Chiloe|Galapagos Islands|Isabela|Santa Cruz|Maui|Oahu|Kauai|Guam|Saipan|Okinawa|Jeju|Hainan|Sakhalin|Novaya Zemlya|Svalbard|Spitsbergen|Faroe Islands|Shetland|Orkney|Isle of Man|Isle of Wight|Jersey|Guernsey|Gotland|Bornholm|Rhodes|Corfu|Santorini|Mykonos|Lesbos|Skye|Isle of Skye|Hebrides|Madeira|Gran Canaria|Lanzarote|Fuerteventura|Phuket|Koh Samui',
    85: 'Tristan da Cunha|Bouvet Island|Kerguelen|Heard Island|Macquarie Island|Campbell Island|Chatham Islands|Auckland Islands|Stewart Island|Rakiura|Pitcairn Island|Norfolk Island|Lord Howe Island|Christmas Island|Cocos Islands|Palawan|Mindoro|Sulawesi|Halmahera|Ceram|Seram|Timor|Flores|Komodo|Lombok|Nias|Mentawai|Andaman|Nicobar|Lakshadweep|Bahrain|Qeshm|Hormuz|Margarita Island|Cozumel|Roatan|Curacao|Aruba|Bonaire|Dominica|Martinique|Guadeloupe|St. Lucia|Montserrat|Antigua|Barbuda|Nevis|St. Kitts|Anguilla|Tortola|Saint Martin|Sint Maarten',
    100: 'Ellesmere Island|Victoria Island|Banks Island|Devon Island|Axel Heiberg|Prince of Wales Island|Wrangel Island|Severny|Yuzhny|Kotelny|Paramushir|Iturup|Kunashir|Urup|Attu|Adak|Unalaska|Kodiak|St. Lawrence Island|Nunivak|Diomede|Jan Mayen|Bear Island|Bjornoya|Hans Island|Rockall|St. Kilda|Hirta|Foula|Fair Isle|Sark|Alderney|Brecqhou|Pantelleria|Lampedusa|Elba|Ischia|Stromboli|Lipari|Gough Island|Inaccessible Island|Nightingale Island|Henderson Island|Ducie Island|Oeno|Niue|Tokelau|Funafuti|Tarawa'
  }),

  buildPrompt('gk-daily-historical-documents', 'Daily Flight', 'Name a famous historical document, speech, or law code', 'e.g., Magna Carta, Gettysburg Address, Code of Hammurabi, Rosetta Stone...', {
    10: 'Declaration of Independence|Constitution|US Constitution|Bill of Rights|Magna Carta|Gettysburg Address|I Have a Dream|Bible|Quran|Torah',
    15: 'Code of Hammurabi|Rosetta Stone|Emancipation Proclamation|Communist Manifesto|Twelve Tables',
    30: 'Articles of Confederation|Federalist Papers|Common Sense|Mayflower Compact|Treaty of Versailles|Universal Declaration of Human Rights|Geneva Conventions|Treaty of Paris|Monroe Doctrine|Marshall Plan|Fourteen Points|Atlantic Charter|Declaration of the Rights of Man|English Bill of Rights|Petition of Right|Edict of Nantes|Ninety-Five Theses|95 Theses|Dead Sea Scrolls|Epic of Gilgamesh|Art of War|The Prince|Wealth of Nations|Origin of Species|Declaration of Sentiments|Social Contract|Two Treatises of Government|Leviathan',
    60: 'Justinian Code|Corpus Juris Civilis|Napoleonic Code|Code Civil|Siete Partidas|Peace of Westphalia|Treaty of Tordesillas|Treaty of Utrecht|Treaty of Ghent|Treaty of Guadalupe Hidalgo|Treaty of Waitangi|Treaty of Nanking|Treaty of Portsmouth|Balfour Declaration|Sykes-Picot|Camp David Accords|Oslo Accords|Kyoto Protocol|Paris Agreement|Farewell Address|Four Freedoms|Ich bin ein Berliner|Tear Down This Wall|Blood, Toil, Tears and Sweat|We Shall Fight on the Beaches|Ain\'t I a Woman|Letter from Birmingham Jail|The Ballot or the Bullet|Give Me Liberty or Give Me Death|Cross of Gold|Fireside Chats|Truman Doctrine',
    85: 'Cyrus Cylinder|Behistun Inscription|Edicts of Ashoka|Arthashastra|Laws of Manu|Manusmriti|Kebra Nagast|Kouroukan Fouga|Manden Charter|Great Law of Peace|Iroquois Constitution|Statute of Westminster|Act of Supremacy|Test Act|Reform Act|Corn Laws|Navigation Acts|Stamp Act|Sugar Act|Intolerable Acts|Northwest Ordinance|Missouri Compromise|Compromise of 1850|Kansas-Nebraska Act|Homestead Act|Morrill Act|Sherman Antitrust Act|GI Bill|Taft-Hartley Act|Wagner Act|Glass-Steagall|Clayton Antitrust Act|Pendleton Act',
    100: 'Code of Ur-Nammu|Laws of Eshnunna|Lipit-Ishtar|Hittite Laws|Gortyn Code|Draconian Constitution|Lex Hortensia|Lex Aquilia|Senatus Consultum Ultimum|Edict of Milan|Edict of Thessalonica|Donation of Constantine|Golden Bull of 1356|Golden Bull of 1222|Provisions of Oxford|Dictum of Kenilworth|Statute of Rhuddlan|Treaty of Verdun|Treaty of Mersen|Treaty of Ribemont|Concordat of Worms|Unam Sanctam|Inter Caetera|Requerimiento|Laws of Burgos|New Laws of 1542|Pragmatic Sanction of 1713|Lex Salica|Salic Law|Domesday Book|Bayeux Charter|Charter of Liberties|Assize of Clarendon|Constitutions of Clarendon|Edict of Caracalla|Constitutio Antoniniana|Tabula Bantina|Code of Justinian|Institutes of Gaius|Lex Twelve Tables~lex duodecim tabularum|Code of Tang|Tang Code|Great Qing Legal Code|Taiho Code|Yoro Code|Goseibai Shikimoku|Charter Oath|Seventeen-Article Constitution|Edict of Ashoka~rock edicts|Cylinders of Nabonidus|Treaty of Kadesh|Peace of Nicias|Peace of Callias'
  }),

  buildPrompt('gk-daily-anatomy-bones-cells', 'Daily Flight', 'Name a type of blood vessel, cell type, or microbe', 'e.g., Red Blood Cell, Artery, Neuron, Bacteriophage, Archaea, Schwann Cell...', {
    10: 'Artery|Vein|Capillary|Red Blood Cell|White Blood Cell|Platelet|Neuron|Brain Cell|Skin Cell|Muscle Cell|Bacteria|Virus|Fungus',
    15: 'Stem Cell|Sperm|Egg|Ovum|T-Cell|Aorta',
    30: 'B-Cell|Macrophage|Neutrophil|Lymphocyte|Erythrocyte|Leukocyte|Thrombocyte|Bone Cell|Osteocyte|Fat Cell|Adipocyte|Nerve Cell|Glial Cell|Photoreceptor|Rod|Cone|Vena Cava|Pulmonary Artery|Pulmonary Vein|Carotid Artery|Jugular Vein|Femoral Artery|Coronary Artery|Venule|Arteriole|Yeast|Mold|Algae|Protozoa|Amoeba|Paramecium|E. coli|Rod Cell|Cone Cell|Hair Cell|Taste Bud|Sperm Cell|Egg Cell',
    60: 'Osteoblast|Osteoclast|Chondrocyte|Fibroblast|Keratinocyte|Melanocyte|Hepatocyte|Nephron|Podocyte|Pneumocyte|Cardiomyocyte|Myocyte|Schwann Cell|Oligodendrocyte|Astrocyte|Microglia|Ependymal Cell|Basophil|Eosinophil|Monocyte|Natural Killer Cell|NK Cell|Dendritic Cell|Mast Cell|Plasma Cell|Memory Cell|Helper T Cell|Cytotoxic T Cell|Subclavian Artery|Brachial Artery|Radial Artery|Iliac Artery|Renal Artery|Mesenteric Artery|Saphenous Vein|Portal Vein|Hepatic Portal Vein|Archaea|Cyanobacteria|Euglena|Dinoflagellate|Diatom|Ulnar Artery|Tibial Artery|Popliteal Artery|Dorsalis Pedis|Coronary Vein',
    85: 'Bacteriophage|Retrovirus|Lentivirus|Adenovirus|Coronavirus|Prion|Viroid|Plasmodium|Trypanosoma|Giardia|Leishmania|Toxoplasma|Streptococcus|Staphylococcus|Lactobacillus|Rhizobium|Agrobacterium|Mycobacterium|Clostridium|Bacillus|Spirochete|Halophile|Thermophile|Methanogen|Purkinje Cell|Pyramidal Cell|Betz Cell|Basket Cell|Bipolar Cell|Ganglion Cell|Goblet Cell|Parietal Cell|Chief Cell|Paneth Cell|Kupffer Cell|Langerhans Cell|Leydig Cell|Sertoli Cell|Enterocyte|Spermatozoon|Oocyte|Chondroblast|Myoblast',
    100: 'Merkel Cell|Cajal-Retzius Cell|Renshaw Cell|Granule Cell|Golgi Cell|Bergmann Glia|Tanycyte|Pituicyte|Juxtaglomerular Cell|Macula Densa|Mesangial Cell|Clara Cell|Club Cell|Ito Cell|Hepatic Stellate Cell|Kultschitzky Cell|Enterochromaffin Cell|Tuft Cell|M Cell|Microfold Cell|Azygos Vein|Hemiazygos Vein|Circle of Willis|Basilar Artery|Celiac Trunk|Ductus Arteriosus|Foramen Ovale|Vasa Vasorum|Sinusoid|Stellate Cell|Reticulocyte|Megakaryocyte|Erythroblast|Myeloblast|Lymphoblast|Deinococcus radiodurans|Thermus aquaticus|Vibrio cholerae|Treponema pallidum|Chlamydomonas|Volvox|Stentor|Vorticella|Didinium|Spirogyra|Anabaena|Nostoc|Methanococcus|Pyrolobus fumarii|Haloquadratum|Pelagibacter ubique'
  }),

  buildPrompt('gk-daily-wonders-engineering', 'Daily Flight', 'Name a famous bridge, dam, canal, tunnel, or skyscraper', 'e.g., Golden Gate Bridge, Hoover Dam, Empire State Building, Millau Viaduct...', {
    10: 'Golden Gate Bridge|Brooklyn Bridge|London Bridge|Tower Bridge|Empire State Building|Burj Khalifa|Eiffel Tower|Hoover Dam|Panama Canal|Suez Canal',
    15: 'One World Trade Center|Willis Tower|Sears Tower|Chunnel|Channel Tunnel|Three Gorges Dam',
    30: 'CN Tower|Space Needle|Chrysler Building|Taipei 101|Petronas Towers|Shanghai Tower|Tokyo Skytree|The Shard|Flatiron Building|Transamerica Pyramid|Sydney Harbour Bridge|Mackinac Bridge|George Washington Bridge|Verrazzano-Narrows Bridge|Chesapeake Bay Bridge|Forth Bridge|Clifton Suspension Bridge|Ponte Vecchio|Rialto Bridge|Charles Bridge|Aswan Dam|Grand Coulee Dam|Itaipu Dam|Erie Canal|Grand Canal|Kiel Canal|Gotthard Base Tunnel|Seikan Tunnel|John Hancock Tower|Big Ben Tower|Burj Al Arab|Marina Bay Sands Tower|Bay Bridge|Oakland Bay Bridge',
    60: 'Millau Viaduct|Akashi Kaikyo Bridge|Oresund Bridge|Vasco da Gama Bridge|25 de Abril Bridge|Pont du Gard|Aqueduct of Segovia|Bosphorus Bridge|15 July Martyrs Bridge|Golden Horn|Chapel Bridge|Kapellbrucke|Széchenyi Chain Bridge|Stari Most|Khaju Bridge|Si-o-se-pol|Anji Bridge|Zhaozhou Bridge|Danyang-Kunshan Grand Bridge|Hong Kong-Zhuhai-Macau Bridge|Lake Pontchartrain Causeway|Confederation Bridge|Bixby Creek Bridge|Sunshine Skyway|New River Gorge Bridge|Royal Gorge Bridge|Glen Canyon Dam|Oroville Dam|Kariba Dam|Tarbela Dam|Manchester Ship Canal|Corinth Canal|Welland Canal|Tacoma Narrows Bridge|Ambassador Bridge|Peace Bridge|Forth Road Bridge|Humber Bridge',
    85: 'Merdeka 118|Ping An Finance Center|Lotte World Tower|Abraj Al Bait|Lakhta Center|432 Park Avenue|Central Park Tower|30 Hudson Yards|John Hancock Center|Marina Bay Sands|Commerzbank Tower|Torre Agbar|Torre Glories|Turning Torso|30 St Mary Axe|Gherkin|Lloyd\'s Building|Bank of China Tower|Two IFC|CCTV Headquarters|Torre Mayor|Gran Torre Santiago|Q1|Eureka Tower|Kingdom Centre|Al Faisaliyah|Iron Bridge|Coalbrookdale|Pontcysyllte Aqueduct|Falkirk Wheel|Maeslantkering|Oosterscheldekering|Delta Works|MOSE|Thames Barrier|Kansai Airport Bridge|Hangzhou Bay Bridge|Jiaozhou Bay Bridge|Donghai Bridge',
    100: 'Beipanjiang Bridge|Duge Bridge|Sidu River Bridge|Baluarte Bridge|Viaduc de Garabit|Firth of Tay|Quebec Bridge|Storebaelt|Great Belt Bridge|Tsing Ma Bridge|Stonecutters Bridge|Russky Bridge|Zolotoy Bridge|Ponte Morandi|Ponte Sant\'Angelo|Ponte Fabricio|Alcantara Bridge|Trajan\'s Bridge|Nurek Dam|Rogun Dam|Sayano-Shushenskaya|Inguri Dam|Vajont Dam|Contra Dam|Grande Dixence|Luzzone|Laerdal Tunnel|Eisenhower Tunnel|Mont Blanc Tunnel|Frejus Tunnel|Jinping-I Dam|Baihetan Dam|Xiluodu Dam|Wudongde Dam|Guri Dam|Tucurui Dam|Krasnoyarsk Dam|Hoover Arch|Sutong Bridge|Xihoumen Bridge|Runyang Bridge|Hardanger Bridge|Lysefjord Bridge|Rion-Antirion Bridge|Chaotianmen Bridge|Lupu Bridge|Wuhan Yangtze River Bridge|Kintai Bridge|Togetsukyo|Shinkyo Bridge|Megane Bridge|Ponte dei Sospiri|Bridge of Sighs|Ponte Milvio|Pons Fabricius|Pont Neuf'
  }),

  buildPrompt('gk-daily-world-cuisines-origins', 'Daily Flight', 'Name a famous traditional dish and/or culinary staple from around the world', 'e.g., Pizza, Sushi, Tacos, Paella, Pho, Rendang, Khachapuri, Injera...', {
    10: 'Pizza|Pasta|Sushi|Tacos|Burger|Hamburger|Hot Dog|Ice Cream|Bread|Cheese|Rice|Curry|Ramen|Dumplings|Pancakes',
    15: 'Paella|Pho|Pad Thai|Croissant|Biryani',
    30: 'Spaghetti|Lasagna|Risotto|Gelato|Tiramisu|Burrito|Enchilada|Quesadilla|Guacamole|Ceviche|Empanada|Tamale|Sashimi|Tempura|Udon|Miso Soup|Kimchi|Bibimbap|Bulgogi|Dim Sum|Peking Duck|Kung Pao Chicken|Spring Roll|Banh Mi|Tom Yum|Satay|Samosa|Naan|Butter Chicken|Tikka Masala|Falafel|Hummus|Shawarma|Kebab|Baklava|Gyro|Moussaka|Schnitzel|Pretzel|Bratwurst|Fondue|Poutine|Fish and Chips|Gumbo|Jambalaya|Waffles|Crepes|Churros|Nachos|Peking Noodles~chow mein|Fried Rice',
    60: 'Khachapuri|Khinkali|Borscht|Pierogi|Pelmeni|Goulash|Stroganoff|Beef Stroganoff|Couscous|Tagine|Tajine|Jollof Rice|Injera|Doro Wat|Bobotie|Bunny Chow|Fufu|Egusi|Suya|Feijoada|Churrasco|Asado|Arepas|Pupusa|Mofongo|Ropa Vieja|Mole|Mole Poblano|Cochinita Pibil|Pozole|Chiles en Nogada|Lomo Saltado|Pabellon Criollo|Rendang|Nasi Goreng|Gado-Gado|Laksa|Hainanese Chicken Rice|Adobo|Sinigang|Lechon|Okonomiyaki|Takoyaki|Katsudon|Tonkatsu|Shabu-Shabu|Khao Soi|Som Tum|Larb|Massaman Curry|Dosa|Idli|Vindaloo|Rogan Josh|Tandoori Chicken|Baguette|Brioche|Macaron',
    85: 'Bouillabaisse|Cassoulet|Coq au Vin|Boeuf Bourguignon|Ratatouille|Quiche Lorraine|Pot-au-Feu|Galette|Confit de Canard|Osso Buco|Cacio e Pepe|Carbonara|Arancini|Ribollita|Panzanella|Vitello Tonnato|Bistecca alla Fiorentina|Tortilla Espanola|Gazpacho|Fabada Asturiana|Pulpo a la Gallega|Bacalhau|Pastel de Nata|Francesinha|Smorrebrod|Gravlax|Lutefisk|Kottbullar|Surstromming|Haggis|Cullen Skink|Colcannon|Boxty|Coddle|Welsh Rarebit|Sauerbraten|Spätzle|Maultaschen|Currywurst|Rosti|Raclette|Tartiflette|Waterzooi|Moules-Frites|Bigos|Zurek|Sarmale|Mici|Banitsa|Burek|Cevapi|Pide|Lahmacun|Iskender Kebab|Dolma|Spanakopita|Souvlaki|Tzatziki',
    100: 'Plov|Beshbarmak|Manti|Lagman|Shashlik|Samsa|Koshari|Ful Medames|Molokhia|Mansaf|Maqluba|Musakhan|Kibbeh|Tabbouleh|Fattoush|Shakshuka|Bastilla|Pastilla|Harira|Mechoui|Thieboudienne|Yassa|Mafe|Ndole|Attieke|Kelewele|Waakye|Banku|Ugali|Nyama Choma|Matoke|Chapati|Mandazi|Chamuça|Piri-Piri|Curanto|Pachamanca|Cuy|Humita|Anticucho|Causa Rellena|Aji de Gallina|Seco de Chivo|Fanesca|Bandeja Paisa|Sancocho|Ajiaco|Casado|Gallo Pinto|Vigoron|Mohinga|Khao Niaw|Amok|Fish Amok|Ema Datshi|Momos|Thukpa|Dal Bhat|Kati Roll|Haleem|Nihari'
  }),

  buildPrompt('gk-daily-world-ecosystems-rivers', 'Daily Flight', 'Name an ancient or modern world wonder, temple, or palace', 'e.g., Taj Mahal, Angkor Wat, Alhambra, Potala Palace, Borobudur, Neuschwanstein...', {
    10: 'Taj Mahal|Great Pyramid|Pyramids of Giza|Colosseum|Parthenon|Eiffel Tower|Buckingham Palace|White House|Great Wall|Forbidden City',
    15: 'Angkor Wat|Petra|Machu Picchu|Versailles|Alhambra',
    30: 'Sagrada Familia|Hagia Sophia|Notre Dame|St. Peter\'s Basilica|Pantheon|Blue Mosque|Topkapi Palace|Neuschwanstein|Windsor Castle|Kensington Palace|Tower of London|Schönbrunn Palace|Winter Palace|Hermitage|Kremlin|Potala Palace|Summer Palace|Temple of Heaven|Borobudur|Prambanan|Shwedagon Pagoda|Golden Temple|Harmandir Sahib|Meenakshi Temple|Kinkaku-ji|Senso-ji|Chichen Itza|Teotihuacan|Tikal|Abu Simbel|Karnak|Luxor Temple|Acropolis|Sydney Opera House|Statue of Liberty|Burj Khalifa|Empire State Building',
    60: 'Temple of Artemis|Statue of Zeus|Colossus of Rhodes|Hanging Gardens|Mausoleum at Halicarnassus|Lighthouse of Alexandria|Pharos of Alexandria|Persepolis|Ziggurat of Ur|Palace of Knossos|Mycenae|Delphi|Temple of Apollo|Ephesus|Baalbek|Palmyra|Hatra|Ctesiphon|Takht-e Jamshid|Golestan Palace|Nasir al-Mulk|Shah Mosque|Imam Mosque|Registan|Ulugh Beg Madrasah|Bibi-Khanym|Bagan|Ananda Temple|Wat Arun|Wat Pho|Grand Palace Bangkok|Gyeongbokgung|Changdeokgung|Bulguksa|Todai-ji|Horyu-ji|Byodo-in|Itsukushima|Fushimi Inari|Himeji Castle|Prague Castle|Blenheim Palace|Alhambra Palace|Alcazar|Hampton Court Palace|Doges Palace|Doge\'s Palace|Chambord',
    85: 'Ellora Caves|Kailasa Temple|Ajanta Caves|Khajuraho|Konark Sun Temple|Brihadisvara Temple|Meenakshi Amman|Hawa Mahal|Amber Fort|Mehrangarh|Mysore Palace|City Palace Udaipur|Sanchi Stupa|Nalanda|Mohenjo-daro|Sigiriya|Polonnaruwa|Anuradhapura|Jetavanaramaya|Paro Taktsang|Tiger\'s Nest|Punakha Dzong|Swayambhunath|Boudhanath|Pashupatinath|Banteay Srei|Bayon|Ta Prohm|Preah Vihear|Sukhothai|Ayutthaya|My Son|Hue Imperial City|Chateau de Chambord|Mont Saint-Michel|Chenonceau|Fontainebleau|Caserta|Royal Palace of Caserta|Escorial|El Escorial|Alcazar of Seville|Pena Palace|Sanssouci|Hofburg|Belvedere Palace|Peterhof|Catherine Palace',
    100: 'Gobleki Tepe|Karahan Tepe|Catalhoyuk|Newgrange|Knowth|Dowth|Maeshowe|Skara Brae|Chavin de Huantar|Caral|Chan Chan|Sacsayhuaman|Ollantaytambo|Kuelap|Tiwanaku|Puma Punku|Nan Madol|Lalibela|Bete Giyorgis|Fasil Ghebbi|Yeha|Sankore|Great Mosque of Djenne|Larabanga|Kano City Walls|Benin Moat|Sungbo\'s Eredo|Nisa|Merv|Dura-Europos|Samarra|Al-Ukhaidir|Qusayr Amra|Krak des Chevaliers|Marqab|Alamut|Bam|Arg-e Bam|Rani ki Vav|Modhera Sun Temple|Martand Sun Temple|Hampi Vittala|Pattadakal|Badami|Aihole|Mahabalipuram|Shore Temple|Lingaraja Temple|Jagannath Temple|Dilwara Temples|Ranakpur|Somanathapura|Belur|Halebidu|Shravanabelagola|Nalanda Mahavihara|Vikramashila|Taxila|Takht-i-Bahi|Mohenjo-daro Citadel'
  }),

  // ==================== NEW DAILY FLIGHT QUESTIONS (6) ====================
  buildPrompt('gk-daily-national-parks', 'Daily Flight', 'Name a famous national park or protected natural reserve', 'e.g., Yellowstone, Yosemite, Serengeti, Banff, Kruger, Torres del Paine...', {
    10: 'Yellowstone|Yosemite|Grand Canyon|Everglades|Rocky Mountain|Great Smoky Mountains|Zion|Banff|Serengeti|Kruger',
    15: 'Glacier National Park|Acadia|Joshua Tree|Redwood|Sequoia',
    30: 'Grand Teton|Bryce Canyon|Arches|Canyonlands|Olympic|Mount Rainier|Crater Lake|Death Valley|Denali|Badlands|Shenandoah|Mammoth Cave|Carlsbad Caverns|Saguaro|Petrified Forest|Mesa Verde|Hot Springs|Jasper|Yoho|Waterton Lakes|Galapagos|Iguazu|Machu Picchu Sanctuary|Lake District|Snowdonia|Peak District|Black Forest|Swiss National Park|Uluru-Kata Tjuta|Kakadu|Fiordland|Tongariro|Aoraki Mount Cook',
    60: 'Torres del Paine|Los Glaciares|Tierra del Fuego|Manuel Antonio|Corcovado|Tortuguero|Tikal National Park|Chapada Diamantina|Lençóis Maranhenses|Masai Mara|Amboseli|Tsavo|Ngorongoro|Etosha|Chobe|Okavango|Virunga|Bwindi|Volcanoes National Park|Simien Mountains|Jim Corbett|Kaziranga|Ranthambore|Sundarbans|Kanha|Bandhavgarh|Gir Forest|Yala|Chitwan|Khao Sok|Komodo National Park|Taman Negara|Kinabalu|Bako|Jiuzhaigou|Zhangjiajie|Guilin|Fuji-Hakone-Izu|Yakushima|Nikko|Seoraksan',
    85: 'Plitvice Lakes|Krka|Durmitor|Triglav|Tatra|Bialowieza|Picos de Europa|Ordesa|Donana|Timanfaya|Teide|Camargue|Vanoise|Mercantour|Gran Paradiso|Cinque Terre|Stelvio|Dolomiti Bellunesi|Berchtesgaden|Bavarian Forest|Saxon Switzerland|Jostedalsbreen|Jotunheimen|Hardangervidda|Abisko|Sarek|Vatnajokull|Thingvellir|Snaefellsjokull|Cairngorms|Loch Lomond|Killarney|Connemara|Peneda-Geres|Gros Morne|Gaspésie|Algonquin|Nahanni|Kluane|Auyuittuq',
    100: 'Gates of the Arctic|Katmai|Wrangell-St. Elias|Kenai Fjords|Kobuk Valley|Lake Clark|Voyageurs|Isle Royale|Dry Tortugas|Biscayne|Congaree|Cuyahoga Valley|Indiana Dunes|New River Gorge|Channel Islands|Lassen Volcanic|Pinnacles|Great Basin|Capitol Reef|Guadalupe Mountains|Big Bend|North Cascades|Black Canyon of the Gunnison|Great Sand Dunes|Theodore Roosevelt|Wind Cave|Wadi Rum|Dana Biosphere|Socotra|Madidi|Manu|Yasuni|Canaima|Roraima|Salonga|Garamba|Odzala|Nyungwe|Bale Mountains|Gobi Gurvansaikhan|Altai Tavan Bogd'
  }),

  buildPrompt('gk-daily-medical-science', 'Daily Flight', 'Name a medical condition, diagnostic tool, or healthcare term', 'e.g., MRI, Stethoscope, Asthma, Diabetes, Electrocardiogram, Spirometer...', {
    10: 'Fever|Cold|Flu|Influenza|Asthma|Allergy|Diabetes|Cancer|Broken Bone|Fracture|Bandage|Medicine|Vaccine|X-Ray|Stethoscope|Thermometer',
    15: 'MRI|CT Scan|Ultrasound|Blood Pressure|Antibiotic',
    30: 'Pneumonia|Bronchitis|Migraine|Concussion|Arthritis|Osteoporosis|Anemia|Hypertension|High Blood Pressure|Heart Attack|Stroke|Seizure|Epilepsy|Autism|ADHD|Dyslexia|Insomnia|Chickenpox|Measles|Mumps|Polio|Tetanus|Malaria|Tuberculosis|Cholera|COVID-19|Syringe|Scalpel|Wheelchair|Crutches|Cast|IV|Intravenous|Defibrillator|AED|EKG|ECG|Electrocardiogram|Anesthesia|Biopsy|Blood Test',
    60: 'Appendicitis|Tonsillitis|Meningitis|Hepatitis|Cirrhosis|Psoriasis|Eczema|Cataract|Glaucoma|Astigmatism|Myopia|Hyperopia|Tinnitus|Vertigo|Scoliosis|Hernia|Ulcer|Celiac Disease|Crohn\'s Disease|IBS|Parkinson\'s|Alzheimer\'s|Multiple Sclerosis|Lupus|Rheumatoid Arthritis|Hypothyroidism|Hyperthyroidism|Gout|Kidney Stone|Gallstone|Pacemaker|Ventilator|Dialysis|Chemotherapy|Radiation Therapy|Immunotherapy|Sphygmomanometer|Otoscope|Ophthalmoscope|Endoscope|Colonoscopy|Mammogram',
    85: 'Electroencephalogram|EEG|Electromyography|EMG|PET Scan|Positron Emission Tomography|Angiogram|Angiography|Echocardiogram|Spirometer|Pulse Oximeter|Peak Flow Meter|Reflex Hammer|Laryngoscope|Speculum|Trocar|Cannula|Catheter|Stent|Bypass|Angioplasty|Tracheotomy|Laparoscopy|Appendectomy|Tonsillectomy|Cholecystectomy|Craniotomy|Sepsis|Anaphylaxis|Thrombosis|Embolism|Aneurysm|Ischemia|Necrosis|Edema|Cyanosis|Jaundice|Tachycardia|Bradycardia|Arrhythmia',
    100: 'Pheochromocytoma|Myasthenia Gravis|Guillain-Barre|Amyotrophic Lateral Sclerosis|ALS|Huntington\'s Disease|Tay-Sachs|Phenylketonuria|PKU|Marfan Syndrome|Ehlers-Danlos|Hemochromatosis|Wilson\'s Disease|Porphyria|Addison\'s Disease|Cushing\'s Syndrome|Graves\' Disease|Hashimoto\'s|Sjogren\'s Syndrome|Scleroderma|Polycythemia Vera|Thalassemia|Sickle Cell|Hemophilia|Von Willebrand|Aphasia|Apraxia|Ataxia|Dysarthria|Nystagmus|Papilledema|Auscultation|Percussion|Palpation|Tomography|Fluoroscopy|Bronchoscopy|Arthroscopy'
  }),

  buildPrompt('gk-daily-world-mythical-creatures', 'Daily Flight', 'Name a legendary creature or monster from world folklore', 'e.g., Dragon, Phoenix, Griffin, Kraken, Kitsune, Chimera, Wendigo...', {
    10: 'Dragon|Unicorn|Phoenix|Mermaid|Vampire|Werewolf|Ghost|Zombie|Giant|Troll|Goblin|Elf|Fairy|Bigfoot|Loch Ness Monster',
    15: 'Griffin|Gryphon|Centaur|Minotaur|Kraken',
    30: 'Pegasus|Cyclops|Medusa|Gorgon|Sphinx|Hydra|Cerberus|Siren|Harpy|Yeti|Sasquatch|Chupacabra|Banshee|Leprechaun|Gnome|Dwarf|Ogre|Gargoyle|Golem|Genie|Djinn|Mummy|Banshee|Grim Reaper|Nymph|Satyr|Faun|Sea Serpent|Leviathan|Nessie|Abominable Snowman|Mothman|Jersey Devil',
    60: 'Chimera|Manticore|Basilisk|Cockatrice|Wyvern|Drake|Peryton|Hippogriff|Pegasus|Roc|Thunderbird|Jackalope|Pooka|Puca|Kelpie|Selkie|Nuckelavee|Dullahan|Redcap|Brownie|Boggart|Pixie|Sprite|Dryad|Naiad|Oread|Valkyrie|Draugr|Fenrir|Jormungandr|Sleipnir|Nidhogg|Ratatoskr|Tengu|Kitsune|Kappa|Tanuki|Oni|Yokai|Jorogumo|Baku|Kirin|Qilin|Long~chinese dragon',
    85: 'Wendigo|Skinwalker|Anansi|Asanbosam|Adze|Impundulu|Tokoloshe|Mokele-mbembe|Groote Slang|Ammit|Bennu|Serpopard|Lamassu|Shedu|Simurgh|Huma|Peri|Ghouls|Ghoul|Ifrit|Marid|Nasnas|Baba Yaga|Domovoi|Leshy|Rusalka|Vodyanoy|Kikimora|Sirin|Alkonost|Firebird|Zhar-Ptitsa|Indrik|Strzyga|Upir|Bunyip|Yowie|Taniwha|Menehune|Encantado|Mapinguari|Cadejo|La Llorona|El Silbon|Ahuizotl|Cipactli',
    100: 'Camazotz|Nagual|Ciguapa|Sihuanaba|Tlacatecolotl|Piasa|Uktena|Mishipeshu|Underwater Panther|Qalupalik|Amaru|Pichucuate|Chonchon|Trauco|Caleuche|Nhang|Vetal|Rakshasa|Yaksha|Naga|Garuda|Kinnara|Gandharva|Makara|Yali|Sharabha|Pixiu|Bixie|Xiezhi|Taotie|Hundun|Peng|Fenghuang|Jin Chan|Jiangshi|Nuwa|Gumiho|Haetae|Dokkebi|Bulgasari|Yamata no Orochi|Nue|Ushi-oni|Gashadokuro|Amabie|Noppera-bo|Tarasque|Peluda|Questing Beast|Bonnacon|Yale|Catoblepas|Monocerus'
  }),

  buildPrompt('gk-daily-spices-herbs', 'Daily Flight', 'Name a culinary spice, herb, or aromatic seasoning', 'e.g., Cinnamon, Turmeric, Saffron, Cardamom, Star Anise, Sumac, Galangal...', {
    10: 'Salt|Pepper|Black Pepper|Sugar|Garlic|Onion|Cinnamon|Basil|Oregano|Mint|Ginger|Vanilla|Chili|Paprika|Parsley',
    15: 'Turmeric|Saffron|Rosemary|Thyme|Cumin',
    30: 'Cilantro|Coriander|Nutmeg|Clove|Cloves|Bay Leaf|Chives|Dill|Sage|Tarragon|Marjoram|Cayenne|Red Pepper|White Pepper|Allspice|Mustard|Mustard Seed|Fennel|Anise|Star Anise|Cardamom|Curry Powder|Garam Masala|Sesame|Poppy Seed|Horseradish|Wasabi|Peppermint|Spearmint|Lemongrass|Curry Leaf|Tamarind|Chili Powder|Smoked Paprika|Garlic Powder',
    60: 'Caraway|Celery Seed|Fenugreek|Sumac|Za\'atar|Sichuan Peppercorn|Pink Peppercorn|Green Peppercorn|Juniper Berry|Mace|Lavender|Lemon Balm|Verbena|Borage|Sorrel|Chervil|Savory|Summer Savory|Winter Savory|Epazote|Achiote|Annatto|Chipotle|Ancho|Pasilla|Cayenne Pepper|Aleppo Pepper|Urfa Biber|Gochugaru|Shichimi Togarashi|Ras el Hanout|Berbere|Dukkah|Five-Spice|Chinese Five-Spice|Herbes de Provence|Bouquet Garni|Caper|Capers|Vanilla Bean',
    85: 'Asafoetida|Hing|Galangal|Greater Galangal|Lesser Galangal|Kaffir Lime Leaf|Makrut Lime|Pandan|Turmeric Leaf|Black Cardamom|Nigella|Kalonji|Black Cumin|Ajwain|Carom Seed|Amchur|Mango Powder|Kokum|Mahleb|Mastic|Tonka Bean|Grains of Paradise|Melegueta Pepper|Long Pepper|Cubeb|Alligator Pepper|Sansho|Perilla|Shiso|Culatro~culantro|Recao|Huacatay|Hoja Santa|Lovage|Hyssop|Rue|Angelica',
    100: 'Grains of Selim|Uda|Kani Pepper|Tasmanian Pepperberry|Mountain Pepper|Lemon Myrtle|Anise Myrtle|Wattleseed|Bush Tomato|Akudjura|Finger Lime Zest|Uzazi|Ehuru|Calabash Nutmeg|Korarima|Ethiopian Cardamom|Voatsiperifery|Madagascar Wild Pepper|Timut Pepper|Andaliman|Sichuan Sansho|Calamus|Sweet Flag|Woodruff|Sweet Woodruff|Costmary|Cicely|Sweet Cicely|Sassafras File|File Powder|Pippali|Kabab Chini|Guggul|Myrrh|Frankincense|Spikenard'
  }),

  buildPrompt('gk-daily-board-card-games', 'Daily Flight', 'Name a classic board game, card game, or traditional tabletop game', 'e.g., Chess, Checkers, Go, Backgammon, Mahjong, Mancala, Shogi, Senet...', {
    10: 'Chess|Checkers|Monopoly|Scrabble|Uno|Poker|Blackjack|Solitaire|Go Fish|Tic-Tac-Toe|Connect Four|Jenga|Clue|Risk|Battleship',
    15: 'Backgammon|Mahjong|Mancala|Dominos|Dominoes|Go',
    30: 'Scrabble|Yahtzee|Trivial Pursuit|Pictionary|Charades|Twister|Sorry|Trouble|The Game of Life|Life|Candyland|Chutes and Ladders|Snakes and Ladders|Hungry Hungry Hippos|Operation|Boggle|Scattergories|Rummy|Gin Rummy|Hearts|Spades|Bridge|Old Maid|Crazy Eights|War|Cribbage|Euchre|Pinochle|Texas Hold\'em|Catan|Settlers of Catan|Ticket to Ride|Pandemic|Carcassonne',
    60: 'Shogi|Xiangqi|Chinese Chess|Janggi|Makruk|Othello|Reversi|Chinese Checkers|Parcheesi|Pachisi|Ludo|Nine Men\'s Morris|Three Men\'s Morris|Fox and Geese|Tablut|Hnefatafl|Draughts|International Draughts|Carrom|Crokinole|Klask|Azul|Splendor|Wingspan|7 Wonders|Codenames|Dixit|Dominion|Terraforming Mars|Agricola|Puerto Rico|Power Grid|Scythe|Gloomhaven|Twilight Imperium|Risk Legacy|Canasta|Baccarat|Whist|Skat|Doppelkopf|Tarot',
    85: 'Senet|Mehen|Royal Game of Ur|Chaturanga|Shatranj|Tamerlane Chess|Courier Chess|Sittuyin|Oware|Bao|Omweso|Kalah|Sungka|Congkak|Dakoh|Pallanguzhi|Ashta Chamma|Chaupar|Moksha Patam|Alquerque|Fanorona|Bagh-Chal|Puluc|Patolli|Nard|Yut Nori|Sugoroku|Hanafuda|Koi-Koi|Karuta|Pai Gow|Tien Gow|Big Two|Dou Dizhu|Briscola|Scopa|Tressette|Mus|Truco|Belote|Piquet|Ombre',
    100: 'Konane|Mu Torere|Awithlaknannai|Picaria|Rimau-rimau|Komikan|Adugo|Daldos|Sahkku|Sáhkku|Wari|Awale|Gasha|Toguz Korgool|Togyzqumalaq|Mangala|Halatafl|Ard Ri|Brandubh|Tawlbwrdd|Alea Evangelii|Latrunculi|Ludus Latrunculorum|Duodecim Scripta|Tabula|Rithmomachia|Philosopher\'s Game|Hex|Havannah|TwixT|Y|Tak|Onitama|Santorini|Hive|Go-Moku|Gomoku|Renju|Connect6|Pente|Arimaa|Bughouse'
  }),

  buildPrompt('gk-daily-world-seas-waterfalls', 'Daily Flight', 'Name a famous waterfall, canyon, glacier, or geyser', 'e.g., Niagara Falls, Victoria Falls, Angel Falls, Grand Canyon, Old Faithful, Perito Moreno...', {
    10: 'Niagara Falls|Victoria Falls|Angel Falls|Grand Canyon|Old Faithful|Yellowstone|Yosemite Falls|Glacier Bay|Mendenhall Glacier',
    15: 'Iguazu Falls|Bridalveil Fall|Bryce Canyon|Zion Canyon|Antelope Canyon',
    30: 'Multnomah Falls|Havasu Falls|Snoqualmie Falls|Shoshone Falls|Cumberland Falls|Burney Falls|Vernal Fall|Nevada Fall|Ribbon Fall|Kaieteur Falls|Tugela Falls|Gullfoss|Skogafoss|Seljalandsfoss|Dettifoss|Rhine Falls|Giessbach|Crimml|Krimml|Waimea Canyon|Kings Canyon|Palo Duro Canyon|Black Canyon|Copper Canyon|Columbia Icefield|Athabasca Glacier|Hubbard Glacier|Perito Moreno|Vatnajokull|Aletsch Glacier|Strokkur|Steamboat Geyser',
    60: 'Jog Falls|Dudhsagar Falls|Athirappilly|Nohkalikai|Chitrakote|Ban Gioc|Detian Falls|Huangguoshu|Hukou Waterfall|Nachi Falls|Kegon Falls|Shiraito Falls|Sutherland Falls|Huka Falls|Murchison Falls|Blue Nile Falls|Tis Issat|Kalandula Falls|Augrabies Falls|Boyoma Falls|Livingstone Falls|Inga Falls|Gocta Waterfall|Yumbilla|Salto del Laja|Tejo|Paulo Afonso|Caracol Falls|Gorge du Verdon|Tara River Canyon|Todra Gorge|Dades Gorge|Blyde River Canyon|Fish River Canyon|Colca Canyon|Cotahuasi Canyon|Kali Gandaki|Tiger Leaping Gorge|Three Gorges|Taroko Gorge',
    85: 'Vinnufossen|Balaifossen|Strupenfossen|Ramnefjellsfossen|Mongefossen|Langfoss|Voringsfossen|Kjosfossen|Kjelfossen|Mardalsfossen|Takkakaw Falls|Helmcken Falls|Montmorency Falls|Virginia Falls|Kakabeka Falls|Churchill Falls|Vettisfossen|Staubbach Falls|Trummelbach Falls|Reichenbach Falls|Plitvice Waterfalls|Skradinski Buk|Kravica|Duden Waterfalls|Manavgat|Skilak Glacier|Matanuska Glacier|Exit Glacier|Margerie Glacier|Franz Josef Glacier|Fox Glacier|Tasman Glacier|Baltoro Glacier|Siachen Glacier|Biafo Glacier|Gangotri Glacier|Khumbu Icefall|Mer de Glace|Pasterze Glacier|Jostedalsbreen|Nigardsbreen',
    100: 'Lambert Glacier|Beardmore Glacier|Pine Island Glacier|Thwaites Glacier|Jakobshavn Glacier|Petermann Glacier|Malaspina Glacier|Bering Glacier|Bagley Icefield|Bruggen Glacier|Upsala Glacier|Viedma Glacier|Grey Glacier|San Rafael Glacier|Fedchenko Glacier|Inylchek Glacier|Batura Glacier|Hispar Glacier|Olo\'upena Falls|Pu\'uka\'oku Falls|Waihilau Falls|Tres Hermanas|Three Sisters Falls|James Bruce Falls|Browne Falls|Vei\'etapu|Rere Rock Slide|Fly Geyser|Castle Geyser|Grand Geyser|Riverside Geyser|Pohutu Geyser|El Tatio|Geysir|Haukadalur|Waimangu|Champagne Pool|Grand Prismatic Spring'
  })
];

function getGKDailyDiveForDate(localDate, isToday = false) {
  const y = localDate.getFullYear();
  const m = localDate.getMonth();
  const d = localDate.getDate();
  const dateKey = getLocalDateKey(localDate);
  const dayIndex = Math.floor(Date.UTC(y, m, d) / 86400000);
  const flightNumber = 1 + Math.max(0, dayIndex - DAILY_EPOCH_DAY);
  const dateLabel = new Date(y, m, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const allIds = GK_DAILY_PROMPTS.map(p => p.id);
  const extraIds = GK_PROMPTS.map(p => p.id);
  const combinedPool = [...allIds, ...extraIds];
  const daysPerCycle = Math.max(1, Math.floor(combinedPool.length / 7));
  const relativeDay = dayIndex - DAILY_EPOCH_DAY;
  const cycleIdx = Math.floor(relativeDay / daysPerCycle);
  const slotIdx = ((relativeDay % daysPerCycle) + daysPerCycle) % daysPerCycle;
  const shuffled = deterministicShuffle(combinedPool, `worldion-daily-pool-${cycleIdx}`);
  const promptIds = shuffled.slice(slotIdx * 7, slotIdx * 7 + 7);

  return {
    id: `gk-daily-${dateKey}`,
    dateKey,
    number: flightNumber,
    dateLabel,
    title: isToday ? 'Today\'s Daily Flight' : `Flight #${flightNumber}`,
    promptIds
  };
}

function getGKDailyArchive(days = 7, now = new Date()) {
  const list = [];
  for (let offset = 0; offset < days; offset++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    list.push(getGKDailyDiveForDate(dt, offset === 0));
  }
  return list;
}

const GK_PACKS = [
  {
    id: 'gk-grades-1-4',
    group: 'Grade Level',
    title: 'Grades 1–4 · Primary Explorer',
    subtitle: 'Planets, continents, shapes, weather, animals, birds, jobs, tools, fruits & sports',
    icon: 'sparkle',
    gradient: 'from-sky-500/25 to-emerald-600/25 border-sky-400/35',
    promptIds: [
      'gk-solar-system', 'gk-continents-oceans', 'gk-shapes-geometry', 'gk-weather-clouds',
      'gk-animals-ocean-land', 'gk-fruits-veggies', 'gk-human-body-basic', 'gk-colors-gems',
      'gk-us-states-regions', 'gk-sports-olympics', 'gk-birds-insects', 'gk-animals-breeds-babies',
      'gk-jobs-careers', 'gk-tools-machines'
    ]
  },
  {
    id: 'gk-grades-5-8',
    group: 'Grade Level',
    title: 'Grades 5–8 · Middle School',
    subtitle: 'World wonders, capitals, elements, ancient empires, explorers, oceans, books & myths',
    icon: 'globe',
    gradient: 'from-amber-500/25 to-orange-600/25 border-amber-400/35',
    promptIds: [
      'gk-world-wonders', 'gk-world-capitals', 'gk-periodic-elements', 'gk-ancient-civilizations',
      'gk-human-organs-systems', 'gk-inventions-inventors', 'gk-classic-books', 'gk-mythology',
      'gk-rivers-waterways', 'gk-ecosystems-biomes', 'gk-volcanoes-rocks', 'gk-animals-collective',
      'gk-deserts-forests', 'gk-explorers-navigators', 'gk-ocean-creatures-zones',
      'gk-architecture-styles', 'gk-earth-atmosphere-layers', 'gk-world-ports-cities'
    ]
  },
  {
    id: 'gk-grades-9-12',
    group: 'Grade Level',
    title: 'Grades 9–12 · High School Honors',
    subtitle: 'Physics, chemistry, genetics, calculus, CS, psychology, law, history & philosophy',
    icon: 'clock',
    gradient: 'from-fuchsia-600/25 to-indigo-600/25 border-fuchsia-400/35',
    promptIds: [
      'gk-physics-laws', 'gk-chemistry-terms', 'gk-cell-genetics', 'gk-math-calculus',
      'gk-world-history', 'gk-philosophy-art', 'gk-gov-econ', 'gk-astronomy-space',
      'gk-anatomy-diseases-med', 'gk-scientists-nobel', 'gk-literary-devices',
      'gk-computer-science', 'gk-psychology-terms', 'gk-constitutions-rights',
      'gk-world-religions-traditions', 'gk-ecology-botany'
    ]
  },
  {
    id: 'gk-science-math',
    group: 'Subject',
    title: 'STEM · Science & Math',
    subtitle: 'Elements, physics, biology, CS, earth layers, tools, dinosaurs, astronomy & calculus',
    icon: 'wave',
    gradient: 'from-cyan-500/25 to-teal-600/25 border-cyan-400/35',
    promptIds: [
      'gk-solar-system', 'gk-shapes-geometry', 'gk-periodic-elements', 'gk-human-organs-systems',
      'gk-inventions-inventors', 'gk-physics-laws', 'gk-chemistry-terms', 'gk-cell-genetics',
      'gk-math-calculus', 'gk-astronomy-space', 'gk-dinosaurs-fossils', 'gk-scientists-nobel',
      'gk-anatomy-diseases-med', 'gk-volcanoes-rocks', 'gk-birds-insects', 'gk-tools-machines',
      'gk-ocean-creatures-zones', 'gk-earth-atmosphere-layers', 'gk-computer-science', 'gk-ecology-botany'
    ]
  },
  {
    id: 'gk-world-wonders-pack',
    group: 'Subject',
    title: 'World Wonders & Geography',
    subtitle: 'Seven Wonders, capitals, countries, port cities, deserts, rivers, flags & currencies',
    icon: 'globe',
    gradient: 'from-emerald-500/25 to-sky-600/25 border-emerald-400/35',
    promptIds: [
      'gk-continents-oceans', 'gk-world-wonders', 'gk-world-capitals', 'gk-us-states-regions',
      'gk-rivers-waterways', 'gk-ecosystems-biomes', 'gk-countries-all', 'gk-languages-scripts',
      'gk-mountain-ranges', 'gk-festivals-holidays', 'gk-world-flags-symbols', 'gk-currencies-world',
      'gk-deserts-forests', 'gk-world-ports-cities'
    ]
  },
  {
    id: 'gk-humanities-arts',
    group: 'Subject',
    title: 'History, Literature & Arts',
    subtitle: 'Civilizations, leaders, explorers, law, religions, psychology, books, architecture & art',
    icon: 'note',
    gradient: 'from-rose-500/25 to-purple-600/25 border-rose-400/35',
    promptIds: [
      'gk-ancient-civilizations', 'gk-classic-books', 'gk-mythology', 'gk-world-history',
      'gk-philosophy-art', 'gk-gov-econ', 'gk-us-presidents-leaders', 'gk-famous-paintings',
      'gk-literary-devices', 'gk-music-arts-instruments', 'gk-languages-scripts', 'gk-festivals-holidays',
      'gk-explorers-navigators', 'gk-architecture-styles', 'gk-psychology-terms',
      'gk-constitutions-rights', 'gk-world-religions-traditions', 'gk-jobs-careers'
    ]
  }
];
