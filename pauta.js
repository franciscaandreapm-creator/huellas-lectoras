// ============================================================
//  Pauta docente: justificación de cada respuesta correcta con
//  base en el texto. SOLO la ven la creadora y el profesorado.
//  Arma: respuesta correcta, por qué es correcta, evidencia del
//  texto (párrafo citado y fragmento destacado), cómo se razona
//  según la habilidad y por qué las otras alternativas no sirven.
// ============================================================
import { esc, LETTERS } from './ui.js';
import { SKILLS, TASKS } from './progression.js';

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Párrafos numerados tal como se ven en pantalla (los subtítulos no cuentan). */
export function numberedParagraphs(text) {
  const out = []; let n = 0;
  for (const p of (text?.paragraphs || [])) {
    if (p && p.type === 'heading') continue;
    n++;
    let str;
    if (typeof p === 'string') str = p;
    else if (p.type === 'verse') str = p.text;
    else if (p.type === 'table') str = `${p.caption ? p.caption + ': ' : ''}${p.headers.join(' | ')} / ${p.rows.map((r) => r.join(' | ')).join(' / ')}`;
    else if (p.type === 'boxes') str = `${p.caption ? p.caption + ': ' : ''}${p.items.map((b) => `${b.title}: ${b.text}`).join(' / ')}`;
    else str = p.text || '';
    out.push({ n, str, kind: typeof p === 'string' ? 'texto' : p.type });
  }
  return out;
}

/** Busca un fragmento citado dentro del texto (ignora tildes y signos). */
function findQuote(paras, quote) {
  const nq = norm(quote); if (nq.length < 4) return null;
  for (const p of paras) if (norm(p.str).includes(nq)) return p;
  return null;
}

/** Destaca el fragmento dentro del párrafo, aunque cambien tildes o mayúsculas. */
function markQuote(str, quote) {
  if (!quote) return esc(str);
  const words = norm(quote).split(' ').filter(Boolean);
  if (!words.length) return esc(str);
  const pat = words.map((w) => w.split('').map((ch) => {
    const v = { a: '[aáàä]', e: '[eéèë]', i: '[iíìï]', o: '[oóòö]', u: '[uúùü]', n: '[nñ]' }[ch];
    return v || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('')).join('[^\\p{L}\\p{N}]+');
  try {
    const re = new RegExp(pat, 'iu'); const m = re.exec(str);
    if (!m) return esc(str);
    return esc(str.slice(0, m.index)) + '<mark>' + esc(m[0]) + '</mark>' + esc(str.slice(m.index + m[0].length));
  } catch { return esc(str); }
}

const clip = (s, max = 420) => (s.length > max ? s.slice(0, max).replace(/\s+\S*$/, '') + '…' : s);

/** Cómo se razona según la habilidad y la tarea. */
const RAZON = {
  localizar: 'Es información <b>explícita</b>: aparece escrita en el texto. La alternativa correcta coincide con lo que dice el párrafo; las otras cambian un dato, lo exageran o traen algo que el texto no menciona.',
  interpretar: 'Es una <b>inferencia</b>: no está escrita palabra por palabra, se deduce relacionando pistas del texto (acciones, palabras clave, conectores). La correcta es la única que se puede sostener con esas pistas.',
  evaluar: 'Es una pregunta de <b>reflexión</b>: se responde mirando el texto completo (propósito, recursos, postura o efecto en el lector). La correcta es la que mejor se justifica con lo que el texto hace, no con opiniones propias.',
  vocabulario: 'Es <b>vocabulario en contexto</b>: el significado correcto es el que encaja en la oración del texto sin cambiar su sentido. Prueba a reemplazar la palabra por cada alternativa.',
  ortografia: 'Es <b>ortografía</b>: la correcta respeta la norma indicada en la explicación (acentuación, uso de letras o puntuación).',
};
const TAREA = {
  info_compite: 'Ojo: hay <b>información que compite</b>; varios datos parecidos aparecen en el texto y hay que elegir el que responde exactamente lo que se pregunta.',
  idea_principal: 'La idea principal abarca todo el texto o párrafo; los distractores suelen ser detalles verdaderos pero parciales.',
  tema: 'El tema abarca todo el texto; los distractores suelen ser detalles parciales o ideas demasiado amplias.',
  lenguaje_figurado: 'Hay que traducir la expresión figurada a su sentido real, según el contexto.',
  funcion_parrafo: 'Se pregunta para qué está el párrafo dentro del texto (introducir, ejemplificar, concluir, contrastar…), no qué dice.',
  proposito: 'El propósito es lo que el autor busca lograr en el lector: informar, convencer, entretener, enseñar a hacer algo…',
  causa_efecto: 'Busca la relación causa → consecuencia; los conectores (porque, por eso, entonces) son pistas clave.',
  motivacion: 'La motivación es la razón interna del personaje; se deduce de lo que dice, piensa o hace.',
  hecho_opinion: 'Un hecho se puede comprobar; una opinión expresa un juicio o valoración.',
  tabla: 'La respuesta se obtiene leyendo bien filas y columnas del texto discontinuo.',
  calculo: 'Se obtiene comparando u operando con los datos de la tabla o gráfico.',
  tesis: 'La tesis es la postura central que el autor defiende; los argumentos la apoyan.',
};

/** Extrae la primera cita «…» de la explicación. */
function quotesFrom(why) { return [...String(why || '').matchAll(/«([^»]{4,})»/g)].map((m) => m[1]).sort((a, b) => b.length - a.length); }

/** HTML de la justificación completa de una pregunta. */
export function pautaHTML(q, text) {
  if (!q || !q.options) return '';
  const ok = q.answer;
  const paras = text ? numberedParagraphs(text) : [];
  let ev = '';
  if (paras.length) {
    let hit = null, quote = null;
    for (const qt of quotesFrom(q.why)) { const h = findQuote(paras, qt); if (h) { hit = h; quote = qt; break; } }
    const p = hit || (q.para ? paras.find((x) => x.n === +q.para) : null);
    if (p) ev = `<div class="pauta-ev"><b>📍 Evidencia en el texto · párrafo ${p.n}:</b><blockquote>${hit ? markQuote(clip(p.str, 600), quote) : esc(clip(p.str))}</blockquote></div>`;
    else ev = `<div class="pauta-ev"><b>📍 Evidencia en el texto:</b> pregunta <b>global</b>; se responde integrando el texto completo${text.title ? ` («${esc(text.title)}»)` : ''}, no un solo párrafo.</div>`;
  }
  const dist = (q.options || []).map((o, i) => (i === ok ? '' : `<li><b>${LETTERS[i]}) ${esc(o)}</b>${q.distractors && q.distractors[i] ? ` → ${esc(q.distractors[i])}` : ' → no se sostiene con el texto.'}</li>`)).join('');
  const sk = SKILLS[q.skill];
  return `<div class="pauta">
    <p><b>✅ Respuesta correcta: ${LETTERS[ok]})</b> ${esc(q.options[ok])}</p>
    ${sk ? `<p class="small">🎯 <b>Habilidad:</b> ${esc(sk.label)}${q.task && TASKS[q.task] ? ` · ${esc(TASKS[q.task])}` : ''}${sk.simce && sk.simce !== '—' ? ` · SIMCE: ${esc(sk.simce)}` : ''}</p>` : ''}
    ${q.why ? `<p><b>💬 Por qué es correcta:</b> ${esc(q.why)}</p>` : ''}
    ${ev}
    ${RAZON[q.skill] ? `<p class="small">🧠 <b>Cómo se razona:</b> ${RAZON[q.skill]}${TAREA[q.task] ? ' ' + TAREA[q.task] : ''}</p>` : ''}
    ${dist ? `<div class="small"><b>❌ Por qué las otras no:</b><ul style="margin:4px 0 0">${dist}</ul></div>` : ''}
  </div>`;
}

/** Hoja de respuestas rápida de un texto: 1-B, 2-D… */
export function answerKeyHTML(text) {
  return `<div class="pauta-key">${text.questions.map((q, i) => `<span class="pill"><b>${i + 1}</b> → ${LETTERS[q.answer]}</span>`).join(' ')}</div>`;
}
