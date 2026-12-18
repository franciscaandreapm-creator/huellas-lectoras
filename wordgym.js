// ============================================================
//  Gimnasio de palabras: 100 juegos de vocabulario y
//  100 juegos de ortografía por nivel, de dificultad creciente.
//  Se arman con el banco de palabras (vocab) y de ortografía
//  (ortho) del nivel; cada juego es siempre el mismo (semilla).
// ============================================================
import { esc, rng, shuffle, $, $$, LETTERS } from './ui.js';
import { askQuestion } from './reader.js';
import { audio } from './audio.js';

export const GYM_GAMES = 100;

export const VOCAB_TYPES = [
  { id: 'definicion', icon: '📖', name: 'Significado' },
  { id: 'sinonimo', icon: '🤝', name: 'Sinónimos' },
  { id: 'contexto', icon: '🧩', name: 'Palabra en contexto' },
  { id: 'antonimo', icon: '🔄', name: 'Antónimos' },
  { id: 'parear', icon: '🔗', name: 'Unir palabra y significado' },
  { id: 'anagrama', icon: '🔀', name: 'Letras desordenadas' },
  { id: 'ahorcado', icon: '🕵️', name: 'Palabra escondida' },
  { id: 'mixto', icon: '🎯', name: 'Reto mixto' },
];
export const ORTHO_TYPES = [
  { id: 'elige', icon: '✅', name: '¿Cuál está bien escrita?' },
  { id: 'letra', icon: '🔤', name: 'Completa la letra' },
  { id: 'dictado', icon: '🔊', name: 'Escucha y escribe' },
  { id: 'detecta', icon: '🔍', name: 'Detecta el error' },
  { id: 'mixto', icon: '🎯', name: 'Reto mixto' },
];

export function gymGameInfo(kind, n) {
  const types = kind === 'vocab' ? VOCAB_TYPES : ORTHO_TYPES;
  const t = types[(n - 1) % types.length];
  const items = 5 + Math.floor((n - 1) / 20);          // 5 → 9 ítems
  const seconds = n > 50 ? Math.max(12, 30 - Math.floor((n - 50) / 5)) : 0;
  return { ...t, n, items, seconds, tier: n <= 33 ? 1 : n <= 66 ? 2 : 3 };
}

const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function bankSlice(bank, tier) {
  // las primeras palabras del banco son las más fáciles
  if (bank.length < 9) return bank;
  const third = Math.ceil(bank.length / 3);
  return tier === 1 ? bank.slice(0, third * 2) : tier === 2 ? bank.slice(third / 2) : bank.slice(third);
}

// ---------------- contexto ----------------
// Busca la palabra (o una forma conjugada o en plural) dentro de la oración.
function findWord(sentence, w) {
  if (!sentence || !w) return null;
  const base = w.replace(/\s*\(.*\)\s*/, '').trim();
  const stem = norm(base).slice(0, Math.max(3, Math.min(base.length - 2, 6)));
  const words = [...sentence.matchAll(/[\p{L}]+/gu)];
  const m = words.find((x) => norm(x[0]) === norm(base)) || words.find((x) => norm(x[0]).startsWith(stem));
  return m ? { i: m.index, len: m[0].length, text: m[0] } : null;
}
/** Oración con la palabra destacada: «…». */
export function ctxMark(sentence, w) {
  const m = findWord(sentence, w); if (!m) return sentence || '';
  return sentence.slice(0, m.i) + '«' + m.text + '»' + sentence.slice(m.i + m.len);
}
/** Oración con un espacio en blanco donde va la palabra. */
export function ctxBlank(sentence, w) {
  const m = findWord(sentence, w); if (!m) return '';
  return sentence.slice(0, m.i) + '_____' + sentence.slice(m.i + m.len);
}

// ---------------- construcción de ítems ----------------
export function vocabQ(type, it, bank, R) {
  const [w, def, syn, ex, ant] = it;
  const others = shuffle(bank.filter((x) => x !== it), R);
  const mk = (stem, correct, pool, why, context) => {
    const wrong = [...new Set(pool.filter((p) => p && p !== correct))].slice(0, 3);
    const options = shuffle([correct, ...wrong], R);
    return { id: `g-${type}-${w}`, skill: 'vocabulario', task: 'vocabulario_contexto', stem, context, options, answer: options.indexOf(correct), why };
  };
  const enCtx = ex ? `📝 Lee la oración: ${ctxMark(ex, w)}` : '';
  if (type === 'sinonimo' && syn) return mk(`En esta oración, ¿qué palabra significa casi lo mismo que «${w}»?`, syn, others.map((x) => x[2]), `«${w}» y «${syn}» son sinónimos: ${def} Prueba a reemplazarla en la oración: tiene sentido.`, enCtx);
  if (type === 'antonimo' && ant) return mk(`En esta oración, ¿qué palabra significa lo CONTRARIO de «${w}»?`, ant, [syn, ...others.map((x) => x[4] || x[2])], `«${ant}» es antónimo de «${w}» (${def.toLowerCase()}).`, enCtx);
  if (type === 'contexto' && ex) {
    const blank = ctxBlank(ex, w);
    if (blank) return mk('¿Qué palabra completa mejor la oración?', w, others.map((x) => x[0]), `La oración original es: «${ex}»`, `📝 ${blank}`);
  }
  return mk(`En esta oración, ¿qué significa «${w}»?`, def, others.map((x) => x[1]), `«${w}»: ${def}${syn ? ` (sinónimo: ${syn})` : ''}.`, enCtx);
}

export function orthoQ(type, it, R) {
  const [ok, bad, rule, stem, ctx] = it;
  const options = shuffle([ok, ...bad], R);
  const blank = ctx ? ctxBlank(ctx, ok) : '';
  const context = blank ? `📝 En la oración: ${blank}` : (ctx ? `📝 ${ctx}` : '');
  // Si el enunciado tiene un espacio para completar (___), la respuesta depende
  // del contexto (hay/ahí, tuvo/tubo…): siempre se muestra con su oración.
  if (stem && stem.includes('___')) type = 'elige';
  if (type === 'detecta' && ok.includes(' ')) {
    return { id: 'g-det-' + ok, skill: 'ortografia', stem: '¿Cuál oración NO tiene errores?', options, answer: options.indexOf(ok), why: rule, context };
  }
  if (type === 'letra' && !ok.includes(' ')) {
    const b = bad.find((x) => x.length === ok.length && !x.includes(' ')) || bad[0];
    let i = 0; while (i < ok.length && ok[i] === b[i]) i++;
    let j = ok.length - 1, k = b.length - 1; while (j > i && k > i && ok[j] === b[k]) { j--; k--; }
    const right = ok.slice(i, j + 1), wrong = b.slice(i, k + 1);
    if (right && right.length <= 3 && wrong !== right) {
      const masked = ok.slice(0, i) + '_'.repeat(Math.max(1, right.length)) + ok.slice(j + 1);
      const opts = shuffle([right, wrong || '(nada)', ...bad.slice(1).map(() => null)].filter(Boolean), R);
      return { id: 'g-let-' + ok, skill: 'ortografia', stem: `Completa: ${masked}`, options: opts, answer: opts.indexOf(right), why: `Se escribe «${ok}». ${rule}${ctx ? ` Ejemplo: ${ctx}` : ''}`, context: blank ? `📝 En la oración: ${blank.replace('_____', masked)}` : context };
    }
  }
  const st = blank && !(stem || '').includes('___') ? '¿Qué palabra completa bien la oración?' : (stem || '¿Cuál opción está escrita correctamente?');
  return { id: 'g-eli-' + ok, skill: 'ortografia', stem: st, options, answer: options.indexOf(ok), why: rule + (ctx ? ` Ejemplo: ${ctx}` : ''), context: (stem || '').includes('___') ? '' : context };
}

export function buildGym(content, levelId, kind, n) {
  const info = gymGameInfo(kind, n);
  const R = rng(`${levelId}-${kind}-${n}`);
  if (kind === 'vocab') {
    let bank = bankSlice(content.vocab || [], info.tier);
    if (info.id === 'antonimo' && bank.filter((x) => x[4]).length >= 4) bank = bank.filter((x) => x[4]);
    if (info.id === 'antonimo' && bank.filter((x) => x[4]).length < 4 && (content.vocab || []).filter((x) => x[4]).length >= 4) bank = content.vocab.filter((x) => x[4]);
    if (info.id === 'sinonimo') bank = bank.filter((x) => x[2]);
    const picks = shuffle(bank, R).slice(0, info.items);
    if (info.id === 'parear' || info.id === 'anagrama' || info.id === 'ahorcado') return { info, special: info.id, picks, bank };
    const subtypes = ['definicion', 'sinonimo', 'contexto', 'antonimo'];
    const items = picks.map((it, i) => vocabQ(info.id === 'mixto' ? subtypes[i % 4] : info.id, it, content.vocab || [], R));
    return { info, items };
  }
  const bank = bankSlice(content.ortho || [], info.tier);
  const picks = shuffle(bank, R).slice(0, info.items);
  if (info.id === 'dictado') {
    // Se excluyen las de mayúsculas (Chile/chile): al dictado no se distinguen.
    const words = picks.filter((p) => !p[0].includes(' ') && p[0].length > 2 && !p[1].some((b) => b.toLowerCase() === p[0].toLowerCase()) && !(p[3] || '').includes('___'));
    if (words.length && 'speechSynthesis' in window) return { info, special: 'dictado', picks: words };
  }
  const subtypes = ['elige', 'letra', 'detecta'];
  return { info, items: picks.map((it, i) => orthoQ(info.id === 'mixto' || info.id === 'dictado' ? subtypes[i % 3] : info.id, it, R)) };
}

// ---------------- juegos especiales ----------------
function speak(text) {
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'es-CL'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { }
}

async function playSpecial(el, g, onReact) {
  const res = [];
  if (g.special === 'parear') {
    const items = g.picks.slice(0, Math.min(6, g.picks.length));
    const defs = shuffle(items.map((x) => x[1]), rng(g.info.n + 'p'));
    let sel = null; const done = new Set(); let errors = 0;
    return new Promise((resolve) => {
      const draw = () => {
        el.innerHTML = `<h3>🔗 Une cada palabra con su significado</h3><p class="small muted">Toca una palabra (lee cómo se usa en la oración) y luego su significado.</p>
          <div class="grid" style="grid-template-columns:1fr 1.6fr"><div class="stack">${items.map((x, i) => `<button class="btn ${done.has(i) ? 'verde' : sel === i ? 'azul' : 'suave'}" data-w="${i}" ${done.has(i) ? 'disabled' : ''}>${esc(x[0])}${x[3] ? `<br><span class="small" style="font-weight:400">${esc(ctxMark(x[3], x[0]))}</span>` : ''}</button>`).join('')}</div>
          <div class="stack">${defs.map((d, j) => `<button class="opt" style="display:block;width:100%;text-align:left" data-d="${j}" ${[...done].some((i) => items[i][1] === d) ? 'disabled style="opacity:.5"' : ''}>${esc(d)}</button>`).join('')}</div></div><p class="small">Errores: ${errors}</p>`;
        $$('[data-w]', el).forEach((b) => (b.onclick = () => { sel = +b.dataset.w; draw(); }));
        $$('[data-d]', el).forEach((b) => (b.onclick = () => {
          if (sel === null) return;
          if (items[sel][1] === defs[+b.dataset.d]) { done.add(sel); res.push({ ok: true }); audio.sfx('ok'); onReact('feliz'); } else { errors++; res.push({ ok: false }); audio.sfx('bad'); onReact('triste'); }
          sel = null;
          if (done.size === items.length) { const ok = items.length; resolve({ correct: Math.max(0, ok - errors), total: ok }); } else draw();
        }));
      };
      draw();
    });
  }
  // anagrama, ahorcado y dictado: escribir la palabra
  const items = g.picks.slice(0, g.info.items);
  let correct = 0;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const word = it[0];
    const ok = await new Promise((resolve) => {
      let lives = 5; const guessed = new Set();
      const head = `<div class="q-top"><b>${i + 1} de ${items.length}</b><div class="q-progress"><i style="width:${(i / items.length) * 100}%"></i></div></div>`;
      if (g.special === 'ahorcado') {
        const target = norm(word);
        const draw = () => {
          const shown = [...word].map((ch, k) => (guessed.has(target[k]) || !/[a-zñ]/i.test(target[k]) ? ch : '_')).join(' ');
          const win = [...target].every((c) => guessed.has(c) || !/[a-zñ]/.test(c));
          el.innerHTML = `${head}<h3>🕵️ Descubre la palabra escondida</h3><p><b>Pista:</b> ${esc(it[1])}</p>${it[3] && ctxBlank(it[3], word) ? `<p class="box-info">📝 ${esc(ctxBlank(it[3], word))}</p>` : ''}<p style="font-size:1.8rem;letter-spacing:4px;font-weight:900">${esc(shown)}</p><p>Vidas: ${'❤️'.repeat(lives)}${'🤍'.repeat(5 - lives)}</p>
            <div class="row">${'abcdefghijklmnñopqrstuvwxyz'.split('').map((c) => `<button class="icon-btn" data-c="${c}" ${guessed.has(c) ? 'disabled style="opacity:.4"' : ''}>${c}</button>`).join('')}</div><div class="fb"></div>`;
          if (win || lives <= 0) {
            onReact(win ? 'celebra' : 'triste'); audio.sfx(win ? 'ok' : 'bad');
            $('.fb', el).innerHTML = `<div class="feedback ${win ? 'ok' : 'bad'}"><b>${win ? '¡La descubriste!' : 'La palabra era:'}</b> ${esc(word)}</div><button class="btn" data-n style="margin-top:8px">Continuar ➜</button>`;
            $$('[data-c]', el).forEach((b) => (b.disabled = true)); $('[data-n]', el).onclick = () => resolve(win); return;
          }
          $$('[data-c]', el).forEach((b) => (b.onclick = () => { const c = b.dataset.c; guessed.add(c); if (!target.includes(c)) lives--; draw(); }));
        };
        draw(); return;
      }
      const R = rng(word + g.info.n);
      let scr = word; for (let t = 0; t < 6 && scr === word; t++) scr = shuffle([...word], R).join('');
      el.innerHTML = `${head}<h3>${g.special === 'dictado' ? '🔊 Escucha y escribe la palabra' : '🔀 Ordena las letras'}</h3>
        ${g.special === 'dictado' ? `<p><button class="btn azul" data-say>🔊 Escuchar</button> <span class="small muted">Cuida tildes y letras difíciles.</span></p>${it[4] && ctxBlank(it[4], word) ? `<p class="box-info">📝 ${esc(ctxBlank(it[4], word))}</p>` : ''}` : `<p style="font-size:2rem;letter-spacing:6px;font-weight:900">${esc(scr.toUpperCase())}</p><p><b>Pista:</b> ${esc(it[1])}</p>${it[3] && ctxBlank(it[3], word) ? `<p class="box-info">📝 ${esc(ctxBlank(it[3], word))}</p>` : ''}`}
        <input data-in autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe aquí" style="max-width:320px"><div class="row" style="margin-top:8px"><button class="btn verde" data-ok>Comprobar</button></div><div class="fb"></div>`;
      if (g.special === 'dictado') { const say = it[4] ? `${word}. Como en: ${it[4]}` : word; speak(say); $('[data-say]', el).onclick = () => speak(say); }
      const input = $('[data-in]', el); input.focus();
      const check = () => {
        const v = input.value.trim();
        const good = g.special === 'dictado' ? v === word || v.toLowerCase() === word.toLowerCase() && word === word.toLowerCase() : norm(v) === norm(word);
        onReact(good ? 'feliz' : 'triste'); audio.sfx(good ? 'ok' : 'bad');
        $('.fb', el).innerHTML = `<div class="feedback ${good ? 'ok' : 'bad'}"><b>${good ? '¡Correcto!' : 'Se escribe así:'}</b> ${esc(word)}${g.special === 'dictado' && it[2] ? `<div class="small">${esc(it[2])}</div>` : ''}</div><button class="btn" data-n style="margin-top:8px">Continuar ➜</button>`;
        $('[data-ok]', el).remove(); input.disabled = true; $('[data-n]', el).onclick = () => resolve(good);
      };
      $('[data-ok]', el).onclick = check; input.onkeydown = (e) => { if (e.key === 'Enter') check(); };
    });
    if (ok) correct++;
    res.push({ ok });
  }
  return { correct, total: items.length };
}

/** Juega un juego del gimnasio. Devuelve {correct,total} */
export async function playGym(el, g, { onReact }) {
  if (!g.items && !g.special) return { correct: 0, total: 0 };
  if (g.special) return playSpecial(el, g, onReact);
  let correct = 0;
  for (let i = 0; i < g.items.length; i++) {
    let timer; let s = g.info.seconds;
    const extraTop = `<h3>${g.info.icon} ${esc(g.info.name)}</h3>${s ? `<span class="pill amarillo" data-clock>⏱️ ${s}s</span>` : ''}`;
    const p = askQuestion(el, g.items[i], { index: i, total: g.items.length, hint: g.info.tier === 1, onReact, extraTop });
    if (s) timer = setInterval(() => { s--; const c = $('[data-clock]', el); if (c) c.textContent = s > 0 ? `⏱️ ${s}s` : '⏱️ ¡Tiempo! Responde igual.'; if (s <= 0) clearInterval(timer); }, 1000);
    const r = await p; clearInterval(timer);
    audio.sfx(r.ok ? 'ok' : 'bad');
    if (r.ok && (!g.info.seconds || s > 0)) correct++;
  }
  return { correct, total: g.items.length };
}
