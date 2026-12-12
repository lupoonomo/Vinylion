// =========================================================================
// Full-Screen Live Ocean, Boat, Fishing Hook & Deep-Sea Canvas Engine
// =========================================================================
const canvas = document.getElementById('oceanCanvas');
const ctx2d = canvas.getContext('2d');
const burstParticles = [];
const shockwaves = [];
let screenFlash = { color: '244, 63, 94', alpha: 0 };
const notes = ['♪', '♫', '♩', '♬'];

const AIRPLANE_MIN_INTERVAL_MS = 1 * 60 * 1000;
const AIRPLANE_MAX_INTERVAL_MS = 3 * 60 * 1000;
const AIRPLANE_MIN_FLIGHT_MS = 14000;
const AIRPLANE_MAX_FLIGHT_MS = 17000;

function nextAirplaneDelayMs() {
  return AIRPLANE_MIN_INTERVAL_MS + Math.random() * (AIRPLANE_MAX_INTERVAL_MS - AIRPLANE_MIN_INTERVAL_MS);
}

const skyAirplane = {
  active: false,
  startTime: 0,
  duration: AIRPLANE_MIN_FLIGHT_MS,
  dir: 1,
  yRatio: 0.45,
  nextAt: performance.now() + nextAirplaneDelayMs()
};

function drawAirlinerSprite(c, now, opts = {}) {
  const {
    scale = 1,
    trailLen = 155,
    trailAlpha = 1,
    gearOpen = 0,
    liveryColor = null
  } = opts;

  if (scale !== 1) {
    c.scale(scale, scale);
  }

  // Soft fading twilight contrail behind the plane
  if (trailAlpha > 0.01 && trailLen > 0) {
    const trailGrad = c.createLinearGradient(-16, 0, -16 - trailLen, 0);
    trailGrad.addColorStop(0, `rgba(224, 242, 254, ${(0.34 * trailAlpha).toFixed(3)})`);
    trailGrad.addColorStop(0.45, `rgba(186, 230, 253, ${(0.14 * trailAlpha).toFixed(3)})`);
    trailGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    c.strokeStyle = trailGrad;
    c.lineWidth = 2.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-16, 1.5);
    c.lineTo(-16 - trailLen, 2.5);
    c.stroke();
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-14, -1.5);
    c.lineTo(-14 - trailLen * 0.78, -0.5);
    c.stroke();
  }

  // Retractable landing gear (used during ground takeoff roll & initial climb)
  if (gearOpen > 0.05) {
    const drop = 4.0 * gearOpen;
    c.strokeStyle = '#475569';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(11, 2.4);
    c.lineTo(11.4, 2.4 + drop);
    c.moveTo(-1.5, 2.6);
    c.lineTo(-1.8, 2.6 + drop);
    c.stroke();
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(11.4, 2.4 + drop, 1.25, 0, Math.PI * 2);
    c.arc(-1.8, 2.6 + drop, 1.45, 0, Math.PI * 2);
    c.fill();
  }

  // Tail fin & stabilizer
  c.fillStyle = liveryColor || '#94a3b8';
  c.beginPath();
  c.moveTo(-11, -1.5);
  c.lineTo(-17, -9.5);
  c.lineTo(-13.5, -9.5);
  c.lineTo(-6.5, -1.5);
  c.closePath();
  c.fill();

  c.fillStyle = '#cbd5e1';
  c.beginPath();
  c.moveTo(-12, 0.5);
  c.lineTo(-17, 3.5);
  c.lineTo(-10, 2);
  c.closePath();
  c.fill();

  // Sleek fuselage
  c.fillStyle = '#e2e8f0';
  c.beginPath();
  c.moveTo(-15, 0.5);
  c.quadraticCurveTo(-2, -3.2, 12, -2.2);
  c.quadraticCurveTo(18, -1.2, 19, 0.8);
  c.quadraticCurveTo(16, 3.0, 8, 3.0);
  c.lineTo(-15, 1.8);
  c.closePath();
  c.fill();

  // Optional fuselage livery stripe
  if (liveryColor) {
    c.strokeStyle = liveryColor;
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(-13, 0.6);
    c.lineTo(14.5, 0.4);
    c.stroke();
  }

  // Underside fuselage shading
  c.fillStyle = 'rgba(51, 65, 85, 0.38)';
  c.beginPath();
  c.moveTo(-14, 1.1);
  c.lineTo(17, 1.2);
  c.quadraticCurveTo(14, 3.0, 8, 3.0);
  c.lineTo(-14, 1.8);
  c.closePath();
  c.fill();

  // Cockpit windshield & tiny cabin windows
  c.fillStyle = '#38bdf8';
  c.beginPath();
  c.moveTo(13, -1.6);
  c.lineTo(16.6, -0.5);
  c.lineTo(13.5, 0.1);
  c.closePath();
  c.fill();

  c.fillStyle = '#fef08a';
  for (let wx = -6; wx <= 9; wx += 3) {
    c.fillRect(wx, -0.8, 1.3, 1.1);
  }

  // Swept main wing & engine pod
  c.fillStyle = '#cbd5e1';
  c.beginPath();
  c.moveTo(3, 1);
  c.lineTo(-6, 7.5);
  c.lineTo(-9, 7.2);
  c.lineTo(-2.5, 1);
  c.closePath();
  c.fill();

  c.fillStyle = '#64748b';
  c.beginPath();
  c.ellipse(0.5, 3.8, 2.6, 1.1, 0, 0, Math.PI * 2);
  c.fill();

  // Blinking navigation beacon
  const strobe = Math.sin(now * 0.01) > 0.45;
  if (strobe) {
    c.fillStyle = 'rgba(244, 63, 94, 0.92)';
    c.beginPath();
    c.arc(-14.8, -9.2, 1.7, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(244, 63, 94, 0.28)';
    c.beginPath();
    c.arc(-14.8, -9.2, 5.2, 0, Math.PI * 2);
    c.fill();
  }
}

function updateAndDrawSkyAirplane(c, w, waterlineY, now, drawFn) {
  if (state.settings.reducedMotion) {
    if (skyAirplane.active) {
      skyAirplane.active = false;
      skyAirplane.nextAt = now + nextAirplaneDelayMs();
    }
    return;
  }

  if (!skyAirplane.active) {
    if (now >= skyAirplane.nextAt && waterlineY > 68) {
      skyAirplane.active = true;
      skyAirplane.startTime = now;
      skyAirplane.duration = AIRPLANE_MIN_FLIGHT_MS + Math.random() * (AIRPLANE_MAX_FLIGHT_MS - AIRPLANE_MIN_FLIGHT_MS);
      skyAirplane.dir = Math.random() < 0.5 ? 1 : -1;
      skyAirplane.yRatio = 0.22 + Math.random() * 0.45;
      skyAirplane.nextAt = now + nextAirplaneDelayMs();
    } else {
      return;
    }
  }

  const progress = (now - skyAirplane.startTime) / skyAirplane.duration;
  if (progress >= 1) {
    skyAirplane.active = false;
    if (now >= skyAirplane.nextAt) {
      skyAirplane.nextAt = now + nextAirplaneDelayMs();
    }
    return;
  }

  const margin = 190;
  const ax = skyAirplane.dir === 1
    ? -margin + progress * (w + margin * 2)
    : w + margin - progress * (w + margin * 2);
  const topSafe = Math.min(waterlineY - 38, w < 768 ? 104 : 72);
  const botSafe = Math.max(topSafe + 10, waterlineY - 34);
  const ay = topSafe + (botSafe - topSafe) * skyAirplane.yRatio;
  if (ay <= 12 || ay >= waterlineY - 14) return;

  c.save();
  c.translate(ax, ay);
  c.scale(skyAirplane.dir, 1);
  (typeof drawFn === 'function' ? drawFn : drawAirlinerSprite)(c, now);
  c.restore();
}

const PASSING_BOAT_MIN_INTERVAL_MS = 30 * 1000;
const PASSING_BOAT_MAX_INTERVAL_MS = 3 * 60 * 1000;
const PASSING_BOAT_VARIANTS = ['sailboat', 'speedboat', 'trawler', 'yacht', 'superyacht'];
const PASSING_BOAT_PALETTES = [
  { name: 'cobalt',  hull: '#1d4ed8', trim: '#38bdf8', deck: '#f8fafc' },
  { name: 'crimson', hull: '#be123c', trim: '#fda4af', deck: '#f8fafc' },
  { name: 'emerald', hull: '#047857', trim: '#5eead4', deck: '#f1f5f9' },
  { name: 'navy',    hull: '#1e293b', trim: '#fbbf24', deck: '#e2e8f0' },
  { name: 'amber',   hull: '#b45309', trim: '#fde047', deck: '#fefce8' },
  { name: 'pearl',   hull: '#e2e8f0', trim: '#0ea5e9', deck: '#ffffff' }
];
const PASSING_BOAT_NPC_SHIRTS = ['#38bdf8', '#f472b6', '#fbbf24', '#34d399', '#a78bfa', '#fb7185', '#f8fafc'];
const PASSING_BOAT_NPC_SKINS = ['#fde68a', '#fcd34d', '#fdba74', '#d97706', '#f5d0a9'];

function nextPassingBoatDelayMs() {
  return PASSING_BOAT_MIN_INTERVAL_MS + Math.random() * (PASSING_BOAT_MAX_INTERVAL_MS - PASSING_BOAT_MIN_INTERVAL_MS);
}

const passingBoatState = {
  active: null,
  nextAt: performance.now() + nextPassingBoatDelayMs(),
  lastVariant: null,
  lastPalette: null
};

function createPassingBoat(w) {
  const variantPool = passingBoatState.lastVariant
    ? PASSING_BOAT_VARIANTS.filter(v => v !== passingBoatState.lastVariant)
    : PASSING_BOAT_VARIANTS;
  const variant = variantPool[Math.floor(Math.random() * variantPool.length)];
  const palettePool = passingBoatState.lastPalette
    ? PASSING_BOAT_PALETTES.filter(p => p.name !== passingBoatState.lastPalette)
    : PASSING_BOAT_PALETTES;
  const palette = palettePool[Math.floor(Math.random() * palettePool.length)];
  const dir = Math.random() < 0.5 ? 1 : -1;
  const speedMap = {
    sailboat: 20,
    speedboat: 52,
    trawler: 24,
    yacht: 32,
    superyacht: 28
  };
  const speed = (speedMap[variant] || 28) + Math.random() * 8;
  const distScale = 0.88 + Math.random() * 0.18;
  const npcCountMap = {
    sailboat: 1,
    speedboat: 2,
    trawler: 2,
    yacht: 3,
    superyacht: 4
  };
  const npcCount = npcCountMap[variant] || 1;
  const npcs = Array.from({ length: npcCount }, (_, idx) => ({
    shirt: PASSING_BOAT_NPC_SHIRTS[(Math.floor(Math.random() * PASSING_BOAT_NPC_SHIRTS.length) + idx) % PASSING_BOAT_NPC_SHIRTS.length],
    skin: PASSING_BOAT_NPC_SKINS[Math.floor(Math.random() * PASSING_BOAT_NPC_SKINS.length)],
    hat: idx === 0 && (variant === 'trawler' || variant === 'yacht' || variant === 'superyacht')
      ? 'captain'
      : (Math.random() < 0.5 ? 'cap' : 'sunhat'),
    pose: idx > 0 && Math.random() < 0.65 ? 'wave' : 'idle',
    phase: Math.random() * Math.PI * 2
  }));

  const spawnPad = variant === 'superyacht' ? 130 : variant === 'yacht' ? 115 : 95;
  return {
    variant,
    palette,
    dir,
    speed,
    distScale,
    npcs,
    spawnPad,
    x: dir === 1 ? -spawnPad : w + spawnPad,
    phase: Math.random() * Math.PI * 2
  };
}

function drawBoatNpc(c, x, y, animTs, npc) {
  const bob = animTs ? Math.sin(animTs * 0.0042 + npc.phase) * 0.9 : 0;
  c.save();
  c.translate(x, y + bob);

  // Torso
  c.fillStyle = npc.shirt;
  c.beginPath();
  c.roundRect(-4.2, -11, 8.4, 11, 2.8);
  c.fill();

  // Arm (waving gently or resting)
  c.strokeStyle = npc.shirt;
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  c.beginPath();
  if (npc.pose === 'wave') {
    const waveAng = animTs ? Math.sin(animTs * 0.0065 + npc.phase) * 0.45 : 0;
    c.moveTo(2.5, -8.5);
    c.lineTo(6.5, -14 + waveAng * 4);
  } else {
    c.moveTo(3, -8.5);
    c.lineTo(6.5, -5.5);
  }
  c.stroke();

  // Head
  c.fillStyle = npc.skin;
  c.beginPath();
  c.arc(0, -14.8, 3.6, 0, Math.PI * 2);
  c.fill();

  // Eye
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.arc(1.5, -15, 0.75, 0, Math.PI * 2);
  c.fill();

  // Hat / Cap
  if (npc.hat === 'captain') {
    c.fillStyle = '#f8fafc';
    c.fillRect(-3.8, -19.2, 7.6, 2.5);
    c.fillStyle = '#0f172a';
    c.fillRect(-3.8, -17.2, 8.8, 1.3);
  } else if (npc.hat === 'sunhat') {
    c.fillStyle = '#fde047';
    c.beginPath();
    c.ellipse(0, -17.2, 6, 1.4, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(0, -17.6, 3.1, Math.PI, 0);
    c.fill();
  } else {
    c.fillStyle = '#ef4444';
    c.beginPath();
    c.arc(0, -16.6, 3.7, Math.PI, 0);
    c.fill();
    c.fillRect(-1, -17.1, 5.8, 1.3);
  }

  c.restore();
}

function drawPassingBoatWake(c, sternX, sternY, wakeLen, animTs) {
  const grad = c.createLinearGradient(sternX, sternY, sternX - wakeLen, sternY);
  grad.addColorStop(0, 'rgba(240, 249, 255, 0.55)');
  grad.addColorStop(0.5, 'rgba(186, 230, 253, 0.24)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  c.strokeStyle = grad;
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  for (let row = 0; row < 2; row++) {
    const offY = row === 0 ? 1.5 : 4.2;
    c.beginPath();
    c.moveTo(sternX, sternY + offY);
    for (let s = 1; s <= 6; s++) {
      const frac = s / 6;
      const wx = sternX - wakeLen * frac;
      const wy = sternY + offY + Math.sin(animTs * 0.008 - s * 0.9 + row) * 1.4 * frac;
      c.lineTo(wx, wy);
    }
    c.stroke();
  }
}

function drawPassingBoatSprite(c, boat, animTs) {
  const { variant, palette, npcs } = boat;

  // Subtle horizon waterline sheen under hull
  const hullSpan = variant === 'superyacht' ? 78 : variant === 'yacht' ? 62 : variant === 'trawler' ? 48 : 34;
  c.fillStyle = 'rgba(186, 230, 253, 0.20)';
  c.beginPath();
  c.ellipse(0, 5.5, hullSpan, 2.2, 0, 0, Math.PI * 2);
  c.fill();

  switch (variant) {
    case 'sailboat': {
      drawPassingBoatWake(c, -30, 3, 52, animTs);
      // Sailor NPC in cockpit
      drawBoatNpc(c, -10, -4, animTs, npcs[0]);

      // Hull
      c.fillStyle = palette.hull;
      c.strokeStyle = palette.trim;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-32, -5);
      c.lineTo(34, -6);
      c.quadraticCurveTo(30, 8, 16, 9);
      c.lineTo(-22, 9);
      c.quadraticCurveTo(-30, 7, -32, -5);
      c.closePath();
      c.fill();
      c.stroke();

      // Cabin & portholes
      c.fillStyle = palette.deck;
      c.beginPath();
      c.roundRect(-8, -11, 20, 6, [3, 3, 0, 0]);
      c.fill();
      c.fillStyle = '#0ea5e9';
      c.beginPath();
      c.arc(-1, -8, 1.5, 0, Math.PI * 2);
      c.arc(6, -8, 1.5, 0, Math.PI * 2);
      c.fill();

      // Mast, boom & billowing sails
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(2, -11);
      c.lineTo(2, -62);
      c.moveTo(2, -14);
      c.lineTo(-24, -14);
      c.stroke();

      const sailBillow = animTs ? Math.sin(animTs * 0.003) * 2.2 : 0;
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(1, -60);
      c.quadraticCurveTo(-18 - sailBillow, -36, -24, -15);
      c.lineTo(1, -15);
      c.closePath();
      c.fill();
      c.fillStyle = '#e0f2fe';
      c.beginPath();
      c.moveTo(3, -57);
      c.quadraticCurveTo(18 + sailBillow * 0.6, -33, 28, -9);
      c.lineTo(3, -9);
      c.closePath();
      c.fill();

      // Fluttering masthead pennant
      const flap = animTs ? Math.sin(animTs * 0.012) * 2 : 0;
      c.fillStyle = palette.trim;
      c.beginPath();
      c.moveTo(2, -62);
      c.lineTo(-9, -59 + flap);
      c.lineTo(2, -56);
      c.closePath();
      c.fill();
      break;
    }

    case 'speedboat': {
      drawPassingBoatWake(c, -35, 3, 86, animTs);
      // Driver & passenger NPCs
      drawBoatNpc(c, 3, -5, animTs, npcs[0]);
      if (npcs[1]) drawBoatNpc(c, -10, -5, animTs, npcs[1]);

      // Sleek planing hull
      c.fillStyle = palette.hull;
      c.strokeStyle = palette.trim;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-34, -6);
      c.lineTo(18, -7);
      c.quadraticCurveTo(36, -6, 40, -2);
      c.quadraticCurveTo(32, 7, 14, 8);
      c.lineTo(-28, 8);
      c.quadraticCurveTo(-34, 6, -34, -6);
      c.closePath();
      c.fill();
      c.stroke();

      // Racing stripe
      c.fillStyle = palette.trim;
      c.fillRect(-28, -1.5, 56, 2.4);

      // Wrap-around windshield
      c.fillStyle = 'rgba(15, 23, 42, 0.85)';
      c.strokeStyle = '#bae6fd';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(2, -7);
      c.lineTo(18, -7);
      c.lineTo(11, -14);
      c.lineTo(-2, -13);
      c.closePath();
      c.fill();
      c.stroke();

      // Outboard motor
      c.fillStyle = '#1e293b';
      c.beginPath();
      c.roundRect(-39, -11, 7, 11, 2);
      c.fill();
      break;
    }

    case 'trawler': {
      drawPassingBoatWake(c, -48, 4, 72, animTs);
      // Deckhand on stern deck & Captain by wheelhouse
      if (npcs[1]) drawBoatNpc(c, -26, -8, animTs, npcs[1]);

      // Sturdy hull
      c.fillStyle = palette.hull;
      c.strokeStyle = palette.trim;
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-48, -9);
      c.lineTo(44, -12);
      c.quadraticCurveTo(54, -10, 52, 0);
      c.quadraticCurveTo(46, 9, 28, 10);
      c.lineTo(-38, 10);
      c.quadraticCurveTo(-48, 8, -48, -9);
      c.closePath();
      c.fill();
      c.stroke();

      // Tire fenders along side
      c.fillStyle = '#0f172a';
      for (const fx of [-28, -6, 16]) {
        c.beginPath();
        c.arc(fx, 1, 3.2, 0, Math.PI * 2);
        c.fill();
      }

      // Wheelhouse cabin
      c.fillStyle = palette.deck;
      c.beginPath();
      c.roundRect(4, -35, 26, 25, [4, 4, 0, 0]);
      c.fill();
      // Warm glowing wheelhouse window with Captain NPC framed inside
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.roundRect(9, -32, 18, 13, 2);
      c.fill();
      drawBoatNpc(c, 18, -13, animTs, npcs[0]);
      // Lower wheelhouse bulkhead below window sill
      c.fillStyle = palette.deck;
      c.fillRect(4, -19, 26, 9);

      // Radar mast & nav strobe
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(15, -35);
      c.lineTo(15, -49);
      c.stroke();
      const radarSpin = animTs ? Math.sin(animTs * 0.006) * 6 : 6;
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(15 - radarSpin, -45);
      c.lineTo(15 + radarSpin, -45);
      c.stroke();
      c.fillStyle = (animTs && Math.sin(animTs * 0.008) > 0.3) ? '#fbbf24' : '#94a3b8';
      c.beginPath();
      c.arc(15, -50, 1.8, 0, Math.PI * 2);
      c.fill();

      // Stern fishing boom & crates
      c.strokeStyle = '#d97706';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-12, -9);
      c.lineTo(-34, -30);
      c.stroke();
      c.fillStyle = '#f59e0b';
      c.fillRect(-38, -15, 9, 6);
      c.fillStyle = '#38bdf8';
      c.fillRect(-27, -14, 8, 5);
      break;
    }

    case 'yacht': {
      drawPassingBoatWake(c, -62, 4, 100, animTs);
      // Guests on aft & bow decks (behind hull gunwale)
      if (npcs[1]) drawBoatNpc(c, -44, -9, animTs, npcs[1]);
      if (npcs[2]) drawBoatNpc(c, 44, -9, animTs, npcs[2]);

      // Sleek yacht hull
      c.fillStyle = palette.deck;
      c.strokeStyle = palette.trim;
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-62, -10);
      c.lineTo(48, -12);
      c.quadraticCurveTo(68, -11, 66, -2);
      c.quadraticCurveTo(58, 9, 34, 10);
      c.lineTo(-52, 10);
      c.quadraticCurveTo(-62, 8, -62, -10);
      c.closePath();
      c.fill();
      c.stroke();

      // Painted hull accent band
      c.fillStyle = palette.hull;
      c.fillRect(-56, -2, 112, 5);

      // Main salon superstructure
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(-30, -10);
      c.lineTo(-24, -26);
      c.lineTo(26, -26);
      c.lineTo(36, -11);
      c.closePath();
      c.fill();

      // Panoramic tinted salon windows + warm interior glow
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.roundRect(-22, -23, 46, 9, 3);
      c.fill();
      c.fillStyle = 'rgba(253, 224, 71, 0.35)';
      c.fillRect(-19, -21, 14, 5);
      c.fillRect(0, -21, 18, 5);

      // Captain on upper flybridge helm
      drawBoatNpc(c, 4, -28, animTs, npcs[0]);

      // Upper flybridge & radar arch
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.roundRect(-14, -31, 28, 5, 2);
      c.fill();
      c.strokeStyle = palette.trim;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-12, -31);
      c.quadraticCurveTo(-6, -44, 6, -42);
      c.stroke();

      // Bow safety railing
      c.strokeStyle = 'rgba(226, 232, 240, 0.85)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(36, -11);
      c.lineTo(38, -17);
      c.lineTo(60, -16);
      c.lineTo(62, -9);
      c.stroke();
      break;
    }

    case 'superyacht': {
      drawPassingBoatWake(c, -80, 4, 130, animTs);
      // Aft & bow deck guests behind hull gunwale
      if (npcs[2]) drawBoatNpc(c, -56, -10, animTs, npcs[2]);
      if (npcs[3]) drawBoatNpc(c, 55, -10, animTs, npcs[3]);

      // Grand superyacht hull
      c.fillStyle = palette.deck;
      c.strokeStyle = palette.trim;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-80, -11);
      c.lineTo(64, -14);
      c.quadraticCurveTo(86, -13, 84, -3);
      c.quadraticCurveTo(74, 10, 46, 11);
      c.lineTo(-68, 11);
      c.quadraticCurveTo(-80, 9, -80, -11);
      c.closePath();
      c.fill();
      c.stroke();

      // Hull stripe & glowing lower portholes
      c.fillStyle = palette.hull;
      c.fillRect(-72, -2, 144, 5.5);
      c.fillStyle = '#fef08a';
      for (const px of [-46, -28, -10, 8, 26, 44]) {
        c.beginPath();
        c.arc(px, 0.8, 1.8, 0, Math.PI * 2);
        c.fill();
      }

      // Main deck cabin
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(-46, -11);
      c.lineTo(-40, -27);
      c.lineTo(38, -27);
      c.lineTo(48, -12);
      c.closePath();
      c.fill();

      // Main deck panoramic windows
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.roundRect(-36, -24, 72, 9, 3);
      c.fill();
      c.fillStyle = 'rgba(253, 224, 71, 0.42)';
      for (let wx = -32; wx <= 24; wx += 14) {
        c.fillRect(wx, -22, 10, 5);
      }

      // Upper sun-deck guest standing aft of sky-lounge
      if (npcs[1]) drawBoatNpc(c, -33, -26, animTs, npcs[1]);

      // Upper sky-lounge & bridge
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.moveTo(-24, -27);
      c.lineTo(-18, -39);
      c.lineTo(22, -39);
      c.lineTo(30, -27);
      c.closePath();
      c.fill();
      c.fillStyle = '#1e293b';
      c.beginPath();
      c.roundRect(-14, -36, 34, 6, 2);
      c.fill();

      // Captain on top observation bridge
      drawBoatNpc(c, 12, -38, animTs, npcs[0]);

      // Twin satellite domes & radar mast
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(-8, -42, 3.6, 0, Math.PI * 2);
      c.arc(20, -42, 3.0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(2, -39);
      c.lineTo(2, -54);
      c.stroke();
      c.fillStyle = (animTs && Math.sin(animTs * 0.009) > 0.2) ? '#38bdf8' : '#e2e8f0';
      c.beginPath();
      c.arc(2, -55, 2, 0, Math.PI * 2);
      c.fill();

      // Bow & aft deck railings
      c.strokeStyle = 'rgba(226, 232, 240, 0.85)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(48, -12);
      c.lineTo(50, -18);
      c.lineTo(76, -17);
      c.lineTo(78, -10);
      c.moveTo(-72, -11);
      c.lineTo(-72, -17);
      c.lineTo(-46, -17);
      c.stroke();
      break;
    }
  }
}

function updateAndDrawPassingBoat(c, w, h, waterlineY, dt, animTs, now) {
  if (state.settings.reducedMotion) {
    if (passingBoatState.active) {
      passingBoatState.active = null;
      passingBoatState.nextAt = now + nextPassingBoatDelayMs();
    }
    return;
  }

  if (!passingBoatState.active) {
    if (now >= passingBoatState.nextAt && waterlineY > -40 && waterlineY < h + 50) {
      const nextBoat = createPassingBoat(w);
      passingBoatState.active = nextBoat;
      passingBoatState.lastVariant = nextBoat.variant;
      passingBoatState.lastPalette = nextBoat.palette.name;
      passingBoatState.nextAt = now + nextPassingBoatDelayMs();
    } else {
      return;
    }
  }

  const boat = passingBoatState.active;
  boat.x += boat.dir * boat.speed * (dt / 1000);

  const exitLimit = boat.spawnPad + 90;
  if (boat.x < -exitLimit || boat.x > w + exitLimit) {
    passingBoatState.active = null;
    passingBoatState.nextAt = now + nextPassingBoatDelayMs();
    return;
  }

  if (waterlineY <= -95 || waterlineY >= h + 85) return;

  const baseScale = w < 640 ? 0.40 : 0.48;
  const scale = baseScale * (boat.distScale || 1);
  const horizonY = waterlineY - 6 + Math.sin(boat.x * 0.02 + animTs * 0.0034) * 1.6;
  const rock = Math.sin(animTs * 0.0022 + boat.phase) * 0.02;

  c.save();
  c.globalAlpha = 0.72;
  c.translate(boat.x, horizonY);
  c.rotate(rock);
  c.scale(boat.dir * scale, scale);
  drawPassingBoatSprite(c, boat, animTs);
  c.restore();
}

let canvasLogicalW = 0;
let canvasLogicalH = 0;
let canvasDpr = 1;

function getCanvasDpr() {
  const raw = window.devicePixelRatio || 1;
  return Math.min(raw, window.innerWidth < 640 ? 1.25 : 1.5);
}

function resizeCanvas() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w <= 0 || h <= 0) return;
  const dpr = getCanvasDpr();
  const nextW = Math.max(1, Math.round(w * dpr));
  const nextH = Math.max(1, Math.round(h * dpr));
  canvasLogicalW = w;
  canvasLogicalH = h;
  canvasDpr = dpr;
  if (canvas.width !== nextW || canvas.height !== nextH) {
    canvas.width = nextW;
    canvas.height = nextH;
  }
}

function randomAmbientBubble(bubble = {}, initial = false) {
  bubble.x = Math.random();
  bubble.y = initial ? Math.random() : 1.03 + Math.random() * 0.08;
  bubble.r = 1.3 + Math.random() * 5.2;
  bubble.speed = 0.000032 + Math.pow(Math.random(), 1.3) * 0.000095;
  bubble.wobble = Math.random() * Math.PI * 2;
  bubble.wobbleSpeed = 0.0011 + Math.random() * 0.0024;
  bubble.wobbleAmp = 2.5 + Math.random() * 8.5;
  bubble.drift = (Math.random() - 0.5) * 0.000014;
  bubble.flutterPhase = Math.random() * Math.PI * 2;
  bubble.alpha = 0.2 + Math.random() * 0.52;
  return bubble;
}

function initDiveCreatures() {
  if (state.diverAnim.creatures.length > 0) return;
  const maxMeters = typeof getMaxMeters === 'function' ? getMaxMeters('music') : 14000;
  const depthScale = maxMeters / 7000;
  const list = [];
  const presets = [
    // Sunlight Surface (0m - 1,400m) — sparse & calm
    { depthM: 260,  type: 'school',        size: 11, layer: 0.65, dir: 1 },
    { depthM: 520,  type: 'turtle',        size: 21, layer: 0.78, dir: -1 },
    { depthM: 820,  type: 'dolphin',       size: 31, layer: 0.68, dir: 1 },
    { depthM: 1120, type: 'stingray',      size: 27, layer: 0.62, dir: -1 },
    { depthM: 1350, type: 'puffer',        size: 15, layer: 0.82, dir: 1 },
    // FM Twilight (1,400m - 2,800m)
    { depthM: 1550, type: 'manta',         size: 34, layer: 0.62, dir: 1 },
    { depthM: 1820, type: 'swordfish',     size: 35, layer: 0.64, dir: -1 },
    { depthM: 2050, type: 'whale',         size: 72, layer: 0.42, dir: -1 },
    { depthM: 2280, type: 'hammerhead',    size: 35, layer: 0.56, dir: 1 },
    { depthM: 2500, type: 'orca',          size: 50, layer: 0.46, dir: -1 },
    { depthM: 2700, type: 'jelly',         size: 16, layer: 0.86, dir: 1 },
    // B-Side Reef / Bathypelagic (2,800m - 4,200m)
    { depthM: 2880, type: 'nautilus',      size: 18, layer: 0.84, dir: 1 },
    { depthM: 3040, type: 'coelacanth',    size: 30, layer: 0.66, dir: -1 },
    { depthM: 3200, type: 'squid',         size: 33, layer: 0.68, dir: 1 },
    { depthM: 3380, type: 'lantern',       size: 14, layer: 0.76, dir: 1 },
    { depthM: 3560, type: 'eel',           size: 36, layer: 0.72, dir: -1 },
    { depthM: 3740, type: 'vampire-squid', size: 24, layer: 0.8,  dir: 1 },
    { depthM: 3920, type: 'jelly',         size: 19, layer: 0.9,  dir: -1 },
    { depthM: 4080, type: 'oarfish',       size: 46, layer: 0.55, dir: -1 },
    // Midnight Trench (4,200m - 5,600m)
    { depthM: 4240, type: 'angler',        size: 24, layer: 0.8,  dir: 1 },
    { depthM: 4400, type: 'dumbo',         size: 19, layer: 0.86, dir: 1 },
    { depthM: 4560, type: 'gulper',        size: 38, layer: 0.72, dir: -1 },
    { depthM: 4720, type: 'sea-angel',     size: 16, layer: 0.88, dir: 1 },
    { depthM: 4880, type: 'siphonophore',  size: 38, layer: 0.76, dir: -1 },
    { depthM: 5040, type: 'lantern',       size: 15, layer: 0.74, dir: -1 },
    { depthM: 5200, type: 'vampire-squid', size: 26, layer: 0.78, dir: -1 },
    { depthM: 5360, type: 'oarfish',       size: 50, layer: 0.54, dir: 1 },
    { depthM: 5520, type: 'coelacanth',    size: 34, layer: 0.62, dir: 1 },
    // Abyssal Crate (5,600m - 7,200m)
    { depthM: 5680, type: 'angler',        size: 26, layer: 0.82, dir: -1 },
    { depthM: 5840, type: 'sea-angel',     size: 18, layer: 0.88, dir: -1 },
    { depthM: 6000, type: 'siphonophore',  size: 42, layer: 0.78, dir: 1 },
    { depthM: 6160, type: 'gulper',        size: 42, layer: 0.7,  dir: 1 },
    { depthM: 6320, type: 'dumbo',         size: 21, layer: 0.85, dir: 1 },
    { depthM: 6480, type: 'jelly',         size: 22, layer: 0.9,  dir: -1 },
    { depthM: 6640, type: 'oarfish',       size: 54, layer: 0.52, dir: 1 },
    { depthM: 6790, type: 'vampire-squid', size: 28, layer: 0.76, dir: 1 },
    { depthM: 6930, type: 'angler',        size: 28, layer: 0.8,  dir: 1 },
    { depthM: 7100, type: 'blue-whale',    size: 145, layer: 0.42, dir: 1 }
  ];

  const speedMults = {
    whale: 0.5, 'blue-whale': 0.36, nautilus: 0.65, coelacanth: 0.6,
    siphonophore: 0.55, dumbo: 0.7, 'sea-angel': 0.65, puffer: 0.75,
    'vampire-squid': 0.8, gulper: 0.85,
    shark: 1.3, hammerhead: 1.25, swordfish: 1.55, dolphin: 1.45, orca: 1.25
  };

  for (const p of presets) {
    list.push({
      xFrac: 0.08 + Math.random() * 0.84,
      depthM: Math.round(p.depthM * depthScale),
      dir: p.dir,
      speed: (0.000035 + Math.random() * 0.00005) * (speedMults[p.type] || 1),
      size: p.size,
      type: p.type,
      layer: p.layer,
      phase: Math.random() * Math.PI * 2
    });
  }
  state.diverAnim.creatures = list;

  state.diverAnim.bubbles = Array.from({ length: 65 }, () => randomAmbientBubble({}, true));

  state.diverAnim.snow = Array.from({ length: 85 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 1.8,
    speed: 0.00035 + Math.random() * 0.001,
    glow: Math.random() < 0.3
  }));

  state.diverAnim.skySnow = Array.from({ length: 70 }, () => randomSkySnowflake({}, true));

  state.diverAnim.plungeBubbles = [];
}

function randomSkySnowflake(flake = {}, initial = false) {
  flake.x = Math.random();
  flake.y = initial ? Math.random() : -0.04 - Math.random() * 0.08;
  flake.r = 1.0 + Math.pow(Math.random(), 1.4) * 2.1;
  flake.speedY = 0.018 + Math.random() * 0.026; // px per ms
  flake.driftX = -0.000004 + (Math.random() - 0.5) * 0.000014;
  flake.swayAmp = 4 + Math.random() * 10;
  flake.swaySpeed = 0.0012 + Math.random() * 0.0018;
  flake.phase = Math.random() * Math.PI * 2;
  flake.alpha = 0.38 + Math.random() * 0.48;
  return flake;
}

function updateAndDrawSkySnow(c, w, waterlineY, dt, animTs) {
  const skySnow = state.diverAnim.skySnow;
  if (!skySnow || state.settings.reducedMotion || waterlineY <= 2) return;

  const skyH = Math.max(120, waterlineY);
  c.save();

  // Clip strictly above the animated ocean surface wave
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(w, 0);
  for (let x = w; x >= -18; x -= 18) {
    const px = Math.max(0, Math.min(w, x));
    const wy = waterlineY + Math.sin(px * 0.02 + animTs * 0.0034) * 5 + Math.cos(px * 0.011 - animTs * 0.002) * 2.5;
    c.lineTo(px, wy);
  }
  c.closePath();
  c.clip();

  for (const sn of skySnow) {
    sn.y += (sn.speedY * dt) / skyH;
    sn.x += sn.driftX * dt;
    if (sn.x < -0.04) sn.x = 1.04;
    if (sn.x > 1.04) sn.x = -0.04;
    if (sn.y > 1.03) {
      randomSkySnowflake(sn, false);
    }

    const sx = sn.x * w + Math.sin(animTs * sn.swaySpeed + sn.phase) * sn.swayAmp;
    const sy = sn.y * skyH;
    if (sy < -8 || sy > waterlineY + 8) continue;

    const waterFade = Math.min(1, Math.max(0, (waterlineY - sy) / 14));
    const alpha = sn.alpha * waterFade;
    if (alpha <= 0.01) continue;

    if (sn.r > 2.0) {
      c.fillStyle = `rgba(224, 242, 254, ${(alpha * 0.28).toFixed(3)})`;
      c.beginPath();
      c.arc(sx, sy, sn.r * 2.0, 0, Math.PI * 2);
      c.fill();
    }

    c.fillStyle = `rgba(248, 250, 252, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.arc(sx, sy, sn.r, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();
}

function triggerOutcomeEffect(pts) {
  if (state.settings.reducedMotion) return;
  const world = typeof isWorldTheme === 'function' && isWorldTheme();
  const w = window.innerWidth;
  const h = window.innerHeight;
  const streetY = Math.round(h * (w < 640 ? 0.44 : 0.42));
  const topSafeY = w < 640 ? 216 : 202;
  const cx = world ? w * 0.48 : w * 0.5;
  const cy = world ? Math.max(topSafeY + 22, streetY - 62) : h * 0.34;

  if (pts === 0) {
    screenFlash = { color: '244, 63, 94', alpha: 0.22 };
    shockwaves.push({ x: cx, y: cy, r: 24, maxR: 220, color: '244, 63, 94', alpha: 0.55, lw: 3 });
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.8;
      burstParticles.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 1.2,
        gravity: 0.14,
        size: 2.5 + Math.random() * 3.5,
        color: i % 2 === 0 ? '#fb7185' : '#94a3b8',
        glyph: i % 4 === 0 ? '✕' : null,
        life: 1,
        decay: 0.022 + Math.random() * 0.015
      });
    }
    return;
  }

  const palettes = {
    10:  { colors: ['#94a3b8', '#38bdf8'], count: 18, wave: '56, 189, 248', flash: 0.08 },
    15:  { colors: ['#facc15', '#fbbf24', '#38bdf8'], count: 24, wave: '250, 204, 21', flash: 0.11 },
    30:  { colors: ['#38bdf8', '#60a5fa', '#e0f2fe'], count: 34, wave: '56, 189, 248', flash: 0.13 },
    60:  { colors: ['#2dd4bf', '#38bdf8', '#a7f3d0'], count: 48, wave: '45, 212, 191', flash: 0.17 },
    85:  { colors: ['#fb923c', '#f43f5e', '#fde047', '#38bdf8'], count: 72, wave: '251, 146, 60', flash: 0.21 },
    100: { colors: ['#e879f9', '#f472b6', '#38bdf8', '#fde047', '#a78bfa'], count: 105, wave: '232, 121, 249', flash: 0.28 }
  };
  const cfg = palettes[pts] || palettes[30];
  screenFlash = { color: cfg.wave, alpha: cfg.flash };
  shockwaves.push({ x: cx, y: cy, r: 22, maxR: pts >= 85 ? 480 : 320, color: cfg.wave, alpha: 0.78, lw: pts >= 85 ? 4 : 2.5 });
  if (pts >= 85) {
    shockwaves.push({ x: cx, y: cy, r: 8, maxR: 360, color: '253, 224, 71', alpha: 0.65, lw: 2.5 });
  }
  const glyphs = (typeof isWorldTheme === 'function' && isWorldTheme()) ? ['★', '✦', '✈', '◆'] : notes;
  for (let i = 0; i < cfg.count; i++) {
    const angle = (Math.PI * 2 * i) / cfg.count + (Math.random() - 0.5) * 0.45;
    const speed = (pts >= 85 ? 3.5 : 2.2) + Math.random() * (pts >= 85 ? 8.2 : 4.8);
    burstParticles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (pts >= 60 ? 2.2 : 1.0),
      gravity: 0.08,
      size: 3.2 + Math.random() * 4.8,
      color: cfg.colors[i % cfg.colors.length],
      glyph: i % 3 === 0 ? glyphs[i % glyphs.length] : (pts === 100 && i % 5 === 0 ? '★' : null),
      life: 1,
      decay: 0.011 + Math.random() * 0.013
    });
  }
}

function triggerSouvenirEffect(caught) {
  if (state.settings.reducedMotion || !caught) return;
  const cx = window.innerWidth * 0.5;
  const cy = window.innerHeight * 0.45;
  const rarityRgb = {
    Common: '148, 163, 184',
    Uncommon: '56, 189, 248',
    Rare: '45, 212, 191',
    Epic: '251, 146, 60',
    Legendary: '232, 121, 249',
    Mythic: '253, 224, 71'
  };
  const rgb = rarityRgb[caught.rarity] || '253, 224, 71';
  const count = (caught.rarity === 'Mythic' || caught.rarity === 'Legendary') ? 84 : (caught.rarity === 'Epic' || caught.rarity === 'Rare') ? 62 : 44;
  const palette = [caught.color || '#38bdf8', '#fde047', '#f472b6', '#38bdf8', '#ffffff'];
  const glyphs = ['★', '✦', '✧', '◆'];

  screenFlash = { color: rgb, alpha: 0.22 };
  shockwaves.push({ x: cx, y: cy, r: 28, maxR: 520, color: rgb, alpha: 0.85, lw: 3.5 });
  shockwaves.push({ x: cx, y: cy, r: 10, maxR: 380, color: '253, 224, 71', alpha: 0.7, lw: 2.2 });

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 2.6 + Math.random() * 7.8;
    burstParticles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.8,
      gravity: 0.075,
      size: 3.4 + Math.random() * 4.6,
      color: palette[i % palette.length],
      glyph: i % 2 === 0 ? glyphs[i % glyphs.length] : null,
      life: 1,
      decay: 0.01 + Math.random() * 0.012
    });
  }
}

function triggerDivePlunge(fromMeters, toMeters, pts) {
  const da = state.diverAnim;
  const world = typeof isWorldTheme === 'function' && isWorldTheme();
  const isExaggerated = pts > 15;
  da.fromDepth = fromMeters;
  da.toDepth = toMeters;
  da.plungeStart = performance.now();
  da.plungeDuration = world
    ? (pts >= 100 ? 1580 : pts >= 85 ? 1450 : pts >= 60 ? 1220 : pts > 0 ? 960 : 680)
    : (pts >= 100 ? 1850 : pts >= 85 ? 1700 : pts >= 60 ? 1450 : pts >= 30 ? 1180 : pts > 0 ? 940 : 680);
  da.activePlunge = true;
  da.lastPts = pts;
  da.failRecoil = pts === 0 ? 1 : 0;
  da.lastBoostAt = performance.now();
  da.boostEnergy = isExaggerated ? Math.min(1.35, 0.45 + (pts - 15) / 85) : 0;
  if (world && fromMeters < 15 && toMeters > 0) {
    da.planeThrowAt = performance.now();
  }
  if (state.settings.reducedMotion) {
    da.displayDepth = toMeters;
    da.activePlunge = false;
    da.boostEnergy = 0;
    if (!world && toMeters > fromMeters) {
      const nextBucket = Math.floor(Math.max(0, toMeters) / 500);
      if (nextBucket > (da.lastMilestone500 || 0)) {
        da.lastMilestone500 = nextBucket;
        if (typeof SoundFX !== 'undefined' && typeof SoundFX.depthMilestone === 'function') {
          SoundFX.depthMilestone(nextBucket * 500);
        }
      }
    }
  } else {
    if (fromMeters < 40 && toMeters > 0) {
      if (!da.splashDrops) da.splashDrops = [];
      const dropCount = isExaggerated ? 44 : 24;
      for (let i = 0; i < dropCount; i++) {
        da.splashDrops.push({
          ox: (Math.random() - 0.5) * (isExaggerated ? 64 : 40),
          oy: 0,
          vx: (Math.random() - 0.5) * (isExaggerated ? 7.4 : 4.6),
          vy: -(isExaggerated ? (4.2 + Math.random() * 7.2) : (2.8 + Math.random() * 4.4)),
          r: 2.0 + Math.random() * (isExaggerated ? 4.0 : 2.8),
          life: 1,
          decay: (isExaggerated ? 0.017 : 0.022) + Math.random() * 0.012
        });
      }
    }
    const burstCount = pts === 0 ? 22 : pts >= 100 ? 105 : pts >= 85 ? 82 : pts >= 60 ? 64 : pts >= 30 ? 46 : 26;
    if (!da.plungeBubbles) da.plungeBubbles = [];
    for (let i = 0; i < burstCount; i++) {
      da.plungeBubbles.push({
        ox: (Math.random() - 0.5) * (isExaggerated ? 84 : 52),
        oy: (Math.random() - 0.5) * (isExaggerated ? 34 : 24),
        vx: (Math.random() - 0.5) * (isExaggerated ? 2.8 : 1.8),
        vy: -((isExaggerated ? 2.8 : 1.6) + Math.random() * (pts >= 85 ? 9.5 : isExaggerated ? 6.0 : 3.4)),
        r: 1.8 + Math.random() * (isExaggerated ? 6.0 : 4.4),
        life: 1,
        decay: (isExaggerated ? 0.008 : 0.011) + Math.random() * 0.01,
        tint: pts === 0 ? '251, 113, 133' : pts === 100 ? '232, 121, 249' : pts >= 85 ? '253, 186, 116' : '186, 230, 253'
      });
    }
  }
}

function lerpColor(c1, c2, t) {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * k),
    Math.round(c1[1] + (c2[1] - c1[1]) * k),
    Math.round(c1[2] + (c2[2] - c1[2]) * k)
  ];
}

function getOceanPalette(depthM, maxMeters = 14000) {
  const s = maxMeters / 7000;
  const stops = [
    { d: 0,           top: [26, 152, 206], bot: [11, 86, 136] },
    { d: 1000 * s,    top: [12, 74, 126],  bot: [7, 38, 76] },
    { d: 2200 * s,    top: [7, 36, 72],    bot: [4, 18, 42] },
    { d: 3600 * s,    top: [4, 16, 36],    bot: [2, 8, 20] },
    { d: 5000 * s,    top: [2, 7, 18],     bot: [1, 3, 9] },
    { d: maxMeters,   top: [1, 3, 10],     bot: [0, 1, 4] }
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    if (depthM <= b.d) {
      const t = (depthM - a.d) / (b.d - a.d);
      return { top: lerpColor(a.top, b.top, t), bot: lerpColor(a.bot, b.bot, t) };
    }
  }
  const last = stops[stops.length - 1];
  return { top: last.top, bot: last.bot };
}

function drawAnglerHead(c) {
  // Face
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.arc(0, 0, 8, 0, Math.PI * 2);
  c.fill();
  // Rosy cheek
  c.fillStyle = 'rgba(248, 113, 113, 0.45)';
  c.beginPath();
  c.arc(2.2, 2.2, 1.8, 0, Math.PI * 2);
  c.fill();
  // Eye
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.arc(3.5, -0.5, 1.3, 0, Math.PI * 2);
  c.fill();
  // Cozy Santa beard
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.arc(1.5, 4.2, 5.2, 0.15, Math.PI - 0.15);
  c.fill();
  // Headphones
  c.strokeStyle = '#e2e8f0';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, -1, 9, Math.PI * 1.1, Math.PI * 1.9);
  c.stroke();
  c.fillStyle = '#16a34a';
  c.beginPath();
  c.roundRect(-10, -3, 3.5, 6.5, 1.5);
  c.roundRect(6.5, -3, 3.5, 6.5, 1.5);
  c.fill();
  // Santa hat cone
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.moveTo(-8, -5.5);
  c.quadraticCurveTo(-2, -17, 7, -14);
  c.quadraticCurveTo(3, -10, 8, -5.5);
  c.closePath();
  c.fill();
  // Fluffy white hat brim
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.roundRect(-9.2, -7.8, 18.4, 3.6, 1.8);
  c.fill();
  // White pom-pom
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.arc(7.8, -13.5, 2.6, 0, Math.PI * 2);
  c.fill();
}

function drawBoatGiftBox(c, x, y, w, h, boxColor, ribbonColor) {
  c.fillStyle = boxColor;
  c.beginPath();
  c.roundRect(x, y, w, h, 1.5);
  c.fill();
  // Vertical & horizontal ribbon
  c.fillStyle = ribbonColor;
  c.fillRect(x + w * 0.5 - 1, y, 2, h);
  c.fillRect(x, y + h * 0.45 - 0.8, w, 1.6);
  // Bow loops
  c.strokeStyle = ribbonColor;
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(x + w * 0.5 - 1.8, y - 1, 1.6, 0, Math.PI * 2);
  c.arc(x + w * 0.5 + 1.8, y - 1, 1.6, 0, Math.PI * 2);
  c.stroke();
}

function drawCandyCaneRod(c, pathFn) {
  c.save();
  c.lineCap = 'round';
  c.lineWidth = 2.6;
  c.strokeStyle = '#f8fafc';
  c.beginPath();
  pathFn();
  c.stroke();

  c.strokeStyle = '#ef4444';
  c.lineWidth = 2.6;
  c.setLineDash([4.5, 4.5]);
  c.beginPath();
  pathFn();
  c.stroke();
  c.setLineDash([]);
  c.restore();
}

function drawBoatChristmasDecor(c, ts, isIdleOnBoat) {
  // Stacked Christmas gifts at the stern
  drawBoatGiftBox(c, -30, -12, 9.5, 8, '#dc2626', '#fbbf24');
  drawBoatGiftBox(c, -21, -10.5, 8, 6.5, '#16a34a', '#f8fafc');
  drawBoatGiftBox(c, -27.5, -18, 7, 6, '#0284c7', '#fbbf24');

  // Small gift near the bow when actively fishing (radio sits there when idle)
  if (!isIdleOnBoat) {
    drawBoatGiftBox(c, 21, -11, 8.5, 7, '#dc2626', '#f8fafc');
    // Mini festive pine tree on the bow
    c.fillStyle = '#15803d';
    c.beginPath();
    c.moveTo(14.5, -4);
    c.lineTo(18.5, -15);
    c.lineTo(22.5, -4);
    c.closePath();
    c.fill();
    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.arc(18.5, -15.8, 1.5, 0, Math.PI * 2);
    c.fill();
  }

  // Twinkling fairy lights draped along the hull
  const bulbColors = ['#ef4444', '#fbbf24', '#22c55e', '#38bdf8'];
  c.strokeStyle = 'rgba(203, 213, 225, 0.55)';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(-31, -2);
  c.quadraticCurveTo(-15, 3, 0, -1);
  c.quadraticCurveTo(16, 3, 33, -2);
  c.stroke();

  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const lx = -29 + t * 58;
    const ly = Math.sin(t * Math.PI * 2) * 1.8 - 0.5;
    const twinkle = state.settings.reducedMotion
      ? 0.9
      : 0.55 + 0.45 * Math.sin((ts || 0) * 0.006 + i * 1.4);
    c.fillStyle = bulbColors[i % bulbColors.length];
    c.globalAlpha = twinkle;
    c.beginPath();
    c.arc(lx, ly, 1.6, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
}

function drawCreatureSilhouette(c, cr, ts, depthRatio) {
  const s = cr.size;
  const darkAlpha = Math.max(0.18, 0.46 - depthRatio * 0.16) * cr.layer;
  const silColor = depthRatio > 0.6
    ? `rgba(2, 6, 18, ${Math.min(0.88, 0.58 + cr.layer * 0.3)})`
    : `rgba(4, 22, 48, ${darkAlpha + 0.18})`;

  c.save();
  if (cr.type === 'school') {
    c.scale(cr.dir, 1);
    c.fillStyle = depthRatio > 0.4 ? 'rgba(56, 189, 248, 0.26)' : 'rgba(6, 34, 66, 0.42)';
    const offsets = [[-20, -8], [-6, 2], [9, -5], [20, 6], [-11, 10], [5, 11]];
    for (let i = 0; i < offsets.length; i++) {
      const ox = offsets[i][0];
      const oy = offsets[i][1] + Math.sin(ts * 0.006 + i) * 1.8;
      c.beginPath();
      c.ellipse(ox, oy, s * 0.55, s * 0.24, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(ox - s * 0.48, oy);
      c.lineTo(ox - s * 0.85, oy - s * 0.22);
      c.lineTo(ox - s * 0.85, oy + s * 0.22);
      c.closePath();
      c.fill();
    }
  } else if (cr.type === 'turtle') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const flap = Math.sin(ts * 0.004 + cr.phase) * 0.28;
    c.beginPath();
    c.ellipse(0, 0, s * 0.9, s * 0.52, -0.05, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(s * 1.05, -s * 0.06, s * 0.32, s * 0.2, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(s * 0.35, s * 0.25);
    c.rotate(flap);
    c.beginPath();
    c.ellipse(0, s * 0.35, s * 0.22, s * 0.55, -0.45, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.beginPath();
    c.ellipse(-s * 0.75, s * 0.3, s * 0.28, s * 0.14, 0.4, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'shark') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const wag = Math.sin(ts * 0.005 + cr.phase) * 3.5;
    c.beginPath();
    c.moveTo(s * 1.35, 0);
    c.quadraticCurveTo(s * 0.5, -s * 0.36, -s * 0.9, -s * 0.1);
    c.lineTo(-s * 1.45, -s * 0.52 + wag);
    c.lineTo(-s * 1.18, wag * 0.4);
    c.lineTo(-s * 1.38, s * 0.38 + wag);
    c.lineTo(-s * 0.85, s * 0.14);
    c.quadraticCurveTo(s * 0.3, s * 0.34, s * 1.35, 0);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.15, -s * 0.24);
    c.quadraticCurveTo(-s * 0.05, -s * 0.72, -s * 0.32, -s * 0.2);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.35, s * 0.18);
    c.lineTo(s * 0.05, s * 0.55);
    c.lineTo(-s * 0.08, s * 0.2);
    c.fill();
  } else if (cr.type === 'whale') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const tailWag = Math.sin(ts * 0.002 + cr.phase) * 4.5;
    c.beginPath();
    c.moveTo(s * 1.1, s * 0.05);
    c.quadraticCurveTo(s * 0.95, -s * 0.36, 0, -s * 0.32);
    c.quadraticCurveTo(-s * 0.7, -s * 0.22, -s * 1.2, -s * 0.04 + tailWag * 0.4);
    c.lineTo(-s * 1.5, -s * 0.32 + tailWag);
    c.lineTo(-s * 1.32, tailWag * 0.5);
    c.lineTo(-s * 1.45, s * 0.24 + tailWag);
    c.lineTo(-s * 1.15, s * 0.08 + tailWag * 0.3);
    c.quadraticCurveTo(-s * 0.4, s * 0.26, s * 0.45, s * 0.28);
    c.quadraticCurveTo(s * 0.95, s * 0.26, s * 1.1, s * 0.05);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.35, s * 0.18);
    c.quadraticCurveTo(s * 0.1, s * 0.6, -s * 0.15, s * 0.52);
    c.quadraticCurveTo(s * 0.05, s * 0.3, s * 0.1, s * 0.16);
    c.fill();
  } else if (cr.type === 'manta') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const wing = Math.sin(ts * 0.0035 + cr.phase) * s * 0.22;
    c.beginPath();
    c.moveTo(s * 0.95, 0);
    c.quadraticCurveTo(s * 0.2, -s * 0.95 + wing, -s * 0.45, -s * 0.15);
    c.lineTo(-s * 1.4, 0);
    c.lineTo(-s * 0.45, s * 0.15);
    c.quadraticCurveTo(s * 0.2, s * 0.95 - wing, s * 0.95, 0);
    c.fill();
  } else if (cr.type === 'jelly') {
    const pulse = Math.sin(ts * 0.004 + cr.phase) * 0.14;
    const glowColor = depthRatio > 0.65 ? 'rgba(232, 121, 249, 0.44)' : 'rgba(125, 211, 252, 0.36)';
    c.fillStyle = glowColor;
    c.beginPath();
    c.ellipse(0, 0, s * (0.85 + pulse), s * (0.62 - pulse * 0.5), 0, Math.PI, 0);
    c.fill();
    c.strokeStyle = depthRatio > 0.65 ? 'rgba(244, 114, 182, 0.5)' : 'rgba(165, 243, 252, 0.38)';
    c.lineWidth = 1.4;
    for (let t = -2; t <= 2; t++) {
      c.beginPath();
      c.moveTo(t * (s * 0.28), 0);
      c.bezierCurveTo(
        t * (s * 0.3) + Math.sin(ts * 0.004 + t) * 5, s * 0.7,
        t * (s * 0.26) - Math.sin(ts * 0.004 + t) * 5, s * 1.3,
        t * (s * 0.24), s * 1.9
      );
      c.stroke();
    }
  } else if (cr.type === 'squid') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    c.beginPath();
    c.moveTo(s * 1.25, 0);
    c.quadraticCurveTo(s * 0.6, -s * 0.38, -s * 0.25, -s * 0.22);
    c.lineTo(-s * 0.25, s * 0.22);
    c.quadraticCurveTo(s * 0.6, s * 0.38, s * 1.25, 0);
    c.fill();
    c.strokeStyle = depthRatio > 0.55 ? 'rgba(167, 139, 250, 0.45)' : silColor;
    c.lineWidth = 1.8;
    for (let t = -2; t <= 2; t++) {
      c.beginPath();
      c.moveTo(-s * 0.22, t * 2.8);
      c.quadraticCurveTo(-s * 0.85, t * 4.5 + Math.sin(ts * 0.005 + t) * 4, -s * 1.55, t * 3.5);
      c.stroke();
    }
    c.fillStyle = 'rgba(244, 114, 182, 0.75)';
    c.beginPath();
    c.arc(-s * 0.05, -s * 0.05, 2, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'oarfish') {
    c.scale(cr.dir, 1);
    c.strokeStyle = depthRatio > 0.65 ? 'rgba(148, 163, 184, 0.32)' : silColor;
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 12; i++) {
      const px = s * 0.9 - i * (s * 0.19);
      const py = Math.sin(ts * 0.0045 + i * 0.65 + cr.phase) * 6;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
    c.fillStyle = 'rgba(244, 63, 94, 0.6)';
    c.beginPath();
    c.arc(s * 0.92, -3.5, 3.5, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'lantern') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    c.beginPath();
    c.ellipse(0, 0, s * 0.85, s * 0.42, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(56, 189, 248, 0.88)';
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.arc(i * 3.6, s * 0.18, 1.3, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cr.type === 'angler') {
    c.scale(cr.dir, 1);
    c.fillStyle = 'rgba(15, 23, 42, 0.85)';
    c.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    c.lineWidth = 1.1;
    c.beginPath();
    c.ellipse(0, 0, s * 0.85, s * 0.65, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    c.beginPath();
    c.moveTo(s * 0.2, -s * 0.55);
    c.quadraticCurveTo(s * 0.95, -s * 1.15, s * 1.3, -s * 0.45);
    c.stroke();
    const lGlow = c.createRadialGradient(s * 1.3, -s * 0.45, 1, s * 1.3, -s * 0.45, 14);
    lGlow.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
    lGlow.addColorStop(0.4, 'rgba(251, 146, 60, 0.42)');
    lGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    c.fillStyle = lGlow;
    c.beginPath();
    c.arc(s * 1.3, -s * 0.45, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(244, 114, 182, 0.9)';
    c.beginPath();
    c.arc(s * 0.45, -s * 0.18, 2, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'dolphin') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const arc = Math.sin(ts * 0.005 + cr.phase) * 0.12;
    c.rotate(arc);
    const tail = Math.sin(ts * 0.008 + cr.phase) * 3;
    c.beginPath();
    c.moveTo(s * 1.2, s * 0.06);
    c.quadraticCurveTo(s * 0.95, -s * 0.04, s * 0.78, -s * 0.16);
    c.quadraticCurveTo(s * 0.2, -s * 0.38, -s * 0.85, -s * 0.08 + tail * 0.3);
    c.lineTo(-s * 1.22, -s * 0.28 + tail);
    c.lineTo(-s * 1.08, tail * 0.4);
    c.lineTo(-s * 1.2, s * 0.28 + tail);
    c.lineTo(-s * 0.82, s * 0.1 + tail * 0.3);
    c.quadraticCurveTo(s * 0.15, s * 0.28, s * 0.85, s * 0.12);
    c.quadraticCurveTo(s * 1.05, s * 0.12, s * 1.2, s * 0.06);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.15, -s * 0.24);
    c.quadraticCurveTo(-s * 0.12, -s * 0.62, -s * 0.22, -s * 0.2);
    c.fill();
  } else if (cr.type === 'puffer') {
    c.scale(cr.dir, 1);
    const puff = 1 + Math.sin(ts * 0.004 + cr.phase) * 0.09;
    c.fillStyle = silColor;
    c.beginPath();
    c.ellipse(0, 0, s * 0.72 * puff, s * 0.62 * puff, 0, 0, Math.PI * 2);
    c.fill();
    // Tail fin & fluttering pectoral fin
    c.beginPath();
    c.moveTo(-s * 0.65 * puff, 0);
    c.lineTo(-s * 1.05, -s * 0.28);
    c.lineTo(-s * 1.05, s * 0.28);
    c.closePath();
    c.fill();
    c.strokeStyle = silColor;
    c.lineWidth = 1.4;
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      c.beginPath();
      c.moveTo(Math.cos(ang) * s * 0.62 * puff, Math.sin(ang) * s * 0.54 * puff);
      c.lineTo(Math.cos(ang) * s * 0.86 * puff, Math.sin(ang) * s * 0.76 * puff);
      c.stroke();
    }
  } else if (cr.type === 'seahorse') {
    c.scale(cr.dir, 1);
    c.strokeStyle = silColor;
    c.lineWidth = Math.max(3, s * 0.34);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -s * 0.85);
    c.bezierCurveTo(s * 0.55, -s * 0.75, -s * 0.35, -s * 0.1, s * 0.25, s * 0.35);
    c.bezierCurveTo(s * 0.5, s * 0.75, -s * 0.25, s * 0.98, -s * 0.18, s * 0.65);
    c.stroke();
    // Snout & fluttering dorsal fin
    c.lineWidth = Math.max(2, s * 0.18);
    c.beginPath();
    c.moveTo(s * 0.15, -s * 0.78);
    c.lineTo(s * 0.68, -s * 0.68);
    c.stroke();
    const flutter = Math.sin(ts * 0.015 + cr.phase) * 2;
    c.fillStyle = silColor;
    c.beginPath();
    c.moveTo(-s * 0.08, -s * 0.2);
    c.lineTo(-s * 0.45 + flutter * 0.4, -s * 0.05);
    c.lineTo(-s * 0.05, s * 0.15);
    c.closePath();
    c.fill();
  } else if (cr.type === 'stingray') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const ripple = Math.sin(ts * 0.005 + cr.phase) * s * 0.14;
    c.beginPath();
    c.moveTo(s * 0.9, 0);
    c.quadraticCurveTo(s * 0.1, -s * 0.78 + ripple, -s * 0.55, -s * 0.12);
    c.lineTo(-s * 0.55, s * 0.12);
    c.quadraticCurveTo(s * 0.1, s * 0.78 - ripple, s * 0.9, 0);
    c.fill();
    c.strokeStyle = silColor;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-s * 0.5, 0);
    c.quadraticCurveTo(-s * 1.1, ripple * 0.8, -s * 1.65, -ripple * 0.6);
    c.stroke();
  } else if (cr.type === 'swordfish') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const wag = Math.sin(ts * 0.008 + cr.phase) * 3;
    c.beginPath();
    c.moveTo(s * 1.75, 0);
    c.lineTo(s * 0.75, -s * 0.14);
    c.quadraticCurveTo(s * 0.15, -s * 0.34, -s * 0.85, -s * 0.08);
    c.lineTo(-s * 1.32, -s * 0.46 + wag);
    c.lineTo(-s * 1.06, wag * 0.4);
    c.lineTo(-s * 1.32, s * 0.46 + wag);
    c.lineTo(-s * 0.85, s * 0.08);
    c.quadraticCurveTo(s * 0.15, s * 0.28, s * 0.75, s * 0.1);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.35, -s * 0.22);
    c.quadraticCurveTo(s * 0.15, -s * 0.82, -s * 0.1, -s * 0.2);
    c.fill();
  } else if (cr.type === 'hammerhead') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const wag = Math.sin(ts * 0.0055 + cr.phase) * 3.5;
    c.beginPath();
    c.roundRect(s * 0.85, -s * 0.48, s * 0.28, s * 0.96, s * 0.08);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.9, -s * 0.14);
    c.quadraticCurveTo(s * 0.2, -s * 0.32, -s * 0.88, -s * 0.08);
    c.lineTo(-s * 1.42, -s * 0.5 + wag);
    c.lineTo(-s * 1.12, wag * 0.4);
    c.lineTo(-s * 1.32, s * 0.36 + wag);
    c.lineTo(-s * 0.82, s * 0.12);
    c.quadraticCurveTo(s * 0.2, s * 0.28, s * 0.9, s * 0.14);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.15, -s * 0.22);
    c.quadraticCurveTo(-s * 0.05, -s * 0.72, -s * 0.3, -s * 0.18);
    c.fill();
  } else if (cr.type === 'orca') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const wag = Math.sin(ts * 0.0035 + cr.phase) * 3.8;
    c.beginPath();
    c.moveTo(s * 1.15, s * 0.04);
    c.quadraticCurveTo(s * 0.7, -s * 0.38, -s * 0.15, -s * 0.28);
    c.lineTo(-s * 1.05, -s * 0.08 + wag * 0.4);
    c.lineTo(-s * 1.42, -s * 0.34 + wag);
    c.lineTo(-s * 1.22, wag * 0.4);
    c.lineTo(-s * 1.38, s * 0.28 + wag);
    c.lineTo(-s * 1.0, s * 0.1 + wag * 0.3);
    c.quadraticCurveTo(0, s * 0.32, s * 1.15, s * 0.04);
    c.fill();
    // Tall dorsal fin
    c.beginPath();
    c.moveTo(s * 0.18, -s * 0.26);
    c.lineTo(-s * 0.05, -s * 0.85);
    c.lineTo(-s * 0.25, -s * 0.24);
    c.fill();
    // Subtle pale eye patch
    c.fillStyle = 'rgba(226, 232, 240, 0.22)';
    c.beginPath();
    c.ellipse(s * 0.62, -s * 0.06, s * 0.16, s * 0.07, -0.15, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'nautilus') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    c.beginPath();
    c.arc(0, 0, s * 0.68, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = depthRatio > 0.45 ? 'rgba(253, 230, 138, 0.32)' : 'rgba(186, 230, 253, 0.24)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(s * 0.1, 0, s * 0.38, 0, Math.PI * 1.5);
    c.stroke();
    c.strokeStyle = silColor;
    c.lineWidth = 1.6;
    for (let t = -2; t <= 2; t++) {
      c.beginPath();
      c.moveTo(-s * 0.55, t * 2.4);
      c.quadraticCurveTo(-s * 0.95, t * 3.4 + Math.sin(ts * 0.005 + t) * 2.5, -s * 1.28, t * 2.8);
      c.stroke();
    }
  } else if (cr.type === 'eel') {
    c.scale(cr.dir, 1);
    c.strokeStyle = silColor;
    c.lineWidth = Math.max(4, s * 0.16);
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 10; i++) {
      const px = s * 0.85 - i * (s * 0.21);
      const py = Math.sin(ts * 0.0065 + i * 0.75 + cr.phase) * 5.5;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
    if (depthRatio > 0.45) {
      c.fillStyle = 'rgba(74, 222, 128, 0.5)';
      c.beginPath();
      c.arc(s * 0.88, -1.5, 1.8, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cr.type === 'dumbo') {
    c.scale(cr.dir, 1);
    const flap = Math.sin(ts * 0.006 + cr.phase) * 0.45;
    c.fillStyle = depthRatio > 0.65 ? 'rgba(244, 114, 182, 0.32)' : silColor;
    c.beginPath();
    c.ellipse(0, 0, s * 0.68, s * 0.78, 0, Math.PI, 0);
    c.lineTo(s * 0.68, s * 0.35);
    c.quadraticCurveTo(0, s * 0.55, -s * 0.68, s * 0.35);
    c.closePath();
    c.fill();
    // Flapping ear fins
    c.save();
    c.translate(-s * 0.15, -s * 0.42);
    c.rotate(flap);
    c.beginPath();
    c.ellipse(-s * 0.38, 0, s * 0.4, s * 0.2, -0.2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  } else if (cr.type === 'siphonophore') {
    c.scale(cr.dir, 1);
    const glow = depthRatio > 0.65 ? 'rgba(232, 121, 249, 0.52)' : 'rgba(56, 189, 248, 0.45)';
    c.strokeStyle = glow;
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const px = s * 0.9 - i * (s * 0.18);
      const py = Math.sin(ts * 0.0035 + i * 0.55 + cr.phase) * 7;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
    for (let i = 0; i <= 14; i += 2) {
      const px = s * 0.9 - i * (s * 0.18);
      const py = Math.sin(ts * 0.0035 + i * 0.55 + cr.phase) * 7;
      c.fillStyle = i === 0 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(56, 189, 248, 0.7)';
      c.beginPath();
      c.arc(px, py, i === 0 ? 3.2 : 1.7, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cr.type === 'narwhal') {
    c.scale(cr.dir, 1);
    c.fillStyle = silColor;
    const wag = Math.sin(ts * 0.003 + cr.phase) * 3.2;
    c.beginPath();
    c.moveTo(s * 0.95, 0);
    c.quadraticCurveTo(s * 0.5, -s * 0.32, -s * 0.3, -s * 0.22);
    c.lineTo(-s * 1.1, -s * 0.06 + wag * 0.4);
    c.lineTo(-s * 1.38, -s * 0.28 + wag);
    c.lineTo(-s * 1.22, wag * 0.4);
    c.lineTo(-s * 1.34, s * 0.24 + wag);
    c.lineTo(-s * 1.05, s * 0.08 + wag * 0.3);
    c.quadraticCurveTo(0, s * 0.26, s * 0.95, 0);
    c.fill();
    // Spiral ivory tusk
    c.strokeStyle = depthRatio > 0.55 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(226, 232, 240, 0.45)';
    c.lineWidth = 2.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(s * 0.9, -s * 0.03);
    c.lineTo(s * 1.75, -s * 0.08);
    c.stroke();
  } else if (cr.type === 'blue-whale') {
    c.scale(cr.dir, 1);
    const tailWag = Math.sin(ts * 0.0014 + cr.phase) * 5.5;

    // Subtle abyssal sapphire aura so the colossal whale emerges from the 14,000m dark
    const aura = c.createRadialGradient(0, 0, s * 0.25, 0, 0, s * 1.65);
    aura.addColorStop(0, 'rgba(37, 99, 235, 0.28)');
    aura.addColorStop(0.55, 'rgba(14, 165, 233, 0.12)');
    aura.addColorStop(1, 'rgba(14, 165, 233, 0)');
    c.fillStyle = aura;
    c.beginPath();
    c.ellipse(0, 0, s * 1.65, s * 0.7, 0, 0, Math.PI * 2);
    c.fill();

    // Massive streamlined blue whale body
    c.fillStyle = 'rgba(29, 78, 216, 0.78)';
    c.strokeStyle = 'rgba(96, 165, 250, 0.48)';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(s * 1.32, s * 0.04);
    c.quadraticCurveTo(s * 1.1, -s * 0.28, s * 0.15, -s * 0.27);
    c.quadraticCurveTo(-s * 0.48, -s * 0.24, -s * 1.25, -s * 0.05 + tailWag * 0.45);
    c.lineTo(-s * 1.62, -s * 0.34 + tailWag);
    c.lineTo(-s * 1.4, tailWag * 0.5);
    c.lineTo(-s * 1.58, s * 0.28 + tailWag);
    c.lineTo(-s * 1.22, s * 0.07 + tailWag * 0.35);
    c.quadraticCurveTo(-s * 0.45, s * 0.24, s * 0.35, s * 0.25);
    c.quadraticCurveTo(s * 1.05, s * 0.24, s * 1.32, s * 0.04);
    c.closePath();
    c.fill();
    c.stroke();

    // Small far-back dorsal fin
    c.fillStyle = 'rgba(30, 64, 175, 0.88)';
    c.beginPath();
    c.moveTo(-s * 0.42, -s * 0.19);
    c.quadraticCurveTo(-s * 0.52, -s * 0.34, -s * 0.62, -s * 0.17);
    c.closePath();
    c.fill();

    // Subtle paler blue underside & ventral throat pleats
    c.strokeStyle = 'rgba(147, 197, 253, 0.35)';
    c.lineWidth = 1.2;
    for (let g = 0; g < 5; g++) {
      const gy = s * (0.08 + g * 0.028);
      c.beginPath();
      c.moveTo(s * 1.12 - g * 4, gy);
      c.quadraticCurveTo(s * 0.72, gy + s * 0.03, s * 0.36, gy);
      c.stroke();
    }

    // Mottled pale-blue dorsal markings
    c.fillStyle = 'rgba(125, 211, 252, 0.26)';
    for (const [mx, my, mr] of [[0.55, -0.11, 3.2], [0.22, -0.14, 4.0], [-0.15, -0.10, 3.4], [-0.48, -0.07, 2.8], [0.75, -0.06, 2.4]]) {
      c.beginPath();
      c.ellipse(s * mx, s * my, mr * 1.4, mr * 0.75, -0.1, 0, Math.PI * 2);
      c.fill();
    }

    // Long swept-back pectoral flipper
    c.fillStyle = 'rgba(30, 58, 138, 0.9)';
    c.strokeStyle = 'rgba(125, 211, 252, 0.4)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(s * 0.45, s * 0.13);
    c.quadraticCurveTo(s * 0.12, s * 0.56, -s * 0.18, s * 0.46);
    c.quadraticCurveTo(s * 0.08, s * 0.26, s * 0.18, s * 0.14);
    c.closePath();
    c.fill();
    c.stroke();

    // Calm glowing eye
    c.fillStyle = 'rgba(186, 230, 253, 0.9)';
    c.beginPath();
    c.arc(s * 0.96, s * 0.01, 2.5, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'gulper') {
    c.scale(cr.dir, 1);
    const jaw = 0.25 + Math.abs(Math.sin(ts * 0.0025 + cr.phase)) * 0.25;
    // Large hinged pelican-like jaw
    c.fillStyle = 'rgba(30, 27, 75, 0.88)';
    c.strokeStyle = 'rgba(244, 114, 182, 0.42)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(s * 0.9, -s * 0.14);
    c.quadraticCurveTo(s * 0.5, -s * 0.3, s * 0.15, -s * 0.08);
    c.lineTo(s * 0.2, s * 0.14);
    c.quadraticCurveTo(s * 0.58, s * (0.36 + jaw * 0.22), s * 0.92, s * jaw);
    c.closePath();
    c.fill();
    c.stroke();
    // Long whip-like undulating tail with glowing lure at the tip
    c.strokeStyle = 'rgba(49, 46, 129, 0.9)';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    let tailX = s * 0.16;
    let tailY = 0;
    c.moveTo(tailX, tailY);
    for (let i = 1; i <= 10; i++) {
      tailX = s * 0.16 - i * (s * 0.18);
      tailY = Math.sin(ts * 0.005 + i * 0.65 + cr.phase) * 5.5;
      c.lineTo(tailX, tailY);
    }
    c.stroke();
    c.fillStyle = 'rgba(244, 114, 182, 0.9)';
    c.beginPath();
    c.arc(tailX, tailY, 2.8, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'sea-angel') {
    const wing = Math.sin(ts * 0.007 + cr.phase) * 0.48;
    c.fillStyle = 'rgba(168, 85, 247, 0.36)';
    c.strokeStyle = 'rgba(233, 213, 255, 0.45)';
    c.lineWidth = 1.1;
    // Translucent tapered body
    c.beginPath();
    c.moveTo(0, -s * 0.8);
    c.quadraticCurveTo(s * 0.34, -s * 0.2, 0, s * 0.95);
    c.quadraticCurveTo(-s * 0.34, -s * 0.2, 0, -s * 0.8);
    c.fill();
    c.stroke();
    // Flapping angel wings
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * s * 0.16, -s * 0.1);
      c.rotate(side * wing);
      c.fillStyle = 'rgba(56, 189, 248, 0.34)';
      c.beginPath();
      c.ellipse(side * s * 0.48, 0, s * 0.5, s * 0.24, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    // Glowing inner core
    c.fillStyle = 'rgba(253, 224, 71, 0.72)';
    c.beginPath();
    c.arc(0, -s * 0.25, s * 0.16, 0, Math.PI * 2);
    c.fill();
  } else if (cr.type === 'coelacanth') {
    c.scale(cr.dir, 1);
    c.fillStyle = 'rgba(30, 58, 138, 0.78)';
    c.strokeStyle = 'rgba(165, 243, 252, 0.32)';
    c.lineWidth = 1.3;
    const wag = Math.sin(ts * 0.0035 + cr.phase) * 2.5;
    c.beginPath();
    c.moveTo(s * 1.0, 0);
    c.quadraticCurveTo(s * 0.45, -s * 0.4, -s * 0.6, -s * 0.18);
    c.lineTo(-s * 1.18, -s * 0.36 + wag);
    c.lineTo(-s * 1.24, wag * 0.4);
    c.lineTo(-s * 1.18, s * 0.36 + wag);
    c.lineTo(-s * 0.6, s * 0.18);
    c.quadraticCurveTo(s * 0.45, s * 0.38, s * 1.0, 0);
    c.closePath();
    c.fill();
    c.stroke();
    // Lobed fins
    c.beginPath();
    c.ellipse(s * 0.05, -s * 0.36, s * 0.24, s * 0.12, -0.45, 0, Math.PI * 2);
    c.ellipse(-s * 0.15, s * 0.34, s * 0.22, s * 0.11, 0.45, 0, Math.PI * 2);
    c.fill();
    // Pale prehistoric scale speckles
    c.fillStyle = 'rgba(165, 243, 252, 0.45)';
    for (const [px, py] of [[0.35, -0.06], [0.1, 0.08], [-0.2, -0.05], [-0.4, 0.06]]) {
      c.beginPath();
      c.arc(s * px, s * py, 1.5, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cr.type === 'vampire-squid') {
    c.scale(cr.dir, 1);
    const pulse = Math.sin(ts * 0.004 + cr.phase) * 0.15;
    c.fillStyle = 'rgba(159, 18, 57, 0.62)';
    c.strokeStyle = 'rgba(253, 164, 175, 0.4)';
    c.lineWidth = 1.3;
    // Bell & webbed velvet cloak
    c.beginPath();
    c.moveTo(s * 0.9, 0);
    c.quadraticCurveTo(s * 0.45, -s * (0.48 + pulse * 0.3), -s * 0.45, -s * (0.42 + pulse));
    c.quadraticCurveTo(-s * 0.28, 0, -s * 0.45, s * (0.42 + pulse));
    c.quadraticCurveTo(s * 0.45, s * (0.48 + pulse * 0.3), s * 0.9, 0);
    c.closePath();
    c.fill();
    c.stroke();
    // Glowing sapphire eye
    c.fillStyle = 'rgba(56, 189, 248, 0.9)';
    c.beginPath();
    c.arc(s * 0.22, -s * 0.12, 2.2, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

let animFrameId = null;
let lastOceanTs = 0;
function drawOcean(ts) {
  if (document.hidden) {
    animFrameId = null;
    return;
  }
  if (typeof isWorldTheme === 'function' && isWorldTheme() && typeof drawWorldStreet === 'function') {
    if (ts) lastOceanTs = ts;
    drawWorldStreet(ts);
    animFrameId = requestAnimationFrame(drawOcean);
    return;
  }
  const dt = lastOceanTs && ts ? Math.min(50, Math.max(0, ts - lastOceanTs)) : 16;
  if (ts) lastOceanTs = ts;
  initDiveCreatures();
  if (!canvasLogicalW || !canvasLogicalH) resizeCanvas();
  const dpr = canvasDpr;
  const w = canvasLogicalW;
  const h = canvasLogicalH;
  if (w <= 0 || h <= 0) {
    animFrameId = requestAnimationFrame(drawOcean);
    return;
  }

  const animTs = state.settings.reducedMotion ? 0 : (ts || 0);
  const c = ctx2d;
  c.save();
  c.scale(dpr, dpr);

  const maxMeters = typeof getMaxMeters === 'function' ? getMaxMeters('music') : 14000;
  const da = state.diverAnim;
  let plungeVel = 0;
  let plungeProgress = 0;
  let plungeIntensity = 0;
  if (state.phase === 'home') {
    // Gentle surface view on Home / Packs / Archive tabs
    da.activePlunge = false;
    da.displayDepth += (0 - da.displayDepth) * 0.08;
    da.boostEnergy = Math.max(0, (da.boostEnergy || 0) * 0.88);
  } else if ((state.phase === 'recap' || state.phase === 'mp_recap') && da.caughtFish) {
    da.boostEnergy = Math.max(0, (da.boostEnergy || 0) * 0.9);
    if (da.reelActive) {
      const elapsed = performance.now() - da.reelStart;
      const dur = 1450 + Math.min(650, Math.round(da.fromDepth * 0.045));
      const p = Math.min(1, elapsed / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const prev = da.displayDepth;
      da.displayDepth = da.fromDepth * (1 - eased);
      plungeVel = Math.abs(prev - da.displayDepth);
      if (p >= 1) {
        da.displayDepth = 0;
        da.reelActive = false;
      }
    } else {
      da.displayDepth = 0;
    }
  } else if (da.activePlunge) {
    const elapsed = performance.now() - da.plungeStart;
    const p = Math.min(1, elapsed / da.plungeDuration);
    plungeProgress = p;
    const isExaggeratedPts = (da.lastPts || 0) > 15;
    // Exaggerated dive curve only above Too Clever (> 15 pts); calm ease otherwise
    let eased;
    if (isExaggeratedPts) {
      if (p < 0.07) {
        const k = p / 0.07;
        eased = 0.025 * k * k;
      } else {
        const k = (p - 0.07) / 0.93;
        eased = 0.025 + 0.975 * (1 - Math.pow(1 - k, 3.6));
      }
    } else {
      eased = 1 - Math.pow(1 - p, 4);
    }
    const prev = da.displayDepth;
    da.displayDepth = da.fromDepth + (da.toDepth - da.fromDepth) * Math.min(1, Math.max(0, eased));
    plungeVel = Math.max(0, (da.displayDepth - prev));
    if (da.lastPts === 0) {
      da.failRecoil = Math.sin(p * Math.PI * 3) * (1 - p);
      da.boostEnergy = 0;
    } else if (isExaggeratedPts) {
      const tierScale = Math.min(1.4, 0.55 + ((da.lastPts || 30) - 15) / 85);
      plungeIntensity = Math.sin(Math.pow(p, 0.65) * Math.PI) * tierScale;
      da.boostEnergy = Math.max(plungeIntensity, (da.boostEnergy || 0) * 0.92);
    } else {
      plungeIntensity = 0;
      da.boostEnergy = Math.max(0, (da.boostEnergy || 0) * 0.88);
    }
    if (p >= 1) {
      da.displayDepth = da.toDepth;
      da.activePlunge = false;
      da.failRecoil = 0;
    }
  } else {
    da.displayDepth += (state.targetDepthMeters - da.displayDepth) * 0.08;
    da.boostEnergy = Math.max(0, (da.boostEnergy || 0) * 0.9);
  }

  // Trigger unique underwater sonar sound & pulse ring every 500m during active descent
  const isDivingPhase = state.phase === 'playing' || state.phase === 'round_reveal' || state.phase === 'mp_waiting';
  if (isDivingPhase && !da.reelActive) {
    const curBucket = Math.floor(Math.max(0, da.displayDepth) / 500);
    const prevBucket = da.lastMilestone500 || 0;
    if (curBucket > prevBucket) {
      const steps = Math.min(4, curBucket - prevBucket);
      for (let s = 1; s <= steps; s++) {
        const milestoneM = (prevBucket + s) * 500;
        const delaySec = (s - 1) * 0.065;
        if (typeof SoundFX !== 'undefined' && typeof SoundFX.depthMilestone === 'function') {
          SoundFX.depthMilestone(milestoneM, delaySec);
        }
      }
      da.lastMilestone500 = curBucket;
      if (!state.settings.reducedMotion) {
        da.milestoneFlash = 1;
        if (!da.milestoneRings) da.milestoneRings = [];
        da.milestoneRings.push({
          r: 18,
          maxR: 165,
          alpha: 0.92,
          isMajor: (curBucket * 500) % 1000 === 0,
          label: `${(curBucket * 500).toLocaleString()}m`
        });
      }
    }
  }
  if (da.milestoneFlash > 0) {
    da.milestoneFlash = Math.max(0, da.milestoneFlash - dt * 0.003);
  }

  const odo = document.getElementById('liveDepthOdometer');
  if (odo) {
    const nextOdo = Math.round(da.displayDepth).toLocaleString();
    if (odo.textContent !== nextOdo) {
      odo.textContent = nextOdo;
    }
  }
  const zonePillEl = document.getElementById('liveZoneBadge');
  if (zonePillEl) {
    const scaledPts = Math.round((da.displayDepth / maxMeters) * 700);
    const z = getRankInfo(scaledPts);
    const nextZoneText = ((state.phase === 'recap' || state.phase === 'mp_recap') && da.caughtFish)
      ? (da.reelActive ? 'REELING IN CATCH...' : `CAUGHT: ${da.caughtFish.rarity.toUpperCase()}!`)
      : (da.displayDepth < 15 ? 'OCEAN SURFACE · 0M' : z.name.toUpperCase());
    if (zonePillEl.textContent !== nextZoneText) {
      zonePillEl.textContent = nextZoneText;
    }
    if (zonePillEl.dataset.zoneColor !== z.color) {
      zonePillEl.dataset.zoneColor = z.color;
      zonePillEl.style.color = z.color;
    }
  }

  const depthM = Math.max(0, da.displayDepth);
  const depthRatio = Math.min(1, depthM / maxMeters);
  const isPlunging = da.activePlunge && da.lastPts > 0;
  const isExaggeratedPlunge = isPlunging && (da.lastPts || 0) > 15;
  const boostAmt = Math.min(1.35, da.boostEnergy || 0);
  const scrollBoost = isExaggeratedPlunge
    ? Math.min(34, 1 + plungeVel * 0.34 + boostAmt * 5.5)
    : isPlunging
      ? Math.min(12, 1 + plungeVel * 0.14)
      : Math.max(1, 1 + boostAmt * 4);

  const camShakeAmp = (!state.settings.reducedMotion && isExaggeratedPlunge && boostAmt > 0.08)
    ? Math.min(6.5, boostAmt * 4.2)
    : 0;
  const camShakeX = camShakeAmp ? Math.sin(animTs * 0.085) * camShakeAmp * 0.72 : 0;
  const camShakeY = camShakeAmp ? Math.cos(animTs * 0.115) * camShakeAmp : 0;

  if (camShakeAmp) {
    c.translate(camShakeX, camShakeY);
  }

  const pxPerMeter = 0.28;
  // Set the 0m waterline at 35% of viewport height (35% sky, 65% ocean)
  const diverY = h * 0.35;
  const waterlineY = diverY + (0 - depthM) * pxPerMeter;
  const waterTopY = Math.max(0, waterlineY);

  // 1A. Full-Screen Twilight Coastal Sky above 0m Waterline
  if (waterlineY > -14) {
    const skyH = Math.min(h, Math.max(0, waterlineY + 14));
    const skyGrad = c.createLinearGradient(0, 0, 0, Math.max(80, waterlineY));
    skyGrad.addColorStop(0, '#070f2b');
    skyGrad.addColorStop(0.5, '#193366');
    skyGrad.addColorStop(0.84, '#3670a6');
    skyGrad.addColorStop(1, '#7dd3fc');
    c.fillStyle = skyGrad;
    c.fillRect(-20, -20, w + 40, skyH + 20);

    c.save();
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 83 + 17) % 97) * 0.01 * w;
      const sy = ((i * 31 + 9) % 68) * 0.01 * Math.max(40, waterlineY);
      const tw = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(animTs * 0.003 + i * 1.9));
      c.fillStyle = `rgba(248, 250, 252, ${tw})`;
      c.beginPath();
      c.arc(sx, sy, i % 3 === 0 ? 1.6 : 1.0, 0, Math.PI * 2);
      c.fill();
    }

    const sunX = w * 0.80;
    const sunY = waterlineY - 46;
    if (sunY > -50) {
      const sunGlow = c.createRadialGradient(sunX, sunY, 6, sunX, sunY, 82);
      sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      sunGlow.addColorStop(0.32, 'rgba(251, 146, 60, 0.4)');
      sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      c.fillStyle = sunGlow;
      c.beginPath();
      c.arc(sunX, sunY, 82, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fef9c3';
      c.beginPath();
      c.arc(sunX, sunY, 17, 0, Math.PI * 2);
      c.fill();
    }

    updateAndDrawSkyAirplane(c, w, waterlineY, ts || performance.now());

    const cloudSpan = w + 180;
    const cloudDrift = animTs * 0.008;
    c.fillStyle = 'rgba(224, 242, 254, 0.15)';
    for (let i = 0; i < 4; i++) {
      const cx = (((w * (0.14 + i * 0.28) + cloudDrift) % cloudSpan) + cloudSpan) % cloudSpan - 90;
      const cy = waterlineY - (34 + (i % 2) * 32);
      if (cy > -25 && cy < waterlineY - 12) {
        c.beginPath();
        c.ellipse(cx, cy, 48, 12, 0, 0, Math.PI * 2);
        c.ellipse(cx + 22, cy - 6, 30, 10, 0, 0, Math.PI * 2);
        c.ellipse(cx - 24, cy - 3, 26, 9, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    const birdSpan = w + 40;
    c.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    c.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const bx = (((w * (0.2 + i * 0.14) - animTs * 0.015) % birdSpan) + birdSpan) % birdSpan - 20;
      const by = waterlineY - (54 + (i % 3) * 16) + Math.sin(animTs * 0.005 + i) * 3.5;
      if (by > 10 && by < waterlineY - 14) {
        const wingY = Math.sin(animTs * 0.009 + i * 2) * 3.5;
        c.beginPath();
        c.moveTo(bx - 7, by + wingY);
        c.quadraticCurveTo(bx - 3.5, by - 3.5, bx, by);
        c.quadraticCurveTo(bx + 3.5, by - 3.5, bx + 7, by + wingY);
        c.stroke();
      }
    }

    updateAndDrawSkySnow(c, w, waterlineY, dt, animTs);
    c.restore();
  }

  // 1B. Full-Screen Underwater World (strictly below 0m waterline!)
  c.save();
  c.beginPath();
  if (waterlineY > -14) {
    c.moveTo(0, h);
    c.lineTo(0, waterlineY);
    for (let x = 0; x <= w + 18; x += 18) {
      const px = Math.min(x, w);
      const wy = waterlineY + Math.sin(px * 0.02 + animTs * 0.0034) * 5 + Math.cos(px * 0.011 - animTs * 0.002) * 2.5;
      c.lineTo(px, wy);
    }
    c.lineTo(w, h);
    c.closePath();
  } else {
    c.rect(0, 0, w, h);
  }
  c.clip();

  const pal = getOceanPalette(depthM, maxMeters);
  const bg = c.createLinearGradient(0, waterTopY, 0, h);
  bg.addColorStop(0, `rgb(${pal.top[0]}, ${pal.top[1]}, ${pal.top[2]})`);
  bg.addColorStop(1, `rgb(${pal.bot[0]}, ${pal.bot[1]}, ${pal.bot[2]})`);
  c.fillStyle = bg;
  c.fillRect(-20, waterTopY - 20, w + 40, h - waterTopY + 40);

  // 2. Volumetric Sunbeams descending from the waterline
  const sunbeamLimit = maxMeters * 0.32;
  if (depthM < sunbeamLimit) {
    const lightFactor = Math.pow(1 - depthM / sunbeamLimit, 1.4);
    c.save();
    for (let i = 0; i < 7; i++) {
      const rx = w * (0.04 + i * 0.16) + Math.sin(animTs * 0.0007 + i * 1.3) * 28;
      const beamW = 36 + (i % 3) * 24;
      const rg = c.createLinearGradient(rx, waterTopY, rx + 70, h);
      rg.addColorStop(0, `rgba(186, 240, 255, ${lightFactor * 0.22})`);
      rg.addColorStop(0.55, `rgba(125, 211, 252, ${lightFactor * 0.07})`);
      rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      c.fillStyle = rg;
      c.beginPath();
      c.moveTo(rx - beamW * 0.4, waterTopY - 8);
      c.lineTo(rx + beamW * 0.6, waterTopY - 8);
      c.lineTo(rx + beamW * 2.2, h);
      c.lineTo(rx - beamW * 0.2, h);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  // 3. Deep Trench Canyon Walls on far left/right in deeper ocean zones
  const wallStart = maxMeters * 0.26;
  if (depthM > wallStart) {
    const wallAlpha = Math.min(0.72, (depthM - wallStart) / (maxMeters * 0.43));
    const scrollY = depthM * 0.18;
    const step = 40;
    const baseY = Math.floor(scrollY / step) * step - scrollY;
    c.save();
    c.fillStyle = `rgba(2, 5, 14, ${wallAlpha})`;
    c.beginPath();
    c.moveTo(0, 0);
    for (let y = baseY - step; y <= h + step; y += step) {
      const wy = y + scrollY;
      const rx = 32 + Math.sin(wy * 0.03) * 24 + Math.cos(wy * 0.07) * 14;
      c.lineTo(rx, y);
    }
    c.lineTo(0, h + step);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(w, 0);
    for (let y = baseY - step; y <= h + step; y += step) {
      const wy = y + scrollY;
      const rx = w - (30 + Math.cos(wy * 0.035) * 22 + Math.sin(wy * 0.065) * 12);
      c.lineTo(rx, y);
    }
    c.lineTo(w, h + step);
    c.closePath();
    c.fill();
    c.restore();
  }

  // 4. Parallax Sea Creature Silhouettes across the full screen
  const sortedCreatures = [...da.creatures].sort((a, b) => a.layer - b.layer);
  for (const cr of sortedCreatures) {
    const xPad = Math.max(cr.type === 'blue-whale' ? 0.36 : 0.14, (cr.size * 2.2) / Math.max(320, w));
    const yPad = cr.type === 'blue-whale' ? 180 : 80;
    if (!state.settings.reducedMotion) {
      cr.xFrac += cr.dir * cr.speed * dt;
      if (cr.xFrac < -xPad) cr.xFrac = 1 + xPad;
      if (cr.xFrac > 1 + xPad) cr.xFrac = -xPad;
    }
    const cy = diverY + (cr.depthM - depthM) * (pxPerMeter * (0.65 + cr.layer * 0.35));
    if (cy < -yPad || cy > h + yPad) continue;
    const cx = cr.xFrac * w;
    const bob = state.settings.reducedMotion ? 0 : Math.sin(animTs * 0.0014 + cr.phase) * 5;
    c.save();
    c.translate(cx, cy + bob);
    drawCreatureSilhouette(c, cr, animTs * 0.55, depthRatio);
    c.restore();
  }

  // 5. Marine Snow & Bioluminescent Plankton
  if (!state.settings.reducedMotion && da.snow) {
    c.save();
    const dtScale = dt / 16;
    for (const sn of da.snow) {
      sn.y -= sn.speed * scrollBoost * 2.0 * dtScale;
      if (sn.y < -0.02) { sn.y = 1.02; sn.x = Math.random(); }
      const sx = sn.x * w;
      const sy = sn.y * h;
      if (sn.glow && depthRatio > 0.35) {
        c.fillStyle = depthRatio > 0.65 ? 'rgba(232, 121, 249, 0.55)' : 'rgba(45, 212, 191, 0.45)';
      } else {
        c.fillStyle = `rgba(226, 232, 240, ${0.22 - depthRatio * 0.08})`;
      }
      c.beginPath();
      c.arc(sx, sy, sn.r, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  // 6. Abundant Glossy Ambient Rising Bubbles
  if (!state.settings.reducedMotion && da.bubbles) {
    c.save();
    for (const b of da.bubbles) {
      const speedVar = 0.82 + Math.sin(b.wobble * 1.3 + b.flutterPhase) * 0.22;
      b.y -= b.speed * speedVar * scrollBoost * dt;
      b.x += b.drift * dt;
      b.wobble += b.wobbleSpeed * dt;
      if (b.x < -0.04) b.x = 1.04;
      if (b.x > 1.04) b.x = -0.04;
      if (b.y < -0.05) randomAmbientBubble(b, false);
      const bx = b.x * w + Math.sin(b.wobble) * b.wobbleAmp;
      const by = b.y * h;
      const alpha = b.alpha * (1 - depthRatio * 0.32);
      c.beginPath();
      c.arc(bx, by, b.r, 0, Math.PI * 2);
      c.fillStyle = `rgba(186, 230, 253, ${alpha * 0.24})`;
      c.fill();
      c.strokeStyle = `rgba(224, 242, 254, ${alpha * 0.68})`;
      c.lineWidth = 1;
      c.stroke();
      if (b.r > 2.4) {
        c.beginPath();
        c.arc(bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.24, 0, Math.PI * 2);
        c.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
        c.fill();
      }
    }
    c.restore();
  }

  // 7. Hook Plunge Kinematics & Vertical Hydro Speed-Lines (exaggerated only above Too Clever)
  const tierScale = Math.min(1.4, 0.55 + Math.max(0, (da.lastPts || 30) - 15) / 85);
  let plungeDropY = 0;
  let plungeJitterX = 0;
  if (!state.settings.reducedMotion && isExaggeratedPlunge) {
    if (plungeProgress < 0.07) {
      plungeDropY = -Math.sin((plungeProgress / 0.07) * Math.PI) * 14 * tierScale;
    } else {
      const k = (plungeProgress - 0.07) / 0.93;
      const maxDrop = Math.min(h * 0.13, 82);
      plungeDropY = Math.sin(Math.pow(k, 0.72) * Math.PI) * maxDrop * Math.min(1.2, 0.65 + tierScale * 0.4);
    }
    plungeJitterX = Math.sin(animTs * 0.095) * 3.4 * Math.min(1, boostAmt);
  } else if (!state.settings.reducedMotion && boostAmt > 0.02 && state.phase !== 'home') {
    plungeDropY = boostAmt * 18;
  }

  const diverX = w * 0.50 + (da.failRecoil ? da.failRecoil * 16 : 0) + plungeJitterX;
  const idleBob = state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.004) * 5;
  const surfaceBlend = Math.max(0, Math.min(1, 1 - depthM / 25));
  const drawDiverY = diverY + idleBob + surfaceBlend * 20 + plungeDropY + (da.failRecoil ? -Math.abs(da.failRecoil) * 12 : 0);

  if (!state.settings.reducedMotion && boostAmt > 0.05 && state.phase !== 'home') {
    c.save();
    const streakRgb = da.lastPts === 100
      ? '232, 121, 249'
      : da.lastPts >= 85
        ? '251, 146, 60'
        : da.lastPts >= 60
          ? '45, 212, 191'
          : '186, 230, 253';
    const lineCount = 30;
    for (let i = 0; i < lineCount; i++) {
      const nearCenter = i % 3 === 0;
      const lx = nearCenter
        ? diverX + (Math.sin(i * 7.3) * 0.5) * 260
        : ((i * 97 + 43) % 100) * 0.01 * w;
      const speedPx = (0.7 + (i % 5) * 0.25) * (1 + boostAmt * 2.2);
      const rawFrac = ((animTs * 0.0011 * speedPx + i * 0.137) % 1);
      const ly = h * (1.08 - rawFrac * 1.18);
      const streakLen = 36 + boostAmt * 95 + (i % 4) * 18;
      const edgeAlpha = Math.sin(rawFrac * Math.PI) * Math.min(0.65, boostAmt * 0.45);
      c.strokeStyle = i % 2 === 0
        ? `rgba(${streakRgb}, ${edgeAlpha.toFixed(3)})`
        : `rgba(224, 242, 254, ${(edgeAlpha * 0.78).toFixed(3)})`;
      c.lineWidth = nearCenter ? 2.1 : 1.3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(lx, ly);
      c.lineTo(lx, ly + streakLen);
      c.stroke();
    }
    c.restore();
  }

  c.restore(); // End underwater clip

  // 7A. Distant Horizon Boats & Yachts (behind foreground wave crests & fisherman)
  updateAndDrawPassingBoat(c, w, h, waterlineY, dt, animTs, ts || performance.now());

  // 7B. Animated Surface Wave Crests & Entry Splash Droplets
  if (waterlineY > -18 && waterlineY < h + 18) {
    c.save();
    c.strokeStyle = 'rgba(186, 230, 253, 0.38)';
    c.lineWidth = 2.2;
    c.beginPath();
    for (let x = 0; x <= w + 18; x += 18) {
      const px = Math.min(x, w);
      const wy = waterlineY - 3 + Math.sin(px * 0.017 - animTs * 0.0028) * 4;
      if (x === 0) c.moveTo(px, wy);
      else c.lineTo(px, wy);
    }
    c.stroke();

    c.strokeStyle = 'rgba(240, 249, 255, 0.85)';
    c.lineWidth = 2.8;
    c.beginPath();
    for (let x = 0; x <= w + 18; x += 18) {
      const px = Math.min(x, w);
      const wy = waterlineY + Math.sin(px * 0.02 + animTs * 0.0034) * 5 + Math.cos(px * 0.011 - animTs * 0.002) * 2.5;
      if (x === 0) c.moveTo(px, wy);
      else c.lineTo(px, wy);
    }
    c.stroke();

    if (da.splashDrops && da.splashDrops.length > 0 && !state.settings.reducedMotion) {
      for (let i = da.splashDrops.length - 1; i >= 0; i--) {
        const sp = da.splashDrops[i];
        sp.ox += sp.vx;
        sp.oy += sp.vy;
        sp.vy += 0.22;
        sp.life -= sp.decay;
        if (sp.life <= 0) { da.splashDrops.splice(i, 1); continue; }
        c.fillStyle = `rgba(224, 242, 254, ${sp.life * 0.92})`;
        c.beginPath();
        c.arc(diverX + sp.ox, waterlineY + sp.oy, sp.r, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  // 8. Full-Screen Scrolling Depth Ruler on the Right Edge (during active dive/recap)
  if (state.phase !== 'home') {
    const firstMark = Math.floor((depthM - diverY / pxPerMeter) / 250) * 250;
    const lastMark = depthM + (h - diverY) / pxPerMeter + 250;
    c.save();
    c.font = '700 11px "Space Mono", monospace';
    c.textAlign = 'right';
    for (let m = Math.max(0, firstMark); m <= lastMark; m += 250) {
      const y = diverY + (m - depthM) * pxPerMeter;
      if (y < 64 || y > h - 20) continue;
      const isMajor = m % 1000 === 0;
      c.strokeStyle = isMajor ? 'rgba(125, 211, 252, 0.42)' : 'rgba(148, 163, 184, 0.16)';
      c.lineWidth = isMajor ? 1.5 : 1;
      c.beginPath();
      c.moveTo(w - (isMajor ? 62 : 26), y);
      c.lineTo(w - 10, y);
      c.stroke();
      if (m % 500 === 0) {
        c.fillStyle = isMajor ? 'rgba(224, 242, 254, 0.85)' : 'rgba(148, 163, 184, 0.55)';
        c.fillText(`${m.toLocaleString()}m`, w - 12, y - 4);
      }
    }
    c.restore();
  }

  // 9. Dense Plunge Bubble Wake
  if (da.plungeBubbles && da.plungeBubbles.length > 0 && !state.settings.reducedMotion) {
    c.save();
    for (let i = da.plungeBubbles.length - 1; i >= 0; i--) {
      const pb = da.plungeBubbles[i];
      pb.ox += pb.vx;
      pb.oy += pb.vy;
      pb.vy *= 0.985;
      pb.life -= pb.decay;
      if (pb.life <= 0) { da.plungeBubbles.splice(i, 1); continue; }
      const bx = diverX + pb.ox;
      const by = drawDiverY + pb.oy;
      c.beginPath();
      c.arc(bx, by, pb.r, 0, Math.PI * 2);
      c.fillStyle = `rgba(${pb.tint}, ${pb.life * 0.3})`;
      c.fill();
      c.strokeStyle = `rgba(${pb.tint}, ${pb.life * 0.85})`;
      c.lineWidth = 1.2;
      c.stroke();
      if (pb.r > 2.4) {
        c.beginPath();
        c.arc(bx - pb.r * 0.3, by - pb.r * 0.3, pb.r * 0.25, 0, Math.PI * 2);
        c.fillStyle = `rgba(255, 255, 255, ${pb.life * 0.9})`;
        c.fill();
      }
    }
    c.restore();
  }

  // 10A. Boat & Angler Character floating on the 0m Ocean Surface!
  if (typeof da.boatOffsetX !== 'number') da.boatOffsetX = state.phase === 'home' ? 0 : -54;
  const targetBoatOffset = state.phase === 'home' ? 0 : -54;
  da.boatOffsetX = state.settings.reducedMotion
    ? targetBoatOffset
    : da.boatOffsetX + (targetBoatOffset - da.boatOffsetX) * 0.1;
  const boatX = diverX + da.boatOffsetX;
  const boatWaveY = waterlineY + (state.settings.reducedMotion ? 0 : Math.sin(boatX * 0.02 + (ts || 0) * 0.0034) * 4.5);
  const boatRock = state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.0024) * 0.07;
  let rodTipX = diverX;
  let rodTipY = -12;

  const boatScale = 1.38;

  if (waterlineY > -75 && waterlineY < h + 65) {
    c.save();
    c.translate(boatX, boatWaveY);
    c.rotate(boatRock);
    c.scale(boatScale, boatScale);

    c.fillStyle = '#92400e';
    c.strokeStyle = '#f59e0b';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-36, -4);
    c.lineTo(38, -4);
    c.quadraticCurveTo(32, 13.5, 15, 14.5);
    c.lineTo(-20, 14.5);
    c.quadraticCurveTo(-32, 12.5, -36, -4);
    c.closePath();
    c.fill();
    c.stroke();

    c.fillStyle = '#38bdf8';
    c.fillRect(-27, 0, 56, 3);

    const isIdleOnBoat = state.phase === 'home';
    drawBoatChristmasDecor(c, ts, isIdleOnBoat);

    if (isIdleOnBoat) {
      const now = ts || 0;
      const beat = state.settings.reducedMotion ? 0 : Math.sin(now * 0.0055);
      const headBob = beat * 1.6;
      const speakerPulse = state.settings.reducedMotion ? 0 : Math.abs(beat) * 0.65;

      // Stowed candy-cane fishing rod leaning peacefully at the stern
      drawCandyCaneRod(c, () => {
        c.moveTo(-14, -4);
        c.lineTo(-32, -33);
      });
      // Festive gold & holly reel + tip ornament
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(-18, -10.5, 3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#16a34a';
      c.beginPath();
      c.arc(-18, -10.5, 1.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(-32, -33, 2, 0, Math.PI * 2);
      c.fill();

      // Seated legs resting along the boat bench
      c.strokeStyle = '#991b1b';
      c.lineWidth = 5;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(-5, -5);
      c.lineTo(5, -6.5);
      c.lineTo(7, -1.5);
      c.stroke();

      // Seated Santa-suited Angler bobbing gently to the radio
      const torsoY = -20 + headBob * 0.35;
      c.fillStyle = '#dc2626';
      c.beginPath();
      c.roundRect(-14, torsoY, 16, 17, 6);
      c.fill();
      // White fur coat trim & belt with gold buckle
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.roundRect(-14, torsoY + 13.5, 16, 3.5, 1.8);
      c.fill();
      c.fillStyle = '#0f172a';
      c.fillRect(-14, torsoY + 9, 16, 2.8);
      c.fillStyle = '#fbbf24';
      c.fillRect(-7.5, torsoY + 8.6, 3.6, 3.6);

      // Relaxed red sleeve + white cuff resting toward the radio
      c.strokeStyle = '#ef4444';
      c.lineWidth = 3.8;
      c.beginPath();
      c.moveTo(-3, -14 + headBob * 0.35);
      c.lineTo(6.5, -9);
      c.stroke();
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.arc(6.5, -9, 2.2, 0, Math.PI * 2);
      c.fill();

      // Head, Headphones & Santa Hat
      c.save();
      c.translate(-5, -27 + headBob);
      c.rotate(beat * 0.06);
      c.scale(0.95, 0.95);
      drawAnglerHead(c);
      c.restore();

      // Portable Retro Radio on the bow deck
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(27, -15);
      c.lineTo(32.5, -26);
      c.stroke();
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.arc(32.5, -26, 1.5, 0, Math.PI * 2);
      c.fill();

      // Radio handle
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(17.5, -15);
      c.lineTo(17.5, -17.5);
      c.lineTo(25.5, -17.5);
      c.lineTo(25.5, -15);
      c.stroke();

      // Radio body
      c.fillStyle = '#1e293b';
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 1.4;
      c.beginPath();
      c.roundRect(14, -15, 16, 11, 2.5);
      c.fill();
      c.stroke();

      // Pulsing speaker & glowing tuning dial
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.arc(19.2, -9.5, 3 + speakerPulse, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 1;
      c.stroke();

      c.fillStyle = '#fbbf24';
      c.fillRect(24, -12, 4.2, 2.2);
      c.fillStyle = '#f472b6';
      c.beginPath();
      c.arc(26, -7.5, 1.2, 0, Math.PI * 2);
      c.fill();

      // Radiating soundwaves & floating musical notes from the radio
      if (!state.settings.reducedMotion) {
        for (let r = 0; r < 2; r++) {
          const waveP = ((now * 0.0014 + r * 0.5) % 1);
          const waveAlpha = Math.sin(waveP * Math.PI) * 0.58;
          c.strokeStyle = `rgba(56, 189, 248, ${waveAlpha.toFixed(3)})`;
          c.lineWidth = 1.3;
          c.beginPath();
          c.arc(26, -22, 4 + waveP * 11, -Math.PI * 0.78, -Math.PI * 0.22);
          c.stroke();
        }
        c.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
        c.textAlign = 'center';
        for (let n = 0; n < 3; n++) {
          const np = ((now * 0.00055 + n / 3) % 1);
          const nx = 22 + Math.sin(now * 0.004 + n * 2.1) * 5.5 + (n - 1) * 4;
          const ny = -20 - np * 24;
          const na = Math.sin(np * Math.PI) * 0.9;
          c.fillStyle = n % 2 === 0 ? `rgba(125, 211, 252, ${na})` : `rgba(244, 114, 182, ${na})`;
          c.fillText(notes[n % notes.length], nx, ny);
        }
      }

      rodTipX = boatX - 32 * boatScale;
      rodTipY = boatWaveY - 33 * boatScale;
    } else {
      // Active Fishing Pose (Santa Suit)
      c.fillStyle = '#dc2626';
      c.beginPath();
      c.roundRect(-10, -24, 18, 20, 6);
      c.fill();
      // White fur hem & black belt + gold buckle
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.roundRect(-10, -7.5, 18, 3.5, 1.8);
      c.fill();
      c.fillStyle = '#0f172a';
      c.fillRect(-10, -13, 18, 3);
      c.fillStyle = '#fbbf24';
      c.fillRect(-2.5, -13.5, 4, 4);

      c.save();
      c.translate(0, -31);
      drawAnglerHead(c);
      c.restore();

      // Red sleeve + white fur cuff & Arched Candy-Cane Fishing Rod
      c.strokeStyle = '#ef4444';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(4, -18);
      c.lineTo(18, -22);
      c.stroke();
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.arc(17.5, -21.8, 2.3, 0, Math.PI * 2);
      c.fill();

      const bend = ((state.phase === 'recap' || state.phase === 'mp_recap') && da.caughtFish)
        ? 15
        : isExaggeratedPlunge
          ? 16 + Math.min(10, boostAmt * 9)
          : isPlunging
            ? 9
            : 4 + Math.min(8, boostAmt * 6);
      drawCandyCaneRod(c, () => {
        c.moveTo(15, -21);
        c.quadraticCurveTo(36, -42 - (bend * 0.2), 48, -32 + bend);
      });
      // Festive gold & green ornament reel + golden tip bell
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(21, -24, 3.4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#16a34a';
      c.beginPath();
      c.arc(21, -24, 1.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(48, -32 + bend, 2.2, 0, Math.PI * 2);
      c.fill();

      const localTipX = 48 * boatScale;
      const localTipY = (-32 + bend) * boatScale;
      rodTipX = boatX + localTipX * Math.cos(boatRock) - localTipY * Math.sin(boatRock);
      rodTipY = boatWaveY + localTipX * Math.sin(boatRock) + localTipY * Math.cos(boatRock);
    }
    c.restore();
  } else {
    rodTipX = diverX;
    rodTipY = -8;
  }

  // 10B & 10C. Fishing Hook Vignette, Line, Hydro Wake, Hook, Lure & Caught Fish
  if (state.phase !== 'home') {
    const isShowingCatchAtBoat = (state.phase === 'recap' || state.phase === 'mp_recap') && da.caughtFish && !da.reelActive;
    const hookX = isShowingCatchAtBoat ? rodTipX : diverX;
    const hookY = isShowingCatchAtBoat
      ? Math.min(waterlineY - 4, rodTipY + 40 + (state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.005) * 3.5))
      : drawDiverY;

    // Exaggerated Fishing-Hook Spotlight Vignette during higher-rarity plunges (> Too Clever),
    // falling back to a calm deep-sea vignette at depth on lower tiers
    const maxDim = Math.max(w, h);
    const exagFactor = state.settings.reducedMotion ? 0 : Math.min(1, boostAmt);
    const depthVig = depthRatio > 0.2 ? Math.min(0.84, (depthRatio - 0.2) * 1.05) : 0;
    const vigStrength = Math.min(0.94, Math.max(depthVig, exagFactor > 0.02 ? 0.32 + depthVig * 0.55 + exagFactor * 0.42 : 0));

    const spotRgb = da.lastPts === 0 && da.activePlunge
      ? '244, 63, 94'
      : da.lastPts === 100
        ? '232, 121, 249'
        : da.lastPts >= 85
          ? '251, 146, 60'
          : da.lastPts >= 60
            ? '45, 212, 191'
            : '56, 189, 248';

    if (vigStrength > 0.01) {
      const innerR = Math.max(30, 74 - exagFactor * 38 - depthRatio * 14);
      const outerR = Math.max(220, maxDim * (0.72 - exagFactor * 0.34));
      const vig = c.createRadialGradient(hookX, hookY, innerR, hookX, hookY, outerR);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(0.38, `rgba(2, 8, 24, ${(vigStrength * (0.28 + exagFactor * 0.12)).toFixed(3)})`);
      vig.addColorStop(0.72, `rgba(1, 4, 16, ${(vigStrength * (0.64 + exagFactor * 0.1)).toFixed(3)})`);
      vig.addColorStop(1, `rgba(0, 1, 7, ${vigStrength.toFixed(3)})`);
      c.fillStyle = vig;
      c.fillRect(-20, -20, w + 40, h + 40);

      if (exagFactor > 0.02) {
        const spotHalo = c.createRadialGradient(hookX, hookY, 8, hookX, hookY, innerR * 1.9);
        spotHalo.addColorStop(0, `rgba(${spotRgb}, ${(exagFactor * 0.28).toFixed(3)})`);
        spotHalo.addColorStop(0.55, `rgba(${spotRgb}, ${(exagFactor * 0.09).toFixed(3)})`);
        spotHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = spotHalo;
        c.beginPath();
        c.arc(hookX, hookY, innerR * 1.9, 0, Math.PI * 2);
        c.fill();
      }
    }

    // 500m Sonar Milestone Rings radiating from the hook
    if (da.milestoneRings && da.milestoneRings.length > 0 && !state.settings.reducedMotion) {
      c.save();
      for (let i = da.milestoneRings.length - 1; i >= 0; i--) {
        const mr = da.milestoneRings[i];
        mr.r += (mr.maxR - mr.r) * 0.09 + 2.4;
        mr.alpha *= 0.945;
        if (mr.alpha < 0.02 || mr.r >= mr.maxR) {
          da.milestoneRings.splice(i, 1);
          continue;
        }
        const ringColor = mr.isMajor ? '253, 224, 71' : '56, 189, 248';
        c.beginPath();
        c.arc(hookX, hookY, mr.r, 0, Math.PI * 2);
        c.strokeStyle = `rgba(${ringColor}, ${mr.alpha.toFixed(3)})`;
        c.lineWidth = mr.isMajor ? 2.6 : 1.8;
        c.stroke();

        if (mr.label) {
          c.font = '700 11px "Space Mono", monospace';
          c.textAlign = 'center';
          c.fillStyle = `rgba(${ringColor}, ${Math.min(1, mr.alpha * 1.15).toFixed(3)})`;
          c.fillText(mr.label, hookX, hookY - mr.r - 6);
        }
      }
      c.restore();
    }

    // Rising bubble wake behind hook (amplified only on higher-rarity plunges)
    if (!state.settings.reducedMotion && hookY > waterlineY) {
      da.hookWakeOffset = (da.hookWakeOffset || 0) + dt * (isExaggeratedPlunge ? 0.28 + boostAmt * 0.14 : isPlunging ? 0.14 : 0.05);
      c.save();
      const wakeCount = isExaggeratedPlunge ? 32 : isPlunging ? 16 : 8;
      const wakeSpan = isExaggeratedPlunge ? 185 : 115;
      for (let i = 0; i < wakeCount; i++) {
        const phase = ((da.hookWakeOffset + i * (wakeSpan / wakeCount)) % wakeSpan);
        const bx = hookX + Math.sin(animTs * 0.009 + i * 1.6) * (isExaggeratedPlunge ? 30 : isPlunging ? 18 : 11);
        const by = hookY - 14 - phase;
        if (by < waterlineY) continue;
        const br = Math.max(1.2, (isExaggeratedPlunge ? 5.6 : 4.8) - phase * 0.025);
        const a = Math.min(phase / 18, 1) * (1 - phase / wakeSpan);
        c.beginPath();
        c.arc(bx, by, br, 0, Math.PI * 2);
        c.fillStyle = da.lastPts === 0 && da.activePlunge ? `rgba(251, 113, 133, ${a * 0.35})` : `rgba(186, 230, 253, ${a * 0.34})`;
        c.fill();
        c.strokeStyle = da.lastPts === 0 && da.activePlunge ? `rgba(251, 113, 133, ${a * 0.8})` : `rgba(224, 242, 254, ${a * 0.82})`;
        c.lineWidth = 1;
        c.stroke();
      }
      c.restore();
    }

    // Taut Fishing Line (with tension glow & vibration on higher-rarity plunges)
    c.save();
    c.strokeStyle = isExaggeratedPlunge
      ? `rgba(${spotRgb}, 0.9)`
      : (depthRatio > 0.5 ? 'rgba(186, 230, 253, 0.72)' : 'rgba(241, 245, 249, 0.86)');
    c.lineWidth = isExaggeratedPlunge ? 2.1 : 1.6;
    c.beginPath();
    c.moveTo(rodTipX, rodTipY);
    const midX = (rodTipX + hookX) * 0.5 + (isExaggeratedPlunge ? Math.sin(animTs * 0.05) * 2.2 : isPlunging ? 0 : Math.sin(animTs * 0.003) * 3.5);
    const midY = (rodTipY + hookY) * 0.5;
    c.quadraticCurveTo(midX, midY, hookX, hookY - 15);
    c.stroke();
    c.restore();

    // Hydrodynamic Cavitation Bow-Wave Cone around Hook during Plunge
    if (!state.settings.reducedMotion && boostAmt > 0.08 && !isShowingCatchAtBoat) {
      c.save();
      c.translate(hookX, hookY);
      const coneScale = 0.8 + Math.min(0.6, boostAmt * 0.5);
      const coneAlpha = Math.min(0.75, boostAmt * 0.65);
      c.strokeStyle = `rgba(224, 242, 254, ${(coneAlpha * 0.78).toFixed(3)})`;
      c.lineWidth = 2.2;
      c.lineCap = 'round';
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 26 * coneScale);
        c.quadraticCurveTo(side * 22 * coneScale, 4, side * 34 * coneScale, -48 * coneScale);
        c.stroke();
      }
      c.strokeStyle = `rgba(${spotRgb}, ${(coneAlpha * 0.62).toFixed(3)})`;
      c.lineWidth = 4.2;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 24 * coneScale);
        c.quadraticCurveTo(side * 16 * coneScale, 2, side * 24 * coneScale, -34 * coneScale);
        c.stroke();
      }
      c.restore();
    }

    // Hook + Lure + Caught Fish
    c.save();
    c.translate(hookX, hookY);
    const sway = isExaggeratedPlunge
      ? Math.sin(animTs * 0.032) * 0.08
      : isPlunging
        ? Math.sin(animTs * 0.02) * 0.05
        : da.failRecoil
          ? da.failRecoil * 0.45
          : Math.sin(animTs * 0.0032) * 0.1;
    c.rotate(sway);
    if (!state.settings.reducedMotion && boostAmt > 0.05 && !isShowingCatchAtBoat) {
      const stretch = Math.min(0.22, boostAmt * 0.16);
      c.scale(1 - stretch * 0.45, 1 + stretch);
    }

    const auraColor = da.lastPts === 0 && da.activePlunge
      ? 'rgba(244, 63, 94, 0.55)'
      : (isShowingCatchAtBoat && da.caughtFish)
        ? 'rgba(253, 224, 71, 0.6)'
        : da.lastPts === 100
          ? 'rgba(232, 121, 249, 0.78)'
          : da.lastPts >= 85
            ? 'rgba(251, 146, 60, 0.68)'
            : 'rgba(56, 189, 248, 0.56)';
    const auraRadius = isExaggeratedPlunge ? 74 : isShowingCatchAtBoat ? 56 : isPlunging ? 48 : 38;
    const aura = c.createRadialGradient(0, 0, 4, 0, 0, auraRadius);
    aura.addColorStop(0, auraColor);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, auraRadius, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = da.lastPts === 0 && da.activePlunge
      ? '#fb7185'
      : da.lastPts === 100 ? '#e879f9' : da.lastPts >= 85 ? '#fb923c' : da.lastPts >= 60 ? '#2dd4bf' : '#38bdf8';
    c.beginPath();
    c.arc(0, -11, 7.5, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#f8fafc';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = '#040916';
    c.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
    c.textAlign = 'center';
    c.fillText('♪', 0, -7.5);

    c.strokeStyle = '#e2e8f0';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -4);
    c.lineTo(0, 14);
    c.arc(8, 14, 8, Math.PI, 0, true);
    c.lineTo(16, 8);
    c.lineTo(12, 11.5);
    c.stroke();

    if ((state.phase === 'recap' || state.phase === 'mp_recap') && da.caughtFish) {
      const cf = da.caughtFish;
      const wiggle = state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.013) * 0.14;
      const fishImg = getCatchCanvasImage(cf);
      c.save();
      c.translate(12, 18);
      c.rotate(wiggle);
      // Soft bioluminescent halo behind the actual stylized animal
      const cGlow = c.createRadialGradient(0, 22, 4, 0, 22, 34);
      cGlow.addColorStop(0, cf.color + '66');
      cGlow.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = cGlow;
      c.beginPath();
      c.arc(0, 22, 34, 0, Math.PI * 2);
      c.fill();
      if (fishImg && fishImg.complete && fishImg.naturalWidth > 0) {
        c.drawImage(fishImg, -30, -4, 60, 60);
      }
      c.restore();
    }
    c.restore();
  }

  // 11. Screen Flash, Sonar Shockwaves & Outcome Particle Bursts
  if (screenFlash.alpha > 0.005) {
    c.fillStyle = `rgba(${screenFlash.color}, ${screenFlash.alpha})`;
    c.fillRect(-20, -20, w + 40, h + 40);
    screenFlash.alpha *= 0.9;
  }

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.r += (sw.maxR - sw.r) * 0.11 + 2;
    sw.alpha *= 0.92;
    c.beginPath();
    c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    c.strokeStyle = `rgba(${sw.color}, ${sw.alpha})`;
    c.lineWidth = sw.lw;
    c.stroke();
    if (sw.alpha < 0.02 || sw.r >= sw.maxR) shockwaves.splice(i, 1);
  }

  for (let i = burstParticles.length - 1; i >= 0; i--) {
    const bp = burstParticles[i];
    bp.x += bp.vx;
    bp.y += bp.vy;
    bp.vy += bp.gravity;
    bp.vx *= 0.985;
    bp.life -= bp.decay;
    if (bp.life <= 0) { burstParticles.splice(i, 1); continue; }
    c.save();
    c.globalAlpha = Math.max(0, bp.life);
    if (bp.glyph) {
      c.font = `bold ${15 + bp.size * 1.8}px "Plus Jakarta Sans", sans-serif`;
      c.fillStyle = bp.color;
      c.fillText(bp.glyph, bp.x, bp.y);
    } else {
      c.beginPath();
      c.arc(bp.x, bp.y, bp.size, 0, Math.PI * 2);
      c.fillStyle = bp.color;
      c.fill();
    }
    c.restore();
  }

  c.restore();
  animFrameId = requestAnimationFrame(drawOcean);
}

