'use strict';
/* World rendering: aurora sky, snow peaks, fjord, pine slopes, village,
   lighthouse, the lit runway and the mail rings — all vector-drawn. */
AM.world = (() => {
  const { clamp, seeded, lerp } = AM;

  function skyAndAurora(g, s, t) {
    const grad = g.createLinearGradient(0, 0, 0, 620);
    grad.addColorStop(0, '#071a33'); grad.addColorStop(0.45, '#0d3355');
    grad.addColorStop(0.78, '#2a6b8a'); grad.addColorStop(1, '#e8a56b');
    g.fillStyle = grad; g.fillRect(-240, -240, 1760, 1420);
    for (let i = 0; i < 150; i++) {
      const x = seeded(i) * 1280, y = seeded(i + 400) * 340;
      g.globalAlpha = 0.25 + seeded(i + 800) * 0.7;
      g.fillStyle = '#dff3ff';
      g.fillRect(x, y, seeded(i + 9) > 0.9 ? 2.4 : 1.4, 1.4);
    }
    g.globalAlpha = 1;
    /* moon */
    g.fillStyle = '#fdf6d8'; g.beginPath(); g.arc(1128, 96, 34, 0, 7); g.fill();
    g.fillStyle = 'rgba(13,51,85,0.85)'; g.beginPath(); g.arc(1144, 84, 30, 0, 7); g.fill();
    /* aurora ribbons */
    const ribbons = [
      ['rgba(93,242,184,0.34)', 70, 46], ['rgba(56,189,248,0.26)', 118, 60],
      ['rgba(192,132,252,0.20)', 168, 74]
    ];
    for (const [color, baseY, amp] of ribbons) {
      g.fillStyle = color; g.beginPath();
      for (let x = -40; x <= 1320; x += 40) {
        const y = baseY + Math.sin(x / 260 + t * 0.25) * amp * 0.45
          + Math.sin(x / 97 - t * 0.4) * 12;
        x === -40 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      for (let x = 1320; x >= -40; x -= 40) {
        const y = baseY + 96 + Math.sin(x / 260 + t * 0.25) * amp * 0.45;
        g.lineTo(x, y);
      }
      g.closePath(); g.fill();
    }
  }

  function peakRange(g, horizon, shift, base, height, snow, rock, seedBase) {
    const peaks = [];
    for (let i = -1; i < 9; i++) {
      const x = i * 190 - (shift % 190) + seeded(seedBase + i) * 60;
      const h = height * (0.55 + seeded(seedBase + i + 50) * 0.75);
      peaks.push([x, h]);
    }
    g.beginPath(); g.moveTo(-80, horizon + 6);
    for (const [x, h] of peaks) {
      g.lineTo(x - 120, horizon + 6); g.lineTo(x, horizon - h); g.lineTo(x + 120, horizon + 6);
    }
    g.lineTo(1360, horizon + 6); g.closePath();
    g.fillStyle = rock; g.fill();
    /* snow caps + lit faces */
    for (const [x, h] of peaks) {
      const capY = horizon - h, capW = 120 * (h / height) * 0.42;
      g.beginPath();
      g.moveTo(x - capW, capY + h * 0.24); g.lineTo(x, capY); g.lineTo(x + capW, capY + h * 0.24);
      g.lineTo(x + capW * 0.4, capY + h * 0.18); g.lineTo(x, capY + h * 0.28);
      g.lineTo(x - capW * 0.45, capY + h * 0.17); g.closePath();
      g.fillStyle = snow; g.fill();
      g.beginPath();
      g.moveTo(x, capY); g.lineTo(x + 120, horizon + 6); g.lineTo(x + 18, horizon + 6);
      g.closePath(); g.fillStyle = 'rgba(255,183,120,0.16)'; g.fill();
    }
    void base;
  }

  function fjordAndGround(g, s, horizon) {
    const grad = g.createLinearGradient(0, horizon, 0, 940);
    grad.addColorStop(0, '#b9d9e8'); grad.addColorStop(0.35, '#7fb0c4');
    grad.addColorStop(1, '#33566b');
    g.fillStyle = grad; g.fillRect(-240, horizon, 1760, 1180 - horizon);
    /* the fjord: a dark winding water ribbon to the horizon */
    const cx = 470 - s.lateral * 120;
    g.beginPath();
    g.moveTo(cx - 26, horizon + 4);
    g.bezierCurveTo(cx - 90, horizon + 120, cx - 330, horizon + 240, cx - 560, 940);
    g.lineTo(cx + 130, 940);
    g.bezierCurveTo(cx + 60, horizon + 250, cx + 44, horizon + 110, cx + 30, horizon + 4);
    g.closePath();
    const water = g.createLinearGradient(0, horizon, 0, 940);
    water.addColorStop(0, '#2e7ea6'); water.addColorStop(1, '#0b3552');
    g.fillStyle = water; g.fill();
    /* dawn reflections on the water */
    for (let i = 0; i < 46; i++) {
      const p = seeded(i + 77), y = horizon + 14 + p * p * 460;
      const spread = 20 + p * 300, x = cx - p * 210 + (seeded(i + 31) - 0.5) * spread;
      g.globalAlpha = 0.12 + seeded(i + 5) * 0.4;
      g.fillStyle = i % 3 ? '#ffd9a0' : '#a5f3d0';
      g.fillRect(x, y, 14 + p * 90, 2.2);
    }
    g.globalAlpha = 1;
    /* glacier tongue, right of the fjord */
    g.beginPath();
    g.moveTo(880 - s.lateral * 60, horizon + 2);
    g.bezierCurveTo(960, horizon + 130, 1080, horizon + 230, 1280, horizon + 330);
    g.lineTo(1280, horizon + 120); g.bezierCurveTo(1120, horizon + 60, 990, horizon + 20, 940, horizon);
    g.closePath(); g.fillStyle = 'rgba(224,242,254,0.92)'; g.fill();
    g.strokeStyle = 'rgba(125,211,252,0.7)'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(920 + i * 62, horizon + 26 + i * 8);
      g.bezierCurveTo(1010 + i * 50, horizon + 110, 1140 + i * 30, horizon + 190, 1280, horizon + 240 + i * 22);
      g.stroke();
    }
  }

  function pineSlopes(g, s, horizon) {
    /* rows of pines rushing past, scaled by depth, scrolling with travel */
    for (let row = 0; row < 7; row++) {
      const depth = row / 6;
      const y = horizon + 46 + depth * depth * 430;
      const size = 7 + depth * 44;
      const scroll = (s.distanceTravelled * (0.25 + depth)) % 64;
      for (let i = -2; i < 24; i++) {
        const x = i * 64 - scroll + seeded(row * 100 + i) * 26;
        if (x > 300 - depth * 260 && x < 620 - depth * 120) continue; /* keep fjord clear */
        const h = size * (0.8 + seeded(i * 7 + row) * 0.5);
        g.fillStyle = row % 2 ? '#14532d' : '#166534';
        g.beginPath();
        g.moveTo(x, y - h); g.lineTo(x - h * 0.34, y); g.lineTo(x + h * 0.34, y);
        g.closePath(); g.fill();
        g.fillStyle = 'rgba(240,249,255,0.85)';
        g.beginPath();
        g.moveTo(x, y - h); g.lineTo(x - h * 0.13, y - h * 0.66); g.lineTo(x + h * 0.13, y - h * 0.66);
        g.closePath(); g.fill();
      }
    }
    /* village lights on the right shore */
    for (let i = 0; i < 26; i++) {
      const x = 830 + seeded(i + 900) * 330 - s.lateral * 40;
      const y = horizon + 66 + seeded(i + 950) * 90;
      g.fillStyle = i % 4 ? '#ffd166' : '#fff7d6';
      g.globalAlpha = 0.55 + seeded(i) * 0.45;
      g.fillRect(x, y, 4.5, 3.4);
      if (i % 5 === 0) { g.fillStyle = '#7c2d12'; g.fillRect(x - 2, y + 3, 9, 6); }
    }
    g.globalAlpha = 1;
  }

  function lighthouse(g, s, horizon, t) {
    const x = 238 - s.lateral * 90, y = horizon + 88;
    g.fillStyle = '#334155';
    g.beginPath(); g.ellipse(x, y + 34, 58, 16, 0, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#f8fafc' : '#dc2626';
      const w = 17 - i * 2.4;
      g.fillRect(x - w / 2, y - i * 17, w, 17);
    }
    g.fillStyle = '#111827'; g.fillRect(x - 8, y - 76, 16, 10);
    const beam = Math.sin(t * 0.7) * 0.5;
    const grad = g.createLinearGradient(x, y - 70, x + 330, y - 70 + beam * 160);
    grad.addColorStop(0, 'rgba(254,240,138,0.55)'); grad.addColorStop(1, 'rgba(254,240,138,0)');
    g.fillStyle = grad; g.beginPath();
    g.moveTo(x, y - 70); g.lineTo(x + 340, y - 96 + beam * 170); g.lineTo(x + 340, y - 40 + beam * 170);
    g.closePath(); g.fill();
    g.fillStyle = '#fef08a'; g.beginPath(); g.arc(x, y - 70, 5.5, 0, 7); g.fill();
  }

  function runway(g, s, horizon, t) {
    const landing = s.phase === 'land' || s.phase === 'done';
    const closeness = landing ? clamp(1 - s.runwayDistanceM / 2600, 0.15, 1) : 0.16;
    const cx = 760 - s.lateral * (landing ? 330 : 130);
    const topY = horizon + 26 + closeness * 30;
    const botY = lerp(horizon + 190, 952, closeness);
    const topW = lerp(20, 120, closeness), botW = lerp(88, 470, closeness);
    /* apron + strip */
    g.beginPath();
    g.moveTo(cx - topW, topY); g.lineTo(cx + topW, topY);
    g.lineTo(cx + botW, botY); g.lineTo(cx - botW, botY); g.closePath();
    g.fillStyle = '#1f2937'; g.fill();
    g.strokeStyle = 'rgba(248,250,252,0.9)'; g.lineWidth = 3; g.stroke();
    /* centreline dashes */
    g.fillStyle = '#f8fafc';
    for (let i = 0; i < 7; i++) {
      const p = i / 7, y = lerp(topY + 12, botY - 30, p * p + p * 0.2);
      const w = lerp(2.5, 13, closeness * (0.4 + p));
      g.fillRect(cx - w / 2, y, w, lerp(6, 44, p) * (0.4 + closeness));
    }
    /* threshold bars + runway number */
    const thY = lerp(topY + 8, botY - 150, closeness * 0.55);
    for (let i = -3; i <= 3; i++) {
      if (!i) continue;
      g.fillRect(cx + i * botW * 0.11 - 4, thY, 8, lerp(8, 52, closeness));
    }
    g.save();
    g.translate(cx, thY + lerp(26, 120, closeness));
    g.scale(1, 1.7); g.fillStyle = '#f8fafc';
    g.font = `800 ${Math.round(lerp(13, 54, closeness))}px system-ui, sans-serif`;
    g.textAlign = 'center'; g.fillText('09', 0, 0); g.restore();
    /* edge + approach lights, PAPI */
    for (let i = 0; i <= 8; i++) {
      const p = i / 8, y = lerp(topY, botY, p);
      const w = lerp(topW, botW, p);
      const blink = 0.65 + 0.35 * Math.sin(t * 4 - i);
      g.globalAlpha = blink; g.fillStyle = '#fef08a';
      g.beginPath(); g.arc(cx - w - 7, y, 3 + p * 4, 0, 7); g.fill();
      g.beginPath(); g.arc(cx + w + 7, y, 3 + p * 4, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    const papi = ['#f8fafc', '#f8fafc', '#ef4444', '#ef4444'];
    papi.forEach((c, i) => {
      g.fillStyle = c; g.beginPath();
      g.arc(cx - botW * 0.72 - 26, thY + i * 2, 5, 0, 7); g.fill();
    });
    /* windsock + hangar */
    const hx = cx + botW * 0.85, hy = lerp(topY + 30, botY - 210, closeness);
    g.fillStyle = '#475569'; g.fillRect(hx, hy, lerp(34, 130, closeness), lerp(14, 52, closeness));
    g.beginPath(); g.moveTo(hx - 4, hy);
    g.lineTo(hx + lerp(17, 65, closeness), hy - lerp(10, 34, closeness));
    g.lineTo(hx + lerp(38, 134, closeness), hy); g.closePath();
    g.fillStyle = '#b91c1c'; g.fill();
    g.fillStyle = '#fde68a';
    g.fillRect(hx + 8, hy + 8, lerp(8, 30, closeness), lerp(5, 18, closeness));
  }

  function ringAt(g, cx, cy, r, color, label, alpha, t) {
    g.save(); g.globalAlpha = alpha;
    g.shadowColor = color; g.shadowBlur = 26;
    g.strokeStyle = color; g.lineWidth = Math.max(4, r * 0.075);
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = Math.max(1.6, r * 0.022);
    g.beginPath(); g.arc(cx, cy, r * 0.93, 0, 7); g.stroke();
    /* gate ticks + chevrons pointing through */
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.35;
      g.strokeStyle = color; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 1.04, cy + Math.sin(a) * r * 1.04);
      g.lineTo(cx + Math.cos(a) * r * 1.13, cy + Math.sin(a) * r * 1.13);
      g.stroke();
    }
    g.fillStyle = color;
    for (const dx of [-0.34, 0, 0.34]) {
      g.beginPath();
      g.moveTo(cx + dx * r - r * 0.11, cy - r * 0.1);
      g.lineTo(cx + dx * r, cy + r * 0.1);
      g.lineTo(cx + dx * r + r * 0.11, cy - r * 0.1);
      g.lineTo(cx + dx * r, cy - r * 0.02);
      g.closePath(); g.fill();
    }
    if (label) {
      g.font = '800 19px system-ui, sans-serif'; g.textAlign = 'center';
      g.fillStyle = '#fff7d6';
      g.fillText(label, cx, cy - r - 18);
    }
    g.restore();
  }

  function rings(g, s, horizon, t) {
    if (s.phase !== 'fly') return;
    /* far gates first so the active ring draws on top */
    for (let back = 2; back >= 0; back--) {
      const idx = s.ringIndex + back;
      if (idx >= AM.RING_COURSE.length) continue;
      const gate = AM.RING_COURSE[idx];
      const dist = s.ringDistanceM + back * 950;
      const r = clamp(126000 / (dist + 260), 30, 185);
      const cx = 640 + (gate.cx - s.lateral) * 330 + back * 26;
      const cy = horizon - 34 - gate.cy * 148 + (s.vertical - gate.cy) * 52 + back * 12;
      const active = back === 0;
      ringAt(g, cx, cy, r, active ? '#ffb84d' : '#5df2b8',
        active ? `RING ${idx + 1}/8 · ${gate.label.toUpperCase()} · ${Math.max(0, Math.round(dist))} m` : '',
        active ? 1 : 0.55, t);
    }
  }

  function drawWorld(g, s, t) {
    const horizon = AM.VIEW.horizon - s.pitch * 5.2;
    skyAndAurora(g, s, t);
    peakRange(g, horizon, s.heading * 1.4, 0, 300, '#eef7ff', '#31597a', 10);
    peakRange(g, horizon + 8, s.heading * 3.1 + 90, 0, 208, '#ffffff', '#1d425f', 300);
    fjordAndGround(g, s, horizon);
    pineSlopes(g, s, horizon);
    lighthouse(g, s, horizon, t);
    runway(g, s, horizon, t);
    rings(g, s, horizon, t);
    /* drifting snow sparkle */
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 70; i++) {
      const x = (seeded(i + 2100) * 1280 + t * 26 * (0.4 + seeded(i))) % 1280;
      const y = (seeded(i + 2200) * 940 + t * (34 + seeded(i + 3) * 50)) % 940;
      g.globalAlpha = 0.14 + seeded(i + 8) * 0.4;
      g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    return horizon;
  }

  return { drawWorld, ringAt };
})();
