'use strict';
/* HUD and instrument panel: altitude / speed / heading are always on
   screen (tapes + dials), plus compass, minimap and the mail manifest. */
AM.hud = (() => {
  const { clamp, wrapDeg } = AM;
  const P = AM.PALETTE;

  function panel(g, x, y, w, h, r = 14) {
    g.beginPath(); g.roundRect(x, y, w, h, r);
    g.fillStyle = P.panel; g.fill();
    g.strokeStyle = P.panelEdge; g.lineWidth = 1.6; g.stroke();
  }

  function compassTape(g, s) {
    panel(g, 430, 16, 420, 52);
    const heading = wrapDeg(s.heading);
    g.save(); g.beginPath(); g.roundRect(438, 20, 404, 44, 10); g.clip();
    g.textAlign = 'center';
    for (let d = -60; d <= 60; d += 5) {
      const deg = wrapDeg(Math.round((heading + d) / 5) * 5);
      const x = 640 + (deg - heading + (deg - heading > 180 ? -360 : deg - heading < -180 ? 360 : 0)) * 3.4;
      if (x < 438 || x > 842) continue;
      const major = deg % 30 === 0;
      g.strokeStyle = major ? P.ink : P.dim; g.lineWidth = major ? 2.4 : 1.4;
      g.beginPath(); g.moveTo(x, 52); g.lineTo(x, major ? 34 : 43); g.stroke();
      if (major) {
        const label = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[deg] || String(deg / 10).padStart(2, '0');
        g.fillStyle = deg === 0 ? P.amber : P.ink;
        g.font = '800 17px system-ui, sans-serif'; g.fillText(label, x, 31);
      }
    }
    g.restore();
    g.fillStyle = P.amber;
    g.beginPath(); g.moveTo(640, 70); g.lineTo(630, 56); g.lineTo(650, 56); g.closePath(); g.fill();
    g.font = '800 15px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText(`HDG ${String(Math.round(heading)).padStart(3, '0')}°`, 640, 88);
  }

  function tape(g, x, y, value, label, unit, step, fmt) {
    panel(g, x, y, 104, 332);
    g.save(); g.beginPath(); g.roundRect(x + 4, y + 4, 96, 292, 10); g.clip();
    const base = Math.round(value / step) * step;
    g.textAlign = 'center';
    for (let i = -6; i <= 6; i++) {
      const v = base + i * step;
      const yy = y + 150 - (v - value) / step * 42;
      if (yy < y + 12 || yy > y + 288) continue;
      g.strokeStyle = P.dim; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x + 12, yy); g.lineTo(x + 34, yy); g.stroke();
      g.beginPath(); g.moveTo(x + 70, yy); g.lineTo(x + 92, yy); g.stroke();
      g.fillStyle = P.ink; g.font = '700 16px system-ui, sans-serif';
      g.fillText(fmt(v), x + 52, yy + 5);
    }
    g.restore();
    g.fillStyle = P.amber;
    g.beginPath(); g.roundRect(x + 8, y + 128, 88, 44, 8); g.fill();
    g.fillStyle = '#231300'; g.font = '900 23px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText(fmt(Math.round(value)), x + 52, y + 158);
    g.fillStyle = P.dim; g.font = '800 14px system-ui, sans-serif';
    g.fillText(`${label} ${unit}`, x + 52, y + 318);
  }

  function dial(g, cx, cy, r, value, min, max, label, unit, color) {
    g.beginPath(); g.arc(cx, cy, r, 0, 7);
    g.fillStyle = '#081827'; g.fill();
    g.strokeStyle = 'rgba(125,211,252,0.65)'; g.lineWidth = 2.4; g.stroke();
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      g.strokeStyle = i % 5 === 0 ? P.ink : P.dim; g.lineWidth = i % 5 === 0 ? 2.6 : 1.4;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
      g.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
      g.stroke();
    }
    const frac = clamp((value - min) / (max - min), 0, 1);
    const a = Math.PI * 0.75 + frac * Math.PI * 1.5;
    g.strokeStyle = color; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16)); g.stroke();
    g.lineCap = 'butt';
    g.fillStyle = P.amber; g.beginPath(); g.arc(cx, cy, 5.5, 0, 7); g.fill();
    g.fillStyle = P.ink; g.font = '900 19px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText(String(Math.round(value)), cx, cy + r * 0.42);
    g.fillStyle = P.dim; g.font = '800 11.5px system-ui, sans-serif';
    g.fillText(`${label} ${unit}`, cx, cy + r * 0.42 + 15);
  }

  function attitude(g, cx, cy, r, s) {
    g.save();
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip();
    g.translate(cx, cy); g.rotate(-s.roll * Math.PI / 180);
    const pitchPx = clamp(s.pitch, -24, 24) * 2.2;
    g.fillStyle = '#2a7fbf'; g.fillRect(-r - 8, -r - 8 + pitchPx, (r + 8) * 2, r + 8);
    g.fillStyle = '#8a5a2b'; g.fillRect(-r - 8, pitchPx, (r + 8) * 2, r + 8);
    g.fillStyle = '#fff'; g.fillRect(-r - 8, pitchPx - 1.6, (r + 8) * 2, 3.2);
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2;
    for (const off of [-30, -15, 15, 30]) {
      g.beginPath(); g.moveTo(-18, pitchPx + off); g.lineTo(18, pitchPx + off); g.stroke();
    }
    g.restore();
    g.beginPath(); g.arc(cx, cy, r, 0, 7);
    g.strokeStyle = 'rgba(125,211,252,0.65)'; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = P.amber; g.lineWidth = 4.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 34, cy); g.lineTo(cx - 10, cy); g.lineTo(cx, cy + 8);
    g.lineTo(cx + 10, cy); g.lineTo(cx + 34, cy); g.stroke();
    g.lineCap = 'butt';
    g.fillStyle = P.dim; g.font = '800 11.5px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('ATTITUDE', cx, cy + r + 17);
  }

  function instrumentPanel(g, s) {
    panel(g, 252, 758, 776, 168, 18);
    attitude(g, 356, 836, 56, s);
    dial(g, 492, 836, 56, s.speedKt, 0, 200, 'SPEED', 'KT', P.mint);
    dial(g, 628, 836, 56, s.altitudeFt / 10, 0, 300, 'ALT', '×10 FT', P.amber);
    dial(g, 764, 836, 56, wrapDeg(s.heading), 0, 360, 'HDG', 'DEG', '#7dd3fc');
    /* throttle + fuel bars and annunciator lights */
    const bx = 858;
    g.textAlign = 'left'; g.fillStyle = P.dim; g.font = '800 12px system-ui, sans-serif';
    g.fillText('THROTTLE', bx, 792); g.fillText('FUEL', bx, 838);
    for (const [y, frac, color] of [[798, s.throttle, P.amber],
      [844, clamp(s.fuel / AM.FLIGHT.fuelSeconds, 0, 1), P.mint]]) {
      g.beginPath(); g.roundRect(bx, y, 132, 13, 6);
      g.fillStyle = '#0a2438'; g.fill();
      g.beginPath(); g.roundRect(bx, y, 132 * clamp(frac, 0, 1), 13, 6);
      g.fillStyle = color; g.fill();
    }
    const lights = [
      ['GEAR', s.phase === 'land' || s.phase === 'done', P.mint],
      ['FLAPS', s.speedKt < 112, P.amber],
      ['STALL', s.speedKt < AM.FLIGHT.stallSpeedKt, '#ef4444'],
      ['MAIL', s.ringsHit > 0, '#7dd3fc']
    ];
    lights.forEach(([label, on, color], i) => {
      const x = bx + (i % 2) * 70, y = 884 + Math.floor(i / 2) * 24;
      g.globalAlpha = on ? 1 : 0.28;
      g.fillStyle = color; g.beginPath(); g.arc(x + 6, y - 4, 5, 0, 7); g.fill();
      g.fillStyle = P.ink; g.font = '800 12px system-ui, sans-serif';
      g.fillText(label, x + 16, y);
      g.globalAlpha = 1;
    });
  }

  function manifest(g, s) {
    panel(g, 1052, 108, 204, 308);
    g.textAlign = 'left';
    g.fillStyle = P.amber; g.font = '900 19px system-ui, sans-serif';
    g.fillText('✉ AURORA MAIL', 1070, 140);
    g.fillStyle = P.dim; g.font = '700 13px system-ui, sans-serif';
    g.fillText('Glacier Ring Run · Runway 09', 1070, 161);
    AM.RING_COURSE.forEach((gate, i) => {
      const y = 190 + i * 25;
      const done = i < s.ringIndex, active = i === s.ringIndex && s.phase === 'fly';
      g.fillStyle = done ? P.mint : active ? P.amber : '#54748c';
      g.beginPath(); g.arc(1082, y - 5, 7, 0, 7); g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.stroke();
      if (done) { g.font = '900 13px system-ui, sans-serif'; g.fillText('✓', 1077, y); }
      g.font = `${active ? '900' : '700'} 14.5px system-ui, sans-serif`;
      g.fillStyle = done ? '#b7f4dc' : active ? '#fff7d6' : P.dim;
      g.fillText(gate.label, 1098, y);
    });
    const landY = 190 + 8 * 25;
    g.fillStyle = s.phase === 'land' ? P.amber : s.phase === 'done' ? P.mint : P.dim;
    g.font = '900 15px system-ui, sans-serif';
    g.fillText(s.phase === 'done' ? '✓ LANDED — MAIL DELIVERED' : '🛬 LAND RUNWAY 09', 1070, landY);
    panel(g, 1052, 432, 204, 96);
    g.fillStyle = P.dim; g.font = '800 12.5px system-ui, sans-serif';
    g.fillText('SCORE', 1070, 458); g.fillText('TIME', 1160, 458);
    g.fillStyle = P.ink; g.font = '900 27px system-ui, sans-serif';
    g.fillText(String(s.score), 1070, 490);
    const mm = String(Math.floor(s.elapsed / 60)).padStart(2, '0');
    const ss = String(Math.floor(s.elapsed % 60)).padStart(2, '0');
    g.fillText(`${mm}:${ss}`, 1160, 490);
    g.fillStyle = P.amber; g.font = '800 14px system-ui, sans-serif';
    g.fillText(`RINGS ${s.ringsHit}/8`, 1070, 516);
  }

  function objective(g, s) {
    panel(g, 24, 108, 300, 92);
    g.textAlign = 'left';
    g.fillStyle = P.amber; g.font = '900 15px system-ui, sans-serif';
    g.fillText('OBJECTIVE', 42, 136);
    g.fillStyle = P.ink; g.font = '800 18px system-ui, sans-serif';
    const text = s.phase === 'land'
      ? `Land on 09 · ${Math.max(0, Math.round(s.runwayDistanceM))} m`
      : s.phase === 'done' ? 'Mail delivered. Nice flying!'
      : `Thread ring ${Math.min(8, s.ringIndex + 1)}/8 · ${Math.max(0, Math.round(s.ringDistanceM))} m`;
    g.fillText(text, 42, 163);
    g.fillStyle = P.dim; g.font = '700 13.5px system-ui, sans-serif';
    g.fillText(s.phase === 'land'
      ? 'Centre the strip · 68–118 kt · gentle descent'
      : 'Centre the amber gate for a clean +500', 42, 186);
  }

  function minimap(g, s) {
    panel(g, 24, 216, 150, 172);
    g.save(); g.beginPath(); g.roundRect(28, 220, 142, 142, 10); g.clip();
    g.fillStyle = '#0d2f47'; g.fillRect(28, 220, 142, 142);
    g.strokeStyle = 'rgba(125,211,252,0.5)'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(62, 362); g.bezierCurveTo(76, 300, 58, 262, 84, 220); g.stroke();
    AM.RING_COURSE.forEach((gate, i) => {
      const x = 99 + gate.cx * 46, y = 336 - i * 13.5;
      g.strokeStyle = i < s.ringIndex ? P.mint : i === s.ringIndex ? P.amber : '#54748c';
      g.lineWidth = 2.6; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.stroke();
    });
    g.fillStyle = '#f8fafc'; g.fillRect(118, 226, 7, 26);
    const px = 99 + s.lateral * 46;
    const py = s.phase === 'land' || s.phase === 'done' ? 246 : 344 - s.ringIndex * 13.5;
    g.save(); g.translate(px, py); g.rotate(s.roll * 0.01);
    g.fillStyle = P.amber;
    g.beginPath(); g.moveTo(0, -9); g.lineTo(7, 7); g.lineTo(0, 3); g.lineTo(-7, 7);
    g.closePath(); g.fill(); g.restore();
    g.restore();
    g.fillStyle = P.dim; g.font = '800 11.5px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('CHART · N UP', 99, 382);
  }

  function drawHud(g, s) {
    compassTape(g, s);
    tape(g, 24, 392, s.altitudeFt, 'ALT', 'FT', 100, (v) => String(v));
    tape(g, 1152, 544, s.speedKt, 'SPD', 'KT', 10, (v) => String(v));
    objective(g, s);
    minimap(g, s);
    manifest(g, s);
    instrumentPanel(g, s);
  }

  return { drawHud, panel };
})();
