'use strict';
/* Aurora Mail — game state, flight model, input and screens.
   Thread eight glowing mail rings over the fjord, then land on the
   lit strip at Runway 09. Chase and cockpit views, keyboard + mouse. */
(() => {
  const canvas = document.getElementById('game');
  const g = canvas.getContext('2d');
  const { clamp } = AM;
  const F = AM.FLIGHT;

  function freshState() {
    return {
      phase: 'title', view: 'chase', paused: false,
      heading: F.startHeadingDeg, altitudeFt: F.startAltitudeFt,
      speedKt: F.startSpeedKt, pitch: 2, roll: -9, throttle: 0.62,
      lateral: 0.06, vertical: 0.18,
      ringIndex: 0, ringsHit: 0, ringDistanceM: F.ringStartDistanceM,
      runwayDistanceM: F.landingStartDistanceM,
      score: 0, elapsed: 0, fuel: F.fuelSeconds,
      distanceTravelled: 0, message: '', messageUntil: 0,
      grade: '', particles: [], warnedAt: -9
    };
  }
  let s = freshState();
  const keys = new Set();
  let mouseSteer = null;
  const shot = new URLSearchParams(location.search).get('shot');

  function say(text, seconds = 2.4) {
    s.message = text;
    s.messageUntil = performance.now() / 1000 + seconds;
  }

  function startRun() {
    const view = s.view;
    s = freshState();
    s.view = view; s.phase = 'fly';
    AM.audio.ensureAudio();
    say('Thread the amber ring — mail waits for no weather!', 3);
  }

  function burst(x, y, color, n = 42) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 260;
      s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
        life: 0.9 + Math.random() * 0.7, color });
    }
  }

  function judgeRing() {
    const gate = AM.RING_COURSE[s.ringIndex];
    const err = Math.hypot(s.lateral - gate.cx, (s.vertical - gate.cy) * 0.85);
    if (err < 0.30) {
      const clean = err < 0.14;
      const points = clean ? 500 : 300;
      s.score += points; s.ringsHit++;
      burst(640, 360, clean ? '#ffb84d' : '#5df2b8');
      AM.audio.ringChime();
      say(clean ? `CLEAN THROUGH ${gate.label.toUpperCase()}  +500`
        : `THROUGH ${gate.label.toUpperCase()}  +300`);
    } else {
      AM.audio.missBuzz();
      say(`MISSED ${gate.label.toUpperCase()} — the parcel rides on`);
    }
    s.ringIndex++;
    if (s.ringIndex >= AM.RING_COURSE.length) {
      s.phase = 'land';
      s.runwayDistanceM = F.landingStartDistanceM;
      say('All gates behind you — line up on Runway 09 and land', 3.4);
    } else {
      s.ringDistanceM = F.ringStartDistanceM;
    }
  }

  function judgeLanding() {
    const L = AM.LANDING;
    const aligned = Math.abs(s.lateral) <= L.maxLateral;
    const heightOk = s.altitudeFt >= L.minAltitudeFt && s.altitudeFt <= L.maxAltitudeFt;
    const speedOk = s.speedKt >= L.minSpeedKt && s.speedKt <= L.maxSpeedKt;
    if (aligned && heightOk && speedOk) {
      const centreBonus = Math.round((1 - Math.abs(s.lateral) / L.maxLateral) * 400);
      const timeBonus = Math.max(0, Math.round(600 - s.elapsed * 2));
      s.score += 1000 + centreBonus + timeBonus;
      s.phase = 'done';
      s.grade = s.ringsHit === 8 && centreBonus > 260 ? 'S — AURORA ACE'
        : s.ringsHit >= 6 ? 'A — FJORD POSTMASTER'
        : s.ringsHit >= 4 ? 'B — RELIABLE COURIER' : 'C — MAIL DELIVERED';
      burst(640, 520, '#5df2b8', 80); burst(430, 460, '#ffb84d', 50);
      AM.audio.touchdown();
      say('TOUCHDOWN — mail delivered under the aurora', 4);
    } else {
      s.score = Math.max(0, s.score - 150);
      s.runwayDistanceM = F.landingStartDistanceM;
      s.altitudeFt = Math.max(s.altitudeFt, 620);
      AM.audio.warning();
      say(!aligned ? 'GO AROUND — not lined up with the strip  −150'
        : !speedOk ? 'GO AROUND — approach speed outside 68–118 kt  −150'
        : 'GO AROUND — too high or too low at the threshold  −150', 3.2);
    }
  }

  function update(dt, now) {
    if (s.phase !== 'fly' && s.phase !== 'land') return;
    if (s.paused) return;
    s.elapsed += dt;
    s.fuel = Math.max(0, s.fuel - dt);

    let rollInput = 0, pitchInput = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) rollInput -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) rollInput += 1;
    if (keys.has('ArrowUp')) pitchInput += 1;
    if (keys.has('ArrowDown')) pitchInput -= 1;
    if (mouseSteer) {
      rollInput += clamp((mouseSteer.x - 640) / 260, -1, 1);
      pitchInput += clamp((430 - mouseSteer.y) / 240, -1, 1);
    }
    if (keys.has('KeyR')) s.throttle = clamp(s.throttle + dt * 0.55, 0, 1);
    if (keys.has('KeyF')) s.throttle = clamp(s.throttle - dt * 0.55, 0, 1);

    const targetRoll = clamp(rollInput, -1, 1) * 38;
    s.roll += (targetRoll - s.roll) * Math.min(1, dt * 4.2);
    const targetPitch = clamp(pitchInput, -1, 1) * 15 + 1.5;
    s.pitch += (targetPitch - s.pitch) * Math.min(1, dt * 3.4);

    s.heading = AM.wrapDeg(s.heading + s.roll * dt * 0.55);
    s.lateral = clamp(s.lateral + s.roll * dt * 0.016, -1.15, 1.15);
    if (!rollInput) s.lateral += (0 - s.lateral) * dt * 0.10;
    s.vertical = clamp(s.vertical + (s.pitch - 1.5) * dt * 0.028, -0.75, 1.05);

    const targetSpeed = 62 + s.throttle * 104 - Math.max(0, s.pitch) * 1.15
      + Math.max(0, -s.pitch) * 1.5;
    s.speedKt += (clamp(targetSpeed, F.minSpeedKt, F.maxSpeedKt) - s.speedKt)
      * Math.min(1, dt * 0.75);
    s.altitudeFt = clamp(s.altitudeFt + (s.pitch - 1.5) * dt * 26
      + (s.speedKt - 104) * dt * 0.55, 40, 4200);
    s.distanceTravelled += s.speedKt * dt * 0.55;
    AM.audio.setEngine(s.throttle, s.speedKt);

    if (s.speedKt < F.stallSpeedKt && now - s.warnedAt > 3) {
      s.warnedAt = now; AM.audio.warning();
      say('STALL WARNING — lower the nose or add throttle (R)');
    }
    if (s.phase === 'fly' && s.altitudeFt < F.terrainFloorFt) {
      s.score = Math.max(0, s.score - 200);
      s.altitudeFt = 760; s.vertical = 0.35;
      AM.audio.warning();
      say('TERRAIN! You skimmed the pines and climbed away  −200', 3);
    }

    const closing = s.speedKt * 0.62 * dt;
    if (s.phase === 'fly') {
      s.ringDistanceM -= closing * 2.1;
      if (s.ringDistanceM <= 0) judgeRing();
    } else if (s.phase === 'land') {
      s.runwayDistanceM -= closing * 1.55;
      if (s.runwayDistanceM <= 0) judgeLanding();
    }
  }

  function drawParticles(dt) {
    s.particles = s.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of s.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt;
      g.globalAlpha = clamp(p.life, 0, 1);
      g.fillStyle = p.color;
      g.beginPath(); g.arc(p.x, p.y, 4.2, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }

  function centreMessage(now) {
    if (!s.message || now > s.messageUntil) return;
    g.font = '900 27px system-ui, sans-serif';
    const w = g.measureText(s.message).width + 56;
    AM.hud.panel(g, 640 - w / 2, 118, w, 52, 26);
    g.fillStyle = '#fff7d6'; g.textAlign = 'center';
    g.fillText(s.message, 640, 153);
  }

  function titleScreen(t) {
    g.save();
    g.fillStyle = 'rgba(4,16,28,0.38)'; g.fillRect(0, 0, 1280, 940);
    g.textAlign = 'center';
    g.fillStyle = '#5df2b8'; g.font = '900 21px system-ui, sans-serif';
    g.fillText('✉  THE NORTHERN MAIL MUST GET THROUGH  ✉', 640, 150);
    g.shadowColor = 'rgba(93,242,184,0.65)'; g.shadowBlur = 34;
    g.fillStyle = '#ffffff'; g.font = '900 96px system-ui, sans-serif';
    g.fillText('AURORA MAIL', 640, 248);
    g.shadowBlur = 0;
    g.fillStyle = '#ffb84d'; g.font = '900 34px system-ui, sans-serif';
    g.fillText('— GLACIER RING RUN —', 640, 300);
    g.fillStyle = '#eaf6ff'; g.font = '700 21px system-ui, sans-serif';
    g.fillText('Thread 8 glowing rings over the fjord, then land on Runway 09.', 640, 342);
    AM.hud.panel(g, 390, 372, 500, 240, 18);
    g.textAlign = 'left'; g.font = '800 19px system-ui, sans-serif';
    AM.CONTROLS_TEXT.forEach(([key, what], i) => {
      const y = 408 + i * 27;
      g.fillStyle = '#ffb84d'; g.fillText(key, 432, y);
      g.fillStyle = '#eaf6ff'; g.fillText(what, 640, y);
    });
    const pulse = 0.72 + Math.sin(t * 3.4) * 0.28;
    g.globalAlpha = pulse; g.textAlign = 'center';
    g.fillStyle = '#5df2b8'; g.font = '900 30px system-ui, sans-serif';
    g.fillText('PRESS ENTER OR CLICK TO FLY', 640, 594);
    g.globalAlpha = 1; g.restore();
  }

  function doneScreen() {
    AM.hud.panel(g, 340, 238, 600, 330, 22);
    g.textAlign = 'center';
    g.fillStyle = '#5df2b8'; g.font = '900 24px system-ui, sans-serif';
    g.fillText('✉ MAIL DELIVERED ✉', 640, 298);
    g.fillStyle = '#ffffff'; g.font = '900 54px system-ui, sans-serif';
    g.fillText(s.grade.split(' — ')[0] + ' GRADE', 640, 362);
    g.fillStyle = '#ffb84d'; g.font = '900 25px system-ui, sans-serif';
    g.fillText(s.grade.split(' — ')[1] || '', 640, 400);
    g.fillStyle = '#eaf6ff'; g.font = '800 23px system-ui, sans-serif';
    const mm = String(Math.floor(s.elapsed / 60)).padStart(2, '0');
    const ss = String(Math.floor(s.elapsed % 60)).padStart(2, '0');
    g.fillText(`Score ${s.score}   ·   Rings ${s.ringsHit}/8   ·   Time ${mm}:${ss}`, 640, 452);
    g.fillStyle = '#9fc3d9'; g.font = '700 19px system-ui, sans-serif';
    g.fillText('The village gets its letters before the storm.', 640, 490);
    g.fillStyle = '#5df2b8'; g.font = '900 24px system-ui, sans-serif';
    g.fillText('ENTER — FLY THE ROUTE AGAIN', 640, 534);
  }

  function applyShotScene() {
    if (!shot) return;
    if (shot === 'cover') {
      Object.assign(s, { phase: 'fly', view: 'chase', ringIndex: 2, ringsHit: 2,
        ringDistanceM: 640, lateral: 0.30, vertical: 0.46, roll: -13, pitch: 5,
        heading: 42, altitudeFt: 1240, speedKt: 118, score: 1000, elapsed: 47 });
      burst(640, 330, '#ffb84d', 26);
    } else if (shot === 'cockpit') {
      Object.assign(s, { phase: 'fly', view: 'cockpit', ringIndex: 3, ringsHit: 3,
        ringDistanceM: 520, lateral: -0.10, vertical: 0.12, roll: 6, pitch: 1,
        heading: 358, altitudeFt: 980, speedKt: 112, score: 1500, elapsed: 74 });
    } else if (shot === 'landing') {
      Object.assign(s, { phase: 'land', view: 'chase', ringIndex: 8, ringsHit: 7,
        runwayDistanceM: 620, lateral: 0.05, vertical: -0.28, roll: -4, pitch: -4,
        heading: 90, altitudeFt: 210, speedKt: 92, throttle: 0.34,
        score: 3400, elapsed: 138 });
      s.message = 'FINAL — RUNWAY 09 IN SIGHT, GEAR DOWN';
      s.messageUntil = 1e12;
    } else if (shot === 'title') {
      Object.assign(s, { phase: 'title', roll: -9, pitch: 2 });
    }
  }
  applyShotScene();

  let last = performance.now();
  function frame(nowMs) {
    const now = nowMs / 1000;
    const dt = Math.min(0.05, (nowMs - last) / 1000);
    last = nowMs;
    if (!shot) update(dt, now);

    g.save();
    g.translate(640, 470);
    g.rotate(-s.roll * Math.PI / 180 * 0.20);
    g.translate(-640, -470);
    AM.world.drawWorld(g, s, shot ? 12.5 : now);
    g.restore();

    if (s.view === 'cockpit' && s.phase !== 'title') {
      AM.aircraft.drawCockpitFrame(g, s, now);
    } else {
      AM.aircraft.drawChasePlane(g, s, shot ? 12.5 : now);
    }
    drawParticles(shot ? 0.016 : dt);
    if (s.phase !== 'title') AM.hud.drawHud(g, s);
    if (s.phase === 'title') titleScreen(shot ? 12.5 : now);
    if (s.phase === 'done') doneScreen();
    if (s.paused) {
      g.fillStyle = 'rgba(4,16,28,0.55)'; g.fillRect(0, 0, 1280, 940);
      g.fillStyle = '#fff'; g.font = '900 52px system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText('PAUSED — P TO RESUME', 640, 470);
    }
    centreMessage(shot ? 0 : now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (e.code === 'Enter' && (s.phase === 'title' || s.phase === 'done')) startRun();
    if (e.code === 'KeyC') s.view = s.view === 'chase' ? 'cockpit' : 'chase';
    if (e.code === 'KeyP') s.paused = !s.paused;
    if (e.code === 'KeyM') say(AM.audio.toggleMute() ? 'Sound off' : 'Sound on', 1.2);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    AM.audio.ensureAudio();
    if (s.phase === 'title' || s.phase === 'done') { startRun(); return; }
    const r = canvas.getBoundingClientRect();
    mouseSteer = { x: (e.clientX - r.left) / r.width * 1280,
      y: (e.clientY - r.top) / r.height * 940 };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!mouseSteer) return;
    const r = canvas.getBoundingClientRect();
    mouseSteer = { x: (e.clientX - r.left) / r.width * 1280,
      y: (e.clientY - r.top) / r.height * 940 };
  });
  addEventListener('pointerup', () => { mouseSteer = null; });
})();
