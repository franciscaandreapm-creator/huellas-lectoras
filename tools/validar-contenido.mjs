#!/usr/bin/env node
// ============================================================
//  Revisa que los archivos content/level-XX.json estén bien armados.
//  Uso:  node tools/validar-contenido.mjs        (todos los niveles)
//        node tools/validar-contenido.mjs 05     (solo el nivel 05)
//  Muestra errores (❌, hay que corregir) y avisos (⚠️, conviene revisar).
// ============================================================
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIR = path.join(ROOT, 'content');
const SKILLS = ['localizar', 'interpretar', 'evaluar', 'vocabulario', 'ortografia'];
const OPTS = (lv) => (['L01', 'L02'].includes(lv) ? 3 : 4);

export function validateLevel(d, lv) {
  const errs = [], warns = [];
  if (!d || !Array.isArray(d.texts)) return { errs: ['No tiene la lista "texts"'], warns };
  const ids = new Set();
  d.texts.forEach((t, ti) => {
    const where = `${lv} texto ${t.n ?? ti + 1} «${t.title || '¿sin título?'}»`;
    if (!t.id || ids.has(t.id)) errs.push(`${where}: id vacío o repetido`);
    ids.add(t.id);
    for (const k of ['title', 'type', 'genre', 'format']) if (!t[k]) errs.push(`${where}: falta "${k}"`);
    if (!Array.isArray(t.paragraphs) || !t.paragraphs.length) errs.push(`${where}: no tiene párrafos`);
    const numbered = (t.paragraphs || []).filter((p) => typeof p === 'string' || p.type !== 'heading').length;
    if (!Array.isArray(t.questions) || !t.questions.length) errs.push(`${where}: no tiene preguntas`);
    (t.questions || []).forEach((q, qi) => {
      const w = `${where} pregunta ${qi + 1}`;
      if (!q.stem) errs.push(`${w}: falta el enunciado`);
      if (!SKILLS.includes(q.skill)) errs.push(`${w}: habilidad desconocida "${q.skill}"`);
      if (!Array.isArray(q.options) || q.options.length < 3) errs.push(`${w}: necesita al menos 3 alternativas`);
      else {
        if (q.options.length !== OPTS(lv)) warns.push(`${w}: tiene ${q.options.length} alternativas (se esperan ${OPTS(lv)})`);
        if (!(q.answer >= 0 && q.answer < q.options.length)) errs.push(`${w}: la respuesta correcta no existe`);
        const norm = q.options.map((o) => String(o).trim().toLowerCase());
        if (new Set(norm).size !== norm.length) errs.push(`${w}: hay alternativas repetidas`);
        if (q.distractors && q.distractors.length !== q.options.length) warns.push(`${w}: explicaciones de distractores incompletas`);
        (q.distractors || []).forEach((x, i) => { if (i !== q.answer && !x) warns.push(`${w}: falta explicar por qué la alternativa ${i + 1} es incorrecta`); });
      }
      if (q.para && (q.para < 1 || q.para > numbered)) errs.push(`${w}: el párrafo ${q.para} no existe (hay ${numbered})`);
      if (!q.why) warns.push(`${w}: falta la explicación de la respuesta`);
    });
  });
  (d.vocab || []).forEach((v, i) => {
    if (!Array.isArray(v) || !v[0] || !v[1]) errs.push(`${lv} vocabulario ${i + 1}: falta palabra o definición`);
  });
  (d.ortho || []).forEach((o, i) => {
    if (!Array.isArray(o) || !o[0] || !Array.isArray(o[1]) || !o[1].length) errs.push(`${lv} ortografía ${i + 1}: falta la forma correcta o los errores`);
    else if (o[1].some((e) => e.trim() === o[0].trim())) errs.push(`${lv} ortografía ${i + 1}: un error es igual a la forma correcta`);
  });
  if ((d.vocab || []).length < 12) warns.push(`${lv}: el banco de vocabulario es pequeño (${(d.vocab || []).length}); se recomiendan 30 o más`);
  if ((d.ortho || []).length < 8) warns.push(`${lv}: el banco de ortografía es pequeño (${(d.ortho || []).length}); se recomiendan 20 o más`);
  return { errs, warns };
}

if (process.argv[1] && process.argv[1].endsWith('validar-contenido.mjs')) {
  const only = process.argv[2];
  const files = fs.readdirSync(DIR).filter((f) => /^level-\d\d\.json$/.test(f) && (!only || f === `level-${only.padStart(2, '0')}.json`));
  let total = 0, totalQ = 0, bad = 0;
  for (const f of files) {
    const lv = 'L' + f.slice(6, 8);
    let d;
    try { d = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { console.log(`❌ ${f}: no es un JSON válido (${e.message})`); bad++; continue; }
    const { errs, warns } = validateLevel(d, lv);
    const nq = d.texts.reduce((a, t) => a + (t.questions || []).length, 0);
    total += d.texts.length; totalQ += nq;
    console.log(`${errs.length ? '❌' : '✅'} ${lv}: ${d.texts.length} textos, ${nq} preguntas, ${(d.vocab || []).length} vocab, ${(d.ortho || []).length} ortografía`);
    errs.forEach((e) => console.log('   ❌ ' + e));
    warns.slice(0, 5).forEach((e) => console.log('   ⚠️  ' + e));
    if (warns.length > 5) console.log(`   ⚠️  …y ${warns.length - 5} avisos más`);
    if (errs.length) bad++;
  }
  console.log(`\nTotal: ${total} textos y ${totalQ} preguntas. ${bad ? bad + ' nivel(es) con errores.' : 'Sin errores.'}`);
  process.exit(bad ? 1 : 0);
}
