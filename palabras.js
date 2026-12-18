// ============================================================
//  📒 Mis palabras
//  Al leer, la persona toca una palabra que no entiende y la
//  guarda. En la pestaña «Mis palabras» ve su significado,
//  3 sinónimos y 3 antónimos (si existen), la oración donde la
//  encontró y puede escribir su propia definición.
//  Diccionario: content/diccionario.json (se arma con
//  tools/txt-a-json.mjs a partir de content-src/diccionario.txt,
//  el banco de vocabulario y los glosarios de los textos).
// ============================================================
import { $, $$, esc, modal, toast } from './ui.js';

let DICT = null; let loading = null;
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

export async function loadDict() {
  if (DICT) return DICT;
  if (!loading) loading = fetch('diccionario.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((d) => {
    DICT = {}; for (const [k, v] of Object.entries(d)) DICT[norm(k)] = { w: k, def: v[0], syn: v[1] || [], ant: v[2] || [] };
    return DICT;
  });
  return loading;
}

/** Busca una palabra probando formas comunes: plural, femenino, verbos conjugados. */
export function lookup(word) {
  if (!DICT) return null;
  const w = norm(word); if (!w) return null;
  const tries = [w];
  if (w.endsWith('es')) tries.push(w.slice(0, -2));
  if (w.endsWith('s')) tries.push(w.slice(0, -1));
  if (w.endsWith('a')) tries.push(w.slice(0, -1) + 'o');
  if (w.endsWith('as')) tries.push(w.slice(0, -2) + 'o');
  if (w.endsWith('ces')) tries.push(w.slice(0, -3) + 'z');
  for (const t of tries) if (DICT[t]) return DICT[t];
  // verbos: «alejó», «propuso», «recuerdo» → raíz del infinitivo
  if (w.length >= 5) {
    let best = null;
    for (const [k, v] of Object.entries(DICT)) {
      const m = /^(.+?)(arse|erse|irse|ar|er|ir)$/.exec(k); if (!m) continue;
      const stem = m[1]; if (stem.length < 4) continue;
      if (w.startsWith(stem) && (!best || stem.length > best.stem.length)) best = { stem, v };
    }
    if (best) return best.v;
  }
  return null;
}

/** Palabra exacta bajo el dedo o el mouse (sin necesidad de seleccionar). */
export function wordAt(x, y) {
  let node, off;
  if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (!r) return null; node = r.startContainer; off = r.startOffset; }
  else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (!p) return null; node = p.offsetNode; off = p.offset; }
  if (!node || node.nodeType !== 3) return null;
  const t = node.textContent; const isL = (c) => /[\p{L}]/u.test(c || '');
  let s = off, e = off;
  while (s > 0 && isL(t[s - 1])) s--;
  while (e < t.length && isL(t[e])) e++;
  const word = t.slice(s, e); if (word.length < 2) return null;
  // oración que contiene la palabra (dentro del párrafo)
  const p = node.parentElement && node.parentElement.closest('p,[data-i],li,td');
  const full = p ? p.textContent : t;
  const sentences = full.match(/[^.!?¡¿]*[.!?]?/g) || [full];
  const sentence = (sentences.find((x) => x.includes(word)) || full).trim();
  return { word, sentence: sentence.length > 220 ? sentence.slice(0, 220) + '…' : sentence };
}

export function entryHTML(word, e, extra = '') {
  const chips = (arr, cls) => (arr && arr.length ? arr.slice(0, 3).map((x) => `<span class="chip ${cls}">${esc(x)}</span>`).join('') : '<span class="small muted">—</span>');
  return `<div class="pal-entry">
    <h2 style="margin:0">📒 ${esc(e ? e.w : word)}</h2>
    ${e ? `<p style="margin:6px 0"><b>Significado:</b> ${esc(e.def)}</p>
      <p style="margin:6px 0"><b>🤝 Sinónimos:</b> ${chips(e.syn, 'syn')}</p>
      <p style="margin:6px 0"><b>🔄 Antónimos:</b> ${e.ant && e.ant.length ? chips(e.ant, 'ant') : '<span class="small muted">Esta palabra no tiene antónimos directos.</span>'}</p>`
    : `<p class="small">Esta palabra aún no está en el diccionario del juego. Puedes buscarla en el <a href="https://dle.rae.es/${encodeURIComponent(norm(word))}" target="_blank" rel="noopener">diccionario de la RAE</a> y escribir tu propio significado en «Mis palabras».</p>`}
    ${extra}</div>`;
}

/** Ventana al tocar una palabra: muestra la ficha y permite guardarla. */
export async function wordPopup({ word, sentence }, { store, source = '' }) {
  await loadDict();
  const e = lookup(word);
  const list = (store.state.palabras = store.state.palabras || []);
  const already = list.some((p) => norm(p.w) === norm(e ? e.w : word));
  const m = modal(entryHTML(word, e, `${sentence ? `<p class="small box-info" style="margin-top:8px">📝 ${esc(sentence)}</p>` : ''}
    <div class="row" style="margin-top:10px">${already ? '<span class="pill verde">✔ Ya está en Mis palabras</span>' : '<button class="btn verde" data-save>📒 Guardar en Mis palabras</button>'}<button class="btn suave" data-close>Cerrar</button></div>`));
  $('[data-close]', m.el).onclick = () => m.close();
  const sv = $('[data-save]', m.el);
  if (sv) sv.onclick = () => {
    list.unshift({ w: e ? e.w : word.toLowerCase(), found: word, ctx: sentence || '', src: source, date: new Date().toISOString(), mine: '' });
    store.persist(); toast(`📒 «${e ? e.w : word}» quedó guardada en Mis palabras`); m.close();
  };
}

/** Pantalla «Mis palabras». */
export async function renderPalabras(el, { store }) {
  await loadDict();
  const draw = (q = '') => {
    const list = store.state.palabras || [];
    const shown = q ? list.filter((p) => norm(p.w).includes(norm(q))) : list;
    el.innerHTML = `<div class="card amarillo"><h2>📒 Mis palabras</h2>
      <p class="small">Cuando leas, activa <b>📒 Guardar palabra</b> (arriba del texto) y toca una palabra que no conozcas. Aquí verás su significado, 3 sinónimos y 3 antónimos.</p>
      <div class="row"><input data-pq placeholder="Buscar en mis palabras…" value="${esc(q)}" style="max-width:320px"><span class="pill">${list.length} palabra${list.length === 1 ? '' : 's'}</span></div>
      <div class="row" style="margin-top:8px"><input data-new placeholder="Agregar una palabra a mano" style="max-width:320px"><button class="btn azul peq" data-add>➕ Agregar</button></div></div>
      ${shown.length ? `<div class="pal-grid">${shown.map((p) => {
        const e = lookup(p.w); const i = list.indexOf(p);
        return `<div class="card">${entryHTML(p.w, e, `${p.ctx ? `<p class="small box-info">📝 ${esc(p.ctx)}${p.src ? ` <span class="muted">(${esc(p.src)})</span>` : ''}</p>` : ''}
          <label class="small" style="margin-top:6px">✍️ Mi significado con mis palabras</label><textarea data-mine="${i}" rows="2" placeholder="Escribe qué significa para ti…">${esc(p.mine || '')}</textarea>
          <div class="row" style="margin-top:6px"><button class="btn suave peq" data-del="${i}">🗑️ Quitar</button></div>`)}</div>`;
      }).join('')}</div>` : `<div class="card"><p class="muted">${q ? 'No encontré esa palabra en tu lista.' : 'Todavía no guardas palabras. ¡Toca una palabra difícil mientras lees!'}</p></div>`}`;
    const inp = $('[data-pq]', el); inp.oninput = () => { const v = inp.value; draw(v); const n = $('[data-pq]', el); n.focus(); n.setSelectionRange(v.length, v.length); };
    $('[data-add]', el).onclick = () => { const v = $('[data-new]', el).value.trim(); if (!v) return; const e = lookup(v); store.state.palabras = [{ w: e ? e.w : v.toLowerCase(), found: v, ctx: '', src: 'agregada a mano', date: new Date().toISOString(), mine: '' }, ...list]; store.persist(); draw(); };
    $$('[data-del]', el).forEach((b) => (b.onclick = () => { list.splice(+b.dataset.del, 1); store.persist(); draw(q); }));
    $$('[data-mine]', el).forEach((t) => (t.onchange = () => { list[+t.dataset.mine].mine = t.value; store.persist(); toast('Guardado ✍️'); }));
  };
  draw();
}
