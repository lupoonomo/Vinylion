// =========================================================================
// Full-Screen World Street, Wonders of the World & Paper Plane Engine
// =========================================================================

const WORLD_LANDMARKS = [
  { distM: -120, name: 'Big Ben',             place: 'London',        type: 'bigben',     scale: 1.0 },
  { distM: 220,  name: 'Eiffel Tower',        place: 'Paris',         type: 'eiffel',     scale: 1.1 },
  { distM: 580,  name: 'Statue of Liberty',   place: 'New York',      type: 'liberty',    scale: 1.0 },
  { distM: 940,  name: 'Golden Gate Bridge',  place: 'San Francisco', type: 'goldengate', scale: 1.05 },
  { distM: 1320, name: 'Colosseum',           place: 'Rome',          type: 'colosseum',  scale: 1.05 },
  { distM: 1680, name: 'Tower of Pisa',       place: 'Italy',         type: 'pisa',       scale: 1.0 },
  { distM: 2060, name: 'Pyramids of Giza',    place: 'Egypt',         type: 'pyramids',   scale: 1.15 },
  { distM: 2440, name: 'Parthenon',           place: 'Athens',        type: 'parthenon',  scale: 1.0 },
  { distM: 2820, name: 'Stonehenge',          place: 'England',       type: 'stonehenge', scale: 1.0 },
  { distM: 3200, name: 'Petra Treasury',      place: 'Jordan',        type: 'petra',      scale: 1.05 },
  { distM: 3580, name: 'Taj Mahal',           place: 'Agra, India',   type: 'tajmahal',   scale: 1.1 },
  { distM: 3960, name: 'Christ the Redeemer', place: 'Rio',           type: 'redeemer',   scale: 1.05 },
  { distM: 4340, name: 'Chichén Itzá',        place: 'Mexico',        type: 'chichen',    scale: 1.05 },
  { distM: 4720, name: 'Machu Picchu',        place: 'Peru',          type: 'machupicchu',scale: 1.1 },
  { distM: 5100, name: 'Great Wall',          place: 'China',         type: 'greatwall',  scale: 1.1 },
  { distM: 5480, name: 'Angkor Wat',          place: 'Cambodia',      type: 'angkor',     scale: 1.05 },
  { distM: 5860, name: 'Mt. Fuji & Pagoda',   place: 'Japan',         type: 'fuji',       scale: 1.1 },
  { distM: 6240, name: 'Sydney Opera House',  place: 'Australia',     type: 'sydney',     scale: 1.05 },
  { distM: 6620, name: 'Burj Khalifa',        place: 'Dubai',         type: 'burj',       scale: 1.15 },
  { distM: 7000, name: 'Rapa Nui Moai',       place: 'Easter Island', type: 'moai',       scale: 1.05 }
];

function getWorldSkyPalette(distM) {
  const stops = [
    { d: 0,    top: [30, 104, 184], mid: [86, 178, 232], bot: [253, 230, 178] }, // Crisp morning sky
    { d: 1400, top: [29, 78, 168],  mid: [72, 149, 219], bot: [253, 210, 148] }, // Golden afternoon
    { d: 2800, top: [46, 36, 108],  mid: [185, 76, 118], bot: [251, 146, 60]  }, // Sunset dusk
    { d: 4200, top: [15, 23, 66],   mid: [49, 46, 129],  bot: [124, 58, 142]  }, // Deep twilight
    { d: 5600, top: [7, 11, 34],    mid: [17, 24, 64],   bot: [38, 42, 92]    }, // Starry night
    { d: 7000, top: [4, 7, 24],     mid: [12, 24, 58],   bot: [22, 54, 86]    }  // Aurora horizon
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

function drawWorldLandmark(c, lm, x, baseY, nightFactor, ts) {
  const sc = lm.scale || 1;
  const lit = nightFactor > 0.35;
  c.save();
  c.translate(x, baseY);
  c.scale(sc, sc);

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
  c.fillStyle = 'rgba(15, 23, 42, 0.72)';
  c.beginPath();
  c.roundRect(-tw / 2, -16, tw, 15, 7);
  c.fill();
  c.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  c.lineWidth = 1;
  c.stroke();
  c.fillStyle = '#e2e8f0';
  c.textAlign = 'center';
  c.fillText(label, 0, -5);

  c.restore();
}

function drawThrowerCharacter(c, x, streetY, hasThrown, ts) {
  const bob = (state.settings.reducedMotion || hasThrown) ? 0 : Math.sin((ts || 0) * 0.005) * 2;
  c.save();
  c.translate(x, streetY - 2);

  // Shadow on sidewalk
  c.fillStyle = 'rgba(2, 6, 23, 0.35)';
  c.beginPath();
  c.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
  c.fill();

  // Legs
  c.strokeStyle = '#1e293b';
  c.lineWidth = 5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-4, -18);
  c.lineTo(-7, -2);
  c.moveTo(4, -18);
  c.lineTo(7, -2);
  c.stroke();

  // Backpack
  c.fillStyle = '#f59e0b';
  c.beginPath();
  c.roundRect(-13, -36 + bob * 0.4, 8, 16, 3);
  c.fill();

  // Torso jacket
  c.fillStyle = '#0ea5e9';
  c.beginPath();
  c.roundRect(-8, -38 + bob * 0.4, 16, 21, 5);
  c.fill();

  // Head + Cap
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.arc(1, -46 + bob, 7.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.arc(4, -46.5 + bob, 1.3, 0, Math.PI * 2);
  c.fill();
  // Explorer cap
  c.fillStyle = '#ef4444';
  c.beginPath();
  c.arc(0, -49 + bob, 8, Math.PI, 0);
  c.fill();
  c.fillRect(-1, -49 + bob, 13, 2.6);

  // Throwing arm
  c.strokeStyle = '#38bdf8';
  c.lineWidth = 4;
  c.beginPath();
  if (hasThrown) {
    c.moveTo(4, -33);
    c.lineTo(22, -41);
  } else {
    c.moveTo(2, -33 + bob * 0.4);
    c.lineTo(14, -45 + bob);
  }
  c.stroke();

  // Paper plane held in hand before throw
  if (!hasThrown) {
    c.save();
    c.translate(18, -47 + bob);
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
}

function drawPaperPlane(c, x, y, tilt, isBoosting, ts, da) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);

  // Soft aerodynamic glow behind plane
  const auraColor = da.lastPts === 0 && da.activePlunge
    ? 'rgba(244, 63, 94, 0.45)'
    : da.lastPts === 100
      ? 'rgba(232, 121, 249, 0.55)'
      : da.lastPts >= 85
        ? 'rgba(251, 146, 60, 0.48)'
        : 'rgba(56, 189, 248, 0.42)';
  const aura = c.createRadialGradient(0, 0, 4, 0, 0, isBoosting ? 54 : 38);
  aura.addColorStop(0, auraColor);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = aura;
  c.beginPath();
  c.arc(0, 0, isBoosting ? 54 : 38, 0, Math.PI * 2);
  c.fill();

  // Crisp folded paper airplane facing right!
  const scale = 1.35;
  c.scale(scale, scale);

  // Top sunlit wing
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#0284c7';
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(26, 0);
  c.lineTo(-22, -13);
  c.lineTo(-14, -1);
  c.closePath();
  c.fill();
  c.stroke();

  // Inner keel fold (shaded sky blue)
  c.fillStyle = '#bae6fd';
  c.beginPath();
  c.moveTo(26, 0);
  c.lineTo(-14, -1);
  c.lineTo(-18, 9);
  c.closePath();
  c.fill();
  c.stroke();

  // Lower wing flap
  c.fillStyle = '#e0f2fe';
  c.beginPath();
  c.moveTo(26, 0);
  c.lineTo(-14, 1);
  c.lineTo(-22, 11);
  c.closePath();
  c.fill();
  c.stroke();

  // Accent racing stripe on wing
  c.strokeStyle = da.lastPts === 100 ? '#e879f9' : da.lastPts >= 85 ? '#fb923c' : '#38bdf8';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(18, -1.5);
  c.lineTo(-17, -9.5);
  c.stroke();

  c.restore();
}

function drawWorldStreet(ts) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    resizeCanvas();
  }

  const c = ctx2d;
  c.save();
  c.scale(dpr, dpr);

  const da = state.diverAnim;
  if (!da.planeTrails) da.planeTrails = [];

  let flightVel = 0;
  if (state.phase === 'home') {
    da.displayDepth += (0 - da.displayDepth) * 0.08;
  } else if (state.phase === 'recap') {
    da.displayDepth += (state.targetDepthMeters - da.displayDepth) * 0.1;
  } else if (da.activePlunge) {
    const elapsed = performance.now() - da.plungeStart;
    const p = Math.min(1, elapsed / da.plungeDuration);
    const eased = 1 - Math.pow(1 - p, 4);
    const prev = da.displayDepth;
    da.displayDepth = da.fromDepth + (da.toDepth - da.fromDepth) * eased;
    flightVel = Math.max(0, (da.displayDepth - prev));
    if (da.lastPts === 0) {
      da.failRecoil = Math.sin(p * Math.PI * 3) * (1 - p);
    }
    if (p >= 1) {
      da.displayDepth = da.toDepth;
      da.activePlunge = false;
      da.failRecoil = 0;
    }
  } else {
    da.displayDepth += (state.targetDepthMeters - da.displayDepth) * 0.08;
  }

  const odo = document.getElementById('liveDepthOdometer');
  if (odo) odo.textContent = Math.round(da.displayDepth).toLocaleString();
  const zonePillEl = document.getElementById('liveZoneBadge');
  if (zonePillEl) {
    const z = getGKRankInfo(Math.round(da.displayDepth / 10));
    zonePillEl.textContent = (state.phase === 'recap' && da.caughtFish)
      ? `SOUVENIR: ${da.caughtFish.rarity.toUpperCase()}!`
      : (da.displayDepth < 15 ? 'STREET START · 0M' : z.name.toUpperCase());
    zonePillEl.style.color = z.color;
  }

  const distM = Math.max(0, da.displayDepth);
  const distRatio = Math.min(1, distM / 7000);
  const nightFactor = Math.max(0, Math.min(1, (distRatio - 0.35) / 0.45));
  const isBoosting = da.activePlunge && da.lastPts > 0;

  // Street horizon sits around 48% of viewport height so sky + wonders + horizontal plane stay unobstructed
  const streetY = Math.round(h * 0.48);
  const pxPerMeter = 0.55;
  const planeAnchorX = w * 0.48;

  // 1. Dynamic Sky Gradient (Morning -> Sunset -> Starry Aurora Night)
  const sky = getWorldSkyPalette(distM);
  const skyGrad = c.createLinearGradient(0, 0, 0, streetY);
  skyGrad.addColorStop(0, `rgb(${sky.top[0]}, ${sky.top[1]}, ${sky.top[2]})`);
  skyGrad.addColorStop(0.55, `rgb(${sky.mid[0]}, ${sky.mid[1]}, ${sky.mid[2]})`);
  skyGrad.addColorStop(1, `rgb(${sky.bot[0]}, ${sky.bot[1]}, ${sky.bot[2]})`);
  c.fillStyle = skyGrad;
  c.fillRect(0, 0, w, streetY + 4);

  // 2. Stars & Aurora (emerge past 2,800m)
  if (nightFactor > 0.05) {
    c.save();
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 97 + 23) % 100) * 0.01 * w;
      const sy = ((i * 43 + 7) % 72) * 0.01 * streetY;
      const tw = (0.35 + 0.55 * Math.sin((ts || 0) * 0.003 + i * 1.7)) * nightFactor;
      c.fillStyle = `rgba(248, 250, 252, ${tw})`;
      c.beginPath();
      c.arc(sx, sy, i % 4 === 0 ? 1.8 : 1.0, 0, Math.PI * 2);
      c.fill();
    }
    if (distRatio > 0.68) {
      const aurAlpha = Math.min(0.45, (distRatio - 0.68) * 1.5);
      const aur = c.createLinearGradient(0, 0, w, streetY * 0.55);
      aur.addColorStop(0, `rgba(45, 212, 191, ${aurAlpha * 0.5})`);
      aur.addColorStop(0.5, `rgba(167, 139, 250, ${aurAlpha})`);
      aur.addColorStop(1, `rgba(56, 189, 248, ${aurAlpha * 0.4})`);
      c.fillStyle = aur;
      c.beginPath();
      c.moveTo(0, streetY * 0.25);
      for (let x = 0; x <= w; x += 40) {
        const y = streetY * 0.24 + Math.sin(x * 0.01 + (ts || 0) * 0.0012) * 22;
        c.lineTo(x, y);
      }
      c.lineTo(w, 0);
      c.lineTo(0, 0);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  // 3. Sun / Setting Sun / Crescent Moon
  const sunX = w * 0.82;
  const sunY = Math.min(streetY - 12, streetY * (0.28 + distRatio * 0.65));
  if (nightFactor < 0.7) {
    const sunAlpha = Math.max(0, 1 - nightFactor * 1.4);
    const sunGlow = c.createRadialGradient(sunX, sunY, 6, sunX, sunY, 85);
    sunGlow.addColorStop(0, `rgba(254, 240, 138, ${0.95 * sunAlpha})`);
    sunGlow.addColorStop(0.35, `rgba(251, 146, 60, ${0.42 * sunAlpha})`);
    sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    c.fillStyle = sunGlow;
    c.beginPath();
    c.arc(sunX, sunY, 85, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = `rgba(254, 249, 195, ${sunAlpha})`;
    c.beginPath();
    c.arc(sunX, sunY, 20, 0, Math.PI * 2);
    c.fill();
  } else {
    const moonAlpha = Math.min(1, (nightFactor - 0.5) * 2);
    c.fillStyle = `rgba(241, 245, 249, ${moonAlpha * 0.92})`;
    c.beginPath();
    c.arc(w * 0.8, streetY * 0.28, 16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = `rgb(${sky.top[0]}, ${sky.top[1]}, ${sky.top[2]})`;
    c.beginPath();
    c.arc(w * 0.8 + 6, streetY * 0.28 - 3, 14, 0, Math.PI * 2);
    c.fill();
  }

  // 4. Drifting Clouds & Distant Hot Air Balloons
  const cloudDrift = state.settings.reducedMotion ? 0 : ((ts || 0) * 0.009) % (w + 260);
  c.fillStyle = `rgba(255, 255, 255, ${0.42 - nightFactor * 0.28})`;
  for (let i = 0; i < 4; i++) {
    const cx = ((w * (0.12 + i * 0.28) + cloudDrift - distM * 0.08) % (w + 200) + (w + 200)) % (w + 200) - 100;
    const cy = streetY * (0.22 + (i % 2) * 0.16);
    c.beginPath();
    c.ellipse(cx, cy, 46, 13, 0, 0, Math.PI * 2);
    c.ellipse(cx + 22, cy - 6, 28, 11, 0, 0, Math.PI * 2);
    c.ellipse(cx - 22, cy - 4, 24, 9, 0, 0, Math.PI * 2);
    c.fill();
  }

  // 5. Distant Parallax Hills & City Skyline
  c.save();
  c.fillStyle = `rgba(30, 58, 95, ${0.35 + nightFactor * 0.35})`;
  c.beginPath();
  c.moveTo(0, streetY);
  const hillOffset = distM * 0.12;
  for (let x = 0; x <= w + 40; x += 40) {
    const hy = streetY - 24 - Math.sin((x + hillOffset) * 0.008) * 16 - Math.cos((x + hillOffset) * 0.017) * 10;
    c.lineTo(x, hy);
  }
  c.lineTo(w, streetY);
  c.closePath();
  c.fill();
  c.restore();

  // 6. Wonders of the World & Famous Places scrolling horizontally along the boulevard!
  const worldOriginX = state.phase === 'home' ? w * 0.26 : planeAnchorX - distM * pxPerMeter;
  for (const lm of WORLD_LANDMARKS) {
    const lx = worldOriginX + lm.distM * pxPerMeter;
    if (lx < -180 || lx > w + 180) continue;
    drawWorldLandmark(c, lm, lx, streetY - 8, nightFactor, ts);
  }

  // 7. Sidewalk, Curb, Trees & Streetlamps
  // Sidewalk strip
  c.fillStyle = nightFactor > 0.5 ? '#334155' : '#cbd5e1';
  c.fillRect(0, streetY - 10, w, 18);
  c.fillStyle = nightFactor > 0.5 ? '#1e293b' : '#94a3b8';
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
      // Streetlamp
      c.strokeStyle = '#1e293b';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(px, streetY - 6);
      c.lineTo(px, streetY - 46);
      c.lineTo(px + 8, streetY - 46);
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
      // Boulevard Tree
      c.fillStyle = '#78350f';
      c.fillRect(px - 2.5, streetY - 26, 5, 20);
      c.fillStyle = nightFactor > 0.5 ? '#065f46' : '#16a34a';
      c.beginPath();
      c.arc(px, streetY - 32, 13, 0, Math.PI * 2);
      c.arc(px - 8, streetY - 26, 9, 0, Math.PI * 2);
      c.arc(px + 8, streetY - 26, 9, 0, Math.PI * 2);
      c.fill();
    }
  }

  // 8. Asphalt Street & Dashed Center Line + Lower Pavement Gradient
  const roadTop = streetY + 10;
  const roadGrad = c.createLinearGradient(0, roadTop, 0, h);
  roadGrad.addColorStop(0, nightFactor > 0.5 ? '#1e293b' : '#334155');
  roadGrad.addColorStop(0.28, '#0f172a');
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

  // 10. Street Thrower Character (at 0m) & Flying Paper Plane!
  const throwerX = worldOriginX - 36;
  if (throwerX > -80 && throwerX < w + 80) {
    drawThrowerCharacter(c, throwerX, streetY, state.phase !== 'home', ts);
  }

  if (state.phase !== 'home') {
    const hoverBob = state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.0045) * 6;
    const isRecapLanding = state.phase === 'recap';
    const basePlaneY = isRecapLanding ? streetY - 58 : Math.max(88, streetY - 96);
    const planeX = planeAnchorX + (da.failRecoil ? -Math.abs(da.failRecoil) * 18 : 0);
    const planeY = basePlaneY + hoverBob + (isBoosting ? -Math.sin(Math.min(1, flightVel * 0.05) * Math.PI) * 14 : 0);
    const tilt = da.failRecoil
      ? -da.failRecoil * 0.38
      : isBoosting
        ? -0.14
        : state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.0032) * 0.06;

    // Speed wind streaks when boosting horizontally
    if (isBoosting && !state.settings.reducedMotion) {
      const intensity = da.lastPts >= 100 ? 22 : da.lastPts >= 85 ? 16 : 10;
      c.save();
      for (let i = 0; i < intensity; i++) {
        const sx = (planeX + 120) - (((ts || 0) * 0.65 + i * 67) % (w * 0.85));
        const sy = (planeY - 70) + ((i * 37) % 140);
        c.strokeStyle = da.lastPts >= 100
          ? 'rgba(232, 121, 249, 0.55)'
          : da.lastPts >= 85
            ? 'rgba(251, 146, 60, 0.5)'
            : 'rgba(224, 242, 254, 0.45)';
        c.lineWidth = da.lastPts >= 85 ? 2.2 : 1.4;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx - (24 + flightVel * 2.2), sy);
        c.stroke();
      }
      c.restore();
    }

    // Crisp horizontal slipstream ribbon behind paper plane
    if (!state.settings.reducedMotion) {
      c.save();
      const tailLen = isBoosting ? 180 : 110;
      const trailGrad = c.createLinearGradient(planeX - 24, planeY, planeX - 24 - tailLen, planeY);
      trailGrad.addColorStop(0, da.lastPts === 100 ? 'rgba(232, 121, 249, 0.55)' : 'rgba(248, 250, 252, 0.52)');
      trailGrad.addColorStop(1, 'rgba(248, 250, 252, 0)');
      c.strokeStyle = trailGrad;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(planeX - 22, planeY + 2);
      for (let t = 1; t <= 10; t++) {
        const tx = planeX - 22 - (tailLen * t) / 10;
        const ty = planeY + 2 + Math.sin((ts || 0) * 0.01 - t * 0.6) * (isBoosting ? 2 : 4);
        c.lineTo(tx, ty);
      }
      c.stroke();
      c.restore();
    }

    drawPaperPlane(c, planeX, planeY, tilt, isBoosting, ts, da);

    // Souvenir badge floating beside the plane on Recap
    if (isRecapLanding && da.caughtFish) {
      const cf = da.caughtFish;
      const souvenirImg = getGKCatchCanvasImage(cf);
      const bobS = state.settings.reducedMotion ? 0 : Math.sin((ts || 0) * 0.008) * 3.5;
      c.save();
      c.translate(planeX + 54, planeY - 6 + bobS);
      const sGlow = c.createRadialGradient(0, 0, 4, 0, 0, 32);
      sGlow.addColorStop(0, cf.color + '66');
      sGlow.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sGlow;
      c.beginPath();
      c.arc(0, 0, 32, 0, Math.PI * 2);
      c.fill();
      if (souvenirImg && souvenirImg.complete && souvenirImg.naturalWidth > 0) {
        c.drawImage(souvenirImg, -26, -26, 52, 52);
      }
      c.restore();
    }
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
