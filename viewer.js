// ============================================================
//  Revisor de contenido (solo creadora y docentes)
//  Muestra EXACTAMENTE lo que ve cada estudiante, con la pauta:
//  textos y preguntas, desafíos individuales (9 pruebas), desafíos
//  grupales y juegos del gimnasio. Las alternativas salen en el mismo
//  orden que en el juego (se arman con la misma semilla).
// ============================================================
import { $, $$, esc, LETTERS } from './ui.js';
import { LEVELS, levelById, specFor, stepLabel } from './progression.js';
import { textHTML, metaHTML, skillTag } from './reader.js';
import { pautaHTML, answerKeyHTML } from './pauta.js';
import { buildTrials, challengeDifficulty } from './games/trials.js';
import { FORMATS, challengeFormat } from './games/games.js';
import { buildGroupItems, GROUP_NAMES } from './games/group.js';
import { buildGym, gymGameInfo, GYM_GAMES } from './games/wordgym.js';

/** Una pregunta con su pauta: correcta marcada y por qué las demás no. */
function qHTML(q, i, text = null) {
  if (!q) return '<p class="muted">Sin contenido para esta prueba en este nivel.</p>';
  return `<div class="card" style="margin:8px 0">
    <div class="row" style="align-items:baseline"><b>${i != null ? `${i}. ` : ''}${esc(q.stem)}</b> ${q.skill ? skillTag(q) : ''}${q.para ? `<span class="pill">Párrafo ${esc(String(q.para))}</span>` : ''}</div>
    ${q.context ? `<p class="small muted">${esc(q.context)}</p>` : ''}
    <ol style="list-style:none;padding:0;margin:8px 0">${(q.options || []).map((o, k) => `<li style="margin:4px 0;padding:6px 10px;border-radius:12px;background:${k === q.answer ? 'var(--menta, #d9f5e8)' : 'rgba(0,0,0,.03)'}">
      <b>${LETTERS[k]})</b> ${esc(o)} ${k === q.answer ? '✅ <b>Correcta</b>' : ''}
</li>`).join('')}</ol>
    <details class="pauta-box" open><summary>🔑 Justificación con base en el texto</summary>${pautaHTML(q, text)}</details></div>`;
}

export async function renderViewer(el, { loadLevel, levelId, onPlay }) {
  let lv = levelId || 'L01', tab = 'textos', sel = 1, kind = 'vocab';
  const draw = async () => {
    const content = await loadLevel(lv);
    const L = levelById(lv);
    const head = `<div class="card amarillo"><h2>👀 Revisar contenido y pautas</h2>
      <p class="small">Aquí ves lo mismo que ven tus estudiantes, con la respuesta correcta ✅, la habilidad evaluada y la explicación de cada distractor. Además, como docente o creadora, en el juego tienes <b>todo desbloqueado</b> para probarlo tú.</p>
      <div class="row"><label style="margin:0">Nivel</label><select data-lv style="max-width:240px">${LEVELS.map((x) => `<option value="${x.id}" ${x.id === lv ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="tabs" style="margin-top:10px">${[['textos', '📚 Textos'], ['desafios', '🗝️ Desafíos'], ['grupales', '🤝 En equipo'], ['gimnasio', '🏋️ Gimnasio']].map(([k, l]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
    let body = '';
    if (tab === 'textos') {
      const t = content.texts.find((x) => x.n === sel) || content.texts[0];
      body = `<div class="card"><label>Texto</label><select data-sel>${content.texts.map((x) => `<option value="${x.n}" ${t && x.n === t.n ? 'selected' : ''}>${x.n}. ${esc(x.title)} (${x.questions.length} preguntas)</option>`).join('')}</select>
        <p class="small muted">${content.texts.length} textos disponibles en ${esc(L.short)} de 365.</p></div>`;
      if (t) {
        const spec = specFor(lv, t.n);
        body += `<div class="card"><p class="small"><b>${esc(stepLabel(spec))}</b> · ${spec.qCount} preguntas en este tramo · distractores ${esc(spec.distractors)}</p>
          <h2>${esc(t.title)}</h2>${metaHTML(t, spec)}<div class="text-body">${textHTML(t)}</div>
          ${t.glossary && t.glossary.length ? `<p class="small"><b>Glosario:</b> ${t.glossary.map(([w, d]) => `<b>${esc(w)}</b>: ${esc(d)}`).join(' · ')}</p>` : ''}
          ${onPlay ? `<button class="btn azul peq" data-play="texto">▶️ Jugarlo como estudiante</button>` : ''}</div>
          <div class="card"><h3>Preguntas y pauta</h3><p class="small"><b>Hoja de respuestas:</b></p>${answerKeyHTML(t)}${t.questions.map((q, i) => qHTML(q, i + 1, t)).join('')}</div>`;
      }
    } else if (tab === 'desafios') {
      const k = Math.min(Math.max(sel, 1), 10);
      const f = FORMATS[challengeFormat(k)];
      const trials = buildTrials(content, `${lv}-D${String(k).padStart(2, '0')}`, k);
      const d = challengeDifficulty(k);
      body = `<div class="card"><label>Desafío</label><select data-sel>${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}" ${i + 1 === k ? 'selected' : ''}>Desafío ${i + 1}: ${esc(FORMATS[challengeFormat(i + 1)].name)}</option>`).join('')}</select>
        <p class="small">${f.icon} <b>${esc(f.name)}</b>: ${esc(f.desc)} · ${d.seconds ? `reloj de ${d.seconds} s por prueba` : 'sin reloj'} · ${d.hints ? 'con pistas' : 'sin pistas'}</p>
        ${onPlay ? `<button class="btn azul peq" data-play="desafio">▶️ Jugarlo como estudiante</button>` : ''}</div>`;
      body += trials.map((tr, i) => {
        let inner = '';
        if (tr.type === 'pregunta') inner = `<p class="small muted">Del texto «${esc(tr.data.text.title)}»</p>${qHTML(tr.data.q, null, tr.data.text)}`;
        else if (tr.type === 'sopa') inner = tr.data ? `<p class="small">Palabras escondidas: ${tr.data.words.map((w) => `<b>${esc(w.w)}</b>`).join(', ')}</p><pre style="font-size:15px;line-height:1.3;letter-spacing:4px">${tr.data.grid.map((r) => r.join(' ')).join('\n')}</pre>` : '<p class="muted">Sin palabras suficientes.</p>';
        else inner = qHTML(tr.data);
        return `<div class="card"><h3>Prueba ${i + 1} · ${tr.icon} ${esc(tr.label)}</h3>${inner}</div>`;
      }).join('');
    } else if (tab === 'grupales') {
      const g = Math.min(Math.max(sel, 1), 10);
      const b = buildGroupItems(content, `${lv}-grupal-${g}`, g);
      body = `<div class="card"><label>Desafío en equipo</label><select data-sel>${GROUP_NAMES.map((n, i) => `<option value="${i + 1}" ${i + 1 === g ? 'selected' : ''}>${i + 1}. ${esc(n)}</option>`).join('')}</select>
        <p class="small">Textos que lee el equipo: ${b.texts.map((t) => `<b>${esc(t.title)}</b>`).join(' y ') || '—'} · ${b.items.length} retos.</p></div>`;
      body += `<div class="card">${b.items.map((q, i) => qHTML(q, i + 1, q.textIdx != null ? b.texts[q.textIdx] : null)).join('')}</div>`;
    } else {
      const n = Math.min(Math.max(sel, 1), GYM_GAMES);
      const info = gymGameInfo(kind, n);
      const g = buildGym(content, lv, kind, n);
      body = `<div class="card"><div class="row"><select data-kind style="max-width:200px"><option value="vocab" ${kind === 'vocab' ? 'selected' : ''}>Vocabulario</option><option value="orto" ${kind === 'orto' ? 'selected' : ''}>Ortografía</option></select>
        <select data-sel style="max-width:340px">${Array.from({ length: GYM_GAMES }, (_, i) => { const x = gymGameInfo(kind, i + 1); return `<option value="${i + 1}" ${i + 1 === n ? 'selected' : ''}>Juego ${i + 1}: ${esc(x.name)}</option>`; }).join('')}</select></div>
        <p class="small">${info.icon} <b>${esc(info.name)}</b> · ${info.items} ítems${info.seconds ? ` · ${info.seconds} s por ítem` : ''}</p></div>`;
      if (g.items) body += `<div class="card">${g.items.map((q, i) => qHTML(q, i + 1)).join('')}</div>`;
      else body += `<div class="card"><p class="small">Juego interactivo (${esc(info.name)}). Palabras que aparecen:</p><ul>${(g.picks || []).map((p) => `<li><b>${esc(p[0])}</b>${p[1] && typeof p[1] === 'string' ? `: ${esc(p[1])}` : Array.isArray(p[1]) ? ` (errores: ${esc(p[1].join(', '))}) · ${esc(p[2] || '')}` : ''}</li>`).join('')}</ul></div>`;
    }
    el.innerHTML = head + body;
    $('[data-lv]', el).onchange = (e) => { lv = e.target.value; sel = 1; draw(); };
    $$('[data-tab]', el).forEach((b) => (b.onclick = () => { tab = b.dataset.tab; sel = 1; draw(); }));
    const s = $('[data-sel]', el); if (s) s.onchange = (e) => { sel = +e.target.value; draw(); };
    const kd = $('[data-kind]', el); if (kd) kd.onchange = (e) => { kind = e.target.value; sel = 1; draw(); };
    const pl = $('[data-play]', el);
    if (pl && onPlay) pl.onclick = () => onPlay({ what: pl.dataset.play, level: lv, n: sel || 1, text: content.texts.find((x) => x.n === sel) || content.texts[0] });
  };
  await draw();
}
