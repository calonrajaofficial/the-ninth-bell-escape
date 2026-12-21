// audio-feel.js — every sound in the vault is synthesized with WebAudio:
// weighted clicks, the red bell tolling nine times, keypad beeps, the wrong-code
// buzz, dial ratchet teeth, draining-water hiss and the escape chord. No files,
// no network; the context only wakes on the player's first real click.

export function createAudioFeel() {
  let ctx = null;
  let master = null;

  function wake() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) {
      return false;
    }
  }

  function tone(freq, dur, type, gain, when, slideTo) {
    if (!ctx) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain, when, filterFreq, type) {
    if (!ctx) return;
    const t0 = ctx.currentTime + (when || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type || 'lowpass';
    filter.frequency.value = filterFreq || 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
  }

  // A click with weight: a low wooden thunk under a short metallic tick.
  function clickWeight() {
    if (!wake()) return;
    tone(140, 0.09, 'triangle', 0.35, 0, 70);
    noise(0.05, 0.16, 0, 2600, 'highpass');
  }

  function pickupSparkle() {
    if (!wake()) return;
    tone(880, 0.14, 'sine', 0.16, 0);
    tone(1318, 0.2, 'sine', 0.14, 0.07);
    tone(1760, 0.26, 'sine', 0.1, 0.14);
  }

  // One toll of the red bell: inharmonic partials, long decay, a breath of noise.
  function bellOnce(when) {
    tone(392, 1.5, 'sine', 0.34, when);
    tone(587, 1.1, 'sine', 0.18, when);
    tone(784, 0.8, 'sine', 0.12, when);
    tone(1175, 0.45, 'sine', 0.06, when);
    noise(0.08, 0.08, when, 3200, 'bandpass');
  }

  function bellToll(times) {
    if (!wake()) return;
    for (let i = 0; i < times; i++) bellOnce(i * 0.42);
  }

  function keypadBeep(digit) {
    if (!wake()) return;
    tone(620 + digit * 45, 0.11, 'square', 0.07, 0);
    tone(1240 + digit * 90, 0.08, 'sine', 0.08, 0);
  }

  function wrongBuzz() {
    if (!wake()) return;
    tone(130, 0.34, 'sawtooth', 0.2, 0, 92);
    tone(98, 0.34, 'square', 0.12, 0.02, 74);
    noise(0.2, 0.06, 0, 500, 'lowpass');
  }

  function ratchetClick(step) {
    if (!wake()) return;
    noise(0.045, 0.3, 0, 1800 + step * 160, 'bandpass');
    tone(220 + step * 24, 0.07, 'triangle', 0.2, 0, 130);
  }

  function waterHiss() {
    if (!wake()) return;
    noise(2.4, 0.22, 0, 1400, 'bandpass');
    noise(2.0, 0.14, 0.25, 700, 'lowpass');
    tone(196, 1.8, 'sine', 0.07, 0.1, 98);
  }

  function leverClunk(good) {
    if (!wake()) return;
    tone(good ? 180 : 110, 0.16, 'triangle', 0.4, 0, 60);
    noise(0.09, 0.22, 0, 900, 'lowpass');
    if (good) tone(523, 0.3, 'sine', 0.14, 0.08);
  }

  function escapeChord() {
    if (!wake()) return;
    [262, 330, 392, 523, 659].forEach((f, i) => tone(f, 1.9, 'triangle', 0.2, i * 0.13));
    bellOnce(0.15);
    bellOnce(0.95);
    noise(1.6, 0.05, 0, 4200, 'highpass');
  }

  return {
    wake, clickWeight, pickupSparkle, bellToll, keypadBeep,
    wrongBuzz, ratchetClick, waterHiss, leverClunk, escapeChord,
  };
}
