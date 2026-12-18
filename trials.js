// ============================================================
//  Pruebas (retos) que usan los tres formatos de desafío:
//  escape room, tablero y laberinto de zanahorias.
//  Cada desafío tiene 9 pruebas: idea principal, personajes,
//  motivaciones, función de párrafo, función de título/imagen,
//  vocabulario, ortografía, sopa de letras y secuencia/inferencia.
// ============================================================
import { esc, rng, shuffle, $, $$ } from './ui.js';
import { askQuestion, textHTML, metaHTML } from './reader.js';

export const TRIAL_PLAN = [
  { key: 'idea', label: 'Idea principal', icon: '💡', tasks: ['idea_principal', 'inferencia_global', 'sintesis'] },
  { key: 'personaje', label: 'Personajes', icon: '🧑‍🤝‍🧑', tasks: ['personaje', 'narrador', 'hablante_lirico', 'dato_explicito', 'cambio_personaje'] },
  { key: 'motivacion', label: 'Motivaciones', icon: '❤️', tasks: ['motivacion', 'causa_efecto', 'inferencia_local'] },
  { key: 'parrafo', label: 'Función de párrafo', icon: '🧱', tasks: ['funcion_parrafo', 'proposito', 'recursos', 'estructura', 'genero'] },
  { key: 'paratexto', label: 'Título, subtítulo o imagen', icon: '🖼️', tasks: ['funcion_paratexto', 'proposito', 'postura'] },
  { key: 'vocab', label: 'Vocabulario', icon: '📚', type: 'vocab' },
  { key: 'orto', label: 'Ortografía', icon: '✏️', type: 'orto' },
  { key: 'sopa', label: 'Sopa de letras', icon: '🔤', type: 'sopa' },
  { key: 'final', label: 'Reto final', icon: '🗝️', tasks: ['info_compite', 'inferencia_global', 'lenguaje_figurado', 'hecho_opinion', 'valoracion', 'argumentos', 'aplicacion', 'secuencia', 'tesis', 'contraargumento', 'comparar', 'sentido_final', 'ironia', 'contraste'] },
];

/** Dificultad del desafío k (1..10) */
export function challengeDifficulty(k) {
  return {
    k,
    hints: k <= 4,
    seconds: k <= 3 ? 0 : 60 + (10 - k) * 10,      // sin tiempo al inicio; luego reloj
    soupSize: k <= 3 ? 8 : k <= 7 ? 10 : 12,
    soupWords: k <= 3 ? 4 : k <= 7 ? 5 : 6,
    diagonals: k >= 4, reverse: k >= 8,
    textFrom: Math.min(0.9, (k - 1) / 10),           // usa textos más avanzados a medida que sube k
  };
}

export function buildTrials(content, challengeId, k) {
  const R = rng(challengeId);
  const diff = challengeDifficulty(k);
  const texts = content.texts || [];
  const start = Math.floor(texts.length * diff.textFrom);
  const pool = texts.slice(start).length ? texts.slice(start) : texts;
  const usedQ = new Set();
  const pickQ = (tasks) => {
    for (const t of shuffle(pool, R)) {
      const qs = shuffle((t.questions || []).filter((q) => tasks.includes(q.task) && !usedQ.has(q.id)), R);
      if (qs.length) { usedQ.add(qs[0].id); return { text: t, q: qs[0] }; }
    }
    for (const t of shuffle(texts, R)) { // respaldo: cualquier pregunta del nivel
      const qs = (t.questions || []).filter((q) => !usedQ.has(q.id));
      if (qs.length) { const q = qs[Math.floor(R() * qs.length)]; usedQ.add(q.id); return { text: t, q }; }
    }
    return null;
  };
  return TRIAL_PLAN.map((p) => {
    if (p.type === 'vocab') return { ...p, data: vocabItem(content, R) };
    if (p.type === 'orto') return { ...p, data: orthoItem(content, R) };
    if (p.type === 'sopa') return { ...p, data: soupItem(content, R, diff) };
    const got = pickQ(p.tasks);
    return got ? { ...p, type: 'pregunta', data: got } : { ...p, type: 'vocab', data: vocabItem(content, R) };
  }).map((t) => ({ ...t, diff }));
}

function vocabItem(content, R) {
  const v = content.vocab || [];
  if (v.length < 3) return null;
  const item = v[Math.floor(R() * v.length)];
  const others = shuffle(v.filter((x) => x !== item), R).slice(0, 3).map((x) => x[1]);
  const mode = R() < 0.5 && item[2] ? 'syn' : 'def';
  if (mode === 'syn') {
    const so = shuffle(v.filter((x) => x !== item && x[2]), R).slice(0, 3).map((x) => x[2]);
    const options = shuffle([item[2], ...so], R);
    return { id: 'v-' + item[0], skill: 'vocabulario', task: 'vocabulario_contexto', stem: `¿Qué palabra tiene un significado parecido a «${item[0]}»?`, context: item[3] ? `Ejemplo: ${item[3]}` : '', options, answer: options.indexOf(item[2]), why: `«${item[0]}» significa: ${item[1]}.` };
  }
  const options = shuffle([item[1], ...others], R);
  return { id: 'v-' + item[0], skill: 'vocabulario', task: 'vocabulario_contexto', stem: `¿Qué significa «${item[0]}»?`, context: item[3] ? `Ejemplo: ${item[3]}` : '', options, answer: options.indexOf(item[1]), why: `«${item[0]}»: ${item[1]}${item[2] ? ` (sinónimo: ${item[2]})` : ''}.` };
}

function orthoItem(content, R) {
  const o = content.ortho || [];
  if (!o.length) return null;
  const it = o[Math.floor(R() * o.length)];
  const options = shuffle([it[0], ...it[1]], R);
  return { id: 'o-' + it[0], skill: 'ortografia', task: null, stem: it[3] || '¿Cuál opción está escrita correctamente?', options, answer: options.indexOf(it[0]), why: it[2] };
}

const plain = (w) => w.toUpperCase().replace(/Ñ/g, '@').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/@/g, 'Ñ').replace(/[^A-ZÑ]/g, '');

function soupItem(content, R, diff) {
  const words = shuffle((content.vocab || []).map((v) => plain(v[0])).filter((w) => w.length >= 3 && w.length <= diff.soupSize), R).slice(0, diff.soupWords);
  const N = diff.soupSize;
  const grid = Array.from({ length: N }, () => Array(N).fill(''));
  const dirs = [[0, 1], [1, 0]];
  if (diff.diagonals) dirs.push([1, 1]);
  if (diff.reverse) dirs.push([0, -1], [-1, 0], [-1, -1]);
  const placed = [];
  for (const w of words) {
    let ok = false;
    for (let tries = 0; tries < 200 && !ok; tries++) {
      const [dr, dc] = dirs[Math.floor(R() * dirs.length)];
      const r0 = Math.floor(R() * N), c0 = Math.floor(R() * N);
      const r1 = r0 + dr * (w.length - 1), c1 = c0 + dc * (w.length - 1);
      if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
      let fits = true;
      for (let i = 0; i < w.length; i++) { const ch = grid[r0 + dr * i][c0 + dc * i]; if (ch && ch !== w[i]) { fits = false; break; } }
      if (!fits) continue;
      for (let i = 0; i < w.length; i++) grid[r0 + dr * i][c0 + dc * i] = w[i];
      placed.push({ w, r0, c0, r1, c1 }); ok = true;
    }
  }
  const AB = 'ABCDEFGHIJLMNOPRSTUVZ';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = AB[Math.floor(R() * AB.length)];
  const defs = Object.fromEntries((content.vocab || []).map((v) => [plain(v[0]), v[1]]));
  return { N, grid, words: placed, defs };
}

/** Ejecuta una prueba en el contenedor. Devuelve {ok, skill} */
export async function runTrial(el, trial, { onReact } = {}) {
  const top = `<h3>${trial.icon} ${esc(trial.label)}</h3>`;
  if (!trial.data) { el.innerHTML = top + '<p>Este nivel aún no tiene contenido para esta prueba. ¡Punto de regalo!</p><button class="btn" data-n>Continuar</button>'; await new Promise((r) => ($('[data-n]', el).onclick = r)); return { ok: true, skill: 'vocabulario' }; }
  if (trial.type === 'sopa') return runSoup(el, trial, top, onReact);
  let timer = null; let timedOut = false;
  const q = trial.type === 'pregunta' ? trial.data.q : trial.data;
  let extraTop = top;
  if (trial.type === 'pregunta') {
    const t = trial.data.text;
    extraTop += `<details class="card" style="margin-bottom:10px" ${t.paragraphs.length <= 6 ? 'open' : ''}><summary style="cursor:pointer;font-weight:800">📖 ${esc(t.title)} (toca para ${t.paragraphs.length <= 6 ? 'ocultar' : 'leer'})</summary><div class="text-card" data-wordable="${esc(t.title)}" style="margin-top:10px"><p class="small muted" style="margin:0 0 6px">📒 Toca dos veces una palabra difícil para ver su significado y guardarla.</p>${metaHTML(t)}${textHTML(t)}</div></details>`;
  }
  if (trial.diff.seconds) extraTop += `<div class="pill amarillo" data-clock>⏱️ ${trial.diff.seconds}s</div>`;
  const p = askQuestion(el, q, { hint: trial.diff.hints, onReact, extraTop, text: trial.type === 'pregunta' ? trial.data.text : null });
  if (trial.diff.seconds) {
    let s = trial.diff.seconds;
    timer = setInterval(() => {
      s--; const c = $('[data-clock]', el); if (c) c.textContent = `⏱️ ${s}s`;
      if (s <= 0) { clearInterval(timer); timedOut = true; if (c) c.textContent = '⏱️ ¡Tiempo! Responde igual, pero sin puntos extra.'; }
    }, 1000);
  }
  const res = await p; clearInterval(timer);
  return { ok: res.ok, skill: q.skill, timedOut, tachadosOk: res.tachadosOk };
}

function runSoup(el, trial, top, onReact) {
  return new Promise((resolve) => {
    const { N, grid, words, defs } = trial.data;
    const found = new Set(); let first = null;
    el.innerHTML = `${top}<p class="muted">Encuentra las palabras del vocabulario. Toca la <b>primera</b> y la <b>última</b> letra de cada palabra.</p>
      <div class="ws" style="grid-template-columns:repeat(${N},1fr)">${grid.map((row, r) => row.map((ch, c) => `<span data-r="${r}" data-c="${c}">${ch}</span>`).join('')).join('')}</div>
      <ul class="small" data-list style="columns:2;margin-top:10px">${words.map((w) => `<li data-w="${w.w}"><b>${w.w}</b>: <span class="muted">${esc(defs[w.w] || '')}</span></li>`).join('')}</ul>
      <div class="row"><button class="btn suave peq" data-give>Me rindo</button></div><div class="fb"></div>`;
    const cell = (r, c) => $(`[data-r="${r}"][data-c="${c}"]`, el);
    const finish = (ok) => {
      words.forEach((w) => { if (!found.has(w.w)) mark(w, 'sel'); });
      $('.fb', el).innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><b>${ok ? '¡Encontraste todas! 🎉' : 'Te mostramos las que faltaban.'}</b></div><button class="btn" data-n style="margin-top:8px">Continuar ➜</button>`;
      onReact && onReact(ok ? 'feliz' : 'triste');
      $('[data-n]', el).onclick = () => resolve({ ok, skill: 'vocabulario' });
    };
    const mark = (w, cls) => {
      const dr = Math.sign(w.r1 - w.r0), dc = Math.sign(w.c1 - w.c0);
      for (let i = 0; i < w.w.length; i++) cell(w.r0 + dr * i, w.c0 + dc * i).classList.add(cls);
    };
    $('.ws', el).addEventListener('click', (e) => {
      const s = e.target.closest('span'); if (!s) return;
      const r = +s.dataset.r, c = +s.dataset.c;
      if (!first) { first = [r, c]; s.classList.add('sel'); return; }
      const [r0, c0] = first; first = null;
      $$('.ws span.sel', el).forEach((x) => { if (!x.classList.contains('found')) x.classList.remove('sel'); });
      const w = words.find((w) => !found.has(w.w) && ((w.r0 === r0 && w.c0 === c0 && w.r1 === r && w.c1 === c) || (w.r1 === r0 && w.c1 === c0 && w.r0 === r && w.c0 === c)));
      if (w) {
        found.add(w.w); mark(w, 'found'); $(`[data-w="${w.w}"]`, el).style.textDecoration = 'line-through';
        onReact && onReact('feliz');
        if (found.size === words.length) finish(true);
      }
    });
    $('[data-give]', el).onclick = () => finish(false);
  });
}
