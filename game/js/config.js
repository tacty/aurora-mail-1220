'use strict';
/* Aurora Mail — course, palette and tuning constants. */
const AM = window.AM = window.AM || {};

AM.VIEW = { width: 1280, height: 940, horizon: 428 };

AM.PALETTE = {
  ink: '#eaf6ff', dim: '#9fc3d9', amber: '#ffb84d', mint: '#5df2b8',
  red: '#e64545', cream: '#fff3d6', panel: 'rgba(7,22,36,0.82)',
  panelEdge: 'rgba(125,211,252,0.45)'
};

/* Eight mail rings over the fjord. cx/cy are the gate centre in steer space:
   cx -1..1 (left..right), cy -1..1 (low..high). */
AM.RING_COURSE = [
  { cx: 0.00, cy: 0.10, label: 'Fjord Mouth' },
  { cx: -0.42, cy: 0.34, label: 'Pine Shelf' },
  { cx: 0.38, cy: 0.52, label: 'Glacier Tongue' },
  { cx: -0.18, cy: 0.05, label: 'Lighthouse Turn' },
  { cx: 0.52, cy: 0.28, label: 'Village Lights' },
  { cx: -0.55, cy: 0.58, label: 'Aurora Climb' },
  { cx: 0.12, cy: 0.66, label: 'Icefall Gate' },
  { cx: 0.00, cy: 0.22, label: 'Final Approach' }
];

AM.FLIGHT = {
  startAltitudeFt: 1240, startSpeedKt: 118, startHeadingDeg: 42,
  minSpeedKt: 58, maxSpeedKt: 176, stallSpeedKt: 66,
  ringStartDistanceM: 1500, landingStartDistanceM: 2600,
  fuelSeconds: 300, terrainFloorFt: 150
};

AM.LANDING = { maxLateral: 0.38, minAltitudeFt: 60, maxAltitudeFt: 300,
  minSpeedKt: 68, maxSpeedKt: 118 };

AM.CONTROLS_TEXT = [
  ['← → / A D', 'bank & turn'], ['↑ ↓', 'climb / descend'],
  ['R / F', 'throttle up / down'], ['Mouse drag', 'steer'],
  ['C', 'chase / cockpit view'], ['P pause · M mute', 'Enter start']
];

AM.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
AM.lerp = (a, b, t) => a + (b - a) * t;
AM.wrapDeg = (d) => ((d % 360) + 360) % 360;
/* Deterministic pseudo-random from an integer seed, for terrain detail. */
AM.seeded = (n) => {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
