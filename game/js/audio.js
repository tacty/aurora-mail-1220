'use strict';
/* Tiny WebAudio synth: engine hum, wind, ring chime, touchdown thump.
   Everything is generated; no audio files ship with the game. */
AM.audio = (() => {
  let ctx = null, engineOsc = null, engineGain = null, muted = false;

  function ensureAudio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 72;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
  }

  function setEngine(throttle, speedKt) {
    if (!ctx || muted) return;
    engineOsc.frequency.value = 54 + throttle * 66 + speedKt * 0.12;
    engineGain.gain.value = 0.018 + throttle * 0.035;
  }

  function tone(freq, dur, type, gain, when = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  return {
    ensureAudio, setEngine,
    ringChime() { tone(880, 0.28, 'sine', 0.12); tone(1318, 0.4, 'sine', 0.1, 0.09); },
    missBuzz() { tone(196, 0.3, 'square', 0.05); },
    warning() { tone(1174, 0.14, 'sine', 0.07); tone(1174, 0.14, 'sine', 0.07, 0.2); },
    touchdown() { tone(74, 0.5, 'sine', 0.22); tone(523, 0.5, 'triangle', 0.1, 0.12); tone(784, 0.7, 'triangle', 0.1, 0.28); },
    toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = 0; return muted; },
    get muted() { return muted; }
  };
})();
