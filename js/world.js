// =========================================================================
// Full-Screen World Street, Wonders of the World & Paper Plane Engine
// =========================================================================

const WORLD_LANDMARKS = [
  { distM: -120, name: 'Big Ben',             place: 'London',        type: 'bigben',     scale: 1.0 },
  { distM: 290,  name: 'Eiffel Tower',        place: 'Paris',         type: 'eiffel',     scale: 1.1 },
  { distM: 750,  name: 'Statue of Liberty',   place: 'New York',      type: 'liberty',    scale: 1.0 },
  { distM: 1220, name: 'Golden Gate Bridge',  place: 'San Francisco', type: 'goldengate', scale: 1.05 },
  { distM: 1720, name: 'Colosseum',           place: 'Rome',          type: 'colosseum',  scale: 1.05 },
  { distM: 2180, name: 'Tower of Pisa',       place: 'Italy',         type: 'pisa',       scale: 1.0 },
  { distM: 2680, name: 'Pyramids of Giza',    place: 'Egypt',         type: 'pyramids',   scale: 1.15 },
  { distM: 3170, name: 'Parthenon',           place: 'Athens',        type: 'parthenon',  scale: 1.0 },
  { distM: 3670, name: 'Stonehenge',          place: 'England',       type: 'stonehenge', scale: 1.0 },
  { distM: 4160, name: 'Petra Treasury',      place: 'Jordan',        type: 'petra',      scale: 1.05 },
  { distM: 4650, name: 'Taj Mahal',           place: 'Agra, India',   type: 'tajmahal',   scale: 1.1 },
  { distM: 5150, name: 'Christ the Redeemer', place: 'Rio',           type: 'redeemer',   scale: 1.05 },
  { distM: 5640, name: 'Chichén Itzá',        place: 'Mexico',        type: 'chichen',    scale: 1.05 },
  { distM: 6140, name: 'Machu Picchu',        place: 'Peru',          type: 'machupicchu',scale: 1.1 },
  { distM: 6630, name: 'Great Wall',          place: 'China',         type: 'greatwall',  scale: 1.1 },
  { distM: 7120, name: 'Angkor Wat',          place: 'Cambodia',      type: 'angkor',     scale: 1.05 },
  { distM: 7620, name: 'Mt. Fuji & Pagoda',   place: 'Japan',         type: 'fuji',       scale: 1.1 },
  { distM: 8110, name: 'Sydney Opera House',  place: 'Australia',     type: 'sydney',     scale: 1.05 },
  { distM: 8610, name: 'Burj Khalifa',        place: 'Dubai',         type: 'burj',       scale: 1.15 },
  { distM: 9100, name: 'Rapa Nui Moai',       place: 'Easter Island', type: 'moai',       scale: 1.05 }
];

function smoothstep01(edge0, edge1, x) {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const u = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return u * u * (3 - 2 * u);
}

function getWorldSkyPalette(distM) {
  const stops = [
    { d: 0,    top: [7, 11, 34],    mid: [17, 24, 64],   bot: [38, 42, 92]    }, // Starry night
    { d: 1820, top: [5, 10, 30],    mid: [14, 26, 68],   bot: [30, 52, 102]   }, // Midnight sapphire
    { d: 3640, top: [10, 12, 42],   mid: [28, 26, 78],   bot: [58, 40, 96]    }, // Violet dusk horizon
    { d: 5460, top: [6, 10, 32],    mid: [18, 28, 72],   bot: [34, 62, 104]   }, // Cosmic cobalt
    { d: 7280, top: [5, 9, 28],     mid: [14, 22, 58],   bot: [26, 48, 88]    }, // Deep velvet night
    { d: 9100, top: [4, 7, 24],     mid: [12, 24, 58],   bot: [22, 54, 86]    }  // Aurora horizon
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    if (distM <= b.d) {
      const t = (distM - a.d) / (b.d - a.d);
      return {
        top: lerpColor(a.top, b.top, t),
        mid: lerpColor(a.mid, b.mid, t),
        bot: lerpColor(a.bot, b.bot, t)
      };
    }
  }
  const last = stops[stops.length - 1];
  return { top: last.top, mid: last.mid, bot: last.bot };
}

function getTransitionSkyPalette(introSky, nightSky, t) {
  const k = Math.max(0, Math.min(1, t));
  if (k <= 0.001) return introSky;
  if (k >= 0.999) return nightSky;
  const stops = [
    { p: 0.00, pal: introSky },
    { p: 0.34, pal: { top: [32, 48, 118], mid: [178, 82, 122], bot: [251, 146, 60] } },  // Golden sunset
    { p: 0.68, pal: { top: [14, 20, 60],  mid: [48, 40, 118],  bot: [118, 52, 138] } }, // Violet twilight
    { p: 1.00, pal: nightSky }
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    if (k <= b.p) {
      const local = (k - a.p) / (b.p - a.p);
      const eased = local * local * (3 - 2 * local);
      return {
        top: lerpColor(a.pal.top, b.pal.top, eased),
        mid: lerpColor(a.pal.mid, b.pal.mid, eased),
        bot: lerpColor(a.pal.bot, b.pal.bot, eased)
      };
    }
  }
  return nightSky;
}

const worldSkyState = {
  factor: null,
  from: 0,
  to: 0,
  start: 0,
  duration: 0,
  animating: false
};

function resetWorldSkyState() {
  worldSkyState.factor = null;
  worldSkyState.animating = false;
}

function resolveWorldSkyFactor(da, now) {
  const targetSky = (state.phase === 'home' && state.view === 'daily' && state.worldSkyIntro) ? 1 : 0;

  if (state.phase === 'home' && state.view === 'daily' && da.worldPanning) {
    const p = Math.min(1, (now - da.worldPanStart) / (da.worldPanDuration || 1600));
    const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const skyFactor = 1 - eased;
    worldSkyState.factor = skyFactor;
    worldSkyState.to = 0;
    worldSkyState.animating = false;
    return skyFactor;
  }

  if (worldSkyState.factor === null || state.settings.reducedMotion) {
    worldSkyState.factor = targetSky;
    worldSkyState.to = targetSky;
    worldSkyState.animating = false;
    return targetSky;
  }

  if (!worldSkyState.animating && Math.abs(worldSkyState.factor - targetSky) > 0.002) {
    worldSkyState.from = worldSkyState.factor;
    worldSkyState.to = targetSky;
    worldSkyState.start = now;
    worldSkyState.duration = targetSky === 0 ? 1150 : 800;
    worldSkyState.animating = true;
  } else if (worldSkyState.animating && worldSkyState.to !== targetSky) {
    worldSkyState.from = worldSkyState.factor;
    worldSkyState.to = targetSky;
    worldSkyState.start = now;
    worldSkyState.duration = targetSky === 0 ? 1150 : 800;
  }

  if (worldSkyState.animating) {
    const p = Math.min(1, (now - worldSkyState.start) / worldSkyState.duration);
    const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    worldSkyState.factor = worldSkyState.from + (worldSkyState.to - worldSkyState.from) * eased;
    if (p >= 1) {
      worldSkyState.factor = worldSkyState.to;
      worldSkyState.animating = false;
    }
  }

  return worldSkyState.factor;
}

let celestialOffscreen = null;
function drawWorldSunToMoon(c, dpr, w, h, streetY, skyFactor, animTs) {
  const t = Math.max(0, Math.min(1, 1 - skyFactor));
  const moveEase = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const topClear = w < 768 ? 72 : 66;

  const sunX = w * 0.82;
  const sunY = Math.max(topClear + 14, h * 0.18);
  const moonX = w * 0.81;
  const moonY = Math.max(topClear + 10, Math.min(streetY - 46, streetY * 0.32));
  const arcDip = Math.sin(t * Math.PI) * Math.min(26, h * 0.035);

  const cx = sunX + (moonX - sunX) * moveEase;
  const cy = sunY + (moonY - sunY) * moveEase + arcDip;
  if (cy > streetY - 8) return;

  const r = 21 + (16.5 - 21) * moveEase;
  const sunAmt = Math.max(0, 1 - t / 0.62);
  const moonAmt = smoothstep01(0.32, 0.95, t);
  const moonMorph = smoothstep01(0.16, 0.92, t);

  // Warm solar corona & sunset aura (crossfading smoothly out as twilight deepens)
  if (sunAmt > 0.01) {
    const warmEdge = lerpColor([251, 146, 60], [244, 114, 182], smoothstep01(0.18, 0.6, t));
    const glowR = 88 * (0.65 + 0.35 * sunAmt);
    const sunGlow = c.createRadialGradient(cx, cy, r * 0.3, cx, cy, glowR);
    sunGlow.addColorStop(0, `rgba(254, 240, 138, ${(0.92 * sunAmt).toFixed(3)})`);
    sunGlow.addColorStop(0.36, `rgba(${warmEdge[0]}, ${warmEdge[1]}, ${warmEdge[2]}, ${(0.44 * sunAmt).toFixed(3)})`);
    sunGlow.addColorStop(1, `rgba(${warmEdge[0]}, ${warmEdge[1]}, ${warmEdge[2]}, 0)`);
    c.fillStyle = sunGlow;
    c.beginPath();
    c.arc(cx, cy, glowR, 0, Math.PI * 2);
    c.fill();

    // Subtle rotating solar rays that retract during the sun-to-moon transition
    if (!state.settings.reducedMotion && sunAmt > 0.08) {
      c.save();
      c.translate(cx, cy);
      c.rotate(animTs * 0.00022);
      const rayCount = 10;
      const rayInner = r + 3;
      const rayOuter = r + 14 * sunAmt;
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2;
        const pulse = 0.72 + 0.28 * Math.sin(animTs * 0.0025 + i * 1.3);
        const len = rayInner + (rayOuter - rayInner) * pulse;
        const grad = c.createLinearGradient(
          Math.cos(ang) * rayInner, Math.sin(ang) * rayInner,
          Math.cos(ang) * len, Math.sin(ang) * len
        );
        grad.addColorStop(0, `rgba(254, 243, 199, ${(0.42 * sunAmt).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(254, 243, 199, 0)');
        c.strokeStyle = grad;
        c.lineWidth = 2.0;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(Math.cos(ang) * rayInner, Math.sin(ang) * rayInner);
        c.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        c.stroke();
      }
      c.restore();
    }
  }

  // Cool silver-blue lunar halo fading in seamlessly
  if (moonAmt > 0.01) {
    const moonGlowR = 66 * (0.72 + 0.28 * moonAmt);
    const moonGlow = c.createRadialGradient(cx, cy, r * 0.35, cx, cy, moonGlowR);
    moonGlow.addColorStop(0, `rgba(226, 232, 240, ${(0.34 * moonAmt).toFixed(3)})`);
    moonGlow.addColorStop(0.4, `rgba(148, 163, 184, ${(0.16 * moonAmt).toFixed(3)})`);
    moonGlow.addColorStop(0.72, `rgba(56, 189, 248, ${(0.07 * moonAmt).toFixed(3)})`);
    moonGlow.addColorStop(1, 'rgba(148, 163, 184, 0)');
    c.fillStyle = moonGlow;
    c.beginPath();
    c.arc(cx, cy, moonGlowR, 0, Math.PI * 2);
    c.fill();
  }

  // Offscreen eclipse-to-crescent carve so stars & gradient sky show cleanly behind the dark limb
  const size = 72;
  const half = size / 2;
  if (!celestialOffscreen) {
    celestialOffscreen = document.createElement('canvas');
  }
  const targetPx = Math.round(size * dpr);
  if (celestialOffscreen.width !== targetPx || celestialOffscreen.height !== targetPx) {
    celestialOffscreen.width = targetPx;
    celestialOffscreen.height = targetPx;
  }

  const oc = celestialOffscreen.getContext('2d');
  oc.save();
  oc.setTransform(dpr, 0, 0, dpr, 0, 0);
  oc.clearRect(0, 0, size, size);

  const midWarm = lerpColor([254, 249, 195], [253, 186, 116], smoothstep01(0.15, 0.45, t));
  const coreCol = lerpColor(midWarm, [241, 245, 249], smoothstep01(0.45, 0.9, t));
  const rimCol = lerpColor([253, 224, 71], [203, 213, 225], smoothstep01(0.35, 0.9, t));

  const discGrad = oc.createRadialGradient(half - r * 0.28, half - r * 0.25, r * 0.15, half, half, r);
  discGrad.addColorStop(0, `rgb(${coreCol[0]}, ${coreCol[1]}, ${coreCol[2]})`);
  discGrad.addColorStop(1, `rgb(${rimCol[0]}, ${rimCol[1]}, ${rimCol[2]})`);
  oc.fillStyle = discGrad;
  oc.beginPath();
  oc.arc(half, half, r, 0, Math.PI * 2);
  oc.fill();

  if (moonMorph > 0.02) {
    // Subtle lunar craters/maria emerging on the lit crescent
    oc.save();
    oc.beginPath();
    oc.arc(half, half, r, 0, Math.PI * 2);
    oc.clip();
    oc.fillStyle = `rgba(148, 163, 184, ${(0.18 * moonMorph).toFixed(3)})`;
    const craters = [
      [-0.36, -0.10, 0.18],
      [-0.14,  0.38, 0.14],
      [-0.50,  0.24, 0.10]
    ];
    for (const [ox, oy, cr] of craters) {
      oc.beginPath();
      oc.arc(half + r * ox, half + r * oy, r * cr, 0, Math.PI * 2);
      oc.fill();
    }
    oc.restore();

    // Eclipse shadow sweeps inward from top-right to sculpt the crescent moon
    const sweepEase = 1 - Math.pow(1 - moonMorph, 2.15);
    const sx = half + r * (2.15 + (0.38 - 2.15) * sweepEase);
    const sy = half + r * (-1.08 + (-0.19 + 1.08) * sweepEase);
    const shadowR = r * (0.95 - 0.07 * sweepEase);
    const feather = r * 0.18 * (1 - sweepEase * 0.85);

    oc.globalCompositeOperation = 'destination-out';
    const cutGrad = oc.createRadialGradient(sx, sy, Math.max(0, shadowR - feather), sx, sy, shadowR + feather);
    cutGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    cutGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    oc.fillStyle = cutGrad;
    oc.beginPath();
    oc.arc(sx, sy, shadowR + feather, 0, Math.PI * 2);
    oc.fill();
    oc.globalCompositeOperation = 'source-over';
  }
  oc.restore();

  c.drawImage(celestialOffscreen, cx - half, cy - half, size, size);

  // Delicate earthshine rim + twinkling companion star once crescent forms
  if (moonMorph > 0.4) {
    const rimAlpha = 0.08 * smoothstep01(0.4, 1, moonMorph);
    c.save();
    c.strokeStyle = `rgba(203, 213, 225, ${rimAlpha.toFixed(3)})`;
    c.lineWidth = 0.9;
    c.beginPath();
    c.arc(cx, cy, r - 0.5, -Math.PI * 0.42, Math.PI * 0.35);
    c.stroke();
    c.restore();
  }

  if (moonMorph > 0.78) {
    const starFade = smoothstep01(0.78, 1, moonMorph);
    const twinkle = state.settings.reducedMotion ? 1 : (0.65 + 0.35 * Math.sin(animTs * 0.004));
    const spX = cx + r * 0.96;
    const spY = cy - r * 0.72;
    const arm = 3.8 * starFade * twinkle;
    c.save();
    c.strokeStyle = `rgba(248, 250, 252, ${(0.82 * starFade * twinkle).toFixed(3)})`;
    c.lineWidth = 1.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(spX - arm, spY);
    c.lineTo(spX + arm, spY);
    c.moveTo(spX, spY - arm);
    c.lineTo(spX, spY + arm);
    c.stroke();
    c.restore();
  }
}

// --- Landmark-Relevant World Biomes (Smoothly Transitioning Behind the Skyline) ---
const WORLD_BIOMES = {
  metropolis: {
    farDay: [78, 114, 152], farNight: [22, 34, 66],
    nearDay: [54, 96, 92],  nearNight: [18, 42, 54],
    shape: 'hills'
  },
  bay: {
    farDay: [134, 146, 112], farNight: [34, 48, 68],
    nearDay: [110, 128, 78], nearNight: [26, 44, 58],
    shape: 'cliffs'
  },
  mediterranean: {
    farDay: [118, 138, 96],  farNight: [30, 44, 62],
    nearDay: [88, 118, 66],  nearNight: [24, 48, 46],
    shape: 'hills'
  },
  desert: {
    farDay: [218, 154, 78],  farNight: [62, 44, 54],
    nearDay: [192, 116, 46], nearNight: [48, 34, 44],
    shape: 'dunes'
  },
  moor: {
    farDay: [82, 118, 108],  farNight: [24, 42, 58],
    nearDay: [58, 98, 78],   nearNight: [18, 44, 46],
    shape: 'hills'
  },
  canyon: {
    farDay: [188, 96, 86],   farNight: [68, 32, 48],
    nearDay: [154, 66, 58],  nearNight: [52, 24, 38],
    shape: 'canyon'
  },
  river: {
    farDay: [64, 128, 108],  farNight: [20, 48, 56],
    nearDay: [44, 108, 82],  nearNight: [16, 46, 48],
    shape: 'hills'
  },
  jungle: {
    farDay: [38, 114, 82],   farNight: [14, 44, 46],
    nearDay: [22, 88, 58],   nearNight: [10, 36, 36],
    shape: 'lush'
  },
  mountains: {
    farDay: [88, 108, 138],  farNight: [28, 38, 68],
    nearDay: [62, 82, 108],  nearNight: [20, 30, 56],
    shape: 'peaks'
  },
  sakura: {
    farDay: [112, 114, 152], farNight: [32, 34, 68],
    nearDay: [84, 96, 118],  nearNight: [24, 30, 58],
    shape: 'peaks'
  },
  ocean: {
    farDay: [64, 124, 148],  farNight: [18, 42, 74],
    nearDay: [48, 102, 118], nearNight: [14, 36, 64],
    shape: 'cliffs'
  }
};

const WORLD_BIOME_ZONES = [
  { maxM: 1020,  id: 'metropolis' },    // Big Ben, Eiffel Tower, Statue of Liberty
  { maxM: 1520,  id: 'bay' },           // Golden Gate Bridge
  { maxM: 2440,  id: 'mediterranean' }, // Colosseum, Tower of Pisa
  { maxM: 2940,  id: 'desert' },        // Pyramids of Giza
  { maxM: 3440,  id: 'mediterranean' }, // Parthenon
  { maxM: 3920,  id: 'moor' },          // Stonehenge
  { maxM: 4410,  id: 'canyon' },        // Petra Treasury
  { maxM: 4910,  id: 'river' },         // Taj Mahal
  { maxM: 5900,  id: 'jungle' },        // Christ the Redeemer, Chichen Itza
  { maxM: 6880,  id: 'mountains' },     // Machu Picchu, Great Wall
  { maxM: 7380,  id: 'jungle' },        // Angkor Wat
  { maxM: 7880,  id: 'sakura' },        // Mt. Fuji & Pagoda
  { maxM: 8360,  id: 'ocean' },         // Sydney Opera House
  { maxM: 8860,  id: 'desert' },        // Burj Khalifa
  { maxM: 99999, id: 'ocean' }          // Rapa Nui Moai & Pacific Horizon
];

function getBiomeBlendAt(distM) {
  const halfBlend = 125;
  for (let i = 0; i < WORLD_BIOME_ZONES.length; i++) {
    const z = WORLD_BIOME_ZONES[i];
    if (distM <= z.maxM) {
      if (i < WORLD_BIOME_ZONES.length - 1 && distM > z.maxM - halfBlend) {
        const next = WORLD_BIOME_ZONES[i + 1];
        const raw = (distM - (z.maxM - halfBlend)) / (halfBlend * 2);
        const t = raw * raw * (3 - 2 * raw);
        return { primary: WORLD_BIOMES[z.id], secondary: WORLD_BIOMES[next.id], t, id: z.id };
      }
      if (i > 0 && distM < WORLD_BIOME_ZONES[i - 1].maxM + halfBlend) {
        const prev = WORLD_BIOME_ZONES[i - 1];
        const raw = (distM - (prev.maxM - halfBlend)) / (halfBlend * 2);
        const t = raw * raw * (3 - 2 * raw);
        return { primary: WORLD_BIOMES[prev.id], secondary: WORLD_BIOMES[z.id], t, id: z.id };
      }
      return { primary: WORLD_BIOMES[z.id], secondary: WORLD_BIOMES[z.id], t: 0, id: z.id };
    }
  }
  return { primary: WORLD_BIOMES.ocean, secondary: WORLD_BIOMES.ocean, t: 0, id: 'ocean' };
}

function getBiomeTerrainOffset(shape, p, layer) {
  const f = layer === 0 ? 0.0055 : 0.008;
  const amp = layer === 0 ? 1 : 0.78;
  switch (shape) {
    case 'dunes': {
      // Sweeping asymmetric sand-dune swells
      const s = Math.sin(p * f * 0.9 + layer * 1.4);
      const sharp = Math.pow((s + 1) * 0.5, 1.45) * 2 - 1;
      return (28 + sharp * 18 + Math.sin(p * f * 0.42) * 8) * amp;
    }
    case 'canyon': {
      // Flat-topped stepped sandstone mesas
      const wave = Math.sin(p * f * 0.78 + layer * 1.8) + 0.45 * Math.cos(p * f * 1.55);
      const plateau = Math.max(-1, Math.min(1, wave * 2.1));
      return (32 + plateau * 24) * amp;
    }
    case 'peaks': {
      // Sharp jagged alpine & Andean mountain peaks
      const tri1 = 1 - Math.abs(((p * f * 0.52 + layer * 0.35) % 2 + 2) % 2 - 1) * 2;
      const tri2 = 1 - Math.abs(((p * f * 0.96 + 0.6) % 2 + 2) % 2 - 1) * 2;
      return (44 + tri1 * 28 + tri2 * 14) * amp;
    }
    case 'cliffs': {
      // Coastal headlands dipping down to open harbor water
      const headland = Math.max(0, Math.sin(p * f * 0.68 + layer * 1.2));
      return (14 + headland * 30 + Math.cos(p * f * 1.6) * 5) * amp;
    }
    case 'lush': {
      // Rounded tropical karst domes & dense canopy waves
      const dome = Math.abs(Math.sin(p * f * 0.85 + layer));
      return (30 + dome * 28 + Math.sin(p * f * 2.4) * 5) * amp;
    }
    case 'hills':
    default:
      return (28 + Math.sin(p * f + layer) * 16 + Math.cos(p * f * 2.1) * 9) * amp;
  }
}

function getBlendedBiomeColor(blend, keyDay, keyNight, nightFactor) {
  const c1 = lerpColor(blend.primary[keyDay], blend.primary[keyNight], nightFactor);
  if (blend.t <= 0.001) return c1;
  const c2 = lerpColor(blend.secondary[keyDay], blend.secondary[keyNight], nightFactor);
  return lerpColor(c1, c2, blend.t);
}

function drawWorldBiome(c, w, streetY, worldOriginX, distM, pxPerMeter, nightFactor, ts) {
  const stepX = 20;
  const parallaxShift = distM * pxPerMeter * 0.42;

  const sampleRidgeY = (layer) => {
    const pts = [];
    for (let x = 0; x <= w + stepX; x += stepX) {
      const mWorld = (x - worldOriginX) / pxPerMeter;
      const blend = getBiomeBlendAt(mWorld);
      const p = x + parallaxShift * (layer === 0 ? 0.65 : 1.0);
      const h1 = getBiomeTerrainOffset(blend.primary.shape, p, layer);
      const h2 = blend.t > 0.001 ? getBiomeTerrainOffset(blend.secondary.shape, p, layer) : h1;
      const offset = h1 + (h2 - h1) * blend.t;
      pts.push({ x, y: streetY - (layer === 0 ? 16 : 6) - offset, mWorld, blend });
    }
    return pts;
  };

  const makeHorizontalBiomeGrad = (keyDay, keyNight, alpha) => {
    const grad = c.createLinearGradient(0, 0, w, 0);
    const stops = 10;
    for (let i = 0; i <= stops; i++) {
      const frac = i / stops;
      const mWorld = (frac * w - worldOriginX) / pxPerMeter;
      const col = getBlendedBiomeColor(getBiomeBlendAt(mWorld), keyDay, keyNight, nightFactor);
      grad.addColorStop(frac, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${alpha})`);
    }
    return grad;
  };

  const farPts = sampleRidgeY(0);
  const nearPts = sampleRidgeY(1);

  c.save();

  // 1. Far Biome Ridge (Mountains, Mesas, Dunes, Karst Domes, Rolling Hills)
  c.fillStyle = makeHorizontalBiomeGrad('farDay', 'farNight', 0.66 + nightFactor * 0.16);
  c.beginPath();
  c.moveTo(0, streetY);
  for (const pt of farPts) c.lineTo(pt.x, pt.y);
  c.lineTo(w + stepX, streetY);
  c.closePath();
  c.fill();

  // Snowcaps on high alpine & sakura peaks (drawn on far ridge before near ridge)
  for (let i = 1; i < farPts.length - 1; i++) {
    const prev = farPts[i - 1], curr = farPts[i], next = farPts[i + 1];
    const isMountain = curr.blend.id === 'mountains' || curr.blend.id === 'sakura';
    if (isMountain && curr.y < prev.y && curr.y < next.y && (streetY - curr.y) > 54) {
      c.fillStyle = `rgba(241, 245, 249, ${0.72 - nightFactor * 0.25})`;
      c.beginPath();
      c.moveTo(curr.x, curr.y);
      c.lineTo(curr.x - 14, curr.y + 16);
      c.lineTo(curr.x - 4, curr.y + 12);
      c.lineTo(curr.x + 3, curr.y + 15);
      c.lineTo(curr.x + 14, curr.y + 16);
      c.closePath();
      c.fill();
    }
  }

  // 2. Near Biome Ridge
  c.fillStyle = makeHorizontalBiomeGrad('nearDay', 'nearNight', 0.80 + nightFactor * 0.12);
  c.beginPath();
  c.moveTo(0, streetY);
  for (const pt of nearPts) c.lineTo(pt.x, pt.y);
  c.lineTo(w + stepX, streetY);
  c.closePath();
  c.fill();

  // 4. Biome-Specific Surface Details (Dune crests, Canyon strata, Foliage, Mist, Water & Boats)
  for (let i = 0; i < nearPts.length; i += 2) {
    const pt = nearPts[i];
    const id = pt.blend.id;
    const ridgeH = streetY - pt.y;

    if (id === 'desert' && i < nearPts.length - 2) {
      // Sunlit / moonlit sand dune ridge highlights
      const nxt = nearPts[i + 2];
      c.strokeStyle = nightFactor > 0.45 ? 'rgba(251, 191, 36, 0.18)' : 'rgba(254, 240, 138, 0.36)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(pt.x, pt.y + 1);
      c.lineTo(nxt.x, nxt.y + 1);
      c.stroke();
    } else if (id === 'canyon' && i < nearPts.length - 2 && ridgeH > 32) {
      // Stratified horizontal sandstone bands
      c.fillStyle = 'rgba(253, 186, 116, 0.18)';
      c.fillRect(pt.x, pt.y + 10, stepX * 2 + 1, 3);
      c.fillStyle = 'rgba(124, 45, 18, 0.25)';
      c.fillRect(pt.x, pt.y + 19, stepX * 2 + 1, 2.5);
    } else if (id === 'mediterranean' && i % 4 === 0 && ridgeH > 22) {
      // Slender Mediterranean cypress clusters
      c.fillStyle = nightFactor > 0.5 ? 'rgba(6, 78, 59, 0.72)' : 'rgba(21, 94, 58, 0.65)';
      c.beginPath();
      c.ellipse(pt.x, pt.y - 4, 3.5, 11, 0, 0, Math.PI * 2);
      c.ellipse(pt.x + 8, pt.y - 2, 2.8, 8.5, 0, 0, Math.PI * 2);
      c.fill();
    } else if (id === 'jungle' && i % 4 === 0) {
      // Lush rainforest canopy domes & distant palm silhouettes
      c.fillStyle = nightFactor > 0.5 ? 'rgba(6, 78, 59, 0.75)' : 'rgba(20, 104, 68, 0.62)';
      c.beginPath();
      c.arc(pt.x, pt.y + 2, 11, Math.PI, 0);
      c.arc(pt.x + 14, pt.y + 4, 9, Math.PI, 0);
      c.fill();
    } else if (id === 'sakura' && i % 4 === 0) {
      // Soft pink cherry-blossom groves along the slopes
      c.fillStyle = nightFactor > 0.5 ? 'rgba(219, 39, 119, 0.45)' : 'rgba(249, 168, 212, 0.72)';
      c.beginPath();
      c.arc(pt.x, pt.y + 1, 9, 0, Math.PI * 2);
      c.arc(pt.x + 11, pt.y + 3, 7, 0, Math.PI * 2);
      c.fill();
    }
  }

  // Solid ground strip right behind the sidewalk so all houses & landmarks sit cleanly on terrain
  c.fillStyle = makeHorizontalBiomeGrad('nearDay', 'nearNight', 0.92);
  c.fillRect(0, streetY - 12, w, 4);

  // Soft Highland Mist / Rainforest Haze / Drifting Sakura Petals
  const centerBiome = getBiomeBlendAt(distM).id;
  if (!state.settings.reducedMotion && (centerBiome === 'moor' || centerBiome === 'jungle' || centerBiome === 'mountains')) {
    const mistPeriod = 190;
    const mistDrift = ((ts || 0) * 0.012) % mistPeriod;
    c.fillStyle = `rgba(241, 245, 249, ${0.14 - nightFactor * 0.06})`;
    for (let mx = -mistPeriod; mx < w + mistPeriod; mx += mistPeriod) {
      c.beginPath();
      c.ellipse(mx + mistDrift, streetY - 26, 75, 8, 0, 0, Math.PI * 2);
      c.fill();
    }
  } else if (!state.settings.reducedMotion && centerBiome === 'sakura') {
    const petalSpanX = w + 40;
    const petalSpanY = Math.max(60, streetY * 0.45);
    for (let p = 0; p < 16; p++) {
      const px = (((p * 97 + (ts || 0) * 0.028) % petalSpanX) + petalSpanX) % petalSpanX - 20;
      const pyOffset = (p * 53 + (ts || 0) * 0.016) % petalSpanY;
      const py = streetY - 12 - pyOffset;
      const vFrac = pyOffset / petalSpanY;
      const alpha = Math.sin(vFrac * Math.PI) * 0.72;
      c.fillStyle = `rgba(251, 207, 232, ${alpha.toFixed(3)})`;
      c.beginPath();
      c.ellipse(px, py, 2.5, 1.4, (ts || 0) * 0.002 + p, 0, Math.PI * 2);
      c.fill();
    }
  }

  c.restore();
}

function drawWorldLandmark(c, lm, x, baseY, nightFactor, ts, nearAmt = 0) {
  const sc = (lm.scale || 1) * 1.05;
  const lit = nightFactor > 0.35;
  c.save();
  c.globalAlpha = 1;
  c.translate(x, baseY);
  c.scale(sc, sc);
  if (nearAmt > 0.05) {
    const lmGlow = c.createRadialGradient(0, -56, 8, 0, -56, 95);
    lmGlow.addColorStop(0, `rgba(253, 224, 71, ${0.22 * nearAmt})`);
    lmGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    c.fillStyle = lmGlow;
    c.beginPath();
    c.arc(0, -56, 95, 0, Math.PI * 2);
    c.fill();
  }

  switch (lm.type) {
    case 'eiffel': {
      c.fillStyle = lit ? '#334155' : '#475569';
      c.strokeStyle = lit ? 'rgba(253, 224, 71, 0.55)' : 'rgba(226, 232, 240, 0.35)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-28, 0);
      c.quadraticCurveTo(-11, -55, -3, -135);
      c.lineTo(0, -154);
      c.lineTo(3, -135);
      c.quadraticCurveTo(11, -55, 28, 0);
      c.lineTo(15, 0);
      c.arc(0, 0, 15, 0, Math.PI, true);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = lit ? '#fde047' : '#94a3b8';
      c.fillRect(-16, -42, 32, 4);
      c.fillRect(-10, -82, 20, 4);
      if (lit) {
        c.fillStyle = 'rgba(254, 240, 138, 0.85)';
        c.beginPath();
        c.arc(0, -154, 3, 0, Math.PI * 2);
        c.fill();
      }
      break;
    }
    case 'bigben': {
      c.fillStyle = lit ? '#78350f' : '#b45309';
      c.fillRect(-14, -108, 28, 108);
      c.fillStyle = lit ? '#334155' : '#475569';
      c.beginPath();
      c.moveTo(-16, -108);
      c.lineTo(0, -148);
      c.lineTo(16, -108);
      c.closePath();
      c.fill();
      c.fillStyle = lit ? '#fef08a' : '#fef9c3';
      c.beginPath();
      c.arc(0, -90, 9, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#1e293b';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(0, -90);
      c.lineTo(0, -95);
      c.moveTo(0, -90);
      c.lineTo(4, -88);
      c.stroke();
      break;
    }
    case 'liberty': {
      c.fillStyle = '#64748b';
      c.fillRect(-16, -42, 32, 42);
      c.fillStyle = '#14b8a6';
      c.beginPath();
      c.moveTo(-11, -42);
      c.lineTo(-7, -102);
      c.lineTo(7, -102);
      c.lineTo(11, -42);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(0, -110, 6.5, 0, Math.PI * 2);
      c.fill();
      // Crown spikes
      c.strokeStyle = '#5eead4';
      c.lineWidth = 1.4;
      for (let a = -3; a <= 3; a++) {
        c.beginPath();
        c.moveTo(0, -114);
        c.lineTo(a * 3.5, -124);
        c.stroke();
      }
      // Raised torch arm
      c.strokeStyle = '#14b8a6';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(6, -95);
      c.lineTo(16, -128);
      c.stroke();
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(16, -133, 4.5, 0, Math.PI * 2);
      c.fill();
      break;
    }
    case 'goldengate': {
      c.strokeStyle = '#dc2626';
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(-42, 0);
      c.lineTo(-42, -102);
      c.moveTo(42, 0);
      c.lineTo(42, -102);
      c.stroke();
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-84, -32);
      c.lineTo(84, -32);
      c.stroke();
      c.strokeStyle = '#f87171';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-84, -34);
      c.quadraticCurveTo(-60, -40, -42, -98);
      c.quadraticCurveTo(0, -34, 42, -98);
      c.quadraticCurveTo(60, -40, 84, -34);
      c.stroke();
      break;
    }
    case 'colosseum': {
      c.fillStyle = '#d6b48c';
      c.beginPath();
      c.moveTo(-54, 0);
      c.lineTo(-54, -54);
      c.lineTo(-8, -68);
      c.lineTo(54, -44);
      c.lineTo(54, 0);
      c.closePath();
      c.fill();
      c.fillStyle = lit ? 'rgba(251, 191, 36, 0.55)' : '#334155';
      for (let row = 0; row < 2; row++) {
        for (let col = -40; col <= 40; col += 16) {
          if (col > 8 && row === 1) continue;
          c.beginPath();
          c.arc(col, -12 - row * 22, 4.5, Math.PI, 0);
          c.lineTo(col + 4.5, -4 - row * 22);
          c.lineTo(col - 4.5, -4 - row * 22);
          c.fill();
        }
      }
      break;
    }
    case 'pisa': {
      c.save();
      c.rotate(0.14);
      c.fillStyle = '#e2e8f0';
      c.fillRect(-15, -106, 30, 106);
      c.strokeStyle = '#64748b';
      c.lineWidth = 1.4;
      for (let y = -18; y >= -96; y -= 18) {
        c.beginPath();
        c.moveTo(-16, y);
        c.lineTo(16, y);
        c.stroke();
      }
      c.fillStyle = '#cbd5e1';
      c.fillRect(-10, -120, 20, 14);
      c.restore();
      break;
    }
    case 'pyramids': {
      c.fillStyle = '#d97706';
      c.beginPath();
      c.moveTo(-76, 0);
      c.lineTo(-22, -92);
      c.lineTo(32, 0);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(120, 53, 15, 0.45)';
      c.beginPath();
      c.moveTo(-22, -92);
      c.lineTo(32, 0);
      c.lineTo(-4, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#f59e0b';
      c.beginPath();
      c.moveTo(14, 0);
      c.lineTo(52, -62);
      c.lineTo(90, 0);
      c.closePath();
      c.fill();
      // Little Sphinx silhouette
      c.fillStyle = '#b45309';
      c.fillRect(-94, -18, 28, 18);
      c.beginPath();
      c.arc(-70, -22, 8, 0, Math.PI * 2);
      c.fill();
      break;
    }
    case 'parthenon': {
      c.fillStyle = '#cbd5e1';
      c.fillRect(-52, -12, 104, 12);
      c.fillStyle = '#f1f5f9';
      for (let px = -42; px <= 42; px += 14) {
        c.fillRect(px - 3, -58, 6, 46);
      }
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.moveTo(-54, -58);
      c.lineTo(0, -82);
      c.lineTo(54, -58);
      c.closePath();
      c.fill();
      break;
    }
    case 'stonehenge': {
      c.fillStyle = '#64748b';
      const stones = [-44, -24, -4, 16, 36];
      for (const sx of stones) {
        c.fillRect(sx, -42, 10, 42);
      }
      c.fillStyle = '#94a3b8';
      c.fillRect(-48, -50, 36, 9);
      c.fillRect(-8, -52, 36, 9);
      break;
    }
    case 'petra': {
      c.fillStyle = '#be123c';
      c.fillRect(-44, -96, 88, 96);
      c.fillStyle = '#fb7185';
      c.beginPath();
      c.moveTo(-34, -48);
      c.lineTo(0, -68);
      c.lineTo(34, -48);
      c.closePath();
      c.fill();
      for (let cx = -28; cx <= 28; cx += 18.6) {
        c.fillRect(cx - 3, -48, 6, 48);
      }
      c.fillStyle = '#1e293b';
      c.fillRect(-7, -26, 14, 26);
      break;
    }
    case 'tajmahal': {
      c.fillStyle = lit ? '#cbd5e1' : '#f8fafc';
      c.fillRect(-54, -10, 108, 10);
      c.fillRect(-32, -52, 64, 42);
      c.beginPath();
      c.moveTo(-22, -52);
      c.quadraticCurveTo(-22, -88, 0, -102);
      c.quadraticCurveTo(22, -88, 22, -52);
      c.closePath();
      c.fill();
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.arc(0, -24, 10, Math.PI, 0);
      c.lineTo(10, -10);
      c.lineTo(-10, -10);
      c.fill();
      // Minarets
      c.fillStyle = lit ? '#cbd5e1' : '#f1f5f9';
      c.fillRect(-50, -72, 6, 62);
      c.fillRect(44, -72, 6, 62);
      c.fillRect(-34, -68, 5, 16);
      c.fillRect(29, -68, 5, 16);
      break;
    }
    case 'redeemer': {
      c.fillStyle = '#065f46';
      c.beginPath();
      c.moveTo(-46, 0);
      c.lineTo(0, -66);
      c.lineTo(46, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#f1f5f9';
      c.fillRect(-5, -112, 10, 48);
      c.fillRect(-34, -104, 68, 7);
      c.beginPath();
      c.arc(0, -118, 6, 0, Math.PI * 2);
      c.fill();
      break;
    }
    case 'chichen': {
      c.fillStyle = '#94a3b8';
      for (let step = 0; step < 5; step++) {
        const wStep = 94 - step * 14;
        c.fillRect(-wStep / 2, -12 - step * 12, wStep, 12);
      }
      c.fillStyle = '#64748b';
      c.fillRect(-14, -74, 28, 14);
      c.fillStyle = '#475569';
      c.beginPath();
      c.moveTo(-12, 0);
      c.lineTo(-5, -60);
      c.lineTo(5, -60);
      c.lineTo(12, 0);
      c.closePath();
      c.fill();
      break;
    }
    case 'machupicchu': {
      c.fillStyle = '#047857';
      c.beginPath();
      c.moveTo(-78, 0);
      c.lineTo(-34, -74);
      c.lineTo(-4, -36);
      c.lineTo(36, -112);
      c.lineTo(78, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#cbd5e1';
      c.fillRect(-34, -22, 46, 6);
      c.fillRect(-26, -32, 34, 6);
      c.fillRect(-16, -42, 22, 6);
      break;
    }
    case 'greatwall': {
      c.fillStyle = '#475569';
      c.beginPath();
      c.moveTo(-80, 0);
      c.quadraticCurveTo(-30, -56, 0, -28);
      c.quadraticCurveTo(36, -6, 80, -48);
      c.lineTo(80, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#94a3b8';
      c.fillRect(-16, -66, 26, 38);
      for (let bx = -16; bx < 10; bx += 7) {
        c.fillRect(bx, -72, 4, 6);
      }
      break;
    }
    case 'angkor': {
      c.fillStyle = '#92400e';
      c.fillRect(-52, -18, 104, 18);
      const spires = [[-32, 54], [-14, 72], [0, 94], [14, 72], [32, 54]];
      for (const [sx, sh] of spires) {
        c.beginPath();
        c.moveTo(sx - 9, -18);
        c.quadraticCurveTo(sx - 6, -sh * 0.7, sx, -sh);
        c.quadraticCurveTo(sx + 6, -sh * 0.7, sx + 9, -18);
        c.closePath();
        c.fill();
      }
      break;
    }
    case 'fuji': {
      c.fillStyle = '#334155';
      c.beginPath();
      c.moveTo(-78, 0);
      c.lineTo(-18, -94);
      c.lineTo(18, -94);
      c.lineTo(78, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(-18, -94);
      c.lineTo(18, -94);
      c.lineTo(32, -70);
      c.lineTo(14, -76);
      c.lineTo(0, -68);
      c.lineTo(-14, -76);
      c.lineTo(-32, -70);
      c.closePath();
      c.fill();
      // Vermilion Pagoda
      c.fillStyle = '#e11d48';
      c.fillRect(42, -62, 16, 62);
      for (let py = -22; py >= -62; py -= 14) {
        c.beginPath();
        c.moveTo(35, py);
        c.lineTo(65, py);
        c.lineTo(59, py - 6);
        c.lineTo(41, py - 6);
        c.closePath();
        c.fill();
      }
      break;
    }
    case 'sydney': {
      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 1.4;
      const shells = [[-46, 62], [-18, 78], [14, 58], [38, 42]];
      for (const [sx, sh] of shells) {
        c.beginPath();
        c.moveTo(sx, 0);
        c.quadraticCurveTo(sx + 8, -sh, sx + 34, -sh * 0.88);
        c.quadraticCurveTo(sx + 26, -sh * 0.3, sx + 30, 0);
        c.closePath();
        c.fill();
        c.stroke();
      }
      break;
    }
    case 'burj': {
      c.fillStyle = lit ? '#0284c7' : '#38bdf8';
      c.beginPath();
      c.moveTo(-24, 0);
      c.lineTo(-16, -42);
      c.lineTo(-10, -86);
      c.lineTo(-4, -134);
      c.lineTo(0, -168);
      c.lineTo(4, -134);
      c.lineTo(10, -86);
      c.lineTo(16, -42);
      c.lineTo(24, 0);
      c.closePath();
      c.fill();
      if (lit) {
        c.strokeStyle = 'rgba(254, 240, 138, 0.75)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, -168);
        c.lineTo(0, -10);
        c.stroke();
      }
      break;
    }
    case 'moai': {
      c.fillStyle = '#475569';
      c.beginPath();
      c.moveTo(-18, 0);
      c.lineTo(-14, -72);
      c.lineTo(12, -72);
      c.lineTo(18, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#1e293b';
      c.fillRect(-10, -58, 20, 6);
      c.fillRect(-2, -52, 6, 20);
      c.fillRect(-8, -22, 14, 4);
      break;
    }
  }

  // Subtle architectural nameplate pill at the landmark base
  const label = `${lm.name} · ${lm.place}`;
  c.font = '700 10px "Space Mono", monospace';
  const tw = c.measureText(label).width + 14;
  c.fillStyle = nearAmt > 0.15 ? 'rgba(15, 23, 42, 0.88)' : 'rgba(15, 23, 42, 0.72)';
  c.beginPath();
  c.roundRect(-tw / 2, -16, tw, 15, 7);
  c.fill();
  c.strokeStyle = nearAmt > 0.15
    ? `rgba(253, 224, 71, ${0.35 + nearAmt * 0.55})`
    : 'rgba(148, 163, 184, 0.35)';
  c.lineWidth = nearAmt > 0.15 ? 1.4 : 1;
  c.stroke();
  c.fillStyle = nearAmt > 0.25 ? '#fef08a' : '#e2e8f0';
  c.textAlign = 'center';
  c.fillText(label, 0, -5);

  c.restore();
}

// --- Houses From Around the World (Layered Behind Wonders of the World) ---
const WORLD_HOUSE_REGIONS = [
  { maxM: 120,   types: ['tudor', 'dutch', 'nordic', 'haussmann', 'izba'] },
  { maxM: 520,   types: ['haussmann', 'chalet', 'dutch', 'tudor', 'tuscan'] },
  { maxM: 980,   types: ['brownstone', 'victorian', 'tudor', 'dutch', 'nordic'] },
  { maxM: 1470,  types: ['victorian', 'queenslander', 'mexican', 'brownstone', 'polynesian'] },
  { maxM: 2430,  types: ['tuscan', 'cycladic', 'haussmann', 'moroccan', 'mexican'] },
  { maxM: 2930,  types: ['egyptian', 'moroccan', 'ndebele', 'windcatcher'] },
  { maxM: 3420,  types: ['cycladic', 'tuscan', 'izba', 'moroccan'] },
  { maxM: 3920,  types: ['tudor', 'nordic', 'chalet', 'izba'] },
  { maxM: 4410,  types: ['windcatcher', 'egyptian', 'moroccan', 'haveli'] },
  { maxM: 4900,  types: ['haveli', 'stilt', 'siheyuan', 'windcatcher'] },
  { maxM: 5390,  types: ['brazilian', 'andean', 'mexican', 'tuscan'] },
  { maxM: 5890,  types: ['mexican', 'brazilian', 'andean', 'polynesian'] },
  { maxM: 6390,  types: ['andean', 'mexican', 'chalet', 'brazilian'] },
  { maxM: 6880,  types: ['siheyuan', 'yurt', 'machiya', 'izba'] },
  { maxM: 7370,  types: ['stilt', 'siheyuan', 'haveli', 'polynesian'] },
  { maxM: 7870,  types: ['machiya', 'siheyuan', 'chalet', 'nordic'] },
  { maxM: 8360,  types: ['queenslander', 'victorian', 'polynesian', 'cycladic'] },
  { maxM: 8860,  types: ['windcatcher', 'moroccan', 'haveli', 'egyptian'] },
  { maxM: 99999, types: ['polynesian', 'ndebele', 'yurt', 'nordic', 'queenslander', 'machiya'] }
];

const GLOBAL_HOUSE_TYPES = [
  'tudor', 'haussmann', 'brownstone', 'victorian', 'dutch', 'tuscan',
  'cycladic', 'nordic', 'chalet', 'izba', 'egyptian', 'moroccan',
  'windcatcher', 'haveli', 'brazilian', 'mexican', 'andean', 'siheyuan',
  'yurt', 'stilt', 'machiya', 'queenslander', 'ndebele', 'polynesian'
];

function getHouseTypesForDist(distM) {
  for (const region of WORLD_HOUSE_REGIONS) {
    if (distM <= region.maxM) return region.types;
  }
  return GLOBAL_HOUSE_TYPES;
}

function buildWorldHouses() {
  let seed = 42197;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const houses = [];
  let m = -1800;
  let lastType = null;
  while (m <= 12200) {
    const regionalPool = getHouseTypesForDist(m);
    const pool = nextRand() < 0.35 ? GLOBAL_HOUSE_TYPES : regionalPool;
    const candidates = pool.filter(t => t !== lastType);
    const type = candidates[Math.floor(nextRand() * candidates.length)] || pool[0];
    lastType = type;

    houses.push({
      distM: m,
      layer: 0,
      type,
      scale: 0.54 + nextRand() * 0.13,
      variant: Math.floor(nextRand() * 3),
      flip: nextRand() < 0.5 ? 1 : -1,
      yOffset: -10 - Math.floor(nextRand() * 3),
      foliage: nextRand() < 0.38 ? Math.floor(nextRand() * 3) : -1,
      seed: Math.floor(nextRand() * 1000)
    });

    // Sparser spacing so houses sit quietly in the background without crowding
    m += 108 + nextRand() * 52;
  }

  return houses;
}

const WORLD_HOUSES = buildWorldHouses();

// --- Far-Distance Silhouette Houses (Further Back Parallax Layer Behind Full-Detail Houses) ---
const SILHOUETTE_HOUSE_SHAPES = ['gable', 'stepped', 'mansard', 'dome', 'pagoda', 'aframe', 'windtower', 'turret'];

function buildSilhouetteHouses() {
  let seed = 79313;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const list = [];
  let m = -2100;
  let lastShape = null;
  while (m <= 13500) {
    const candidates = SILHOUETTE_HOUSE_SHAPES.filter(s => s !== lastShape);
    const shape = candidates[Math.floor(nextRand() * candidates.length)];
    lastShape = shape;
    list.push({
      distM: m,
      shape,
      scale: 0.46 + nextRand() * 0.16,
      flip: nextRand() < 0.5 ? 1 : -1
    });
    m += 68 + nextRand() * 44;
  }
  return list;
}

const WORLD_SILHOUETTE_HOUSES = buildSilhouetteHouses();

function drawSilhouetteHouse(c, sh, x, baseY, color) {
  c.save();
  c.globalAlpha = 1;
  c.translate(x, baseY);
  c.scale(sh.scale * sh.flip, sh.scale);
  c.fillStyle = color;

  // Base extends +4px downward so silhouette sits firmly embedded behind the sidewalk
  switch (sh.shape) {
    case 'stepped': {
      c.beginPath();
      c.moveTo(-14, 4); c.lineTo(-14, -40);
      c.lineTo(-10, -40); c.lineTo(-10, -46);
      c.lineTo(-6, -46); c.lineTo(-6, -52);
      c.lineTo(6, -52); c.lineTo(6, -46);
      c.lineTo(10, -46); c.lineTo(10, -40);
      c.lineTo(14, -40); c.lineTo(14, 4);
      c.closePath();
      c.fill();
      break;
    }
    case 'mansard': {
      c.beginPath();
      c.moveTo(-21, 4); c.lineTo(-21, -44);
      c.lineTo(-16, -56); c.lineTo(-10, -56); c.lineTo(-10, -59); c.lineTo(-5, -59); c.lineTo(-5, -56);
      c.lineTo(5, -56); c.lineTo(5, -59); c.lineTo(10, -59); c.lineTo(10, -56); c.lineTo(16, -56);
      c.lineTo(21, -44); c.lineTo(21, 4);
      c.closePath();
      c.fill();
      break;
    }
    case 'dome': {
      c.fillRect(-20, -28, 40, 32);
      c.beginPath();
      c.arc(6, -28, 10, Math.PI, 0);
      c.closePath();
      c.fill();
      c.fillRect(-17, -34, 6, 6);
      break;
    }
    case 'pagoda': {
      c.fillRect(-20, -26, 40, 30);
      c.beginPath();
      c.moveTo(-28, -25);
      c.quadraticCurveTo(-15, -28, 0, -44);
      c.quadraticCurveTo(15, -28, 28, -25);
      c.closePath();
      c.fill();
      break;
    }
    case 'aframe': {
      c.fillRect(-16, -16, 32, 20);
      c.beginPath();
      c.moveTo(-23, -15); c.lineTo(0, -48); c.lineTo(23, -15);
      c.closePath();
      c.fill();
      break;
    }
    case 'windtower': {
      c.fillRect(-21, -28, 42, 32);
      c.fillRect(-9, -54, 18, 28);
      c.fillRect(-11, -56, 22, 3);
      break;
    }
    case 'turret': {
      c.fillRect(-19, -34, 38, 38);
      c.beginPath();
      c.moveTo(-21, -34); c.lineTo(-5, -52); c.lineTo(9, -34);
      c.closePath();
      c.fill();
      c.fillRect(8, -46, 10, 14);
      c.beginPath();
      c.moveTo(6, -46); c.lineTo(13, -60); c.lineTo(20, -46);
      c.closePath();
      c.fill();
      break;
    }
    case 'gable':
    default: {
      c.fillRect(-20, -28, 40, 32);
      c.beginPath();
      c.moveTo(-24, -27); c.lineTo(0, -46); c.lineTo(24, -27);
      c.closePath();
      c.fill();
      c.fillRect(9, -46, 5, 16);
      break;
    }
  }

  // Subtle snow cap on silhouette roof
  c.strokeStyle = 'rgba(241, 245, 249, 0.72)';
  c.fillStyle = 'rgba(241, 245, 249, 0.72)';
  c.lineWidth = 3.2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  switch (sh.shape) {
    case 'stepped':
      c.fillRect(-14, -42, 4, 2.5);
      c.fillRect(-10, -48, 4, 2.5);
      c.fillRect(-6, -54, 12, 3);
      c.fillRect(6, -48, 4, 2.5);
      c.fillRect(10, -42, 4, 2.5);
      break;
    case 'mansard':
      c.beginPath();
      c.moveTo(-21, -44); c.lineTo(-16, -56); c.lineTo(16, -56); c.lineTo(21, -44);
      c.stroke();
      break;
    case 'dome':
      c.fillRect(-20, -30, 16, 2.5);
      c.beginPath();
      c.arc(6, -28, 10, Math.PI * 1.12, -Math.PI * 0.12);
      c.stroke();
      break;
    case 'pagoda':
      c.beginPath();
      c.moveTo(-28, -25);
      c.quadraticCurveTo(-15, -28, 0, -44);
      c.quadraticCurveTo(15, -28, 28, -25);
      c.stroke();
      break;
    case 'aframe':
      c.beginPath();
      c.moveTo(-23, -15); c.lineTo(0, -48); c.lineTo(23, -15);
      c.stroke();
      break;
    case 'windtower':
      c.fillRect(-21, -30, 12, 2.5);
      c.fillRect(-11, -58, 22, 2.8);
      c.fillRect(9, -30, 12, 2.5);
      break;
    case 'turret':
      c.beginPath();
      c.moveTo(-21, -34); c.lineTo(-5, -52); c.lineTo(9, -34);
      c.stroke();
      c.beginPath();
      c.moveTo(6, -46); c.lineTo(13, -60); c.lineTo(20, -46);
      c.stroke();
      break;
    case 'gable':
    default:
      c.beginPath();
      c.moveTo(-24, -27); c.lineTo(0, -46); c.lineTo(24, -27);
      c.stroke();
      break;
  }

  c.restore();
}

// --- Well-Known Global Buildings & Architectural Icons (Mid-ground Between Wonders) ---
const WORLD_BUILDINGS = [
  { distM: -920, type: 'windmill',       scale: 0.86 },
  { distM: -640, type: 'brandenburg',    scale: 0.85 },
  { distM: -360, type: 'towerbridge',    scale: 0.88 },
  { distM: 85,   type: 'notredame',      scale: 0.86 },
  { distM: 520,  type: 'louvre',         scale: 0.88 },
  { distM: 985,  type: 'empirestate',    scale: 0.88 },
  { distM: 1470, type: 'spaceneedle',    scale: 0.88 },
  { distM: 1950, type: 'duomo',          scale: 0.88 },
  { distM: 2430, type: 'neuschwanstein', scale: 0.86 },
  { distM: 2925, type: 'hagiasophia',    scale: 0.86 },
  { distM: 3420, type: 'stbasils',       scale: 0.86 },
  { distM: 3915, type: 'aqueduct',       scale: 0.88 },
  { distM: 4405, type: 'hawamahal',      scale: 0.86 },
  { distM: 4900, type: 'lotustemple',    scale: 0.86 },
  { distM: 5395, type: 'sagrada',        scale: 0.86 },
  { distM: 5890, type: 'chrysler',       scale: 0.88 },
  { distM: 6385, type: 'forbiddencity',  scale: 0.88 },
  { distM: 6875, type: 'taipei101',      scale: 0.88 },
  { distM: 7370, type: 'petronas',       scale: 0.88 },
  { distM: 7865, type: 'tokyotower',     scale: 0.88 },
  { distM: 8360, type: 'marinabay',      scale: 0.88 },
  { distM: 8855, type: 'burjalarab',     scale: 0.88 },
  { distM: 9360, type: 'cntower',        scale: 0.88 },
  { distM: 9680, type: 'gherkin',        scale: 0.86 }
];

function drawWorldBuilding(c, b, x, baseY, nightFactor, ts) {
  const sc = b.scale || 0.86;
  const lit = nightFactor > 0.3;
  c.save();
  c.globalAlpha = 1;
  c.translate(x, baseY);
  c.scale(sc, sc);

  // Ground shadow
  c.fillStyle = 'rgba(2, 6, 23, 0.28)';
  c.fillRect(-44, -2, 88, 3);

  switch (b.type) {
    case 'windmill': {
      c.fillStyle = '#92400e';
      c.beginPath();
      c.moveTo(-16, 0); c.lineTo(-10, -48); c.lineTo(10, -48); c.lineTo(16, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#475569';
      c.beginPath();
      c.arc(0, -48, 10, Math.PI, 0);
      c.closePath();
      c.fill();
      c.fillStyle = lit ? '#eab308' : '#334155';
      c.fillRect(-3.5, -28, 7, 9);
      c.fillStyle = '#451a03';
      c.fillRect(-4, -12, 8, 12);
      // Rotating windmill sails
      const angle = state.settings.reducedMotion ? 0.45 : (ts || 0) * 0.00075;
      c.save();
      c.translate(0, -44);
      c.rotate(angle);
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        c.strokeStyle = '#fef3c7';
        c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -30); c.stroke();
        c.fillStyle = '#f8fafc';
        c.fillRect(1, -28, 5, 20);
      }
      c.restore();
      break;
    }
    case 'brandenburg': {
      c.fillStyle = '#d6cbb8';
      c.fillRect(-38, -6, 76, 6);
      for (let px = -32; px <= 32; px += 12.8) {
        c.fillRect(px - 2.5, -42, 5, 36);
      }
      c.fillRect(-40, -48, 80, 6);
      c.fillStyle = '#b8ad99';
      c.fillRect(-16, -54, 32, 6);
      // Quadriga silhouette
      c.fillStyle = '#334155';
      c.fillRect(-11, -62, 22, 8);
      c.fillRect(-4, -67, 8, 5);
      break;
    }
    case 'towerbridge': {
      // Twin Gothic towers & blue suspension walkways
      c.fillStyle = '#cbd5e1';
      c.fillRect(-32, -62, 16, 62);
      c.fillRect(16, -62, 16, 62);
      c.fillStyle = '#1e3a8a';
      for (const tx of [-24, 24]) {
        c.beginPath();
        c.moveTo(tx - 9, -62); c.lineTo(tx, -80); c.lineTo(tx + 9, -62);
        c.closePath();
        c.fill();
      }
      // High walkway & bascule roadway
      c.fillStyle = '#0284c7';
      c.fillRect(-16, -54, 32, 5);
      c.fillRect(-52, -16, 104, 4.5);
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-52, -16); c.quadraticCurveTo(-40, -32, -32, -52);
      c.moveTo(32, -52); c.quadraticCurveTo(40, -32, 52, -16);
      c.stroke();
      break;
    }
    case 'notredame': {
      c.fillStyle = '#d6cbb8';
      c.fillRect(-26, -42, 52, 42);
      // Twin bell towers
      c.fillRect(-26, -68, 16, 26);
      c.fillRect(10, -68, 16, 26);
      // Central spire
      c.fillStyle = '#475569';
      c.beginPath();
      c.moveTo(-3, -42); c.lineTo(0, -82); c.lineTo(3, -42);
      c.closePath();
      c.fill();
      // Rose window
      c.fillStyle = lit ? '#fbbf24' : '#3b82f6';
      c.beginPath();
      c.arc(0, -30, 6.5, 0, Math.PI * 2);
      c.fill();
      // Portals
      c.fillStyle = '#475569';
      for (const px of [-16, 0, 16]) {
        c.beginPath();
        c.arc(px, -11, 4.5, Math.PI, 0);
        c.lineTo(px + 4.5, 0); c.lineTo(px - 4.5, 0);
        c.closePath();
        c.fill();
      }
      break;
    }
    case 'louvre': {
      // Classic palace wings behind glass pyramid
      c.fillStyle = '#cbd5e1';
      c.fillRect(-48, -32, 96, 32);
      c.fillStyle = '#334155';
      c.fillRect(-49, -39, 98, 7);
      // Iconic glass pyramid
      c.fillStyle = lit ? '#eab308' : '#7dd3fc';
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-26, 0); c.lineTo(0, -38); c.lineTo(26, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(-13, 0); c.lineTo(0, -38); c.lineTo(13, 0);
      c.stroke();
      break;
    }
    case 'empirestate': {
      c.fillStyle = '#94a3b8';
      c.fillRect(-20, -28, 40, 28);
      c.fillRect(-14, -64, 28, 36);
      c.fillRect(-9, -86, 18, 22);
      c.fillStyle = '#cbd5e1';
      c.fillRect(-5, -96, 10, 10);
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -96); c.lineTo(0, -118); c.stroke();
      if (lit) {
        c.fillStyle = 'rgba(253, 224, 71, 0.55)';
        for (let wy = -78; wy <= -18; wy += 10) {
          c.fillRect(-5, wy, 3, 5);
          c.fillRect(2, wy, 3, 5);
        }
      }
      break;
    }
    case 'chrysler': {
      c.fillStyle = '#64748b';
      c.fillRect(-14, -70, 28, 70);
      // Terraced Art Deco silver crown
      c.fillStyle = '#e2e8f0';
      for (let i = 0; i < 4; i++) {
        const r = 13 - i * 2.4;
        c.beginPath();
        c.arc(0, -70 - i * 6, r, Math.PI, 0);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(0, -96); c.lineTo(0, -115); c.stroke();
      break;
    }
    case 'spaceneedle': {
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-14, 0); c.lineTo(-4, -72);
      c.moveTo(14, 0); c.lineTo(4, -72);
      c.moveTo(0, 0); c.lineTo(0, -72);
      c.stroke();
      // Observation saucer
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.ellipse(0, -75, 24, 5.5, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = lit ? '#38bdf8' : '#0284c7';
      c.fillRect(-16, -77.5, 32, 3);
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, -80); c.lineTo(0, -104); c.stroke();
      break;
    }
    case 'duomo': {
      c.fillStyle = '#f1f5f9';
      c.fillRect(-38, -32, 62, 32);
      // Giotto's Campanile beside the dome
      c.fillRect(26, -68, 12, 68);
      // Brunelleschi's terracotta octagonal dome
      c.fillStyle = '#ea580c';
      c.beginPath();
      c.moveTo(-24, -32);
      c.quadraticCurveTo(-20, -68, -4, -74);
      c.lineTo(4, -74);
      c.quadraticCurveTo(20, -68, 24, -32);
      c.closePath();
      c.fill();
      c.fillStyle = '#f8fafc';
      c.fillRect(-3.5, -83, 7, 9);
      break;
    }
    case 'neuschwanstein': {
      c.fillStyle = '#065f46';
      c.beginPath();
      c.moveTo(-42, 0); c.lineTo(-22, -24); c.lineTo(24, -22); c.lineTo(42, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#f8fafc';
      c.fillRect(-24, -52, 46, 30);
      c.fillRect(-30, -64, 10, 42);
      c.fillRect(14, -74, 10, 52);
      c.fillStyle = '#1d4ed8';
      for (const [tx, ty, tw] of [[-25, -64, 12], [19, -74, 12], [-2, -52, 14]]) {
        c.beginPath();
        c.moveTo(tx - tw / 2, ty); c.lineTo(tx, ty - 16); c.lineTo(tx + tw / 2, ty);
        c.closePath();
        c.fill();
      }
      break;
    }
    case 'hagiasophia': {
      c.fillStyle = '#e7cbb2';
      c.fillRect(-34, -34, 68, 34);
      // Cascading domes
      c.fillStyle = '#64748b';
      c.beginPath(); c.arc(0, -34, 21, Math.PI, 0); c.fill();
      c.beginPath(); c.arc(-20, -34, 10, Math.PI, 0); c.fill();
      c.beginPath(); c.arc(20, -34, 10, Math.PI, 0); c.fill();
      // Slender minarets
      for (const mx of [-38, 34]) {
        c.fillStyle = '#f1f5f9';
        c.fillRect(mx, -66, 4.5, 66);
        c.fillStyle = '#334155';
        c.beginPath();
        c.moveTo(mx - 1, -66); c.lineTo(mx + 2.25, -78); c.lineTo(mx + 5.5, -66);
        c.closePath();
        c.fill();
      }
      break;
    }
    case 'stbasils': {
      c.fillStyle = '#e2e8f0';
      c.fillRect(-28, -32, 56, 32);
      // Central tent spire
      c.fillStyle = '#15803d';
      c.beginPath();
      c.moveTo(-9, -32); c.lineTo(0, -76); c.lineTo(9, -32);
      c.closePath();
      c.fill();
      // Colorful onion domes
      const domes = [[-22, -46, 8, '#dc2626'], [-11, -54, 7, '#0284c7'], [11, -54, 7, '#eab308'], [22, -46, 8, '#ea580c']];
      for (const [dx, dy, r, col] of domes) {
        c.fillStyle = '#cbd5e1';
        c.fillRect(dx - 4, dy, 8, Math.abs(dy) - 32);
        c.fillStyle = col;
        c.beginPath();
        c.arc(dx, dy, r, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(dx - r * 0.6, dy - r * 0.5); c.lineTo(dx, dy - r * 1.7); c.lineTo(dx + r * 0.6, dy - r * 0.5);
        c.closePath();
        c.fill();
      }
      break;
    }
    case 'aqueduct': {
      c.fillStyle = '#d6b48c';
      c.fillRect(-46, -44, 92, 6);
      c.fillRect(-46, -24, 92, 5);
      for (let ax = -42; ax <= 42; ax += 14) {
        c.fillRect(ax - 2, -40, 4, 40);
      }
      c.fillStyle = 'rgba(15, 23, 42, 0.35)';
      for (let ax = -35; ax <= 35; ax += 14) {
        c.beginPath();
        c.arc(ax, -32, 4, Math.PI, 0);
        c.lineTo(ax + 4, -24); c.lineTo(ax - 4, -24);
        c.fill();
        c.beginPath();
        c.arc(ax, -12, 4, Math.PI, 0);
        c.lineTo(ax + 4, 0); c.lineTo(ax - 4, 0);
        c.fill();
      }
      break;
    }
    case 'hawamahal': {
      c.fillStyle = '#fb7185';
      c.fillRect(-26, -42, 52, 42);
      c.fillRect(-18, -56, 36, 14);
      c.fillRect(-10, -68, 20, 12);
      c.fillStyle = '#fecdd3';
      for (let row = 0; row < 4; row++) {
        const cols = 5 - Math.floor(row / 2);
        const startX = -(cols * 8) / 2 + 1.5;
        for (let col = 0; col < cols; col++) {
          c.fillRect(startX + col * 8, -14 - row * 12, 5, 6);
        }
      }
      break;
    }
    case 'lotustemple': {
      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 1.1;
      for (const [px, pw, ph] of [[-26, 18, 28], [8, 18, 28], [-16, 18, 40], [-2, 18, 40], [-9, 18, 48]]) {
        c.beginPath();
        c.moveTo(px, 0);
        c.quadraticCurveTo(px + pw * 0.25, -ph, px + pw * 0.5, -ph);
        c.quadraticCurveTo(px + pw * 0.75, -ph, px + pw, 0);
        c.closePath();
        c.fill();
        c.stroke();
      }
      break;
    }
    case 'sagrada': {
      c.fillStyle = '#d6b48c';
      c.fillRect(-26, -34, 52, 34);
      for (const [sx, sh] of [[-20, 74], [-8, 86], [8, 86], [20, 74]]) {
        c.fillStyle = '#d6b48c';
        c.beginPath();
        c.moveTo(sx - 5.5, -34); c.lineTo(sx - 2, -sh); c.lineTo(sx + 2, -sh); c.lineTo(sx + 5.5, -34);
        c.closePath();
        c.fill();
        c.fillStyle = '#fde047';
        c.beginPath(); c.arc(sx, -sh - 2, 2.2, 0, Math.PI * 2); c.fill();
      }
      break;
    }
    case 'forbiddencity': {
      c.fillStyle = '#b91c1c';
      c.fillRect(-40, -24, 80, 24);
      c.fillStyle = '#991b1b';
      c.fillRect(-26, -42, 52, 18);
      // Double-tiered imperial golden roofs
      c.fillStyle = '#eab308';
      for (const [ry, rw] of [[-24, 34], [-42, 28]]) {
        c.beginPath();
        c.moveTo(-rw, ry);
        c.quadraticCurveTo(-rw * 0.6, ry - 4, 0, ry - 12);
        c.quadraticCurveTo(rw * 0.6, ry - 4, rw, ry);
        c.closePath();
        c.fill();
      }
      c.fillStyle = '#1e293b';
      for (const ax of [-16, 0, 16]) {
        c.beginPath();
        c.arc(ax, -10, 4, Math.PI, 0);
        c.lineTo(ax + 4, 0); c.lineTo(ax - 4, 0);
        c.fill();
      }
      break;
    }
    case 'taipei101': {
      c.fillStyle = '#0f766e';
      c.fillRect(-13, -18, 26, 18);
      for (let seg = 0; seg < 6; seg++) {
        const yBot = -18 - seg * 11;
        c.beginPath();
        c.moveTo(-8, yBot); c.lineTo(-11, yBot - 11); c.lineTo(11, yBot - 11); c.lineTo(8, yBot);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = '#99f6e4';
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(0, -84); c.lineTo(0, -108); c.stroke();
      break;
    }
    case 'petronas': {
      c.fillStyle = '#cbd5e1';
      for (const tx of [-16, 16]) {
        c.fillRect(tx - 7, -64, 14, 64);
        c.fillRect(tx - 4.5, -82, 9, 18);
        c.beginPath();
        c.moveTo(tx - 2.5, -82); c.lineTo(tx, -104); c.lineTo(tx + 2.5, -82);
        c.closePath();
        c.fill();
      }
      // Skybridge
      c.fillStyle = '#94a3b8';
      c.fillRect(-9, -46, 18, 4.5);
      break;
    }
    case 'tokyotower': {
      c.strokeStyle = '#ef4444';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-22, 0); c.lineTo(-4, -76);
      c.moveTo(22, 0); c.lineTo(4, -76);
      c.stroke();
      c.fillStyle = '#f8fafc';
      c.fillRect(-12, -38, 24, 6);
      c.fillRect(-7, -68, 14, 5);
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -76); c.lineTo(0, -106); c.stroke();
      break;
    }
    case 'marinabay': {
      c.fillStyle = '#475569';
      for (const tx of [-24, 0, 24]) {
        c.fillRect(tx - 6, -64, 12, 64);
      }
      // Sweeping SkyPark deck
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(-40, -68);
      c.quadraticCurveTo(0, -62, 42, -70);
      c.lineTo(38, -63);
      c.lineTo(-36, -63);
      c.closePath();
      c.fill();
      break;
    }
    case 'burjalarab': {
      c.fillStyle = '#94a3b8';
      c.fillRect(-22, -4, 44, 4);
      // Billowing white sail silhouette
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(-6, -4);
      c.quadraticCurveTo(22, -42, 4, -92);
      c.lineTo(-6, -92);
      c.closePath();
      c.fill();
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -104); c.stroke();
      break;
    }
    case 'cntower': {
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(-10, 0); c.lineTo(-3.5, -80); c.lineTo(3.5, -80); c.lineTo(10, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#475569';
      c.beginPath();
      c.ellipse(0, -78, 13, 5, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(0, -83); c.lineTo(0, -112); c.stroke();
      break;
    }
    case 'gherkin':
    default: {
      c.fillStyle = '#0284c7';
      c.beginPath();
      c.moveTo(-11, 0);
      c.quadraticCurveTo(-20, -44, 0, -90);
      c.quadraticCurveTo(20, -44, 11, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      c.lineWidth = 1;
      for (let gy = -70; gy <= -15; gy += 16) {
        c.beginPath();
        c.moveTo(-13, gy); c.lineTo(13, gy - 8);
        c.moveTo(13, gy); c.lineTo(-13, gy - 8);
        c.stroke();
      }
      break;
    }
  }

  c.restore();
}

function drawHouseWindow(c, x, y, w, h, nightFactor, opts = {}) {
  const softNight = opts.softNight !== false;
  const lit = nightFactor > 0.28;
  const glowAmt = lit ? Math.min(1, (nightFactor - 0.28) / 0.5) : 0;
  const fill = lit
    ? (opts.litColor || (softNight ? '#d97706' : (glowAmt > 0.5 ? '#fde047' : '#fbbf24')))
    : (opts.dayColor || '#334155');

  if (opts.shutters) {
    c.fillStyle = opts.shutters;
    c.fillRect(x - 2.6, y, 2.3, h);
    c.fillRect(x + w + 0.3, y, 2.3, h);
  }

  c.save();
  if (lit && glowAmt > 0.2 && !softNight) {
    c.fillStyle = `rgba(253, 224, 71, ${(0.14 * glowAmt).toFixed(3)})`;
    c.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
  }
  c.fillStyle = fill;
  c.beginPath();
  if (opts.arched) {
    const r = w / 2;
    c.arc(x + r, y + r, r, Math.PI, 0);
    c.lineTo(x + w, y + h);
    c.lineTo(x, y + h);
    c.closePath();
  } else {
    c.rect(x, y, w, h);
  }
  c.fill();

  if (opts.frame) {
    c.strokeStyle = opts.frame;
    c.lineWidth = 0.9;
    c.stroke();
  }
  if (opts.mullion) {
    c.strokeStyle = opts.frame || 'rgba(15, 23, 42, 0.55)';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(x + w / 2, y);
    c.lineTo(x + w / 2, y + h);
    c.moveTo(x, y + h * 0.5);
    c.lineTo(x + w, y + h * 0.5);
    c.stroke();
  }
  c.restore();
}

function drawHouseWindowGrid(c, startX, startY, cols, rows, winW, winH, gapX, gapY, nightFactor, opts = {}) {
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      drawHouseWindow(c, startX + col * gapX, startY + r * gapY, winW, winH, nightFactor, opts);
    }
  }
}

function drawChimneySmoke(c, x, y, nightFactor, ts, seed) {
  if (state.settings.reducedMotion) return;
  const t = (ts || 0) * 0.0005 + seed * 0.37;
  c.save();
  for (let i = 0; i < 3; i++) {
    const phase = (t + i / 3) % 1;
    const py = y - 3 - phase * 16;
    const px = x + Math.sin(phase * 4.5 + seed + i) * 3.5 + phase * 3;
    const pr = 1.8 + phase * 2.8;
    const alpha = Math.sin(phase * Math.PI) * (nightFactor > 0.4 ? 0.26 : 0.36);
    c.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.arc(px, py, pr, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function drawHouseFoliage(c, kind, x, y, nightFactor) {
  c.save();
  c.translate(x, y);
  if (kind === 'cypress') {
    c.fillStyle = '#451a03';
    c.fillRect(-1.2, -5, 2.4, 5);
    c.fillStyle = nightFactor > 0.5 ? '#064e3b' : '#15803d';
    c.beginPath();
    c.ellipse(0, -18, 4.5, 14, 0, 0, Math.PI * 2);
    c.fill();
  } else if (kind === 'palm') {
    c.strokeStyle = '#78350f';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(3, -13, 1, -24);
    c.stroke();
    c.strokeStyle = nightFactor > 0.5 ? '#065f46' : '#16a34a';
    c.lineWidth = 1.8;
    for (const [dx, dy] of [[-10, -4], [-7, -9], [8, -8], [11, -3], [1, -10]]) {
      c.beginPath();
      c.moveTo(1, -24);
      c.quadraticCurveTo(1 + dx * 0.55, -27 + dy * 0.3, 1 + dx, -23 + dy);
      c.stroke();
    }
  } else if (kind === 'sakura') {
    c.fillStyle = '#451a03';
    c.fillRect(-1.5, -10, 3, 10);
    c.fillStyle = nightFactor > 0.5 ? '#be185d' : '#f9a8d4';
    c.beginPath();
    c.arc(0, -16, 7.5, 0, Math.PI * 2);
    c.arc(-5.5, -13, 5, 0, Math.PI * 2);
    c.arc(5.5, -13, 5, 0, Math.PI * 2);
    c.fill();
  } else {
    c.fillStyle = nightFactor > 0.5 ? '#065f46' : '#22c55e';
    c.beginPath();
    c.arc(0, -4, 5, 0, Math.PI * 2);
    c.arc(-4, -3, 3.8, 0, Math.PI * 2);
    c.arc(4, -3, 3.8, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function drawWorldHouse(c, house, x, baseY, nightFactor, ts) {
  const { type, scale, variant, flip, foliage, seed } = house;
  const lit = nightFactor > 0.28;
  c.save();
  c.globalAlpha = 1;
  c.translate(x, baseY);
  c.scale(scale, scale);

  // Ground shadow
  c.fillStyle = 'rgba(2, 6, 23, 0.20)';
  c.fillRect(-26, -1.5, 52, 2.5);

  switch (type) {
    case 'tudor': {
      const wall = variant === 0 ? '#f8fafc' : (variant === 1 ? '#fef3c7' : '#e2e8f0');
      const roof = variant === 2 ? '#475569' : '#7c2d12';
      // Chimney
      c.fillStyle = '#9a3412';
      c.fillRect(10 * flip, -46, 5, 16);
      drawChimneySmoke(c, 12.5 * flip, -46, nightFactor, ts, seed);
      // Walls
      c.fillStyle = wall;
      c.fillRect(-20, -28, 40, 28);
      // Timber beams
      c.strokeStyle = '#3f2e21';
      c.lineWidth = 1.6;
      c.strokeRect(-20, -28, 40, 28);
      c.beginPath();
      c.moveTo(-20, -14); c.lineTo(20, -14);
      c.moveTo(-8, -28); c.lineTo(-8, 0);
      c.moveTo(8, -28); c.lineTo(8, 0);
      c.moveTo(-20, -28); c.lineTo(-8, -14);
      c.moveTo(20, -28); c.lineTo(8, -14);
      c.stroke();
      // Steep pitched roof
      c.fillStyle = roof;
      c.beginPath();
      c.moveTo(-24, -27); c.lineTo(0, -45); c.lineTo(24, -27);
      c.closePath();
      c.fill();
      // Door & windows
      c.fillStyle = '#78350f';
      c.beginPath();
      c.roundRect(-3.5, -11, 7, 11, [3.5, 3.5, 0, 0]);
      c.fill();
      drawHouseWindow(c, -16, -24, 5.5, 6.5, nightFactor, { frame: '#3f2e21', mullion: true });
      drawHouseWindow(c, 10.5, -24, 5.5, 6.5, nightFactor, { frame: '#3f2e21', mullion: true });
      drawHouseWindow(c, -16, -11, 5.5, 6, nightFactor, { frame: '#3f2e21', mullion: true });
      drawHouseWindow(c, 10.5, -11, 5.5, 6, nightFactor, { frame: '#3f2e21', mullion: true });
      if (foliage === 0) drawHouseFoliage(c, 'shrub', -23, 0, nightFactor);
      break;
    }
    case 'haussmann': {
      const stone = variant === 0 ? '#e7dcc8' : (variant === 1 ? '#f1e8d9' : '#d6cbb8');
      c.fillStyle = stone;
      c.fillRect(-19, -46, 38, 46);
      // Mansard slate roof
      c.fillStyle = '#334155';
      c.beginPath();
      c.moveTo(-20, -46); c.lineTo(-15, -58); c.lineTo(15, -58); c.lineTo(20, -46);
      c.closePath();
      c.fill();
      // Dormers
      drawHouseWindow(c, -10, -54, 4, 5, nightFactor, { frame: '#cbd5e1' });
      drawHouseWindow(c, 6, -54, 4, 5, nightFactor, { frame: '#cbd5e1' });
      // Upper windows + wrought iron balconies
      drawHouseWindowGrid(c, -14, -41, 3, 2, 5.5, 9, 11.2, 13, nightFactor, { frame: '#94a3b8', mullion: true });
      c.strokeStyle = '#1e293b';
      c.lineWidth = 1;
      for (const by of [-32, -19]) {
        c.strokeRect(-16, by - 3, 32, 3);
      }
      // Ground café awning & doorway
      c.fillStyle = variant === 1 ? '#be123c' : '#0284c7';
      c.beginPath();
      c.moveTo(-19, -14); c.lineTo(19, -14); c.lineTo(21, -9); c.lineTo(-21, -9);
      c.closePath();
      c.fill();
      drawHouseWindow(c, -14, -8, 9, 8, nightFactor, { frame: '#1e293b' });
      c.fillStyle = '#475569';
      c.fillRect(2, -10, 7, 10);
      break;
    }
    case 'brownstone': {
      const brick = variant === 0 ? '#9a3412' : (variant === 1 ? '#7c2d12' : '#78350f');
      c.fillStyle = brick;
      c.fillRect(-16, -50, 32, 50);
      // Cornice
      c.fillStyle = '#57534e';
      c.fillRect(-18, -54, 36, 4.5);
      // Sash windows
      drawHouseWindowGrid(c, -12, -46, 3, 2, 5.5, 9, 9.2, 13.5, nightFactor, { frame: '#d6d3d1', mullion: true });
      drawHouseWindow(c, -12, -17, 5.5, 8.5, nightFactor, { frame: '#d6d3d1' });
      drawHouseWindow(c, -2.5, -17, 5.5, 8.5, nightFactor, { frame: '#d6d3d1' });
      // Front stoop & door
      c.fillStyle = '#a8a29e';
      c.fillRect(5, -6, 10, 6);
      c.fillRect(7, -10, 7, 4);
      c.fillStyle = '#292524';
      c.fillRect(7.5, -19, 5.5, 9);
      break;
    }
    case 'victorian': {
      const clap = variant === 0 ? '#2dd4bf' : (variant === 1 ? '#c084fc' : '#fb7185');
      const trim = '#f8fafc';
      c.fillStyle = clap;
      c.fillRect(-18, -36, 36, 36);
      // Steep front gable & turret peak
      c.fillStyle = '#334155';
      c.beginPath();
      c.moveTo(-21, -36); c.lineTo(0, -54); c.lineTo(21, -36);
      c.closePath();
      c.fill();
      c.fillStyle = clap;
      c.beginPath();
      c.moveTo(-13, -36); c.lineTo(0, -50); c.lineTo(13, -36);
      c.closePath();
      c.fill();
      c.strokeStyle = trim;
      c.lineWidth = 1.6;
      c.stroke();
      // Turret spire
      c.beginPath();
      c.moveTo(0, -54); c.lineTo(0, -59);
      c.stroke();
      // Bay window projection
      c.fillStyle = 'rgba(248, 250, 252, 0.25)';
      c.fillRect(-14, -27, 13, 22);
      drawHouseWindow(c, -12, -25, 4, 7.5, nightFactor, { frame: trim });
      drawHouseWindow(c, -7, -25, 4, 7.5, nightFactor, { frame: trim });
      drawHouseWindow(c, 5, -31, 6, 8, nightFactor, { frame: trim, arched: true });
      drawHouseWindow(c, -3, -44, 6, 6, nightFactor, { frame: trim, arched: true });
      c.fillStyle = '#1e293b';
      c.fillRect(6, -13, 6.5, 13);
      break;
    }
    case 'dutch': {
      const brick = variant === 0 ? '#b91c1c' : (variant === 1 ? '#1e3a8a' : '#334155');
      c.fillStyle = brick;
      c.fillRect(-13, -40, 26, 40);
      // Stepped gable
      c.fillRect(-10, -46, 20, 6);
      c.fillRect(-6.5, -51, 13, 5);
      c.fillRect(-3.5, -55, 7, 4);
      // White coping & hoist beam
      c.fillStyle = '#f8fafc';
      c.fillRect(-13, -41, 3, 1.8); c.fillRect(10, -41, 3, 1.8);
      c.fillRect(-10, -47, 3.5, 1.8); c.fillRect(6.5, -47, 3.5, 1.8);
      c.fillRect(-3.5, -56, 7, 2);
      c.fillRect(-0.8, -54, 1.6, 3.5);
      // Tall white-framed windows
      drawHouseWindowGrid(c, -9.5, -36, 2, 2, 7.5, 9.5, 11.5, 13, nightFactor, { frame: '#f8fafc', mullion: true });
      drawHouseWindow(c, -9.5, -10, 7.5, 7.5, nightFactor, { frame: '#f8fafc' });
      c.fillStyle = '#0f172a';
      c.fillRect(3, -12, 6, 12);
      break;
    }
    case 'tuscan': {
      const stucco = variant === 0 ? '#fbbf24' : (variant === 1 ? '#fdba74' : '#fde68a');
      c.fillStyle = stucco;
      c.fillRect(-20, -32, 40, 32);
      // Low terracotta roof
      c.fillStyle = '#c2410c';
      c.beginPath();
      c.moveTo(-24, -32); c.lineTo(0, -43); c.lineTo(24, -32);
      c.closePath();
      c.fill();
      drawHouseWindow(c, -14, -27, 6, 7.5, nightFactor, { shutters: '#15803d', frame: '#fffbeb' });
      drawHouseWindow(c, 8, -27, 6, 7.5, nightFactor, { shutters: '#15803d', frame: '#fffbeb' });
      // Arched portico doorway
      c.fillStyle = '#78350f';
      c.beginPath();
      c.arc(0, -9, 5, Math.PI, 0);
      c.lineTo(5, 0); c.lineTo(-5, 0);
      c.closePath();
      c.fill();
      drawHouseFoliage(c, 'cypress', 24 * flip, 0, nightFactor);
      break;
    }
    case 'cycladic': {
      // Crisp white cubic blocks
      c.fillStyle = '#f8fafc';
      c.fillRect(-19, -24, 24, 24);
      c.fillRect(2, -30, 17, 30);
      // Cobalt dome & trim
      c.fillStyle = '#0284c7';
      c.fillRect(-19, -25.5, 24, 2.2);
      c.beginPath();
      c.arc(10.5, -30, 7.5, Math.PI, 0);
      c.closePath();
      c.fill();
      c.fillRect(2, -31, 17, 2.2);
      drawHouseWindow(c, -14, -19, 5.5, 6.5, nightFactor, { shutters: '#0284c7' });
      drawHouseWindow(c, 7.5, -24, 5.5, 6.5, nightFactor, { arched: true, frame: '#0284c7' });
      c.fillStyle = '#0369a1';
      c.fillRect(-4, -11, 6, 11);
      // Bougainvillea splash
      c.fillStyle = '#ec4899';
      c.beginPath();
      c.arc(-17, -9, 3.8, 0, Math.PI * 2);
      c.arc(-14, -12, 3, 0, Math.PI * 2);
      c.fill();
      break;
    }
    case 'nordic': {
      const wood = variant === 0 ? '#b91c1c' : (variant === 1 ? '#1d4ed8' : '#d97706');
      c.fillStyle = '#475569';
      c.fillRect(8 * flip, -42, 4.5, 14);
      drawChimneySmoke(c, 10.2 * flip, -42, nightFactor, ts, seed);
      c.fillStyle = wood;
      c.fillRect(-18, -26, 36, 26);
      // Crisp white corner boards
      c.fillStyle = '#f8fafc';
      c.fillRect(-18, -26, 2.5, 26);
      c.fillRect(15.5, -26, 2.5, 26);
      // Steep slate roof
      c.fillStyle = '#1e293b';
      c.beginPath();
      c.moveTo(-22, -25); c.lineTo(0, -44); c.lineTo(22, -25);
      c.closePath();
      c.fill();
      drawHouseWindow(c, -3, -37, 6, 6, nightFactor, { frame: '#f8fafc', mullion: true });
      drawHouseWindow(c, -13, -18, 6.5, 7.5, nightFactor, { frame: '#f8fafc', mullion: true });
      drawHouseWindow(c, 6.5, -18, 6.5, 7.5, nightFactor, { frame: '#f8fafc', mullion: true });
      c.fillStyle = '#f8fafc';
      c.fillRect(-3.5, -12, 7, 12);
      break;
    }
    case 'chalet': {
      // Stone base + timber upper
      c.fillStyle = '#64748b';
      c.fillRect(-19, -15, 38, 15);
      c.fillStyle = '#92400e';
      c.fillRect(-20, -32, 40, 17);
      // Wide snow-rimmed overhanging roof
      c.fillStyle = '#334155';
      c.beginPath();
      c.moveTo(-26, -30); c.lineTo(0, -46); c.lineTo(26, -30);
      c.closePath();
      c.fill();
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-26, -30); c.lineTo(0, -46); c.lineTo(26, -30);
      c.stroke();
      // Balcony with flower boxes
      c.fillStyle = '#78350f';
      c.fillRect(-18, -19, 36, 3.5);
      c.fillStyle = '#ef4444';
      c.fillRect(-15, -20.5, 8, 2);
      c.fillRect(7, -20.5, 8, 2);
      drawHouseWindow(c, -13, -29, 6, 6.5, nightFactor, { frame: '#fef3c7', mullion: true });
      drawHouseWindow(c, 7, -29, 6, 6.5, nightFactor, { frame: '#fef3c7', mullion: true });
      c.fillStyle = '#451a03';
      c.fillRect(-3.5, -11, 7, 11);
      break;
    }
    case 'izba': {
      c.fillStyle = '#78350f';
      c.fillRect(9 * flip, -44, 5, 16);
      drawChimneySmoke(c, 11.5 * flip, -44, nightFactor, ts, seed);
      c.fillStyle = variant === 1 ? '#b45309' : '#92400e';
      c.fillRect(-18, -26, 36, 26);
      // Log lines
      c.strokeStyle = 'rgba(69, 26, 3, 0.45)';
      c.lineWidth = 0.8;
      for (let ly = -22; ly <= -4; ly += 4.5) {
        c.beginPath(); c.moveTo(-18, ly); c.lineTo(18, ly); c.stroke();
      }
      // Steep painted gable
      c.fillStyle = '#0f766e';
      c.beginPath();
      c.moveTo(-22, -26); c.lineTo(0, -45); c.lineTo(22, -26);
      c.closePath();
      c.fill();
      c.strokeStyle = '#fef08a';
      c.lineWidth = 1.4;
      c.stroke();
      drawHouseWindow(c, -3, -38, 6, 6.5, nightFactor, { frame: '#fef08a' });
      drawHouseWindow(c, -13, -18, 6, 7.5, nightFactor, { frame: '#fef08a', shutters: '#0284c7' });
      drawHouseWindow(c, 7, -18, 6, 7.5, nightFactor, { frame: '#fef08a', shutters: '#0284c7' });
      break;
    }
    case 'egyptian': {
      const adobe = variant === 0 ? '#d97706' : (variant === 1 ? '#eab308' : '#b45309');
      c.fillStyle = adobe;
      c.fillRect(-21, -26, 42, 26);
      // Nubian vaulted dome
      c.fillStyle = '#f59e0b';
      c.beginPath();
      c.arc(6 * flip, -26, 10, Math.PI, 0);
      c.closePath();
      c.fill();
      // Flat parapet crenellations
      c.fillStyle = adobe;
      for (let px = -20; px <= 16; px += 8) {
        c.fillRect(px, -29, 4, 3);
      }
      drawHouseWindow(c, -15, -19, 5, 6.5, nightFactor, { arched: true, frame: '#fef3c7' });
      drawHouseWindow(c, 9, -19, 5, 6.5, nightFactor, { arched: true, frame: '#fef3c7' });
      // Keyhole arch doorway
      c.fillStyle = '#451a03';
      c.beginPath();
      c.arc(-2, -10, 4.5, Math.PI, 0);
      c.lineTo(2.5, 0); c.lineTo(-6.5, 0);
      c.closePath();
      c.fill();
      drawHouseFoliage(c, 'palm', -23 * flip, 0, nightFactor);
      break;
    }
    case 'moroccan': {
      c.fillStyle = variant === 0 ? '#e11d48' : (variant === 1 ? '#ea580c' : '#be123c');
      c.fillRect(-20, -34, 40, 34);
      // Corner kasbah turrets
      c.fillRect(-22, -41, 9, 41);
      c.fillRect(13, -41, 9, 41);
      // Zellige tile band
      c.fillStyle = '#2dd4bf';
      c.fillRect(-20, -24, 40, 3);
      // Crenellations
      c.fillStyle = '#fef3c7';
      for (const cx of [-22, -17, 13, 18]) c.fillRect(cx, -43.5, 3, 2.5);
      drawHouseWindow(c, -11, -18, 5, 7, nightFactor, { arched: true, frame: '#fef3c7' });
      drawHouseWindow(c, 6, -18, 5, 7, nightFactor, { arched: true, frame: '#fef3c7' });
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.arc(0, -10, 4.5, Math.PI, 0);
      c.lineTo(4.5, 0); c.lineTo(-4.5, 0);
      c.closePath();
      c.fill();
      break;
    }
    case 'windcatcher': {
      c.fillStyle = variant === 0 ? '#fed7aa' : '#fde68a';
      c.fillRect(-21, -28, 42, 28);
      // Iconic square Barjeel wind-tower
      c.fillStyle = '#f59e0b';
      c.fillRect(-9, -54, 18, 28);
      c.fillStyle = '#78350f';
      for (const vx of [-6, -1.5, 3]) {
        c.fillRect(vx, -51, 3, 16);
      }
      c.fillStyle = '#fef3c7';
      c.fillRect(-11, -55.5, 22, 2.5);
      // Mashrabiya lattice windows
      drawHouseWindow(c, -16, -20, 6.5, 8, nightFactor, { arched: true, frame: '#78350f', mullion: true });
      drawHouseWindow(c, 9.5, -20, 6.5, 8, nightFactor, { arched: true, frame: '#78350f', mullion: true });
      c.fillStyle = '#451a03';
      c.fillRect(-3.5, -12, 7, 12);
      break;
    }
    case 'haveli': {
      const stone = variant === 0 ? '#fb7185' : (variant === 1 ? '#f59e0b' : '#f43f5e');
      c.fillStyle = stone;
      c.fillRect(-20, -38, 40, 38);
      // Twin rooftop chhatri pavilions
      c.fillStyle = '#fef3c7';
      for (const cx of [-12, 12]) {
        c.fillRect(cx - 4, -46, 1.8, 8);
        c.fillRect(cx + 2.2, -46, 1.8, 8);
        c.beginPath();
        c.arc(cx, -46, 5.5, Math.PI, 0);
        c.closePath();
        c.fill();
      }
      // Overhanging Jharokha balcony
      c.fillStyle = '#ffe4e6';
      c.fillRect(-8, -32, 16, 11);
      drawHouseWindow(c, -6, -30, 12, 7.5, nightFactor, { arched: true, frame: '#881337' });
      drawHouseWindow(c, -16.5, -27, 5, 7, nightFactor, { arched: true, frame: '#fef3c7' });
      drawHouseWindow(c, 11.5, -27, 5, 7, nightFactor, { arched: true, frame: '#fef3c7' });
      c.fillStyle = '#450a0a';
      c.beginPath();
      c.arc(0, -10, 5, Math.PI, 0);
      c.lineTo(5, 0); c.lineTo(-5, 0);
      c.closePath();
      c.fill();
      break;
    }
    case 'brazilian': {
      const leftC = variant === 0 ? '#06b6d4' : (variant === 1 ? '#facc15' : '#ec4899');
      const rightC = variant === 0 ? '#f97316' : (variant === 1 ? '#2dd4bf' : '#3b82f6');
      c.fillStyle = leftC;
      c.fillRect(-21, -36, 22, 36);
      c.fillStyle = rightC;
      c.fillRect(1, -44, 20, 44);
      // Terracotta roofs
      c.fillStyle = '#c2410c';
      c.fillRect(-22, -39, 24, 4);
      c.beginPath();
      c.moveTo(0, -44); c.lineTo(11, -51); c.lineTo(22, -44);
      c.closePath();
      c.fill();
      drawHouseWindow(c, -16, -30, 5.5, 7, nightFactor, { shutters: '#fef08a' });
      drawHouseWindow(c, -7, -30, 5.5, 7, nightFactor, { shutters: '#fef08a' });
      drawHouseWindow(c, 5, -38, 5, 7, nightFactor, { frame: '#f8fafc' });
      drawHouseWindow(c, 13, -38, 5, 7, nightFactor, { frame: '#f8fafc' });
      // Balcony rail
      c.strokeStyle = '#0f172a';
      c.lineWidth = 1;
      c.strokeRect(3, -24, 16, 4);
      c.fillStyle = '#1e293b';
      c.fillRect(-13, -12, 6, 12);
      c.fillRect(8, -12, 6, 12);
      break;
    }
    case 'mexican': {
      const wall = variant === 0 ? '#f97316' : (variant === 1 ? '#3b82f6' : '#f43f5e');
      c.fillStyle = wall;
      c.fillRect(-21, -28, 42, 28);
      // Terracotta roof eaves
      c.fillStyle = '#9a3412';
      c.beginPath();
      c.moveTo(-24, -28); c.lineTo(24, -28); c.lineTo(20, -35); c.lineTo(-20, -35);
      c.closePath();
      c.fill();
      drawHouseWindow(c, -15, -22, 6, 7.5, nightFactor, { frame: '#fef9c3', mullion: true });
      drawHouseWindow(c, 9, -22, 6, 7.5, nightFactor, { frame: '#fef9c3', mullion: true });
      c.fillStyle = '#451a03';
      c.beginPath();
      c.arc(0, -10, 4.5, Math.PI, 0);
      c.lineTo(4.5, 0); c.lineTo(-4.5, 0);
      c.closePath();
      c.fill();
      // Potted cactus accent
      c.fillStyle = '#b45309';
      c.fillRect(16 * flip, -4, 4, 4);
      c.fillStyle = '#16a34a';
      c.fillRect(17.2 * flip, -12, 2, 8);
      break;
    }
    case 'andean': {
      // Stone base & whitewashed adobe upper
      c.fillStyle = '#64748b';
      c.fillRect(-20, -14, 40, 14);
      c.fillStyle = '#f1f5f9';
      c.fillRect(-20, -30, 40, 16);
      c.fillStyle = '#b91c1c';
      c.beginPath();
      c.moveTo(-23, -30); c.lineTo(0, -42); c.lineTo(23, -30);
      c.closePath();
      c.fill();
      // Wooden balcony
      c.fillStyle = '#78350f';
      c.fillRect(-15, -18, 30, 3);
      drawHouseWindow(c, -12, -27, 6, 7, nightFactor, { frame: '#78350f' });
      drawHouseWindow(c, 6, -27, 6, 7, nightFactor, { frame: '#78350f' });
      c.fillStyle = '#451a03';
      c.fillRect(-3.5, -11, 7, 11);
      break;
    }
    case 'siheyuan': {
      // Grey brick platform & crimson pillars
      c.fillStyle = '#475569';
      c.fillRect(-24, -4, 48, 4);
      c.fillStyle = '#f1f5f9';
      c.fillRect(-20, -26, 40, 22);
      c.fillStyle = '#dc2626';
      for (const px of [-20, -8, 8, 17.5]) c.fillRect(px, -26, 2.5, 22);
      // Sweeping upturned tiled roof
      c.fillStyle = '#1e293b';
      c.beginPath();
      c.moveTo(-28, -25);
      c.quadraticCurveTo(-16, -28, 0, -44);
      c.quadraticCurveTo(16, -28, 28, -25);
      c.quadraticCurveTo(16, -23, -16, -23);
      c.closePath();
      c.fill();
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 1.2;
      c.stroke();
      drawHouseWindow(c, -5.5, -21, 11, 12, nightFactor, { frame: '#dc2626', mullion: true, litColor: '#fde047' });
      // Hanging red lanterns
      for (const lx of [-14, 14]) {
        c.fillStyle = lit ? '#fb7185' : '#dc2626';
        c.beginPath();
        c.arc(lx, -21, 2.6, 0, Math.PI * 2);
        c.fill();
      }
      break;
    }
    case 'yurt': {
      c.fillStyle = '#f8fafc';
      c.fillRect(-19, -15, 38, 15);
      c.beginPath();
      c.moveTo(-20, -15);
      c.quadraticCurveTo(0, -32, 20, -15);
      c.closePath();
      c.fill();
      // Decorative traditional band
      c.fillStyle = variant === 1 ? '#0284c7' : '#dc2626';
      c.fillRect(-19, -15, 38, 3);
      // Crown toono + stovepipe
      c.fillStyle = '#92400e';
      c.fillRect(-5, -26, 10, 2.5);
      c.fillStyle = '#475569';
      c.fillRect(2, -33, 2.5, 8);
      drawChimneySmoke(c, 3.2, -33, nightFactor, ts, seed);
      // Painted door
      c.fillStyle = '#ea580c';
      c.fillRect(-4, -12, 8, 12);
      c.strokeStyle = '#fde047';
      c.lineWidth = 0.9;
      c.strokeRect(-4, -12, 8, 12);
      break;
    }
    case 'stilt': {
      // Wooden stilts
      c.strokeStyle = '#78350f';
      c.lineWidth = 2.4;
      for (const sx of [-16, -6, 6, 16]) {
        c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, -14); c.stroke();
      }
      // Ladder
      c.strokeStyle = '#a16207';
      c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-2, 0); c.lineTo(-5, -14); c.moveTo(3, 0); c.lineTo(0, -14); c.stroke();
      // Elevated teak body
      c.fillStyle = '#b45309';
      c.fillRect(-18, -32, 36, 18);
      // Steep peaked thatch roof with crossed finials
      c.fillStyle = '#78350f';
      c.beginPath();
      c.moveTo(-23, -31); c.lineTo(0, -49); c.lineTo(23, -31);
      c.closePath();
      c.fill();
      c.strokeStyle = '#fde68a';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-3, -52); c.lineTo(3, -46);
      c.moveTo(3, -52); c.lineTo(-3, -46);
      c.stroke();
      drawHouseWindow(c, -12, -27, 6, 6.5, nightFactor, { frame: '#451a03' });
      drawHouseWindow(c, 6, -27, 6, 6.5, nightFactor, { frame: '#451a03' });
      break;
    }
    case 'machiya': {
      // Dark cedar & white plaster townhouse
      c.fillStyle = '#1e293b';
      c.fillRect(-20, -22, 40, 22);
      c.fillStyle = '#f8fafc';
      c.fillRect(-19, -34, 38, 12);
      // Layered dark kawara tile roof
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.moveTo(-24, -33); c.lineTo(-18, -42); c.lineTo(18, -42); c.lineTo(24, -33);
      c.closePath();
      c.fill();
      c.fillRect(-23, -22, 46, 3);
      // Glowing Shoji screens
      drawHouseWindow(c, -15, -17, 13, 13, nightFactor, { frame: '#475569', mullion: true, litColor: '#fef08a' });
      drawHouseWindow(c, 4, -17, 11, 13, nightFactor, { frame: '#475569', mullion: true, litColor: '#fef08a' });
      drawHouseWindow(c, -13, -31, 9, 6, nightFactor, { frame: '#334155', mullion: true });
      drawHouseWindow(c, 4, -31, 9, 6, nightFactor, { frame: '#334155', mullion: true });
      // Paper lantern
      c.fillStyle = lit ? '#fb7185' : '#f8fafc';
      c.beginPath();
      c.ellipse(17 * flip, -15, 2.2, 3.2, 0, 0, Math.PI * 2);
      c.fill();
      if (foliage >= 0) drawHouseFoliage(c, 'sakura', -24 * flip, 0, nightFactor);
      break;
    }
    case 'queenslander': {
      // Timber stumps
      c.fillStyle = '#78350f';
      for (const sx of [-18, -6, 6, 18]) c.fillRect(sx - 1.2, -7, 2.4, 7);
      // Pastel weatherboard
      c.fillStyle = variant === 0 ? '#bae6fd' : (variant === 1 ? '#fef08a' : '#a7f3d0');
      c.fillRect(-21, -27, 42, 20);
      // Corrugated hipped roof
      c.fillStyle = '#475569';
      c.beginPath();
      c.moveTo(-25, -26); c.lineTo(-13, -40); c.lineTo(13, -40); c.lineTo(25, -26);
      c.closePath();
      c.fill();
      // Shaded veranda posts & railings
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 1.3;
      c.strokeRect(-20, -14, 40, 7);
      for (const px of [-20, -7, 7, 20]) {
        c.beginPath(); c.moveTo(px, -26); c.lineTo(px, -7); c.stroke();
      }
      drawHouseWindow(c, -15, -23, 6, 7, nightFactor, { frame: '#f8fafc' });
      drawHouseWindow(c, 9, -23, 6, 7, nightFactor, { frame: '#f8fafc' });
      break;
    }
    case 'ndebele': {
      // Vibrant geometric painted Ndebele home
      c.fillStyle = '#f8fafc';
      c.fillRect(-19, -23, 38, 23);
      c.fillStyle = '#0284c7';
      c.fillRect(-19, -23, 38, 5);
      c.fillStyle = '#f59e0b';
      c.fillRect(-19, -18, 12, 18);
      c.fillStyle = '#dc2626';
      c.fillRect(7, -18, 12, 18);
      // Geometric chevron/diamond accent
      c.fillStyle = '#0f172a';
      c.fillRect(-4, -12, 8, 12);
      // Conical thatched roof
      c.fillStyle = '#ca8a04';
      c.beginPath();
      c.moveTo(-23, -23); c.lineTo(0, -39); c.lineTo(23, -23);
      c.closePath();
      c.fill();
      drawHouseWindow(c, -15.5, -14, 4.5, 5, nightFactor, { frame: '#0f172a' });
      drawHouseWindow(c, 11, -14, 4.5, 5, nightFactor, { frame: '#0f172a' });
      break;
    }
    case 'polynesian':
    default: {
      // Open-air timber posts
      c.strokeStyle = '#78350f';
      c.lineWidth = 2.6;
      for (const px of [-14, 14]) {
        c.beginPath(); c.moveTo(px, 0); c.lineTo(px, -16); c.stroke();
      }
      // Warm hearth / lantern glow inside
      c.fillStyle = lit ? 'rgba(251, 191, 36, 0.82)' : 'rgba(120, 53, 15, 0.55)';
      c.beginPath();
      c.arc(0, -6, 6, Math.PI, 0);
      c.closePath();
      c.fill();
      // Steep woven palm-thatch A-frame roof
      c.fillStyle = '#a16207';
      c.beginPath();
      c.moveTo(-22, -11); c.lineTo(0, -39); c.lineTo(22, -11);
      c.closePath();
      c.fill();
      c.strokeStyle = '#fde047';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-15, -19); c.lineTo(15, -19);
      c.moveTo(-9, -27); c.lineTo(9, -27);
      c.stroke();
      if (foliage >= 0) drawHouseFoliage(c, 'palm', 21 * flip, 0, nightFactor);
      break;
    }
  }

  drawHouseRoofSnow(c, house, nightFactor);

  c.restore();
}

function drawHouseRoofSnow(c, house, nightFactor) {
  const { type, flip } = house;
  const snowTop = nightFactor > 0.55 ? '#e2e8f0' : '#f8fafc';
  const snowShadow = nightFactor > 0.55 ? '#94a3b8' : '#cbd5e1';

  const drawSnowRidge = (drawPath, width = 4.2) => {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = snowShadow;
    c.lineWidth = width + 1.4;
    c.beginPath();
    drawPath();
    c.stroke();

    c.strokeStyle = snowTop;
    c.lineWidth = width;
    c.beginPath();
    drawPath();
    c.stroke();
  };

  const drawFlatDrift = (x, y, w, h = 3.6) => {
    c.fillStyle = snowShadow;
    c.beginPath();
    c.roundRect(x, y - h + 0.8, w, h, 1.8);
    c.fill();
    c.fillStyle = snowTop;
    c.beginPath();
    c.roundRect(x, y - h, w, h - 0.8, 1.8);
    c.fill();
  };

  switch (type) {
    case 'tudor':
      drawSnowRidge(() => { c.moveTo(-24, -27.5); c.lineTo(0, -45.5); c.lineTo(24, -27.5); }, 4.4);
      break;
    case 'haussmann':
      drawSnowRidge(() => { c.moveTo(-20, -46.5); c.lineTo(-15, -58.5); c.lineTo(15, -58.5); c.lineTo(20, -46.5); }, 3.8);
      break;
    case 'brownstone':
      drawFlatDrift(-18.5, -54, 37, 4.2);
      break;
    case 'victorian':
      drawSnowRidge(() => { c.moveTo(-21, -36.5); c.lineTo(0, -54.5); c.lineTo(21, -36.5); }, 4.2);
      break;
    case 'dutch':
      drawFlatDrift(-13, -41, 3.5, 2.6);
      drawFlatDrift(9.5, -41, 3.5, 2.6);
      drawFlatDrift(-10, -47, 4, 2.6);
      drawFlatDrift(6, -47, 4, 2.6);
      drawFlatDrift(-6.5, -51, 3.5, 2.4);
      drawFlatDrift(3, -51, 3.5, 2.4);
      drawFlatDrift(-3.5, -56, 7, 2.8);
      break;
    case 'tuscan':
      drawSnowRidge(() => { c.moveTo(-24, -32.5); c.lineTo(0, -43.5); c.lineTo(24, -32.5); }, 4.2);
      break;
    case 'cycladic':
      drawFlatDrift(-19.5, -25.5, 24.5, 3.4);
      drawFlatDrift(2, -31, 17, 3.0);
      drawSnowRidge(() => { c.arc(10.5, -30.5, 7.6, Math.PI * 1.12, -Math.PI * 0.12); }, 3.2);
      break;
    case 'nordic':
      drawSnowRidge(() => { c.moveTo(-22, -25.5); c.lineTo(0, -44.5); c.lineTo(22, -25.5); }, 4.4);
      break;
    case 'chalet':
      drawSnowRidge(() => { c.moveTo(-26, -30.5); c.lineTo(0, -46.5); c.lineTo(26, -30.5); }, 4.8);
      break;
    case 'izba':
      drawSnowRidge(() => { c.moveTo(-22, -26.5); c.lineTo(0, -45.5); c.lineTo(22, -26.5); }, 4.4);
      break;
    case 'egyptian':
      drawSnowRidge(() => { c.arc(6 * flip, -26.5, 10.2, Math.PI * 1.12, -Math.PI * 0.12); }, 3.4);
      drawFlatDrift(-21, -26, 12, 3.0);
      break;
    case 'moroccan':
      drawFlatDrift(-22.5, -43.5, 10, 3.2);
      drawFlatDrift(12.5, -43.5, 10, 3.2);
      drawFlatDrift(-13, -34, 26, 3.2);
      break;
    case 'windcatcher':
      drawFlatDrift(-11.5, -55.5, 23, 3.6);
      drawFlatDrift(-21.5, -28, 12.5, 3.2);
      drawFlatDrift(9, -28, 12.5, 3.2);
      break;
    case 'haveli':
      drawFlatDrift(-20, -38, 40, 3.0);
      drawSnowRidge(() => { c.arc(-12, -46.5, 5.6, Math.PI * 1.12, -Math.PI * 0.12); }, 3.0);
      drawSnowRidge(() => { c.arc(12, -46.5, 5.6, Math.PI * 1.12, -Math.PI * 0.12); }, 3.0);
      break;
    case 'brazilian':
      drawFlatDrift(-22.5, -39, 24.5, 3.6);
      drawSnowRidge(() => { c.moveTo(0, -44.5); c.lineTo(11, -51.5); c.lineTo(22, -44.5); }, 3.8);
      break;
    case 'mexican':
      drawSnowRidge(() => { c.moveTo(-24, -28.5); c.lineTo(-20, -35.5); c.lineTo(20, -35.5); c.lineTo(24, -28.5); }, 3.8);
      break;
    case 'andean':
      drawSnowRidge(() => { c.moveTo(-23, -30.5); c.lineTo(0, -42.5); c.lineTo(23, -30.5); }, 4.2);
      break;
    case 'siheyuan':
      drawSnowRidge(() => {
        c.moveTo(-28, -25.5);
        c.quadraticCurveTo(-16, -28.5, 0, -44.5);
        c.quadraticCurveTo(16, -28.5, 28, -25.5);
      }, 4.2);
      break;
    case 'yurt':
      drawSnowRidge(() => { c.moveTo(-20, -15.5); c.quadraticCurveTo(0, -32.5, 20, -15.5); }, 4.0);
      break;
    case 'stilt':
      drawSnowRidge(() => { c.moveTo(-23, -31.5); c.lineTo(0, -49.5); c.lineTo(23, -31.5); }, 4.2);
      break;
    case 'machiya':
      drawSnowRidge(() => { c.moveTo(-24, -33.5); c.lineTo(-18, -42.5); c.lineTo(18, -42.5); c.lineTo(24, -33.5); }, 3.8);
      drawFlatDrift(-23.5, -22, 47, 2.8);
      break;
    case 'queenslander':
      drawSnowRidge(() => { c.moveTo(-25, -26.5); c.lineTo(-13, -40.5); c.lineTo(13, -40.5); c.lineTo(25, -26.5); }, 4.0);
      break;
    case 'ndebele':
      drawSnowRidge(() => { c.moveTo(-23, -23.5); c.lineTo(0, -39.5); c.lineTo(23, -23.5); }, 4.2);
      break;
    case 'polynesian':
    default:
      drawSnowRidge(() => { c.moveTo(-22, -11.5); c.lineTo(0, -39.5); c.lineTo(22, -11.5); }, 4.2);
      break;
  }
}

const ROAD_CAR_MIN_INTERVAL_MS = 30000;
const ROAD_CAR_MAX_INTERVAL_MS = 120000;
const ROAD_CAR_MODELS = ['sedan', 'suv', 'sports', 'pickup', 'van', 'convertible', 'hatchback'];
const ROAD_CAR_COLORS = [
  { name: 'red',    body: '#ef4444', dark: '#b91c1c', light: '#fca5a5' },
  { name: 'blue',   body: '#3b82f6', dark: '#1d4ed8', light: '#93c5fd' },
  { name: 'green',  body: '#10b981', dark: '#047857', light: '#6ee7b7' },
  { name: 'orange', body: '#f97316', dark: '#c2410c', light: '#fdba74' },
  { name: 'yellow', body: '#eab308', dark: '#a16207', light: '#fef08a' },
  { name: 'white',  body: '#f1f5f9', dark: '#94a3b8', light: '#ffffff' },
  { name: 'black',  body: '#334155', dark: '#0f172a', light: '#64748b' },
  { name: 'purple', body: '#a855f7', dark: '#7e22ce', light: '#d8b4fe' },
  { name: 'teal',   body: '#14b8a6', dark: '#0f766e', light: '#5eead4' },
  { name: 'pink',   body: '#ec4899', dark: '#be185d', light: '#f9a8d4' }
];

function getRandomCarIntervalMs() {
  return ROAD_CAR_MIN_INTERVAL_MS + Math.random() * (ROAD_CAR_MAX_INTERVAL_MS - ROAD_CAR_MIN_INTERVAL_MS);
}

function pickDifferentItem(items, lastValue, getKey) {
  const candidates = lastValue ? items.filter(item => getKey(item) !== lastValue) : items;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function createRoadCar(w, lastModel, lastColorName) {
  const model = pickDifferentItem(ROAD_CAR_MODELS, lastModel, m => m);
  const color = pickDifferentItem(ROAD_CAR_COLORS, lastColorName, col => col.name);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const baseSpeed = model === 'sports' ? 230 : (model === 'van' || model === 'pickup' ? 165 : 190);
  const speed = baseSpeed + Math.random() * 45;
  return {
    model,
    color,
    dir,
    speed,
    x: dir === 1 ? -180 : w + 180,
    wheelPhase: Math.random() * Math.PI * 2
  };
}

function drawCarWheel(c, x, y, r, phase) {
  c.save();
  c.translate(x, y);
  // Tire
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#334155';
  c.lineWidth = 0.8;
  c.stroke();

  // Alloy rim
  c.fillStyle = '#cbd5e1';
  c.beginPath();
  c.arc(0, 0, r * 0.54, 0, Math.PI * 2);
  c.fill();

  // Rotating spokes
  c.rotate(phase);
  c.strokeStyle = '#475569';
  c.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    c.beginPath();
    c.moveTo(Math.cos(a) * -r * 0.48, Math.sin(a) * -r * 0.48);
    c.lineTo(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48);
    c.stroke();
  }
  c.fillStyle = '#64748b';
  c.beginPath();
  c.arc(0, 0, r * 0.18, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawCarGlass(c, drawPathFn) {
  const glassGrad = c.createLinearGradient(0, -28, 0, -12);
  glassGrad.addColorStop(0, '#1e293b');
  glassGrad.addColorStop(0.55, '#0f172a');
  glassGrad.addColorStop(1, '#334155');
  c.fillStyle = glassGrad;
  c.beginPath();
  drawPathFn();
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  c.lineWidth = 0.7;
  c.stroke();
}

function drawRoadCar(c, car, wheelY, scale, nightFactor, ts) {
  const { model, color, dir, wheelPhase } = car;
  const bounce = state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.018) * 0.45;
  const isTall = model === 'suv' || model === 'pickup';
  const wheelR = isTall ? 6.1 : 5.4;
  const wheelX = model === 'hatchback' ? 20 : 23;
  const headlightX = model === 'hatchback' ? 34 : (model === 'sports' ? 40 : 38);
  const headlightY = model === 'sports' ? -9.5 : (isTall ? -12 : -10.5);
  const taillightX = model === 'hatchback' ? -33 : (model === 'pickup' ? -41 : -38);
  const taillightY = isTall ? -12.5 : -11;

  c.save();
  c.translate(car.x, wheelY);
  c.scale(dir * scale, scale);

  // Ground shadow
  c.fillStyle = 'rgba(2, 6, 23, 0.48)';
  c.beginPath();
  c.ellipse(0, 0.5, model === 'hatchback' ? 35 : 41, 3.2, 0, 0, Math.PI * 2);
  c.fill();

  c.save();
  c.translate(0, bounce);

  // Night headlight beam & taillight glow
  if (nightFactor > 0.2) {
    const beamAlpha = Math.min(0.45, (nightFactor - 0.2) * 0.65);
    const beam = c.createLinearGradient(headlightX, headlightY, headlightX + 86, headlightY + 6);
    beam.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha})`);
    beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(headlightX, headlightY - 2);
    c.lineTo(headlightX + 86, headlightY - 12);
    c.lineTo(headlightX + 86, headlightY + 13);
    c.lineTo(headlightX, headlightY + 2);
    c.closePath();
    c.fill();

    const tailGlow = c.createRadialGradient(taillightX, taillightY, 1, taillightX - 4, taillightY, 16);
    tailGlow.addColorStop(0, `rgba(239, 68, 68, ${beamAlpha * 0.9})`);
    tailGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    c.fillStyle = tailGlow;
    c.beginPath();
    c.arc(taillightX - 2, taillightY, 16, 0, Math.PI * 2);
    c.fill();
  }

  // Body gradient for depth
  const bodyGrad = c.createLinearGradient(0, -28, 0, -4);
  bodyGrad.addColorStop(0, color.light);
  bodyGrad.addColorStop(0.28, color.body);
  bodyGrad.addColorStop(1, color.dark);
  c.fillStyle = bodyGrad;
  c.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  c.lineWidth = 1;

  switch (model) {
    case 'suv': {
      c.beginPath();
      c.moveTo(-38, -6.5);
      c.lineTo(-39, -15);
      c.lineTo(-35, -27);
      c.quadraticCurveTo(-34, -29, -30, -29);
      c.lineTo(10, -29);
      c.quadraticCurveTo(14, -29, 17, -26);
      c.lineTo(24, -17);
      c.lineTo(36, -15.5);
      c.quadraticCurveTo(39, -15, 39, -11);
      c.lineTo(38, -6.5);
      c.closePath();
      c.fill();
      c.stroke();

      // Roof rack
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-29, -30.5);
      c.lineTo(8, -30.5);
      c.moveTo(-24, -29);
      c.lineTo(-24, -30.5);
      c.moveTo(4, -29);
      c.lineTo(4, -30.5);
      c.stroke();

      // Rear spare tire mount
      c.fillStyle = '#1e293b';
      c.fillRect(-41.5, -21, 3, 10);

      // Side windows
      drawCarGlass(c, () => {
        c.moveTo(-32, -17.5);
        c.lineTo(-30, -26);
        c.lineTo(-17, -26);
        c.lineTo(-17, -17.5);
      });
      drawCarGlass(c, () => {
        c.moveTo(-14, -17.5);
        c.lineTo(-14, -26);
        c.lineTo(-2, -26);
        c.lineTo(-2, -17.5);
      });
      drawCarGlass(c, () => {
        c.moveTo(1, -17.5);
        c.lineTo(1, -26);
        c.lineTo(12, -26);
        c.lineTo(20.5, -17.5);
      });
      break;
    }
    case 'sports': {
      // Rear spoiler wing
      c.fillStyle = color.dark;
      c.fillRect(-36, -17.5, 2.5, 4);
      c.fillStyle = color.body;
      c.beginPath();
      c.moveTo(-40, -18.5);
      c.lineTo(-29, -17.5);
      c.lineTo(-30, -19.5);
      c.lineTo(-41, -19.5);
      c.closePath();
      c.fill();

      c.fillStyle = bodyGrad;
      c.beginPath();
      c.moveTo(-39, -5);
      c.lineTo(-39, -12.5);
      c.lineTo(-24, -14);
      c.quadraticCurveTo(-15, -21.5, -8, -21.5);
      c.lineTo(6, -21.5);
      c.quadraticCurveTo(13, -21.5, 21, -13.5);
      c.lineTo(38, -10.5);
      c.quadraticCurveTo(41, -9.5, 40.5, -6);
      c.lineTo(39, -5);
      c.closePath();
      c.fill();
      c.stroke();

      // Side air intake accent
      c.fillStyle = 'rgba(15, 23, 42, 0.45)';
      c.beginPath();
      c.moveTo(-15, -8);
      c.lineTo(-6, -12);
      c.lineTo(-6, -7.5);
      c.closePath();
      c.fill();

      // Cockpit window
      drawCarGlass(c, () => {
        c.moveTo(-17, -14);
        c.quadraticCurveTo(-11, -19.5, -6, -19.5);
        c.lineTo(5, -19.5);
        c.lineTo(16.5, -13.8);
      });
      break;
    }
    case 'pickup': {
      // Dark interior cargo bed rim
      c.fillStyle = '#0f172a';
      c.fillRect(-40, -17.5, 31, 3);

      c.fillStyle = bodyGrad;
      c.beginPath();
      c.moveTo(-41, -6.5);
      c.lineTo(-42, -16);
      c.lineTo(-9, -16);
      c.lineTo(-7, -27);
      c.quadraticCurveTo(-6, -28.5, -3, -28.5);
      c.lineTo(12, -28.5);
      c.quadraticCurveTo(15, -28.5, 18, -25);
      c.lineTo(24, -16.5);
      c.lineTo(37, -15);
      c.quadraticCurveTo(40, -14.5, 39.5, -10);
      c.lineTo(39, -6.5);
      c.closePath();
      c.fill();
      c.stroke();

      // Cab window
      drawCarGlass(c, () => {
        c.moveTo(-4, -17);
        c.lineTo(-3.5, -25.8);
        c.lineTo(12, -25.8);
        c.lineTo(20, -17);
      });
      break;
    }
    case 'van': {
      c.beginPath();
      c.moveTo(-38, -5.5);
      c.lineTo(-39, -17);
      c.quadraticCurveTo(-38.5, -28, -32, -28);
      c.lineTo(24, -28);
      c.quadraticCurveTo(32, -28, 35, -18);
      c.lineTo(37, -11);
      c.quadraticCurveTo(37.5, -6, 35, -5.5);
      c.closePath();
      c.fill();
      c.stroke();

      // Classic two-tone roof cap
      c.fillStyle = 'rgba(248, 250, 252, 0.88)';
      c.beginPath();
      c.moveTo(-36.5, -18.5);
      c.quadraticCurveTo(-36, -27, -31.5, -27);
      c.lineTo(23.5, -27);
      c.quadraticCurveTo(30, -27, 33, -18.5);
      c.closePath();
      c.fill();

      // Panoramic van windows
      drawCarGlass(c, () => {
        c.moveTo(-33, -18);
        c.lineTo(-31, -25);
        c.lineTo(-14, -25);
        c.lineTo(-14, -18);
      });
      drawCarGlass(c, () => {
        c.moveTo(-11, -18);
        c.lineTo(-11, -25);
        c.lineTo(8, -25);
        c.lineTo(8, -18);
      });
      drawCarGlass(c, () => {
        c.moveTo(11, -18);
        c.lineTo(11, -25);
        c.lineTo(24, -25);
        c.lineTo(29.5, -18);
      });
      break;
    }
    case 'convertible': {
      // Open cockpit interior + headrests
      c.fillStyle = '#1e293b';
      c.fillRect(-16, -16.5, 28, 4.5);
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.roundRect(-13, -19.5, 5, 5, 2);
      c.roundRect(-2, -19.5, 5, 5, 2);
      c.fill();

      // Sleek body
      c.fillStyle = bodyGrad;
      c.beginPath();
      c.moveTo(-38, -5);
      c.lineTo(-39, -13);
      c.quadraticCurveTo(-38, -15, -34, -15);
      c.lineTo(-16, -15);
      c.lineTo(-14, -13);
      c.lineTo(12, -13);
      c.lineTo(15, -15);
      c.lineTo(35, -13);
      c.quadraticCurveTo(39, -12, 39, -7);
      c.lineTo(38, -5);
      c.closePath();
      c.fill();
      c.stroke();

      // Raked windshield frame
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(14, -14.5);
      c.lineTo(6, -22.5);
      c.stroke();
      c.strokeStyle = 'rgba(147, 197, 253, 0.5)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(12.5, -14.5);
      c.lineTo(5, -22);
      c.stroke();
      break;
    }
    case 'hatchback': {
      c.beginPath();
      c.moveTo(-33, -5.5);
      c.lineTo(-34, -13.5);
      c.lineTo(-28, -24.5);
      c.quadraticCurveTo(-26, -25.5, -22, -25.5);
      c.lineTo(6, -25.5);
      c.quadraticCurveTo(10, -25.5, 13, -22.5);
      c.lineTo(20, -15);
      c.lineTo(32, -13.5);
      c.quadraticCurveTo(35, -12.5, 35, -7.5);
      c.lineTo(34, -5.5);
      c.closePath();
      c.fill();
      c.stroke();

      // Small rear roof spoiler
      c.fillStyle = color.dark;
      c.fillRect(-31, -26, 6, 2);

      drawCarGlass(c, () => {
        c.moveTo(-26.5, -15.5);
        c.lineTo(-22.5, -23);
        c.lineTo(-5, -23);
        c.lineTo(-5, -15.5);
      });
      drawCarGlass(c, () => {
        c.moveTo(-2, -15.5);
        c.lineTo(-2, -23);
        c.lineTo(8, -23);
        c.lineTo(16.5, -15.5);
      });
      break;
    }
    case 'sedan':
    default: {
      c.beginPath();
      c.moveTo(-38, -5.5);
      c.lineTo(-39, -13);
      c.quadraticCurveTo(-38.5, -15, -34, -15);
      c.lineTo(-24, -15.5);
      c.lineTo(-15, -24.5);
      c.quadraticCurveTo(-12, -25.5, -8, -25.5);
      c.lineTo(8, -25.5);
      c.quadraticCurveTo(12, -25.5, 15, -22.5);
      c.lineTo(21, -15);
      c.lineTo(35, -13.5);
      c.quadraticCurveTo(39, -12.5, 38.5, -7.5);
      c.lineTo(37.5, -5.5);
      c.closePath();
      c.fill();
      c.stroke();

      drawCarGlass(c, () => {
        c.moveTo(-19.5, -15.5);
        c.lineTo(-13, -23);
        c.lineTo(-2, -23);
        c.lineTo(-2, -15.5);
      });
      drawCarGlass(c, () => {
        c.moveTo(1, -15.5);
        c.lineTo(1, -23);
        c.lineTo(10, -23);
        c.lineTo(17.5, -15.5);
      });
      break;
    }
  }

  // Headlight & taillight lenses
  c.fillStyle = '#fef9c3';
  c.beginPath();
  c.roundRect(headlightX - 3, headlightY - 2, 3.8, 3.6, 1.2);
  c.fill();
  c.fillStyle = '#ef4444';
  c.beginPath();
  c.roundRect(taillightX - 0.5, taillightY - 2, 3.2, 3.6, 1);
  c.fill();

  // Subtle bumpers
  c.fillStyle = '#1e293b';
  c.fillRect(taillightX - 1.5, -7.2, 4, 2.2);
  c.fillRect(headlightX - 2.5, -7.2, 4, 2.2);

  // Snow accumulation on vehicle roof, hood & trunk/bed
  drawCarSnow(c, model, nightFactor);

  c.restore(); // End bounce

  // Wheel wells & spinning wheels
  c.fillStyle = '#020617';
  c.beginPath();
  c.arc(-wheelX, -wheelR, wheelR + 1.4, Math.PI, 0);
  c.arc(wheelX, -wheelR, wheelR + 1.4, Math.PI, 0);
  c.fill();

  drawCarWheel(c, -wheelX, -wheelR, wheelR, wheelPhase);
  drawCarWheel(c, wheelX, -wheelR, wheelR, wheelPhase);

  c.restore();
}

function drawCarSnow(c, model, nightFactor) {
  const snowTop = nightFactor > 0.5 ? '#e2e8f0' : '#f8fafc';
  const snowShade = nightFactor > 0.5 ? '#94a3b8' : '#cbd5e1';

  const drawSnowStrip = (x1, y1, x2, y2, thickness = 3.0) => {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = snowShade;
    c.lineWidth = thickness + 1.1;
    c.beginPath();
    c.moveTo(x1, y1 + 0.5);
    c.lineTo(x2, y2 + 0.5);
    c.stroke();

    c.strokeStyle = snowTop;
    c.lineWidth = thickness;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  };

  switch (model) {
    case 'suv':
      drawSnowStrip(-33, -31.2, 12.5, -31.2, 3.4);
      drawSnowStrip(24, -17.3, 36.5, -15.7, 2.6);
      break;
    case 'sports':
      drawSnowStrip(-40.5, -20.2, -29.5, -19.2, 2.4);
      drawSnowStrip(-12, -22.2, 7.5, -22.2, 2.8);
      drawSnowStrip(21, -14, 37.5, -11, 2.4);
      break;
    case 'pickup':
      // Snow pile inside pickup cargo bed
      c.fillStyle = snowShade;
      c.beginPath();
      c.moveTo(-39.5, -17);
      c.quadraticCurveTo(-25, -23.5, -10.5, -17);
      c.closePath();
      c.fill();
      c.fillStyle = snowTop;
      c.beginPath();
      c.moveTo(-39, -17);
      c.quadraticCurveTo(-25, -22.5, -11, -17);
      c.closePath();
      c.fill();
      drawSnowStrip(-6, -29.2, 13, -29.2, 3.2);
      drawSnowStrip(24, -16.8, 37.5, -15.3, 2.6);
      break;
    case 'van':
      drawSnowStrip(-33, -28.8, 25.5, -28.8, 3.4);
      break;
    case 'convertible':
      drawSnowStrip(-37, -15.5, -17, -15.5, 2.6);
      drawSnowStrip(4.5, -23, 8, -23, 2.2);
      drawSnowStrip(16, -15.4, 35.5, -13.4, 2.6);
      break;
    case 'hatchback':
      drawSnowStrip(-30.5, -26.5, 8.5, -26.5, 3.2);
      drawSnowStrip(20, -15.3, 32.5, -13.8, 2.4);
      break;
    case 'sedan':
    default:
      drawSnowStrip(-36.5, -15.5, -25, -15.8, 2.5);
      drawSnowStrip(-12.5, -26.2, 9.5, -26.2, 3.2);
      drawSnowStrip(21.5, -15.3, 35.5, -13.8, 2.5);
      break;
  }
}

function updateAndDrawRoadCar(c, da, w, roadTop, distM, pxPerMeter, nightFactor, now, ts) {
  if (!da.roadCarState) {
    da.roadCarState = {
      activeCar: null,
      nextSpawnAt: now + getRandomCarIntervalMs(),
      lastModel: null,
      lastColorName: null,
      lastFrameAt: now,
      lastDistM: distM
    };
  }
  const cs = da.roadCarState;
  const rawDtMs = now - cs.lastFrameAt;
  const dtMs = Math.min(50, Math.max(0, rawDtMs));
  const dtSec = dtMs / 1000;
  const deltaDistM = distM - cs.lastDistM;
  cs.lastFrameAt = now;
  cs.lastDistM = distM;

  if (state.settings.reducedMotion) {
    cs.activeCar = null;
    if (now >= cs.nextSpawnAt) {
      cs.nextSpawnAt = now + getRandomCarIntervalMs();
    }
    return;
  }

  // Spawn a new car when the random 30s-2m interval elapses
  if (!cs.activeCar && now >= cs.nextSpawnAt) {
    const nextCar = createRoadCar(w, cs.lastModel, cs.lastColorName);
    cs.activeCar = nextCar;
    cs.lastModel = nextCar.model;
    cs.lastColorName = nextCar.color.name;
  }

  const car = cs.activeCar;
  if (!car) return;

  // Keep car grounded on the asphalt relative to camera scroll (ignoring instant resets)
  const scrollShift = Math.abs(deltaDistM) < 120 ? deltaDistM * pxPerMeter : 0;
  car.x += car.dir * car.speed * dtSec - scrollShift;

  // Far lane (above yellow dashed line) vs near lane (below dashed line), scaled to match character & streetlamps
  const wheelY = car.dir === -1 ? roadTop + 20 : roadTop + 38;
  const scale = car.dir === -1 ? 1.65 : 1.8;
  const wheelR = (car.model === 'suv' || car.model === 'pickup') ? 6.1 : 5.4;
  car.wheelPhase += (car.speed * dtSec) / (wheelR * scale);
  drawRoadCar(c, car, wheelY, scale, nightFactor, ts);

  if (car.x < -240 || car.x > w + 240) {
    cs.activeCar = null;
    cs.nextSpawnAt = now + getRandomCarIntervalMs();
  }
}

const TAKEOFF_PLANE_MIN_INTERVAL_MS = 1 * 60 * 1000;
const TAKEOFF_PLANE_MAX_INTERVAL_MS = 3 * 60 * 1000;
const TAKEOFF_PLANE_SPAWN_CHANCE = 0.4;
const TAKEOFF_PLANE_MIN_FLIGHT_MS = 10500;
const TAKEOFF_PLANE_MAX_FLIGHT_MS = 13500;
const TAKEOFF_OPEN_LANDMARKS = new Set(['eiffel', 'liberty', 'goldengate', 'pisa', 'stonehenge', 'redeemer', 'burj', 'moai']);
const TAKEOFF_OPEN_BUILDINGS = new Set(['spaceneedle', 'tokyotower', 'cntower', 'aqueduct']);

function nextTakeoffPlaneDelayMs() {
  return TAKEOFF_PLANE_MIN_INTERVAL_MS + Math.random() * (TAKEOFF_PLANE_MAX_INTERVAL_MS - TAKEOFF_PLANE_MIN_INTERVAL_MS);
}

const takeoffAirplane = {
  active: false,
  startTime: 0,
  duration: TAKEOFF_PLANE_MIN_FLIGHT_MS,
  dir: 1,
  exitYRatio: 0.4,
  anchorKind: 'world',
  anchorDistM: 85,
  nextAt: performance.now() + nextTakeoffPlaneDelayMs()
};

function pickTakeoffBuildingAnchor(w, worldOriginX, houseOriginX, pxPerMeter) {
  const minX = w * 0.14;
  const maxX = w * 0.86;
  const primary = [];
  const fallback = [];

  for (const b of WORLD_BUILDINGS) {
    if (TAKEOFF_OPEN_BUILDINGS.has(b.type)) continue;
    const x = worldOriginX + b.distM * pxPerMeter;
    if (x >= minX && x <= maxX) primary.push({ kind: 'world', distM: b.distM });
    else if (x >= 40 && x <= w - 40) fallback.push({ kind: 'world', distM: b.distM });
  }
  for (const lm of WORLD_LANDMARKS) {
    if (TAKEOFF_OPEN_LANDMARKS.has(lm.type)) continue;
    const x = worldOriginX + lm.distM * pxPerMeter;
    if (x >= minX && x <= maxX) primary.push({ kind: 'world', distM: lm.distM });
    else if (x >= 40 && x <= w - 40) fallback.push({ kind: 'world', distM: lm.distM });
  }
  if (primary.length > 0) {
    return primary[Math.floor(Math.random() * primary.length)];
  }
  for (const house of WORLD_HOUSES) {
    const x = houseOriginX + house.distM * pxPerMeter;
    if (x >= minX && x <= maxX) fallback.push({ kind: 'house', distM: house.distM });
  }
  if (fallback.length > 0) {
    return fallback[Math.floor(Math.random() * fallback.length)];
  }
  return { kind: 'world', distM: Math.round((w * 0.5 - worldOriginX) / pxPerMeter) };
}

/**
 * Draw a vintage crimson-and-gold explorer biplane facing right (+x) for Atlasion's sky,
 * visually distinct from the commercial airliner used in Vinylion's ocean sky.
 */
function drawWorldBiplaneSprite(c, now, opts = {}) {
  const {
    scale = 1,
    trailLen = 105,
    trailAlpha = 1
  } = opts;

  if (scale !== 1) {
    c.scale(scale, scale);
  }

  // Soft wispy prop-wash ribbon behind the tail
  if (trailAlpha > 0.01 && trailLen > 0) {
    const trailGrad = c.createLinearGradient(-15, 0, -15 - trailLen, 0);
    trailGrad.addColorStop(0, `rgba(254, 243, 199, ${(0.28 * trailAlpha).toFixed(3)})`);
    trailGrad.addColorStop(0.5, `rgba(253, 224, 71, ${(0.11 * trailAlpha).toFixed(3)})`);
    trailGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
    c.strokeStyle = trailGrad;
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-15, 0.5);
    c.quadraticCurveTo(-15 - trailLen * 0.45, -1.5, -15 - trailLen, 1.0);
    c.stroke();
  }

  // Fixed vintage landing gear & tail skid
  c.strokeStyle = '#334155';
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(2, 2.5);
  c.lineTo(5, 7.2);
  c.lineTo(8, 2.5);
  c.moveTo(-12, 1.5);
  c.lineTo(-14, 3.6);
  c.stroke();
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.arc(5, 7.6, 1.7, 0, Math.PI * 2);
  c.fill();

  // Rounded vintage tail fin & horizontal stabilizer
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.moveTo(-10, -1.2);
  c.quadraticCurveTo(-15.5, -7.8, -12.5, -8.5);
  c.quadraticCurveTo(-9, -8.5, -7, -1.2);
  c.closePath();
  c.fill();

  c.fillStyle = '#fef3c7';
  c.beginPath();
  c.moveTo(-13, -7.5);
  c.lineTo(-11.4, -7.8);
  c.lineTo(-10.5, -1.5);
  c.lineTo(-12.2, -1.5);
  c.closePath();
  c.fill();

  c.fillStyle = '#f59e0b';
  c.beginPath();
  c.moveTo(-11, 0.4);
  c.lineTo(-15.5, 2.2);
  c.lineTo(-9.5, 1.6);
  c.closePath();
  c.fill();

  // Tapered crimson fuselage with gold/cream nose cowling
  c.fillStyle = '#e11d48';
  c.beginPath();
  c.moveTo(-14, -0.4);
  c.quadraticCurveTo(-3, -3.4, 10, -3.0);
  c.lineTo(13.5, -2.2);
  c.lineTo(13.5, 2.6);
  c.quadraticCurveTo(5, 3.2, -14, 1.3);
  c.closePath();
  c.fill();

  c.fillStyle = '#fbbf24';
  c.beginPath();
  c.roundRect(10.5, -2.8, 3.6, 5.4, 1.2);
  c.fill();

  // Cream racing stripe along fuselage
  c.strokeStyle = '#fef3c7';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(-12.5, 0.2);
  c.lineTo(10, 0.2);
  c.stroke();

  // Open cockpit & tiny pilot silhouette
  c.fillStyle = '#1e293b';
  c.beginPath();
  c.ellipse(-0.5, -2.6, 3.0, 1.3, 0, Math.PI, Math.PI * 2);
  c.fill();
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.arc(-0.5, -3.4, 1.4, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#e0f2fe';
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(1.8, -2.6);
  c.lineTo(3.2, -4.4);
  c.stroke();

  // Interplane struts between lower and upper wings
  c.strokeStyle = '#475569';
  c.lineWidth = 1.0;
  c.beginPath();
  c.moveTo(0.5, 1.4);
  c.lineTo(1.5, -8.0);
  c.moveTo(6.2, 1.4);
  c.lineTo(7.2, -8.0);
  c.stroke();

  // Upper parasol biplane wing
  c.fillStyle = '#fef3c7';
  c.beginPath();
  c.roundRect(-2.0, -9.2, 13.0, 2.3, 1.0);
  c.fill();
  c.fillStyle = '#f59e0b';
  c.beginPath();
  c.roundRect(7.5, -9.2, 3.5, 2.3, 0.9);
  c.fill();

  // Lower wing
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.roundRect(-3.0, 1.0, 11.0, 2.1, 0.9);
  c.fill();

  // Spinning nose propeller & spinner cone
  const propSpan = 4.2 + Math.abs(Math.sin(now * 0.055)) * 3.8;
  c.strokeStyle = 'rgba(226, 232, 240, 0.72)';
  c.lineWidth = 1.6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(15.2, -propSpan);
  c.lineTo(15.2, propSpan);
  c.stroke();

  c.fillStyle = '#334155';
  c.beginPath();
  c.moveTo(14.0, -1.4);
  c.lineTo(16.6, 0);
  c.lineTo(14.0, 1.4);
  c.closePath();
  c.fill();

  // Warm pulsing navigation light on upper wingtip
  if (Math.sin(now * 0.01) > 0.45) {
    c.fillStyle = 'rgba(251, 191, 36, 0.95)';
    c.beginPath();
    c.arc(9.5, -8.2, 1.4, 0, Math.PI * 2);
    c.fill();
  }
}

const INTRO_SKY_PALETTE = {
  top: [12, 58, 110],
  mid: [37, 125, 200],
  bot: [165, 224, 252]
};

const INTRO_PLANE_MIN_INTERVAL_MS = 14000;
const INTRO_PLANE_MAX_INTERVAL_MS = 24000;
const INTRO_PLANE_MIN_FLIGHT_MS = 13500;
const INTRO_PLANE_MAX_FLIGHT_MS = 16500;

function nextIntroPlaneDelayMs() {
  return INTRO_PLANE_MIN_INTERVAL_MS + Math.random() * (INTRO_PLANE_MAX_INTERVAL_MS - INTRO_PLANE_MIN_INTERVAL_MS);
}

const worldIntroPlane = {
  active: false,
  startTime: 0,
  duration: INTRO_PLANE_MIN_FLIGHT_MS,
  dir: 1,
  yRatio: 0.35,
  nextAt: performance.now() + 900
};

/**
 * Update and draw the vintage biplane in the separate "Welcome to Atlasion" upper sky.
 * As skyFactor pans from 1 -> 0 into the main Daily Flights / Unlimited sky, the plane
 * glides smoothly upward off-screen with the upper sky instead of popping out.
 */
function updateAndDrawWorldIntroPlane(c, w, h, skyFactor, now) {
  if (state.settings.reducedMotion || skyFactor <= 0.005) {
    if (worldIntroPlane.active && skyFactor <= 0.005) {
      worldIntroPlane.active = false;
      worldIntroPlane.nextAt = now + 900;
    }
    return;
  }

  if (!worldIntroPlane.active) {
    // Only spawn new flights while settled in the Welcome sky (not mid-exit pan)
    if (skyFactor > 0.85 && now >= worldIntroPlane.nextAt && h > 160) {
      worldIntroPlane.active = true;
      worldIntroPlane.startTime = now;
      worldIntroPlane.duration = INTRO_PLANE_MIN_FLIGHT_MS + Math.random() * (INTRO_PLANE_MAX_FLIGHT_MS - INTRO_PLANE_MIN_FLIGHT_MS);
      worldIntroPlane.dir = Math.random() < 0.5 ? 1 : -1;
      worldIntroPlane.yRatio = 0.25 + Math.random() * 0.45;
      worldIntroPlane.nextAt = now + nextIntroPlaneDelayMs();
    } else {
      return;
    }
  }

  const progress = (now - worldIntroPlane.startTime) / worldIntroPlane.duration;
  if (progress >= 1) {
    worldIntroPlane.active = false;
    if (now >= worldIntroPlane.nextAt) {
      worldIntroPlane.nextAt = now + nextIntroPlaneDelayMs();
    }
    return;
  }

  const margin = 170;
  const ax = worldIntroPlane.dir === 1
    ? -margin + progress * (w + margin * 2)
    : w + margin - progress * (w + margin * 2);
  const topSafe = w < 768 ? 92 : 68;
  const botSafe = Math.max(topSafe + 40, h * 0.48);
  const baseAy = topSafe + (botSafe - topSafe) * worldIntroPlane.yRatio;
  // Pan upward out of frame smoothly as the camera tilts down to the main boulevard sky
  const panShiftY = -(1 - skyFactor) * (h * 0.85);
  const ay = baseAy + panShiftY;
  if (ay < -40) return;

  const panAlpha = Math.min(1, skyFactor * 1.25);

  c.save();
  c.globalAlpha = panAlpha;
  c.translate(ax, ay);
  c.scale(worldIntroPlane.dir, 1);
  drawWorldBiplaneSprite(c, now, { trailAlpha: panAlpha });
  c.restore();
}

function updateAndDrawTakeoffAirplane(c, w, h, streetY, worldOriginX, houseOriginX, pxPerMeter, now) {
  if (state.settings.reducedMotion) {
    if (takeoffAirplane.active) {
      takeoffAirplane.active = false;
      takeoffAirplane.nextAt = now + nextTakeoffPlaneDelayMs();
    }
    return;
  }

  if (!takeoffAirplane.active) {
    if (now >= takeoffAirplane.nextAt && streetY < h - 24 && streetY > 90) {
      takeoffAirplane.nextAt = now + nextTakeoffPlaneDelayMs();
      if (Math.random() < TAKEOFF_PLANE_SPAWN_CHANCE) {
        const anchor = pickTakeoffBuildingAnchor(w, worldOriginX, houseOriginX, pxPerMeter);
        takeoffAirplane.active = true;
        takeoffAirplane.startTime = now;
        takeoffAirplane.duration = TAKEOFF_PLANE_MIN_FLIGHT_MS + Math.random() * (TAKEOFF_PLANE_MAX_FLIGHT_MS - TAKEOFF_PLANE_MIN_FLIGHT_MS);
        takeoffAirplane.dir = Math.random() < 0.5 ? 1 : -1;
        takeoffAirplane.exitYRatio = Math.random();
        takeoffAirplane.anchorKind = anchor.kind;
        takeoffAirplane.anchorDistM = anchor.distM;
      } else {
        return;
      }
    } else {
      return;
    }
  }

  if (streetY >= h) {
    takeoffAirplane.active = false;
    return;
  }

  const progress = (now - takeoffAirplane.startTime) / takeoffAirplane.duration;
  if (progress >= 1) {
    takeoffAirplane.active = false;
    if (now >= takeoffAirplane.nextAt) {
      takeoffAirplane.nextAt = now + nextTakeoffPlaneDelayMs();
    }
    return;
  }

  const originX = takeoffAirplane.anchorKind === 'house' ? houseOriginX : worldOriginX;
  const startX = originX + takeoffAirplane.anchorDistM * pxPerMeter;
  const exitX = takeoffAirplane.dir === 1 ? w + 220 : -220;
  const spanX = exitX - startX;
  const xEase = 0.35 * progress + 0.65 * progress * progress;
  const dxDp = spanX * (0.35 + 1.3 * progress);
  const ax = startX + spanX * xEase;

  const groundY = streetY - 16;
  const topSky = w < 768 ? 96 : 68;
  const botSky = Math.max(topSky + 24, streetY * 0.42);
  const skyExitY = topSky + (botSky - topSky) * takeoffAirplane.exitYRatio;
  const yEase = 1 - Math.pow(1 - progress, 1.85);
  const dyDp = (skyExitY - groundY) * 1.85 * Math.pow(1 - progress, 0.85);
  const ay = groundY + (skyExitY - groundY) * yEase;

  if (ay < -40 || ay > h + 40) return;

  const liftHeight = Math.max(0, groundY - ay);
  const planeAlpha = Math.min(1, Math.max(0, (liftHeight - 14) / 18));
  if (planeAlpha <= 0.01) return;

  const trailAlpha = Math.min(0.9, Math.max(0, (liftHeight - 42) / 48));
  const pitchAngle = Math.max(-0.50, Math.min(0.04, Math.atan2(dyDp, Math.max(1, Math.abs(dxDp)))));

  c.save();
  c.globalAlpha = planeAlpha;
  c.translate(ax, ay);
  c.scale(takeoffAirplane.dir, 1);
  c.rotate(pitchAngle);
  if (typeof drawAirlinerSprite === 'function') {
    drawAirlinerSprite(c, now, {
      scale: 1.02,
      trailLen: 135,
      trailAlpha,
      gearOpen: 0,
      liveryColor: '#0ea5e9'
    });
  }
  c.restore();
}

function drawGiftBox(c, x, y, bw, bh, boxColor, ribbonColor, rot = 0) {
  c.save();
  c.translate(x, y);
  if (rot) c.rotate(rot);
  c.fillStyle = boxColor;
  c.beginPath();
  c.roundRect(-bw / 2, -bh / 2, bw, bh, 1.5);
  c.fill();
  c.fillStyle = ribbonColor;
  c.fillRect(-1.1, -bh / 2, 2.2, bh);
  c.fillRect(-bw / 2, -1.1, bw, 2.2);
  // Small bow on top
  c.beginPath();
  c.ellipse(-2.2, -bh / 2 - 1, 2.2, 1.2, -0.3, 0, Math.PI * 2);
  c.ellipse(2.2, -bh / 2 - 1, 2.2, 1.2, 0.3, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawGiftBag(c, x, y, scale = 1, rot = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (rot) c.rotate(rot);

  // Presents peeking out of the open sack top
  drawGiftBox(c, -4, -14, 7.5, 7, '#16a34a', '#facc15', -0.22);
  drawGiftBox(c, 3.5, -14.5, 7, 7, '#0ea5e9', '#f8fafc', 0.18);
  drawGiftBox(c, 0, -16, 6, 5.5, '#facc15', '#dc2626', 0.04);

  // Bulging sack body
  c.fillStyle = '#92400e';
  c.beginPath();
  c.moveTo(-6, -10);
  c.quadraticCurveTo(-11, -2, -9, 5);
  c.quadraticCurveTo(-6, 9, 0, 9);
  c.quadraticCurveTo(7, 9, 9.5, 5);
  c.quadraticCurveTo(11, -2, 6, -10);
  c.closePath();
  c.fill();

  // Warm burlap highlight
  c.fillStyle = '#b45309';
  c.beginPath();
  c.ellipse(-2, 0, 5.2, 6.2, -0.15, 0, Math.PI * 2);
  c.fill();

  // Tied neck & festive ribbon
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.roundRect(-6.5, -11.5, 13, 3.2, 1.5);
  c.fill();
  c.fillStyle = '#facc15';
  c.fillRect(-1.5, -11.5, 3, 3.2);
  c.restore();
}

function drawSantaSleigh(c, x, streetY, nightFactor, ts) {
  c.save();
  c.translate(x, streetY - 2);

  // Ground shadow under runners
  c.fillStyle = 'rgba(2, 6, 23, 0.34)';
  c.beginPath();
  c.ellipse(0, 0, 34, 4.2, 0, 0, Math.PI * 2);
  c.fill();

  // Golden sleigh runners (curved front ski + struts)
  c.strokeStyle = '#fbbf24';
  c.lineWidth = 2.6;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-29, -1);
  c.lineTo(23, -1);
  c.quadraticCurveTo(34, -1, 35, -10);
  c.quadraticCurveTo(35, -14, 30, -13.5);
  c.stroke();

  // Runner support struts
  c.strokeStyle = '#d97706';
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-18, -1);
  c.lineTo(-16, -8);
  c.moveTo(0, -1);
  c.lineTo(0, -8);
  c.moveTo(16, -1);
  c.lineTo(14, -8);
  c.stroke();

  // Gift bag & wrapped presents piled inside the back of the sleigh
  drawGiftBag(c, -13, -22, 0.92, -0.14);
  drawGiftBox(c, -2, -21, 9, 8.5, '#16a34a', '#facc15', 0.12);
  drawGiftBox(c, -22, -19, 8, 7.5, '#38bdf8', '#f8fafc', -0.2);

  // Sleigh body (classic crimson with curved backrest & prow)
  c.fillStyle = '#b91c1c';
  c.beginPath();
  c.moveTo(-28, -24);
  c.quadraticCurveTo(-30, -8, -18, -7);
  c.lineTo(19, -7);
  c.quadraticCurveTo(28, -7, 29, -18);
  c.quadraticCurveTo(24, -20, 20, -15);
  c.lineTo(3, -15);
  c.quadraticCurveTo(-6, -15, -12, -25);
  c.quadraticCurveTo(-20, -28, -28, -24);
  c.closePath();
  c.fill();

  // Brighter red side panel highlight
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.moveTo(-24, -21);
  c.quadraticCurveTo(-24, -10, -15, -9.5);
  c.lineTo(16, -9.5);
  c.quadraticCurveTo(23, -9.5, 25, -16);
  c.lineTo(3, -13.5);
  c.quadraticCurveTo(-6, -13.5, -13, -22.5);
  c.closePath();
  c.fill();

  // Gold trim along top rail & scroll accent
  c.strokeStyle = '#facc15';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-28, -24);
  c.quadraticCurveTo(-20, -28, -12, -25);
  c.quadraticCurveTo(-6, -15, 3, -15);
  c.lineTo(20, -15);
  c.quadraticCurveTo(24, -20, 29, -18);
  c.stroke();

  // Small gold star/scroll emblem on sleigh side
  c.fillStyle = '#fde047';
  c.beginPath();
  c.arc(2, -11.5, 2.1, 0, Math.PI * 2);
  c.fill();

  // Front lantern on sleigh prow
  const lanternX = 28;
  const lanternY = -20;
  if (nightFactor > 0.25) {
    const pulse = state.settings.reducedMotion ? 1 : (0.9 + 0.1 * Math.sin((ts || 0) * 0.008));
    const lg = c.createRadialGradient(lanternX, lanternY, 1, lanternX, lanternY, 18 * pulse);
    lg.addColorStop(0, `rgba(254, 240, 138, ${0.8 * nightFactor})`);
    lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    c.fillStyle = lg;
    c.beginPath();
    c.arc(lanternX, lanternY, 18 * pulse, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = nightFactor > 0.25 ? '#fef08a' : '#fde68a';
  c.beginPath();
  c.arc(lanternX, lanternY, 2.3, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

function drawThrowerCharacter(c, x, streetY, hasThrown, ts, throwProgress = 1) {
  const bob = (state.settings.reducedMotion || hasThrown) ? 0 : Math.sin((ts || 0) * 0.005) * 2;
  const swing = hasThrown && throwProgress < 1
    ? Math.sin(Math.min(1, throwProgress) * Math.PI)
    : 0;
  const lean = hasThrown ? (0.08 + swing * 0.14) : -0.04;
  c.save();
  c.translate(x, streetY - 2);

  // Shadow on sidewalk
  c.fillStyle = 'rgba(2, 6, 23, 0.35)';
  c.beginPath();
  c.ellipse(0, 0, 15, 4.2, 0, 0, Math.PI * 2);
  c.fill();

  // Second bag of gifts & wrapped present resting on the snowy sidewalk beside Santa
  drawGiftBag(c, -21, -8.5, 0.85, -0.08);
  drawGiftBox(c, -13, -4, 7.5, 7, '#ef4444', '#facc15', 0.05);

  // Red Santa trousers
  c.strokeStyle = '#dc2626';
  c.lineWidth = 5.4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-4, -18);
  c.lineTo(-6.5 - (hasThrown ? 2 : 0), -5);
  c.moveTo(4, -18);
  c.lineTo(6.5 + (hasThrown ? 3 : 0), -5);
  c.stroke();

  // Black winter boots + white fur cuffs
  c.fillStyle = '#0f172a';
  const leftFootX = -7 - (hasThrown ? 2 : 0);
  const rightFootX = 7 + (hasThrown ? 3 : 0);
  c.beginPath();
  c.roundRect(leftFootX - 3.5, -5.5, 7.5, 5.5, 2);
  c.roundRect(rightFootX - 3, -5.5, 8, 5.5, 2);
  c.fill();
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.roundRect(leftFootX - 3.5, -7, 7, 2.4, 1.2);
  c.roundRect(rightFootX - 3.2, -7, 7, 2.4, 1.2);
  c.fill();

  c.save();
  c.translate(0, -18);
  c.rotate(lean);

  // Bulging bag of gifts slung over Santa's back
  drawGiftBag(c, -13, -11 + bob * 0.4, 0.88, -0.18);

  // Jolly red Santa coat torso
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.roundRect(-9.5, -21 + bob * 0.4, 19, 22, 6.5);
  c.fill();

  // White fur trim down front & bottom hem
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.roundRect(-10, -2.5 + bob * 0.4, 20, 4.2, 2.1);
  c.fill();
  c.fillRect(1, -19 + bob * 0.4, 3.2, 17);

  // Black belt + golden buckle
  c.fillStyle = '#0f172a';
  c.fillRect(-9.5, -9 + bob * 0.4, 19, 3.6);
  c.fillStyle = '#facc15';
  c.beginPath();
  c.roundRect(-1.5, -9.6 + bob * 0.4, 5.5, 4.8, 1);
  c.fill();
  c.fillStyle = '#0f172a';
  c.fillRect(0.2, -8.3 + bob * 0.4, 2.2, 2.2);

  // Head
  c.fillStyle = '#fed7aa';
  c.beginPath();
  c.arc(1, -28.5 + bob, 7.6, 0, Math.PI * 2);
  c.fill();

  // Rosy cheek & twinkling eye
  c.fillStyle = 'rgba(244, 63, 94, 0.42)';
  c.beginPath();
  c.arc(3.2, -26.8 + bob, 2.1, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.arc(4.2, -29.2 + bob, 1.3, 0, Math.PI * 2);
  c.fill();

  // Fluffy white beard & mustache
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.arc(2.5, -23 + bob, 6.2, 0, Math.PI);
  c.arc(-1.5, -24.5 + bob, 3.8, 0, Math.PI * 2);
  c.arc(5.5, -25.2 + bob, 3.2, 0, Math.PI * 2);
  c.fill();

  // Classic Santa hat with white fur brim & bobbing pom-pom
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.moveTo(-7, -31.5 + bob);
  c.quadraticCurveTo(-2, -43 + bob, 6, -34 + bob);
  c.lineTo(8, -31.5 + bob);
  c.closePath();
  c.fill();
  // Drooping hat tail
  c.beginPath();
  c.moveTo(-2, -39 + bob);
  c.quadraticCurveTo(-10, -40 + bob, -11, -33 + bob * 1.3);
  c.lineTo(-6, -33 + bob);
  c.closePath();
  c.fill();
  // Pom-pom
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.arc(-11.5, -32.5 + bob * 1.3, 2.8, 0, Math.PI * 2);
  c.fill();
  // White fur hat brim
  c.beginPath();
  c.roundRect(-7.8, -33.2 + bob, 16.6, 3.8, 1.9);
  c.fill();

  // Throwing arm (red sleeve + white fur cuff + mitten)
  c.strokeStyle = '#dc2626';
  c.lineWidth = 4.4;
  c.lineCap = 'round';
  c.beginPath();
  let handX;
  let handY;
  if (hasThrown) {
    const armAngle = -0.35 - swing * 0.75;
    const armLen = 19;
    handX = 4 + Math.cos(armAngle) * armLen;
    handY = -15 + Math.sin(armAngle) * armLen;
    c.moveTo(4, -15);
    c.lineTo(handX, handY);
  } else {
    handX = 14;
    handY = -27 + bob;
    c.moveTo(2, -15 + bob * 0.4);
    c.lineTo(handX, handY);
  }
  c.stroke();

  // White cuff & warm mitten at hand
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.arc(handX - 1.5, handY + 1, 2.6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#991b1b';
  c.beginPath();
  c.arc(handX, handY, 2.4, 0, Math.PI * 2);
  c.fill();

  // Paper plane held in hand before throw
  if (!hasThrown) {
    c.save();
    c.translate(18, -29 + bob);
    c.rotate(-0.18);
    c.fillStyle = '#f8fafc';
    c.strokeStyle = '#38bdf8';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-10, 3);
    c.lineTo(16, -2);
    c.lineTo(-8, -7);
    c.lineTo(-5, -1);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  c.restore();
  c.restore();
}

function getPlaneTierTheme(pts) {
  if (pts === 0) return { glow: 'rgba(244, 63, 94, 0.45)', stripe: '#fb7185', trail: '251, 113, 133', border: '#e11d48' };
  if (pts === 100) return { glow: 'rgba(232, 121, 249, 0.62)', stripe: '#e879f9', trail: '232, 121, 249', border: '#c026d3' };
  if (pts >= 85) return { glow: 'rgba(251, 146, 60, 0.56)', stripe: '#fb923c', trail: '251, 146, 60', border: '#ea580c' };
  if (pts >= 60) return { glow: 'rgba(45, 212, 191, 0.50)', stripe: '#2dd4bf', trail: '45, 212, 191', border: '#0d9488' };
  if (pts === 15) return { glow: 'rgba(250, 204, 21, 0.44)', stripe: '#facc15', trail: '250, 204, 21', border: '#ca8a04' };
  return { glow: 'rgba(56, 189, 248, 0.44)', stripe: '#38bdf8', trail: '56, 189, 248', border: '#0284c7' };
}

function drawPaperPlane(c, x, y, tilt, bank, boostAmount, ts, da) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);

  const theme = (da.lastPts === 0 && da.activePlunge)
    ? getPlaneTierTheme(0)
    : getPlaneTierTheme(da.lastPts);
  const pulse = state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.012) * 4 * boostAmount;
  const auraR = 38 + boostAmount * 22 + pulse;

  // Soft aerodynamic glow behind plane
  const aura = c.createRadialGradient(0, 0, 4, 0, 0, auraR);
  aura.addColorStop(0, theme.glow);
  aura.addColorStop(0.55, `rgba(${theme.trail}, ${0.14 + boostAmount * 0.16})`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = aura;
  c.beginPath();
  c.arc(0, 0, auraR, 0, Math.PI * 2);
  c.fill();

  // Crisp folded paper airplane facing right with subtle 3D wing-bank perspective!
  const scale = 1.35 + boostAmount * 0.08;
  c.scale(scale, scale);

  const topWingY = -13 * (1 - bank * 0.35);
  const lowWingY = 11 * (1 + bank * 0.35);
  const keelY = 9 * (1 + bank * 0.25);

  // Top sunlit wing
  c.fillStyle = '#ffffff';
  c.strokeStyle = theme.border;
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(26, 0);
  c.lineTo(-22, topWingY);
  c.lineTo(-14, -1);
  c.closePath();
  c.fill();
  c.stroke();

  // Inner keel fold (shaded sky blue)
  c.fillStyle = '#bae6fd';
  c.beginPath();
  c.moveTo(26, 0);
  c.lineTo(-14, -1);
  c.lineTo(-18, keelY);
  c.closePath();
  c.fill();
  c.stroke();

  // Lower wing flap
  c.fillStyle = '#e0f2fe';
  c.beginPath();
  c.moveTo(26, 0);
  c.lineTo(-14, 1);
  c.lineTo(-22, lowWingY);
  c.closePath();
  c.fill();
  c.stroke();

  // Crisp center spine highlight
  c.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(25, 0);
  c.lineTo(-13, -0.5);
  c.stroke();

  // Accent racing stripe on wing
  c.strokeStyle = theme.stripe;
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(18, -1.5);
  c.lineTo(-17, topWingY * 0.74);
  c.stroke();

  c.restore();
}

function randomWorldSnowflake(flake = {}, initial = false) {
  flake.x = Math.random();
  flake.y = initial ? Math.random() : -0.04 - Math.random() * 0.08;
  flake.r = 0.9 + Math.pow(Math.random(), 1.35) * 2.2;
  flake.speedY = 0.022 + Math.random() * 0.032; // px per ms
  flake.driftX = -0.000008 + (Math.random() - 0.5) * 0.000016;
  flake.swayAmp = 5 + Math.random() * 12;
  flake.swaySpeed = 0.0012 + Math.random() * 0.002;
  flake.phase = Math.random() * Math.PI * 2;
  flake.alpha = 0.45 + Math.random() * 0.48;
  return flake;
}

function updateAndDrawWorldSkySnow(c, da, w, h, streetY, dt, animTs) {
  if (!da.worldSnow) {
    da.worldSnow = Array.from({ length: 110 }, () => randomWorldSnowflake({}, true));
  }
  const reduced = state.settings.reducedMotion;
  const fallH = Math.max(220, Math.min(h, streetY + 115));

  c.save();
  for (const sn of da.worldSnow) {
    if (!reduced) {
      sn.y += (sn.speedY * dt) / fallH;
      sn.x += sn.driftX * dt;
      if (sn.x < -0.04) sn.x = 1.04;
      if (sn.x > 1.04) sn.x = -0.04;
      if (sn.y > 1.03) {
        randomWorldSnowflake(sn, false);
      }
    }

    const sx = sn.x * w + Math.sin(animTs * sn.swaySpeed + sn.phase) * sn.swayAmp;
    const sy = sn.y * fallH;
    if (sy < -8 || sy > fallH + 6) continue;

    const bottomFade = Math.min(1, Math.max(0, (fallH - sy) / 28));
    const alpha = sn.alpha * bottomFade;
    if (alpha <= 0.01) continue;

    if (sn.r > 2.0) {
      c.fillStyle = `rgba(224, 242, 254, ${(alpha * 0.3).toFixed(3)})`;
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

let lastWorldTs = 0;
function drawWorldStreet(ts) {
  const dt = lastWorldTs && ts ? Math.min(50, Math.max(0, ts - lastWorldTs)) : 16;
  if (ts) lastWorldTs = ts;
  const animTs = state.settings.reducedMotion ? 0 : (ts || 0);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w <= 0 || h <= 0) return;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    resizeCanvas();
  }

  const c = ctx2d;
  c.save();
  c.scale(dpr, dpr);

  const now = performance.now();
  const maxMeters = typeof getMaxMeters === 'function' ? getMaxMeters() : 9100;
  const da = state.diverAnim;
  if (!da.planeTrails) da.planeTrails = [];

  let flightVel = 0;
  let boostProgress = 0;
  let boostEnvelope = 0;
  if (state.phase === 'home') {
    da.displayDepth += (0 - da.displayDepth) * 0.08;
    da.boostEnergy = Math.max(0, (da.boostEnergy || 0) * 0.88);
  } else if (state.phase === 'recap') {
    da.displayDepth += (state.targetDepthMeters - da.displayDepth) * 0.1;
    da.boostEnergy = Math.max(0, (da.boostEnergy || 0) * 0.9);
  } else if (da.activePlunge) {
    const elapsed = now - da.plungeStart;
    const p = Math.min(1, elapsed / da.plungeDuration);
    boostProgress = p;
    // Silky aerodynamic launch + long glide ease
    const eased = p < 0.12
      ? (p / 0.12) * (1 - Math.pow(1 - 0.12, 3.3)) * 0.92
      : 1 - Math.pow(1 - p, 3.3);
    const prev = da.displayDepth;
    da.displayDepth = da.fromDepth + (da.toDepth - da.fromDepth) * Math.min(1, Math.max(0, eased));
    flightVel = Math.max(0, (da.displayDepth - prev));
    if (da.lastPts === 0) {
      da.failRecoil = Math.sin(p * Math.PI * 3.5) * (1 - p);
      da.boostEnergy = 0;
    } else {
      boostEnvelope = Math.sin(Math.pow(p, 0.72) * Math.PI);
      da.boostEnergy = Math.max(boostEnvelope, (da.boostEnergy || 0) * 0.94);
    }
    if (p >= 1) {
      da.displayDepth = da.toDepth;
      da.activePlunge = false;
      da.failRecoil = 0;
    }
  } else {
    da.displayDepth += (state.targetDepthMeters - da.displayDepth) * 0.08;
    da.boostEnergy = Math.max(0, (da.boostEnergy || 0) * 0.91);
  }

  const odo = document.getElementById('liveDepthOdometer');
  if (odo) {
    const nextOdo = Math.round(da.displayDepth).toLocaleString();
    if (odo.textContent !== nextOdo) odo.textContent = nextOdo;
  }
  const zonePillEl = document.getElementById('liveZoneBadge');
  if (zonePillEl) {
    const scaledPts = Math.round((da.displayDepth / maxMeters) * 700);
    const z = getGKRankInfo(scaledPts);
    const nextZoneText = (state.phase === 'recap' && da.caughtFish)
      ? `SOUVENIR: ${da.caughtFish.rarity.toUpperCase()}!`
      : (da.displayDepth < 15 ? 'STREET START · 0M' : z.name.toUpperCase());
    if (zonePillEl.textContent !== nextZoneText) zonePillEl.textContent = nextZoneText;
    if (zonePillEl.dataset.zoneColor !== z.color) {
      zonePillEl.dataset.zoneColor = z.color;
      zonePillEl.style.color = z.color;
    }
  }

  const distM = Math.max(0, da.displayDepth);
  const distRatio = Math.min(1, distM / maxMeters);
  const isBoosting = da.activePlunge && da.lastPts > 0;
  const boostAmt = Math.min(1, da.boostEnergy || 0);

  // Camera POV: starts pointing at the daylight sky ('Welcome to Atlasion'), then pans down to night street & buildings
  const skyFactor = resolveWorldSkyFactor(da, now);
  const transitionT = Math.max(0, Math.min(1, 1 - skyFactor));
  const nightFactor = smoothstep01(0.12, 0.92, transitionT);

  // Street horizon positioned cleanly inside the open scenic window above UI cards
  const targetStreetY = (state.phase === 'home' && !da.worldPanning)
    ? Math.round(h * (w < 640 ? 0.39 : 0.37))
    : Math.round(h * (w < 640 ? 0.44 : 0.42));
  const streetY = Math.round(targetStreetY + skyFactor * (h - targetStreetY + 210));
  const pxPerMeter = 0.55;
  const planeAnchorX = w * 0.48;

  // 1. Dynamic Sky Gradient (Daylight -> Golden Sunset -> Violet Dusk -> Starry Night)
  const mainSky = getWorldSkyPalette(distM);
  const sky = getTransitionSkyPalette(INTRO_SKY_PALETTE, mainSky, transitionT);
  const skyGrad = c.createLinearGradient(0, 0, 0, streetY);
  skyGrad.addColorStop(0, `rgb(${sky.top[0]}, ${sky.top[1]}, ${sky.top[2]})`);
  skyGrad.addColorStop(0.55, `rgb(${sky.mid[0]}, ${sky.mid[1]}, ${sky.mid[2]})`);
  skyGrad.addColorStop(1, `rgb(${sky.bot[0]}, ${sky.bot[1]}, ${sky.bot[2]})`);
  c.fillStyle = skyGrad;
  c.fillRect(0, 0, w, streetY + 4);

  // Warm sunset horizon rim glow during the day-to-night transition
  const sunsetHorizonAmt = Math.sin(Math.min(1, Math.max(0, (transitionT - 0.08) / 0.78)) * Math.PI);
  if (sunsetHorizonAmt > 0.02 && streetY > 40) {
    const glowTop = Math.max(0, streetY - Math.max(120, h * 0.24));
    const hGlow = c.createLinearGradient(0, glowTop, 0, streetY + 4);
    hGlow.addColorStop(0, 'rgba(251, 146, 60, 0)');
    hGlow.addColorStop(0.55, `rgba(244, 114, 182, ${(0.15 * sunsetHorizonAmt).toFixed(3)})`);
    hGlow.addColorStop(1, `rgba(251, 146, 60, ${(0.36 * sunsetHorizonAmt).toFixed(3)})`);
    c.fillStyle = hGlow;
    c.fillRect(0, glowTop, w, streetY + 4 - glowTop);
  }

  // 2. Stars (staggered emergence through twilight) & Aurora (high-distance night flights)
  if (nightFactor > 0.08) {
    c.save();
    for (let i = 0; i < 56; i++) {
      const appearAt = 0.10 + ((i * 37) % 100) * 0.0064;
      const reveal = smoothstep01(appearAt, appearAt + 0.24, nightFactor);
      if (reveal <= 0.01) continue;
      const sx = ((i * 97 + 23) % 100) * 0.01 * w;
      const sy = ((i * 43 + 7) % 74) * 0.01 * streetY;
      const tw = (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(animTs * 0.003 + i * 1.7))) * reveal;
      c.fillStyle = i % 7 === 0
        ? `rgba(186, 230, 253, ${tw.toFixed(3)})`
        : i % 11 === 0
          ? `rgba(254, 243, 199, ${tw.toFixed(3)})`
          : `rgba(248, 250, 252, ${tw.toFixed(3)})`;
      c.beginPath();
      c.arc(sx, sy, i % 5 === 0 ? 1.8 : (i % 3 === 0 ? 1.3 : 0.95), 0, Math.PI * 2);
      c.fill();
    }
    if (distRatio > 0.68 && nightFactor > 0.5) {
      const aurAlpha = Math.min(0.45, (distRatio - 0.68) * 1.5) * nightFactor;
      const aur = c.createLinearGradient(0, 0, w, streetY * 0.55);
      aur.addColorStop(0, `rgba(45, 212, 191, ${aurAlpha * 0.5})`);
      aur.addColorStop(0.5, `rgba(167, 139, 250, ${aurAlpha})`);
      aur.addColorStop(1, `rgba(56, 189, 248, ${aurAlpha * 0.4})`);
      c.fillStyle = aur;
      c.beginPath();
      for (let x = 0; x <= w + 40; x += 40) {
        const px = Math.min(x, w);
        const y = streetY * 0.24 + Math.sin(px * 0.01 + animTs * 0.0012) * 22;
        if (x === 0) c.moveTo(px, y);
        else c.lineTo(px, y);
      }
      c.lineTo(w, 0);
      c.lineTo(0, 0);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  // 3. Seamless Sun-to-Moon Celestial Morph
  drawWorldSunToMoon(c, dpr, w, h, streetY, skyFactor, animTs);

  // 3b. Separate "Welcome to Atlasion" Upper-Sky Biplane (glides smoothly upward out of frame
  //     when panning down to the Daily Flights / Unlimited main sky)
  updateAndDrawWorldIntroPlane(c, w, h, skyFactor, now);

  // 4. Drifting Clouds & Gentle Daytime Birds
  const cloudDrift = animTs * 0.009;
  const mainCloudSpan = w + 200;
  const nightCloudCol = lerpColor([255, 255, 255], [186, 206, 232], nightFactor);
  const cloudCol = sunsetHorizonAmt > 0.05
    ? lerpColor(nightCloudCol, [253, 186, 150], sunsetHorizonAmt * 0.42)
    : nightCloudCol;
  c.fillStyle = `rgba(${cloudCol[0]}, ${cloudCol[1]}, ${cloudCol[2]}, ${(0.42 - nightFactor * 0.27).toFixed(3)})`;
  for (let i = 0; i < 4; i++) {
    const cx = (((w * (0.12 + i * 0.28) + cloudDrift - distM * 0.08) % mainCloudSpan) + mainCloudSpan) % mainCloudSpan - 100;
    const cy = streetY * (0.22 + (i % 2) * 0.16);
    c.beginPath();
    c.ellipse(cx, cy, 46, 13, 0, 0, Math.PI * 2);
    c.ellipse(cx + 22, cy - 6, 28, 11, 0, 0, Math.PI * 2);
    c.ellipse(cx - 22, cy - 4, 24, 9, 0, 0, Math.PI * 2);
    c.fill();
  }
  // Extra atmospheric clouds across the lower/mid sky during the "Welcome to Atlasion" sky POV
  if (skyFactor > 0.03) {
    const introCloudSpan = w + 220;
    const introCloudPanY = -(1 - skyFactor) * (h * 0.45);
    c.fillStyle = `rgba(${cloudCol[0]}, ${cloudCol[1]}, ${cloudCol[2]}, ${(0.34 * skyFactor).toFixed(3)})`;
    for (let i = 0; i < 4; i++) {
      const cx = (((w * (0.08 + i * 0.27) + cloudDrift * 1.15) % introCloudSpan) + introCloudSpan) % introCloudSpan - 110;
      const cy = streetY * (0.48 + (i % 2) * 0.14) + introCloudPanY;
      c.beginPath();
      c.ellipse(cx, cy, 56, 15, 0, 0, Math.PI * 2);
      c.ellipse(cx + 26, cy - 7, 34, 12, 0, 0, Math.PI * 2);
      c.ellipse(cx - 24, cy - 5, 28, 10, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (nightFactor < 0.55 && !state.settings.reducedMotion) {
    const birdSpan = w + 140;
    c.save();
    c.strokeStyle = `rgba(15, 23, 42, ${(0.32 * Math.max(0, 1 - nightFactor / 0.55)).toFixed(3)})`;
    c.lineWidth = 1.4;
    c.lineCap = 'round';
    for (let b = 0; b < 3; b++) {
      const bx = (((w * (0.2 + b * 0.26) + animTs * 0.018 - distM * 0.15) % birdSpan) + birdSpan) % birdSpan - 70;
      const by = streetY * (0.18 + (b % 2) * 0.12) + Math.sin(animTs * 0.0025 + b) * 5;
      const flap = Math.sin(animTs * 0.009 + b * 1.9) * 3.5;
      c.beginPath();
      c.moveTo(bx - 6, by - flap);
      c.quadraticCurveTo(bx - 2, by - 2, bx, by);
      c.quadraticCurveTo(bx + 2, by - 2, bx + 6, by - flap);
      c.stroke();
    }
    c.restore();
  }

  // 5. Landmark-Relevant Background Biomes (Cities, Bay, Olive Hills, Dunes, Moors, Canyons, Jungle, Peaks, Sakura & Ocean)
  const worldOriginX = state.phase === 'home'
    ? (da.worldPanning ? w * (0.34 + 0.14 * (1 - skyFactor)) : w * 0.34)
    : planeAnchorX - distM * pxPerMeter;
  if (streetY - 210 <= h) {
    drawWorldBiome(c, w, streetY, worldOriginX, distM, pxPerMeter, nightFactor, ts);

    const silOriginX = state.phase === 'home' ? worldOriginX : planeAnchorX - distM * pxPerMeter * 0.62;
    const houseOriginX = state.phase === 'home' ? worldOriginX : planeAnchorX - distM * pxPerMeter * 0.80;

    // Separate Takeoff Airplane emerging from behind buildings into the open sky
    updateAndDrawTakeoffAirplane(c, w, h, streetY, worldOriginX, houseOriginX, pxPerMeter, now);

    // 5a. Far-Distance Silhouette Houses (slower parallax so they read further away from the camera)
    for (const sh of WORLD_SILHOUETTE_HOUSES) {
      const sx = silOriginX + sh.distM * pxPerMeter;
      if (sx < -80 || sx > w + 80) continue;
      const mAtX = (sx - worldOriginX) / pxPerMeter;
      const sc = getBlendedBiomeColor(getBiomeBlendAt(mAtX), 'nearDay', 'nearNight', nightFactor);
      const silColor = `rgb(${Math.round(sc[0] * 0.72)}, ${Math.round(sc[1] * 0.72)}, ${Math.round(sc[2] * 0.72)})`;
      drawSilhouetteHouse(c, sh, sx, streetY - 11, silColor);
    }

    // 5b. Distant Houses From Around the World (recessed quietly in the background)
    for (const house of WORLD_HOUSES) {
      const hx = houseOriginX + house.distM * pxPerMeter;
      if (hx < -100 || hx > w + 100) continue;
      drawWorldHouse(c, house, hx, streetY + house.yOffset, nightFactor, ts);
    }

    // 5c. Well-Known Global Buildings & Architectural Icons filling spaces between Wonders
    for (const b of WORLD_BUILDINGS) {
      const bx = worldOriginX + b.distM * pxPerMeter;
      if (bx < -140 || bx > w + 140) continue;
      drawWorldBuilding(c, b, bx, streetY - 10, nightFactor, ts);
    }

    // 6. Wonders of the World & Famous Places scrolling horizontally along the boulevard!
    for (const lm of WORLD_LANDMARKS) {
      const lx = worldOriginX + lm.distM * pxPerMeter;
      if (lx < -180 || lx > w + 180) continue;
      const nearAmt = state.phase === 'home' ? 0 : Math.max(0, 1 - Math.abs(lx - planeAnchorX) / 145);
      drawWorldLandmark(c, lm, lx, streetY - 8, nightFactor, ts, nearAmt);
    }
  }

  if (streetY - 60 < h) {
    // 7. Snow-Covered Sidewalk, Frosty Curb, Trees & Streetlamps
    c.fillStyle = nightFactor > 0.5 ? '#94a3b8' : '#f1f5f9';
    c.fillRect(0, streetY - 10, w, 18);
    c.fillStyle = nightFactor > 0.5 ? '#64748b' : '#cbd5e1';
    c.fillRect(0, streetY + 6, w, 4);

    // Repeating street trees & lamp posts scrolling horizontally
    const propSpacing = 170;
    const scrollPx = distM * pxPerMeter;
    const firstProp = Math.floor((scrollPx - w) / propSpacing) - 1;
    const lastProp = Math.ceil((scrollPx + w * 1.5) / propSpacing) + 1;
    for (let idx = firstProp; idx <= lastProp; idx++) {
      const px = planeAnchorX + idx * propSpacing - scrollPx;
      if (px < -40 || px > w + 40) continue;

      if (idx % 2 === 0) {
        // Streetlamp + snow cap on lamp arm
        c.strokeStyle = '#1e293b';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(px, streetY - 6);
        c.lineTo(px, streetY - 46);
        c.lineTo(px + 8, streetY - 46);
        c.stroke();
        c.strokeStyle = nightFactor > 0.5 ? '#cbd5e1' : '#f8fafc';
        c.lineWidth = 2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(px - 1, streetY - 47.5);
        c.lineTo(px + 9, streetY - 47.5);
        c.stroke();
        const lampOn = nightFactor > 0.25;
        if (lampOn) {
          const lg = c.createRadialGradient(px + 8, streetY - 44, 2, px + 8, streetY - 44, 26);
          lg.addColorStop(0, `rgba(254, 240, 138, ${0.85 * nightFactor})`);
          lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
          c.fillStyle = lg;
          c.beginPath();
          c.arc(px + 8, streetY - 44, 26, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = lampOn ? '#fef08a' : '#e2e8f0';
        c.beginPath();
        c.arc(px + 8, streetY - 44, 3.2, 0, Math.PI * 2);
        c.fill();
      } else {
        // Boulevard Tree with snow-dusted canopy
        c.fillStyle = '#78350f';
        c.fillRect(px - 2.5, streetY - 26, 5, 20);
        c.fillStyle = nightFactor > 0.5 ? '#065f46' : '#16a34a';
        c.beginPath();
        c.arc(px, streetY - 32, 13, 0, Math.PI * 2);
        c.arc(px - 8, streetY - 26, 9, 0, Math.PI * 2);
        c.arc(px + 8, streetY - 26, 9, 0, Math.PI * 2);
        c.fill();
        // Snow cap on tree crown
        c.fillStyle = nightFactor > 0.5 ? '#cbd5e1' : '#f8fafc';
        c.beginPath();
        c.arc(px, streetY - 33, 12.2, Math.PI * 1.12, -Math.PI * 0.12);
        c.arc(px - 8, streetY - 27, 8.2, Math.PI * 1.15, -Math.PI * 0.25);
        c.arc(px + 8, streetY - 27, 8.2, Math.PI * 1.25, -Math.PI * 0.15);
        c.fill();
      }
    }

    // 8. Asphalt Street & Dashed Center Line
    const roadTop = streetY + 10;
    if (roadTop < h) {
      const roadGrad = c.createLinearGradient(0, roadTop, 0, h);
      roadGrad.addColorStop(0, nightFactor > 0.5 ? '#334155' : '#475569');
      roadGrad.addColorStop(0.28, nightFactor > 0.5 ? '#0f172a' : '#1e293b');
      roadGrad.addColorStop(1, '#020617');
      c.fillStyle = roadGrad;
      c.fillRect(0, roadTop, w, h - roadTop);

      // Dashed yellow/white road lane lines scrolling horizontally
      const laneY = roadTop + 26;
      const dashPeriod = 56;
      const dashOffset = ((scrollPx % dashPeriod) + dashPeriod) % dashPeriod;
      c.fillStyle = 'rgba(253, 224, 71, 0.72)';
      for (let x = -dashOffset - dashPeriod; x < w + dashPeriod; x += dashPeriod) {
        c.fillRect(x, laneY, 28, 3.5);
      }

      // 9. Horizontal Distance Ruler along the Street Curb (during active play/reveal/recap)
      if (state.phase !== 'home') {
        const firstMark = Math.floor((distM - planeAnchorX / pxPerMeter) / 250) * 250;
        const lastMark = distM + (w - planeAnchorX) / pxPerMeter + 250;
        c.save();
        c.font = '700 10px "Space Mono", monospace';
        c.textAlign = 'center';
        for (let m = Math.max(0, firstMark); m <= lastMark; m += 250) {
          const mx = planeAnchorX + (m - distM) * pxPerMeter;
          if (mx < 24 || mx > w - 24) continue;
          const isMajor = m % 1000 === 0;
          c.strokeStyle = isMajor ? 'rgba(56, 189, 248, 0.75)' : 'rgba(148, 163, 184, 0.35)';
          c.lineWidth = isMajor ? 2 : 1;
          c.beginPath();
          c.moveTo(mx, roadTop);
          c.lineTo(mx, roadTop + (isMajor ? 14 : 8));
          c.stroke();
          if (m % 500 === 0) {
            c.fillStyle = isMajor ? 'rgba(224, 242, 254, 0.92)' : 'rgba(148, 163, 184, 0.7)';
            c.fillText(`${m.toLocaleString()}m`, mx, roadTop + 23);
          }
        }
        c.restore();
      }
    }

    // 10. Santa's Sleigh, Street Thrower Santa (at 0m) & Passing Road Cars
    const throwerX = worldOriginX - 36;
    const sleighX = throwerX - 72;
    if (sleighX > -120 && sleighX < w + 120) {
      drawSantaSleigh(c, sleighX, streetY, nightFactor, ts);
    }
    const throwElapsed = da.planeThrowAt ? (now - da.planeThrowAt) : 1000;
    const throwProgress = state.settings.reducedMotion ? 1 : Math.min(1, throwElapsed / 560);
    if (throwerX > -80 && throwerX < w + 80) {
      drawThrowerCharacter(c, throwerX, streetY, state.phase !== 'home', ts, throwProgress);
    }

    if (roadTop < h) {
      updateAndDrawRoadCar(c, da, w, roadTop, distM, pxPerMeter, nightFactor, now, ts);
    }
  }

  // 10b. Falling Snow in the Sky & Over the Boulevard
  updateAndDrawWorldSkySnow(c, da, w, h, streetY, dt, animTs);

  if (state.phase !== 'home') {
    const reduced = state.settings.reducedMotion;
    const hoverBob = reduced ? 0 : Math.sin((ts || 0) * 0.0042) * 5.5 + Math.cos((ts || 0) * 0.0023) * 2;
    const isRecapLanding = state.phase === 'recap';
    const topSafeY = isRecapLanding ? 126 : (w < 640 ? 216 : 202);
    const cruiseY = Math.max(topSafeY + 22, streetY - 62);
    const landedY = streetY - 46;

    // Smooth landing descent curve when entering Recap
    let landingMix = isRecapLanding ? 1 : 0;
    let landingFlare = 0;
    if (isRecapLanding && !reduced && da.planeLandingStart) {
      const lp = Math.min(1, (now - da.planeLandingStart) / 1050);
      landingMix = 1 - Math.pow(1 - lp, 3);
      landingFlare = Math.sin(lp * Math.PI) * (1 - lp * 0.4);
      if (lp >= 1) da.planeLandingStart = 0;
    }

    const tierPts = da.lastPts || 0;
    const tierArcScale = tierPts >= 100 ? 1.0 : tierPts >= 85 ? 0.85 : tierPts >= 60 ? 0.68 : tierPts >= 30 ? 0.48 : tierPts >= 15 ? 0.34 : 0.24;

    // Aerodynamic surge forward & parabolic climb arc during boost
    const surgeX = (!reduced && isBoosting)
      ? Math.sin(Math.pow(boostProgress, 0.65) * Math.PI) * (12 + 36 * tierArcScale)
      : 0;
    const climbY = (!reduced && isBoosting)
      ? -(Math.sin(Math.pow(boostProgress, 0.62) * Math.PI) * (14 + 34 * tierArcScale)
          + (tierPts >= 60 ? Math.sin(boostProgress * Math.PI * 2) * 6 * (1 - boostProgress) : 0))
      : 0;

    // Smooth pitch based on climb derivative, landing flare, miss recoil, or gentle cruise
    const arcSlopePitch = (!reduced && isBoosting)
      ? -Math.cos(boostProgress * Math.PI) * (0.14 + 0.14 * tierArcScale)
      : 0;
    const basePlaneY = cruiseY + (landedY - cruiseY) * landingMix;
    const planeX = planeAnchorX + surgeX + (da.failRecoil ? -Math.abs(da.failRecoil) * 20 : 0);
    const rawPlaneY = basePlaneY + hoverBob * (isRecapLanding ? 0.55 : 1) + climbY + (da.failRecoil ? Math.abs(da.failRecoil) * 10 : 0);
    const planeY = Math.max(topSafeY, rawPlaneY);
    const tilt = da.failRecoil
      ? -da.failRecoil * 0.36 + 0.12 * Math.abs(da.failRecoil)
      : isBoosting
        ? arcSlopePitch
        : isRecapLanding && landingFlare > 0.02
          ? -landingFlare * 0.16
          : reduced ? 0 : Math.sin((ts || 0) * 0.0032) * 0.065;
    const bank = reduced
      ? 0
      : isBoosting
        ? Math.sin(boostProgress * Math.PI * 2) * (0.28 + 0.22 * tierArcScale)
        : Math.sin((ts || 0) * 0.0027) * 0.14;

    const theme = getPlaneTierTheme(isBoosting || da.activePlunge ? tierPts : (da.lastPts || 30));

    // Spawn expanding aerodynamic airburst ring + wingtip sparkles on boost
    if (!reduced) {
      if (da.lastBoostAt && now - da.lastBoostAt < 40 && da.lastPts > 0) {
        da.planeTrails.push({
          kind: 'ring',
          x: planeX - 8,
          y: planeY,
          r: 8,
          maxR: 34 + tierArcScale * 26,
          life: 1,
          decay: 0.032,
          color: theme.trail
        });
      }
      if (isBoosting || boostAmt > 0.12) {
        const spawnCount = tierPts >= 85 ? 2 : 1;
        for (let s = 0; s < spawnCount; s++) {
          const wingSign = s % 2 === 0 ? -1 : 1;
          da.planeTrails.push({
            kind: 'spark',
            x: planeX - 18 + (Math.random() - 0.5) * 8,
            y: planeY + wingSign * (11 + Math.random() * 4),
            vx: -(2.8 + flightVel * 0.35 + Math.random() * 2.2),
            vy: wingSign * (0.15 + Math.random() * 0.35) + (Math.random() - 0.5) * 0.4,
            size: tierPts >= 85 ? (1.8 + Math.random() * 2.2) : (1.2 + Math.random() * 1.6),
            life: 0.85 + boostAmt * 0.15,
            decay: 0.024 + Math.random() * 0.018,
            color: (tierPts === 100 && Math.random() < 0.35) ? '253, 224, 71' : theme.trail
          });
        }
      }
      if (da.planeTrails.length > 90) {
        da.planeTrails.splice(0, da.planeTrails.length - 90);
      }

      // Draw & update plane trail particles & airburst rings
      for (let i = da.planeTrails.length - 1; i >= 0; i--) {
        const pt = da.planeTrails[i];
        pt.life -= pt.decay;
        if (pt.life <= 0) {
          da.planeTrails.splice(i, 1);
          continue;
        }
        if (pt.kind === 'ring') {
          pt.r += (pt.maxR - pt.r) * 0.16;
          pt.x -= 2.2;
          c.save();
          c.translate(pt.x, pt.y);
          c.rotate(tilt);
          c.strokeStyle = `rgba(${pt.color}, ${pt.life * 0.55})`;
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(0, 0, pt.r * 0.38, pt.r, 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        } else {
          pt.x += pt.vx;
          pt.y += pt.vy;
          c.fillStyle = `rgba(${pt.color}, ${pt.life * 0.8})`;
          c.beginPath();
          c.arc(pt.x, pt.y, pt.size * pt.life, 0, Math.PI * 2);
          c.fill();
        }
      }
    }

    // Smoothly fading speed wind streaks proportional to boostAmt
    if (boostAmt > 0.04 && !reduced) {
      da.windStreakScroll = (da.windStreakScroll || 0) + dt * (0.55 + boostAmt * 0.45);
      const intensity = Math.round((tierPts >= 100 ? 24 : tierPts >= 85 ? 18 : 12) * Math.min(1, boostAmt * 1.15));
      const spanX = Math.max(320, w * 0.85);
      c.save();
      for (let i = 0; i < intensity; i++) {
        const frac = ((da.windStreakScroll + i * 67) % spanX) / spanX;
        const sx = (planeX + 130) - frac * spanX;
        const sy = (planeY - 76) + ((i * 37) % 152);
        const edgeFade = Math.sin(frac * Math.PI);
        c.strokeStyle = `rgba(${theme.trail}, ${((0.25 + boostAmt * 0.35) * edgeFade).toFixed(3)})`;
        c.lineWidth = tierPts >= 85 ? 2.2 : 1.4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx - (22 + flightVel * 2.0 + boostAmt * 26), sy);
        c.stroke();
      }
      c.restore();
    }

    // Dual wingtip contrails + center slipstream ribbon behind paper plane
    if (!reduced) {
      c.save();
      const tailLen = 105 + boostAmt * 115;
      const drawRibbon = (offsetY, width, alphaMult, freqMult) => {
        const startX = planeX - 20;
        const startY = planeY + offsetY;
        const grad = c.createLinearGradient(startX, startY, startX - tailLen, startY);
        grad.addColorStop(0, `rgba(${theme.trail}, ${(0.55 * alphaMult).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(248, 250, 252, ${(0.28 * alphaMult).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(248, 250, 252, 0)');
        c.strokeStyle = grad;
        c.lineWidth = width;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(startX, startY);
        for (let t = 1; t <= 12; t++) {
          const frac = t / 12;
          const tx = startX - tailLen * frac;
          const amp = (2.8 - boostAmt * 1.0) * frac;
          const ty = startY + Math.sin(animTs * 0.011 * freqMult - t * 0.55) * amp;
          c.lineTo(tx, ty);
        }
        c.stroke();
      };

      drawRibbon(-11 * (1 - bank * 0.3), 1.3, 0.45 + boostAmt * 0.45, 1.15);
      drawRibbon(2, 2.3, 0.75 + boostAmt * 0.25, 1.0);
      drawRibbon(10 * (1 + bank * 0.3), 1.3, 0.45 + boostAmt * 0.45, 0.85);
      c.restore();
    }

    drawPaperPlane(c, planeX, planeY, tilt, bank, boostAmt, ts, da);
  }

  // 11. Shared Outcome Flash, Shockwaves & Particle Bursts
  if (screenFlash.alpha > 0.005) {
    c.fillStyle = `rgba(${screenFlash.color}, ${screenFlash.alpha})`;
    c.fillRect(0, 0, w, h);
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
}
