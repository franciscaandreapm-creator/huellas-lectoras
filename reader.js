// ============================================================
//  Lector de textos: párrafos numerados, destacador, contador de
//  palabras y preguntas con estrategia "tachar lo malo".
// ============================================================
import { esc, countWords, LETTERS, $, $$ } from './ui.js';
import { SKILLS, TASKS } from './progression.js';
import { pautaHTML } from './pauta.js';

/** Modo guía: solo creadora y docentes ven la pauta mientras juegan. */
let GUIDE = false;
export function setGuideMode(v) { GUIDE = !!v; }
export const guideMode = () => GUIDE;

export function textWords(text) {
  return countWords((text.paragraphs || []).map(paraPlain).join(' '));
}
function paraPlain(p) {
  if (typeof p === 'string') return p;
  if (p.type === 'table') return [p.caption, ...(p.headers || []), ...(p.rows || []).flat()].join(' ');
  if (p.type === 'boxes') return [p.caption, ...(p.items || []).map((i) => i.title + ' ' + i.text)].join(' ');
  if (p.type === 'heading') return p.text;
  if (p.type === 'image') return p.caption || '';
  if (p.type === 'verse') return p.text;
  return '';
}

function applyMarks(str, ranges = []) {
  const rs = [...ranges].sort((a, b) => a[0] - b[0]);
  let out = '', pos = 0;
  rs.forEach(([s, e, c], idx) => {
    if (s < pos) return;
    out += esc(str.slice(pos, s)) + `<mark class="hl-${c}" data-r="${idx}">${esc(str.slice(s, e))}</mark>`;
    pos = e;
  });
  return out + esc(str.slice(pos));
}

/** HTML del texto con numeración de párrafos (los subtítulos no se numeran). */
export function textHTML(text, highlights = {}) {
  let n = 0;
  const body = (text.paragraphs || []).map((p, i) => {
    if (typeof p === 'string' || p.type === 'verse') {
      n++;
      const str = typeof p === 'string' ? p : p.text;
      return `<div class="para ${p.type === 'verse' ? 'poem' : ''}"><span class="num">${n}</span><p data-i="${i}">${applyMarks(str, highlights[i])}</p></div>`;
    }
    if (p.type === 'heading') return `<h3 style="font-family:var(--fuente);color:var(--azul-osc);margin:16px 0 8px 42px">${esc(p.text)}</h3>`;
    n++;
    const num = `<span class="num">${n}</span>`;
    if (p.type === 'table') {
      return `<div class="para">${num}<div><div class="disc-caption">${esc(p.caption || '')}</div><table class="disc"><tr>${p.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${p.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>${p.source ? `<div class="small muted">${esc(p.source)}</div>` : ''}</div></div>`;
    }
    if (p.type === 'boxes') {
      return `<div class="para">${num}<div><div class="disc-caption">${esc(p.caption || '')}</div><div class="disc-grid">${p.items.map((b) => `<div class="box-info"><h4>${esc(b.icon || '')} ${esc(b.title)}</h4><div>${esc(b.text)}</div></div>`).join('')}</div></div></div>`;
    }
    if (p.type === 'image') {
      return `<div class="para">${num}<div class="box-info center" style="background:var(--amarillo)"><div style="font-size:3rem">${esc(p.emoji || '🖼️')}</div><div class="small"><b>Imagen:</b> ${esc(p.caption || '')}</div></div></div>`;
    }
    return '';
  }).join('');
  return body;
}

export function metaHTML(text, spec) {
  const words = textWords(text);
  return `<div class="meta">
    <span class="pill">${esc(text.type || text.genre || 'Texto')}</span>
    <span class="pill celeste">${text.format === 'discontinuo' ? 'Discontinuo' : text.format === 'mixto' ? 'Mixto' : 'Continuo'}</span>
    <span class="pill verde">📝 ${words} palabras</span>
    ${spec ? `<span class="pill amarillo">Tramo ${spec.step} · Escalón ${spec.globalStep}</span>` : ''}
  </div>`;
}

/** Activa el destacador sobre un contenedor de texto. */
export function enableHighlighter(root, highlights, onChange, { onWord } = {}) {
  let color = 'amarillo'; let erase = false; let wordMode = false;
  const tools = document.createElement('div');
  tools.className = 'hl-tools';
  tools.innerHTML = `🖍️ <b>Destacar:</b> ${['amarillo', 'verde', 'lila', 'celeste'].map((c, i) => `<button class="c ${i === 0 ? 'on' : ''}" data-c="${c}" style="background:${{ amarillo: '#fff0a3', verde: '#c9f2d8', lila: '#e3d9ff', celeste: '#cfe9ff' }[c]}" aria-label="Color ${c}"></button>`).join('')}
    <button class="icon-btn" data-erase style="padding:4px 10px">🧽 Borrar</button>
    ${onWord ? '<button class="icon-btn" data-wordmode style="padding:4px 10px" title="Toca una palabra para ver su significado y guardarla">📒 Guardar palabra</button>' : ''}
    <span class="small muted">Selecciona palabras o una frase con el dedo o el mouse.</span>`;
  root.prepend(tools);
  tools.addEventListener('click', (e) => {
    const c = e.target.closest('[data-c]');
    if (c) { color = c.dataset.c; erase = false; $$('.c', tools).forEach((b) => b.classList.toggle('on', b === c)); tools.querySelector('[data-erase]').classList.remove('on'); tools.querySelector('[data-erase]').style.background = '#fff'; }
    if (e.target.closest('[data-erase]')) { erase = !erase; tools.querySelector('[data-erase]').style.background = erase ? 'var(--rosa)' : '#fff'; }
    if (e.target.closest('[data-wordmode]')) {
      wordMode = !wordMode; const b = tools.querySelector('[data-wordmode]');
      b.style.background = wordMode ? 'var(--amarillo, #ffe08a)' : '#fff';
      b.textContent = wordMode ? '📒 Toca una palabra… (activo)' : '📒 Guardar palabra';
      root.classList.toggle('word-mode', wordMode);
    }
  });
  if (onWord) root.addEventListener('click', (e) => {
    if (!wordMode || !e.target.closest('p[data-i], .text-body, td, .box-info')) return;
    const sel = window.getSelection(); if (sel && !sel.isCollapsed) sel.removeAllRanges();
    import('./palabras.js').then(({ wordAt }) => { const w = wordAt(e.clientX, e.clientY); if (w) onWord(w); });
  });

  const offsetIn = (p, node, off) => {
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let total = 0; let n;
    while ((n = w.nextNode())) { if (n === node) return total + off; total += n.textContent.length; }
    return total;
  };
  const rerender = (p) => {
    const i = +p.dataset.i; const str = p.textContent;
    p.innerHTML = applyMarks(str, highlights[i]);
  };
  const handle = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || erase || wordMode) return;
    const r = sel.getRangeAt(0);
    const p1 = r.startContainer.parentElement && r.startContainer.parentElement.closest('p[data-i]');
    const p2 = r.endContainer.parentElement && r.endContainer.parentElement.closest('p[data-i]');
    if (!p1 || p1 !== p2) { sel.removeAllRanges(); return; }
    let s = offsetIn(p1, r.startContainer, r.startOffset), e = offsetIn(p1, r.endContainer, r.endOffset);
    const str = p1.textContent;
    // ajusta a palabras completas
    while (s > 0 && /[\wÁÉÍÓÚÜÑáéíóúüñ]/.test(str[s - 1])) s--;
    while (e < str.length && /[\wÁÉÍÓÚÜÑáéíóúüñ]/.test(str[e])) e++;
    if (e - s < 1) return;
    const i = +p1.dataset.i;
    const list = (highlights[i] || []).filter(([a, b]) => b <= s || a >= e);
    list.push([s, e, color]);
    highlights[i] = list.sort((a, b) => a[0] - b[0]);
    sel.removeAllRanges();
    rerender(p1); onChange(highlights);
  };
  root.addEventListener('mouseup', () => setTimeout(handle, 10));
  root.addEventListener('touchend', () => setTimeout(handle, 350));
  root.addEventListener('click', (e) => {
    const m = e.target.closest('mark'); if (!m || !erase) return;
    const p = m.closest('p[data-i]'); const i = +p.dataset.i;
    const str = p.textContent;
    const start = offsetIn(p, m.firstChild, 0);
    highlights[i] = (highlights[i] || []).filter(([a]) => a !== start);
    if (!highlights[i].length) delete highlights[i];
    rerender(p); onChange(highlights);
  });
}

export function skillLabel(skill) {
  const s = SKILLS[skill]; return s ? s.label : skill;
}
export function skillTag(q) {
  const s = SKILLS[q.skill] || { label: q.skill, color: '#ddd', bloom: '' };
  const task = q.task && TASKS[q.task] ? ` · ${TASKS[q.task]}` : '';
  return `<span class="skill-tag pill" style="background:${s.color};color:#3f3a56">(${esc(s.label)}${task})</span>`;
}

/**
 * Muestra una pregunta de alternativas con "tachar lo malo".
 * Devuelve una promesa {ok, tachadosOk, tachadosMal}
 */
export function askQuestion(el, q, { index, total, hint = true, onReact, extraTop = '', text = null } = {}) {
  return new Promise((resolve) => {
    const crossed = new Set(); let chosen = null; let done = false;
    const opts = q.options.map((o, i) => ({ o, i }));
    el.innerHTML = `${extraTop}
      ${total ? `<div class="q-top"><b>Pregunta ${index + 1} de ${total}</b><div class="q-progress"><i style="width:${(index / total) * 100}%"></i></div></div>` : ''}
      ${skillTag(q)} ${q.para ? `<span class="pill celeste">Párrafo ${esc(q.para)}</span>` : ''}
      <div class="stem">${esc(q.stem)}</div>
      ${q.context ? `<div class="box-info" style="margin-bottom:10px">${esc(q.context)}</div>` : ''}
      ${GUIDE ? `<details class="pauta-box"><summary>🔑 Pauta docente: respuesta y justificación <span class="small muted">(solo la ven docentes y creadora)</span></summary>${pautaHTML(q, text)}</details>` : ''}
      <div class="opts">${opts.map(({ o, i }) => `<div class="opt" data-i="${i}"><span class="L">${LETTERS[i]}</span><span class="txt">${esc(o)}${GUIDE && i === q.answer ? ' <span class="pill verde key-badge" title="Respuesta correcta (solo docentes)">🔑</span>' : ''}</span><button class="tachar" data-x="${i}" title="Tachar esta alternativa" aria-label="Tachar alternativa ${LETTERS[i]}">✗</button></div>`).join('')}</div>
      ${hint ? `<div class="tip">✂️ <b>Tacha lo malo:</b> marca con ✗ las alternativas que el texto contradice o que no responden la pregunta. Luego elige entre las que quedan.</div>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn verde" data-ok disabled>Responder</button></div>
      <div class="fb"></div>`;
    const okBtn = $('[data-ok]', el);
    el.querySelector('.opts').addEventListener('click', (e) => {
      if (done) return;
      const x = e.target.closest('[data-x]');
      if (x) {
        const i = +x.dataset.x;
        if (crossed.has(i)) crossed.delete(i); else { crossed.add(i); if (chosen === i) chosen = null; }
        onReact && onReact('pensando');
      } else {
        const op = e.target.closest('.opt'); if (!op) return;
        const i = +op.dataset.i; if (crossed.has(i)) return;
        chosen = i;
      }
      $$('.opt', el).forEach((n) => { const i = +n.dataset.i; n.classList.toggle('tachada', crossed.has(i)); n.classList.toggle('sel', chosen === i); });
      okBtn.disabled = chosen === null;
    });
    okBtn.onclick = () => {
      if (chosen === null || done) return; done = true;
      const ok = chosen === q.answer;
      const tachadosOk = [...crossed].filter((i) => i !== q.answer).length;
      const tachadosMal = crossed.has(q.answer) ? 1 : 0;
      $$('.opt', el).forEach((n) => { const i = +n.dataset.i; if (i === q.answer) n.classList.add('correct'); else if (i === chosen) n.classList.add('wrong'); });
      const dist = (q.distractors || []).map((d, i) => (d && i !== q.answer ? `<li><b>${LETTERS[i]}:</b> ${esc(d)}</li>` : '')).join('');
      $('.fb', el).innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}">
        <b>${ok ? '¡Correcto! 🎉' : 'Esta vez no. ¡Sigue intentando! 💪'}</b>
        <div>${esc(q.why || '')}</div>
        ${dist ? `<div class="small" style="margin-top:6px"><b>¿Por qué las otras no?</b><ul>${dist}</ul></div>` : ''}
        ${tachadosMal ? '<div class="small">👀 Ojo: tachaste la alternativa correcta. Antes de tachar, vuelve al párrafo y compara.</div>' : ''}
        ${tachadosOk >= 1 && ok ? `<div class="small">✂️ ¡Bien! Tachaste ${tachadosOk} distractor${tachadosOk > 1 ? 'es' : ''}.</div>` : ''}
      </div><div class="row" style="margin-top:10px"><button class="btn" data-next>Continuar ➜</button></div>`;
      okBtn.remove(); $('.tip', el)?.remove();
      onReact && onReact(ok ? 'feliz' : 'triste');
      $('[data-next]', el).onclick = () => resolve({ ok, tachadosOk, tachadosMal, chosen });
      $('[data-next]', el).focus();
    };
  });
}
