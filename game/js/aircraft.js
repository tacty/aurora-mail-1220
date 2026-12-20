'use strict';
/* The mail plane, drawn from chase view and from the cockpit.
   Red-and-cream high-wing bush plane with skis, lit nav lights and a
   spinning prop; exhaust puffs and wingtip vortices sell the speed. */
AM.aircraft = (() => {
  function drawChasePlane(g, s, t) {
    const bob = Math.sin(t * 2.1) * 5;
    const cx = 640 + s.lateral * 60, cy = 596 + bob - s.vertical * 26;
    g.save();
    g.translate(cx, cy);
    g.rotate(s.roll * Math.PI / 180 * 0.92);
    /* exhaust + vortex trails */
    for (let i = 0; i < 9; i++) {
      const p = i / 9;
      g.globalAlpha = 0.20 * (1 - p);
      g.fillStyle = '#e0f2fe';
      g.beginPath(); g.ellipse(-196 - p * 30, 26 + p * 96, 12 + p * 30, 5 + p * 11, 0.3, 0, 7); g.fill();
      g.beginPath(); g.ellipse(196 + p * 30, 26 + p * 96, 12 + p * 30, 5 + p * 11, -0.3, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    /* main wing with red tips and struts */
    const wingGrad = g.createLinearGradient(-250, 0, 250, 0);
    wingGrad.addColorStop(0, '#b91c1c'); wingGrad.addColorStop(0.16, '#fff3d6');
    wingGrad.addColorStop(0.5, '#fde9c8'); wingGrad.addColorStop(0.84, '#fff3d6');
    wingGrad.addColorStop(1, '#b91c1c');
    g.fillStyle = wingGrad;
    g.beginPath();
    g.moveTo(-252, 6); g.quadraticCurveTo(-120, -26, 0, -20);
    g.quadraticCurveTo(120, -26, 252, 6); g.quadraticCurveTo(120, 26, 0, 24);
    g.quadraticCurveTo(-120, 26, -252, 6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,53,15,0.55)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#7c2d12'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-118, 12); g.lineTo(-26, 74); g.stroke();
    g.beginPath(); g.moveTo(118, 12); g.lineTo(26, 74); g.stroke();
    /* aileron lines + registration */
    g.strokeStyle = 'rgba(120,53,15,0.4)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-238, 2); g.lineTo(-150, 14); g.stroke();
    g.beginPath(); g.moveTo(238, 2); g.lineTo(150, 14); g.stroke();
    g.fillStyle = '#991b1b'; g.font = '800 17px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('AM-09', -178, 8); g.fillText('MAIL', 178, 8);
    /* fuselage, tail to nose (nose points up-screen, away from camera) */
    const body = g.createLinearGradient(-46, 0, 46, 0);
    body.addColorStop(0, '#b91c1c'); body.addColorStop(0.28, '#ef4444');
    body.addColorStop(0.52, '#fff3d6'); body.addColorStop(0.78, '#dc2626');
    body.addColorStop(1, '#991b1b');
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(0, -118);
    g.bezierCurveTo(40, -104, 48, -52, 42, 6);
    g.bezierCurveTo(36, 66, 22, 112, 10, 138);
    g.lineTo(-10, 138);
    g.bezierCurveTo(-22, 112, -36, 66, -42, 6);
    g.bezierCurveTo(-48, -52, -40, -104, 0, -118);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(69,10,10,0.6)'; g.lineWidth = 2.5; g.stroke();
    /* cheatline + mail roundel */
    g.fillStyle = '#fbbf24'; g.fillRect(-40, 30, 80, 7);
    g.fillStyle = '#0ea5e9'; g.beginPath(); g.arc(0, 58, 15, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '800 15px system-ui, sans-serif'; g.fillText('✉', 0, 64);
    /* canopy with lit instrument glow inside */
    const canopy = g.createLinearGradient(0, -96, 0, -18);
    canopy.addColorStop(0, '#bae6fd'); canopy.addColorStop(0.6, '#0369a1'); canopy.addColorStop(1, '#082f49');
    g.fillStyle = canopy;
    g.beginPath(); g.ellipse(0, -56, 27, 44, 0, 0, 7); g.fill();
    g.strokeStyle = '#451a03'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath(); g.ellipse(-10, -78, 7, 20, 0.35, 0, 7); g.fill();
    g.fillStyle = '#5df2b8'; g.beginPath(); g.arc(-9, -30, 3.4, 0, 7); g.fill();
    g.fillStyle = '#ffb84d'; g.beginPath(); g.arc(9, -30, 3.4, 0, 7); g.fill();
    /* prop blur at the nose */
    g.save(); g.translate(0, -122);
    g.globalAlpha = 0.30; g.fillStyle = '#e2e8f0';
    g.beginPath(); g.ellipse(0, 0, 86, 13, 0, 0, 7); g.fill();
    g.globalAlpha = 0.85; g.fillStyle = '#334155';
    const pa = t * 42;
    for (const off of [0, Math.PI]) {
      g.save(); g.rotate(Math.sin(pa + off) * 0.12);
      g.fillRect(off ? -64 : 8, -4.5, 56, 9); g.restore();
    }
    g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
    g.restore(); g.globalAlpha = 1;
    /* tailplane + fin */
    g.fillStyle = '#dc2626';
    g.beginPath();
    g.moveTo(-104, 128); g.quadraticCurveTo(0, 108, 104, 128);
    g.quadraticCurveTo(0, 148, -104, 128); g.closePath(); g.fill();
    g.fillStyle = '#fff3d6';
    g.beginPath();
    g.moveTo(-7, 92); g.lineTo(9, 92); g.lineTo(15, 146); g.lineTo(-13, 146);
    g.closePath(); g.fill();
    g.fillStyle = '#b91c1c'; g.font = '800 19px system-ui, sans-serif';
    g.fillText('9', 1, 128);
    /* skis + gear legs */
    g.strokeStyle = '#1f2937'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-30, 46); g.lineTo(-58, 104); g.stroke();
    g.beginPath(); g.moveTo(30, 46); g.lineTo(58, 104); g.stroke();
    g.fillStyle = '#111827';
    for (const sx of [-58, 58]) {
      g.beginPath();
      g.moveTo(sx - 44, 112); g.quadraticCurveTo(sx - 52, 98, sx - 34, 100);
      g.lineTo(sx + 42, 104); g.quadraticCurveTo(sx + 50, 112, sx + 40, 116);
      g.lineTo(sx - 36, 118); g.closePath(); g.fill();
    }
    /* nav lights + strobe */
    const strobe = (t % 1.1) < 0.07;
    g.shadowBlur = 18;
    g.shadowColor = '#ef4444'; g.fillStyle = '#ef4444';
    g.beginPath(); g.arc(-252, 4, 6, 0, 7); g.fill();
    g.shadowColor = '#22c55e'; g.fillStyle = '#22c55e';
    g.beginPath(); g.arc(252, 4, 6, 0, 7); g.fill();
    if (strobe) {
      g.shadowColor = '#fff'; g.fillStyle = '#fff';
      g.beginPath(); g.arc(0, 140, 7, 0, 7); g.fill();
    }
    g.shadowBlur = 0;
    g.restore();
  }

  function drawCockpitFrame(g, s, t) {
    /* nose + prop ahead of the windscreen */
    g.save(); g.translate(640, 668);
    g.fillStyle = '#dc2626';
    g.beginPath();
    g.moveTo(-120, 130); g.quadraticCurveTo(-70, -40, 0, -62);
    g.quadraticCurveTo(70, -40, 120, 130); g.closePath(); g.fill();
    g.fillStyle = '#fff3d6'; g.fillRect(-120, 84, 240, 16);
    g.globalAlpha = 0.28; g.fillStyle = '#e2e8f0';
    g.beginPath(); g.ellipse(0, -66, 210, 26, 0, 0, 7); g.fill();
    g.globalAlpha = 0.55; g.fillStyle = '#1f2937';
    g.fillRect(-196, -71, 176, 10); g.fillRect(20, -71, 176, 10);
    g.globalAlpha = 1; g.fillStyle = '#fbbf24';
    g.beginPath(); g.arc(0, -66, 17, 0, 7); g.fill();
    void t; g.restore();
    /* windscreen pillars + glareshield */
    g.fillStyle = '#0b1c2c';
    g.beginPath(); g.moveTo(0, 940); g.lineTo(0, 300); g.lineTo(120, 560); g.lineTo(210, 940); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(1280, 940); g.lineTo(1280, 300); g.lineTo(1160, 560); g.lineTo(1070, 940); g.closePath(); g.fill();
    g.fillRect(0, 0, 1280, 54);
    g.fillStyle = '#132c42'; g.fillRect(150, 700, 980, 34);
    /* rivets */
    g.fillStyle = '#7dd3fc';
    for (let x = 190; x < 1120; x += 62) { g.beginPath(); g.arc(x, 717, 3, 0, 7); g.fill(); }
    void s;
  }

  return { drawChasePlane, drawCockpitFrame };
})();
