#!/usr/bin/env node
// ============================================================
//  Convierte los textos escritos en formato simple (content-src/*.txt)
//  a los archivos JSON que usa el juego (content/level-XX.json).
//
//  Uso:  node tools/txt-a-json.mjs            (convierte todos)
//  También incluye los lotes creados por el generador en content-src/generado/.
//        node tools/txt-a-json.mjs 02         (solo el nivel 02)
//
//  Formato (una línea por instrucción):
//   @nivel L02
//   @texto 1 | Título | Tipo de texto | género | continuo/discontinuo/mixto
//   P: párrafo
//   V: verso uno / verso dos / verso tres        (una estrofa)
//   H: subtítulo (no se numera)
//   IMG: 🐶 | descripción de la imagen
//   CAJAS: título | 🔹~Subtítulo~texto || 🔹~Subtítulo~texto
//   TABLA: título | col1;col2;col3 | a;b;c || d;e;f | fuente(opcional)
//   GLOS: palabra = significado
//   ?: L|I|E | tarea | párrafo(o vacío) | enunciado de la pregunta
//   + alternativa correcta
//   - alternativa incorrecta :: por qué es incorrecta
//   = explicación de la respuesta correcta
//   @vocab   (luego líneas: palabra | definición | sinónimo | ejemplo | antónimo)
//   @orto    (luego líneas: correcta | error1 ; error2 | regla | enunciado)
//  Las alternativas se ordenan al azar (siempre igual) al convertir.
// ============================================================
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'content-src');
const OUT = path.join(ROOT, 'content');
const SK = { L: 'localizar', I: 'interpretar', E: 'evaluar', V: 'vocabulario', O: 'ortografia' };

function seeded(str) { let s = 0; for (const c of str) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; }

export function parse(txt, file = '') {
  const lines = txt.split(/\r?\n/);
  let level = null, mode = null, t = null, q = null;
  const out = { level: null, texts: [], vocab: [], ortho: [] };
  const err = (i, m) => { throw new Error(`${file}:${i + 1}: ${m}`); };
  const closeQ = (i) => {
    if (!q) return;
    if (!q._opts.some((o) => o.ok)) err(i, `la pregunta «${q.stem}» no tiene alternativa correcta (+)`);
    const R = seeded(q.id);
    const order = q._opts.map((o, k) => ({ o, r: R(), k })).sort((a, b) => a.r - b.r).map((x) => x.o);
    q.options = order.map((o) => o.text);
    q.answer = order.findIndex((o) => o.ok);
    q.distractors = order.map((o) => (o.ok ? '' : o.why || ''));
    delete q._opts; q = null;
  };
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    if (line.startsWith('@nivel')) { level = line.split(/\s+/)[1]; out.level = level; return; }
    if (line.startsWith('@vocab')) { closeQ(i); mode = 'vocab'; return; }
    if (line.startsWith('@orto')) { closeQ(i); mode = 'orto'; return; }
    if (line.startsWith('@texto')) {
      closeQ(i); mode = 'texto';
      const [n, title, type, genre, format, author] = line.replace('@texto', '').split('|').map((s) => s.trim());
      t = { id: `${level}-T${String(+n).padStart(3, '0')}`, n: +n, title, type, genre: genre || '', format: format || 'continuo', author: author || 'Texto original · Huellas Lectoras', paragraphs: [], glossary: [], questions: [] };
      out.texts.push(t); return;
    }
    if (mode === 'vocab') { const [w, d, s, e, a] = line.split('|').map((x) => x.trim()); out.vocab.push([w, d, s || '', e || '', a || '']); return; }
    if (mode === 'orto') { const [c, bad, rule, stem] = line.split('|').map((x) => x.trim()); out.ortho.push([c, bad.split(';').map((x) => x.trim()), rule, stem || '¿Cuál opción está escrita correctamente?']); return; }
    if (!t) err(i, 'línea fuera de un @texto');
    const tag = line.match(/^(P|V|H|IMG|CAJAS|TABLA|GLOS|\?):\s*/);
    if (tag) {
      const body = line.slice(tag[0].length);
      if (tag[1] !== '?' ) closeQ(i);
      switch (tag[1]) {
        case 'P': t.paragraphs.push(body); break;
        case 'V': t.paragraphs.push({ type: 'verse', text: body.split(' / ').join('\n') }); break;
        case 'H': t.paragraphs.push({ type: 'heading', text: body }); break;
        case 'IMG': { const [emoji, caption] = body.split('|').map((s) => s.trim()); t.paragraphs.push({ type: 'image', emoji, caption }); break; }
        case 'CAJAS': { const [caption, rest] = body.split(/\|(.*)/s).map((s) => s && s.trim()); t.paragraphs.push({ type: 'boxes', caption, items: rest.split('||').map((b) => { const [icon, title, text] = b.split('~').map((s) => s.trim()); return { icon, title, text }; }) }); break; }
        case 'TABLA': { const parts = body.split('|').map((s) => s.trim()); const [caption, headers, ...rest] = parts; const rowsStr = rest.join('|'); const [rowsPart, source] = rowsStr.split(/\|\s*fuente:/i); t.paragraphs.push({ type: 'table', caption, headers: headers.split(';').map((s) => s.trim()), rows: rowsPart.split('||').map((r) => r.split(';').map((s) => s.trim())), source: source ? 'Fuente: ' + source.trim() : '' }); break; }
        case 'GLOS': { const [w, d] = body.split('=').map((s) => s.trim()); t.glossary.push([w, d]); break; }
        case '?': {
          closeQ(i);
          const [s, task, para, ...stem] = body.split('|').map((x) => x.trim());
          if (!SK[s]) err(i, `habilidad desconocida «${s}» (usa L, I o E)`);
          q = { id: `${t.id}-Q${t.questions.length + 1}`, skill: SK[s], task, para: para ? (isNaN(+para) ? para : +para) : undefined, stem: stem.join(' | '), _opts: [], why: '' };
          t.questions.push(q); break;
        }
      }
      return;
    }
    if (q && (line.startsWith('+') || line.startsWith('-'))) {
      const [text, why] = line.slice(1).split('::').map((s) => s.trim());
      q._opts.push({ text, why, ok: line.startsWith('+') }); return;
    }
    if (q && line.startsWith('=')) { q.why = line.slice(1).trim(); return; }
    err(i, `no entiendo esta línea: «${line.slice(0, 60)}»`);
  });
  closeQ(lines.length);
  return out;
}

/** Une varios resultados de parse() (texto escrito a mano + lotes generados). */
export function mergeParsed(list) {
  const out = { level: null, texts: [], vocab: [], ortho: [] };
  const seenT = new Set(), seenV = new Set(), seenO = new Set();
  for (const d of list) {
    out.level = out.level || d.level;
    for (const t of d.texts) if (!seenT.has(t.id)) { seenT.add(t.id); out.texts.push(t); }
    for (const v of d.vocab) { const k = v[0].toLowerCase(); if (!seenV.has(k)) { seenV.add(k); out.vocab.push(v); } }
    for (const o of d.ortho) { const k = o[0] + '|' + o[3]; if (!seenO.has(k)) { seenO.add(k); out.ortho.push(o); } }
  }
  out.texts.sort((a, b) => a.n - b.n);
  return out;
}

/** Convierte un nivel: content-src/level-NN.txt + content-src/generado/level-NN-*.txt */
export function convertLevel(nn) {
  const main = path.join(SRC, `level-${nn}.txt`);
  const genDir = path.join(SRC, 'generado');
  const files = [];
  if (fs.existsSync(main)) files.push(main);
  if (fs.existsSync(genDir)) files.push(...fs.readdirSync(genDir).filter((f) => f.startsWith(`level-${nn}-`) && f.endsWith('.txt')).sort().map((f) => path.join(genDir, f)));
  if (!files.length) return null;
  const data = mergeParsed(files.map((f) => parse(fs.readFileSync(f, 'utf8'), path.relative(ROOT, f))));
  const outFile = path.join(OUT, `level-${nn}.json`);
  // se conservan textos que existan solo en el JSON (por ejemplo, escritos a mano allí)
  let prev = { texts: [] };
  try { prev = JSON.parse(fs.readFileSync(outFile, 'utf8')); } catch { }
  const ids = new Set(data.texts.map((t) => t.id));
  data.texts = [...data.texts, ...(prev.texts || []).filter((t) => !ids.has(t.id))].sort((a, b) => a.n - b.n);
  if (!data.vocab.length) data.vocab = prev.vocab || [];
  if (!data.ortho.length) data.ortho = prev.ortho || [];
  fs.writeFileSync(outFile, JSON.stringify(data, null, 1));
  return { file: path.basename(outFile), data, sources: files.length };
}

if (process.argv[1] && process.argv[1].endsWith('txt-a-json.mjs')) {
  const only = process.argv[2];
  const nns = [...new Set(fs.readdirSync(SRC).filter((f) => /^level-\d\d\.txt$/.test(f)).map((f) => f.slice(6, 8)))]
    .filter((nn) => !only || nn === only.padStart(2, '0'));
  for (const nn of nns) {
    const r = convertLevel(nn);
    if (!r) continue;
    const d = r.data;
    console.log(`✔ level-${nn} (${r.sources} archivo/s) → ${r.file}: ${d.texts.length} textos, ${d.texts.reduce((a, t) => a + t.questions.length, 0)} preguntas, ${d.vocab.length} palabras, ${d.ortho.length} ortografía`);
  }
}
