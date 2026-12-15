// ============================================================
//  Música para concentrarse, generada en vivo (Web Audio).
//  No usa archivos ni internet: libre de derechos y funciona offline.
//  Ritmo lento (~60 pulsos/min), escalas pentatónicas suaves.
// ============================================================
let ctx = null, master = null, musicGain = null, sfxGain = null, timer = null, noiseNode = null;
let theme = 'calma', playing = false;

const SCALES = {
  calma: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],      // Do pentatónica
  lluvia: [220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88],             // La menor suave
  estrellas: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66],        // caja de música
};
const CHORDS = { calma: [[130.81, 196.0, 329.63], [110.0, 164.81, 261.63], [87.31, 130.81, 220.0], [98.0, 146.83, 246.94]],
  lluvia: [[110.0, 164.81, 220.0], [87.31, 130.81, 174.61], [98.0, 146.83, 196.0]],
  estrellas: [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]] };

function ensure() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.35; musicGain.connect(master);
  sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
}

function tone(freq, start, dur, { type = 'sine', vol = 0.15, attack = 0.6, out = musicGain } = {}) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(f); f.connect(g); g.connect(out);
  o.start(start); o.stop(start + dur + 0.1);
}

function rain(on) {
  if (on && !noiseNode) {
    const len = ctx.sampleRate * 2; const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 0.4;
    const g = ctx.createGain(); g.gain.value = 0.05;
    src.connect(f); f.connect(g); g.connect(musicGain); src.start();
    noiseNode = src;
  } else if (!on && noiseNode) { noiseNode.stop(); noiseNode = null; }
}

let bar = 0;
function scheduleBar() {
  const now = ctx.currentTime + 0.05;
  const chords = CHORDS[theme]; const scale = SCALES[theme];
  const ch = chords[bar % chords.length];
  const barLen = 8; // segundos
  if (theme !== 'estrellas') ch.forEach((f) => tone(f, now, barLen + 1.5, { type: 'triangle', vol: 0.05, attack: 2.5 }));
  const notes = theme === 'estrellas' ? 8 : 4;
  for (let i = 0; i < notes; i++) {
    if (Math.random() < (theme === 'estrellas' ? 0.8 : 0.6)) {
      const f = scale[Math.floor(Math.random() * scale.length)];
      const t = now + i * (barLen / notes) + Math.random() * 0.2;
      tone(f, t, theme === 'estrellas' ? 2.2 : 3.5, { type: theme === 'estrellas' ? 'sine' : 'sine', vol: theme === 'estrellas' ? 0.06 : 0.05, attack: theme === 'estrellas' ? 0.02 : 0.4 });
    }
  }
  bar++;
}

export const audio = {
  get playing() { return playing; },
  start(t = theme) {
    ensure(); if (ctx.state === 'suspended') ctx.resume();
    theme = t; if (playing) return; playing = true;
    rain(theme === 'lluvia');
    scheduleBar(); timer = setInterval(scheduleBar, 8000);
  },
  stop() { playing = false; clearInterval(timer); if (ctx) rain(false); },
  setTheme(t) { const was = playing; this.stop(); theme = t; if (was) this.start(t); },
  setVolume(v) { ensure(); musicGain.gain.value = v; },
  sfx(kind) {
    try { ensure(); if (ctx.state === 'suspended') ctx.resume(); } catch { return; }
    const n = ctx.currentTime;
    const o = { out: sfxGain, type: 'sine', attack: 0.01 };
    if (kind === 'ok') { tone(659.25, n, 0.25, { ...o, vol: 0.2 }); tone(987.77, n + 0.1, 0.35, { ...o, vol: 0.2 }); }
    else if (kind === 'bad') { tone(329.63, n, 0.3, { ...o, type: 'triangle', vol: 0.15 }); tone(261.63, n + 0.15, 0.4, { ...o, type: 'triangle', vol: 0.12 }); }
    else if (kind === 'coin') { tone(1318.5, n, 0.12, { ...o, vol: 0.12 }); tone(1760, n + 0.06, 0.2, { ...o, vol: 0.12 }); }
    else if (kind === 'win') { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, n + i * 0.12, 0.5, { ...o, vol: 0.18 })); }
    else if (kind === 'tick') { tone(880, n, 0.06, { ...o, vol: 0.06 }); }
    else if (kind === 'pop') { tone(600, n, 0.08, { ...o, vol: 0.1 }); }
  },
};
