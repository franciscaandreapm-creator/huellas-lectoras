// ============================================================
//  Evaluaciones: 20 por nivel, de dificultad creciente.
//  Cada evaluación mezcla comprensión lectora (textos del nivel),
//  vocabulario en contexto, ortografía en contexto y conceptos
//  de Lengua (glosario del Rincón del saber). Siempre es la misma
//  para un nivel y número (semilla), así docentes y estudiantes
//  ven exactamente las mismas preguntas.
// ============================================================
import { rng, shuffle } from './ui.js';
import { vocabQ, orthoQ } from './wordgym.js';
import { SABER } from './saber.js';
import { levelById, levelIndex } from './progression.js';

export const EVALS = 20;
export const PASS = 0.6; // 60 % de exigencia para desbloquear la siguiente

/** Parámetros de dificultad de la evaluación n (1 a 20) en un nivel. */
export function evalSpec(levelId, n) {
  const li = levelIndex(levelId); const L = levelById(levelId);
  const t = (n - 1) / (EVALS - 1);
  const small = li <= 2; // 1° a 3° básico
  const twoTexts = !small && n > 10;
  return {
    n, t, twoTexts,
    opts: L.opts || 4,
    // proporción de preguntas de texto: al inicio localizar; al final reflexionar
    want: n <= 5 ? ['L', 'I'] : n <= 10 ? ['L', 'I', 'E'] : n <= 15 ? ['I', 'E', 'L'] : ['E', 'I', 'L'],
    textQs: Math.round((small ? 3 : 4) + t * (small ? 3 : li >= 8 ? 10 : 7)),
    vocab: 1 + Math.floor(n / 7),
    ortho: 1 + Math.floor(n / 10),
    concepts: n < 4 ? 0 : li <= 2 ? (n >= 12 ? 1 : 0) : 1 + Math.floor(n / 11),
    hints: n <= 5,
    seconds: n <= 10 ? 0 : Math.round((small ? 95 : 85) - (n - 11) * 4),
    label: n <= 5 ? 'Inicial' : n <= 10 ? 'Intermedia' : n <= 15 ? 'Avanzada' : 'Experta',
  };
}

const SKL = { localizar: 'L', interpretar: 'I', reflexionar: 'E' };
const skillLetter = (q) => SKL[q.skill] || (q.skill || 'I')[0].toUpperCase();

/** Deja `k` alternativas, siempre con la correcta. */
function trim(q, k, R) {
  if (!q || !q.options || q.options.length <= k) return q;
  const correct = q.options[q.answer];
  const wrong = shuffle(q.options.filter((_, i) => i !== q.answer), R).slice(0, k - 1);
  const options = shuffle([correct, ...wrong], R);
  return { ...q, options, answer: options.indexOf(correct), distractors: undefined };
}

function conceptPool(levelId) {
  const li = levelIndex(levelId);
  const out = [];
  for (const cat of SABER) for (const g of cat.groups || []) for (const it of g.items || []) {
    const [term, expl, ex, lv] = it;
    if (!term || !expl) continue;
    if (li <= 5 && lv === 'M') continue; // hasta 6° básico: solo fichas básicas
    out.push({ term, expl, ex, cat: cat.name, group: g.title });
  }
  return out;
}
const maskTerm = (s, term) => { let r = String(s); for (const w of term.replace(/\(.*\)/, '').split(/\s+/).filter((x) => x.length > 3)) r = r.replace(new RegExp(w.normalize('NFC'), 'gi'), '____'); return r; };

function conceptQ(c, pool, k, useExample, R) {
  const same = pool.filter((x) => x.term !== c.term && x.group === c.group);
  const near = pool.filter((x) => x.term !== c.term && x.cat === c.cat && x.group !== c.group);
  const wrong = [...shuffle(same, R), ...shuffle(near, R)].map((x) => x.term).filter((v, i, a) => a.indexOf(v) === i).slice(0, k - 1);
  if (wrong.length < k - 1) return null;
  const options = shuffle([c.term, ...wrong], R);
  const ex = useExample && c.ex && c.ex.length < 220;
  return {
    id: `c-${c.term}`, skill: 'interpretar', task: 'definicion', kind: 'concepto',
    stem: ex ? '¿Qué concepto de Lengua se reconoce en este ejemplo?' : '¿Qué concepto de Lengua corresponde a esta explicación?',
    context: ex ? `📝 ${c.ex}` : `📘 ${maskTerm(c.expl, c.term)}`,
    options, answer: options.indexOf(c.term),
    why: `${c.term}: ${c.expl}${c.ex ? ` Ejemplo: ${c.ex}` : ''} (Contenidos › ${c.cat}).`,
  };
}

/** Arma la evaluación n del nivel. Devuelve { spec, texts, items }. */
export function buildEval(content, levelId, n) {
  const spec = evalSpec(levelId, n);
  const R = rng(`${levelId}-EVAL-${n}`);
  const all = content.texts || [];
  if (!all.length) return { spec, texts: [], items: [] };
  const k = ((n - 1) % 10) % all.length; // los textos 1 a 10 ya vienen ordenados por dificultad
  const texts = spec.twoTexts ? [all[Math.max(0, k - 1) === k ? (k + 1) % all.length : k - 1], all[k]] : [all[k]];
  const items = [];
  const per = spec.twoTexts ? [Math.floor(spec.textQs / 2), Math.ceil(spec.textQs / 2)] : [spec.textQs];
  texts.forEach((t, ti) => {
    const qs = t.questions || [];
    const ranked = [];
    for (const letter of spec.want) ranked.push(...shuffle(qs.filter((q) => skillLetter(q) === letter), R));
    const picked = ranked.slice(0, per[ti]);
    // en el orden del texto, para que se lea de corrido
    picked.sort((a, b) => qs.indexOf(a) - qs.indexOf(b));
    for (const q of picked) items.push({ type: 'texto', textIdx: ti, q: trim(q, spec.opts, R) });
  });
  const vocab = content.vocab || [];
  if (vocab.length >= 4) {
    const third = Math.ceil(vocab.length / 3);
    const bank = n <= 7 ? vocab.slice(0, third * 2) : n <= 14 ? vocab : vocab.slice(third);
    const kinds = n <= 7 ? ['definicion', 'contexto'] : ['contexto', 'sinonimo', 'antonimo', 'definicion'];
    shuffle(bank, R).slice(0, spec.vocab).forEach((it, i) => {
      let kind = kinds[i % kinds.length];
      // el contexto debe ser una oración de verdad (5 palabras o más)
      if (kind === 'contexto' && String(it[3] || '').split(/\s+/).length < 5) kind = 'definicion';
      if (kind === 'antonimo' && !it[4]) kind = it[2] ? 'sinonimo' : 'definicion';
      items.push({ type: 'vocab', q: trim(vocabQ(kind, it, vocab, R), spec.opts, R) });
    });
  }
  const ortho = content.ortho || [];
  if (ortho.length) {
    const kinds = n <= 10 ? ['elige'] : ['detecta', 'elige'];
    shuffle(ortho, R).slice(0, spec.ortho).forEach((it, i) => items.push({ type: 'orto', q: trim(orthoQ(kinds[i % kinds.length], it, R), spec.opts, R) }));
  }
  if (spec.concepts) {
    const pool = conceptPool(levelId);
    for (const c of shuffle(pool, R)) {
      if (items.filter((x) => x.type === 'concepto').length >= spec.concepts) break;
      const q = conceptQ(c, pool, spec.opts, n >= 12 && R() < 0.5, R);
      if (q) items.push({ type: 'concepto', q });
    }
  }
  return { spec, texts, items };
}

/** Nota chilena de 1,0 a 7,0 con 60 % de exigencia. */
export function notaChilena(ok, total) {
  if (!total) return 1;
  const p = ok / total;
  const nota = p < PASS ? 1 + 3 * (p / PASS) : 4 + 3 * ((p - PASS) / (1 - PASS));
  return Math.round(nota * 10) / 10;
}
