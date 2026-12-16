// ============================================================
//  Desafíos simultáneos (2 a 10 jugadores)
//  Comunicación segura con avatares: frases rápidas, emociones,
//  "miren el párrafo N" y votación. Sin chat libre, para cuidar
//  a niñas y niños (no hay mensajes privados ni texto abierto).
// ============================================================
import { esc, rng, shuffle, $, $$, toast, LETTERS } from '../ui.js';
import { avatarSVG } from '../avatar.js';
import { textHTML, metaHTML, skillTag, guideMode } from '../reader.js';
import { pautaHTML } from '../pauta.js';
import { backend } from '../backend.js';
import { audio } from '../audio.js';

export const GROUP_NAMES = ['El misterio de la biblioteca', 'La expedición del faro', 'El diario perdido', 'Detectives del museo', 'La isla de los mitos', 'El caso del poema robado', 'La noticia imposible', 'El tribunal de los argumentos', 'La máquina del tiempo lectora', 'El gran archivo final'];

export const ROLES = [
  { id: 'localiza', name: 'Localizador/a', icon: '🔎', tip: 'Busca en qué párrafo está la información y avisa con 📍.' },
  { id: 'interpreta', name: 'Intérprete', icon: '🧩', tip: 'Explica el porqué: causas, motivaciones, lo que no se dice.' },
  { id: 'tacha', name: 'Tachador/a oficial', icon: '✂️', tip: 'Propón qué alternativas tachar y por qué.' },
  { id: 'evalua', name: 'Evaluador/a', icon: '⚖️', tip: 'Fíjate en el propósito del texto y la postura del autor.' },
  { id: 'vocab', name: 'Guardián/a del vocabulario', icon: '📚', tip: 'Aclara palabras difíciles usando el contexto.' },
  { id: 'relata', name: 'Relator/a', icon: '🗣️', tip: 'Resume en voz alta lo que el equipo va descubriendo.' },
];

const PHRASES = ['¡Lo encontré!', 'Creo que es la A', 'Creo que es la B', 'Creo que es la C', 'Creo que es la D', 'Tachemos esa', 'Leamos de nuevo', 'No estoy seguro/a', '¡Buena idea!', 'Necesito más tiempo', '¡Vamos equipo!', 'Gracias 💛'];
const EMOTES = ['😀', '🤔', '😮', '👏', '❤️', '🐾', '⭐', '😅'];

export function buildGroupItems(content, gid, g) {
  const R = rng(gid);
  const texts = content.texts || [];
  if (!texts.length) return { texts: [], items: [] };
  const from = Math.floor(Math.max(0, texts.length - 2) * ((g - 1) / 9));
  const chosen = texts.slice(from, from + 2).length ? texts.slice(from, from + 2) : texts.slice(0, 2);
  const items = [];
  chosen.forEach((t, ti) => (t.questions || []).forEach((q) => items.push({ ...q, textIdx: ti })));
  const v = shuffle(content.vocab || [], R).slice(0, 3 + Math.floor(g / 3));
  v.forEach((it) => {
    const others = shuffle((content.vocab || []).filter((x) => x !== it), R).slice(0, 3).map((x) => x[1]);
    const options = shuffle([it[1], ...others], R);
    items.push({ id: 'gv-' + it[0], skill: 'vocabulario', task: 'vocabulario_contexto', stem: `¿Qué significa «${it[0]}»?`, options, answer: options.indexOf(it[1]), why: `«${it[0]}»: ${it[1]}.` });
  });
  shuffle(content.ortho || [], R).slice(0, 2 + Math.floor(g / 4)).forEach((o) => {
    const options = shuffle([o[0], ...o[1]], R);
    items.push({ id: 'go-' + o[0], skill: 'ortografia', stem: o[3] || '¿Cuál está escrita correctamente?', options, answer: options.indexOf(o[0]), why: o[2] });
  });
  return { texts: chosen, items };
}

function code5() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from({ length: 5 }, () => A[Math.floor(Math.random() * A.length)]).join(''); }

/**
 * Pantalla de desafío grupal. ctx = { el, user, avatar, levelId, content, onFinish(result) }
 */
export function groupLobby(ctx) {
  const { el, levelId } = ctx;
  el.innerHTML = `<div class="card lila"><h2>🤝 Desafíos en equipo · ${esc(levelId)}</h2>
    <p>Entre <b>2 y 10</b> jugadores leen juntos, se reparten roles, conversan con sus avatares y votan cada respuesta. Cada desafío dura entre 20 y 45 minutos.</p>
    <p class="small muted">${backend.mode === 'local' ? 'Modo local: para probar, abre el juego en otra pestaña de este mismo dispositivo con otra cuenta.' : 'Comparte el código de sala con tu equipo.'}</p></div>
    <div class="grid" style="margin-top:14px">
      <div class="card"><h3>Crear sala</h3><label>Desafío</label><select data-g>${GROUP_NAMES.map((n, i) => `<option value="${i + 1}">${i + 1}. ${esc(n)}</option>`).join('')}</select>
        <button class="btn verde" data-create style="margin-top:10px">Crear sala</button></div>
      <div class="card"><h3>Unirme a una sala</h3><label>Código de sala</label><input data-code maxlength="5" placeholder="Ej: K7P2Q" style="text-transform:uppercase">
        <button class="btn azul" data-join style="margin-top:10px">Entrar</button></div>
    </div>`;
  $('[data-create]', el).onclick = () => enterRoom(ctx, code5(), +$('[data-g]', el).value, true);
  $('[data-join]', el).onclick = () => { const c = $('[data-code]', el).value.trim().toUpperCase(); if (c.length === 5) enterRoom(ctx, c, null, false); else toast('Escribe el código de 5 letras.'); };
}

function enterRoom(ctx, code, g, isHost) {
  const { el, user, avatar, levelId, content } = ctx;
  const me = { id: user.id, name: user.display_name, avatar, at: Date.now() };
  let members = [me];
  let st = isHost ? { phase: 'lobby', host: me.id, level: levelId, g, qi: 0, votes: {}, crosses: {}, score: 0, answered: 0, log: [], roles: {}, hist: [] } : null;
  let built = null; const bubbles = {};
  const room = backend.room(`${levelId}-${code}`, me, onEvent);
  window.__hlCleanup = () => room.leave();
  const isHostNow = () => st && st.host === me.id;
  const broadcast = () => room.send('state', st);
  const ensureBuilt = () => { if (st && st.g && (!built || built.g !== st.g)) built = { g: st.g, ...buildGroupItems(content, `${levelId}-grupal-${st.g}`, st.g) }; };

  function onEvent(t, p, from) {
    if (t === 'presence') {
      members = p.slice(0, 10);
      if (st && !members.some((m) => m.id === st.host)) { // la anfitriona se fue: toma el mando el primero
        const next = [...members].sort((a, b) => (a.at || 0) - (b.at || 0))[0];
        if (next && next.id === me.id) { st.host = me.id; toast('Ahora tú diriges la sala.'); broadcast(); }
      }
      if (isHostNow()) { assignRoles(); broadcast(); }
      render(); return;
    }
    if (t === 'state') { if (from !== me.id) st = p; ensureBuilt(); render(); return; }
    if (t === 'say' || t === 'emote') { bubbles[from] = { text: p.text, at: Date.now() }; audio.sfx('pop'); render(); setTimeout(render, 4200); return; }
    if (!isHostNow()) return;
    if (t === 'vote' && st.phase === 'q' && p.qi === st.qi) { st.votes[from] = p.idx; maybeReveal(); broadcast(); }
    if (t === 'cross' && st.phase === 'q' && p.qi === st.qi) { const s = new Set(st.crosses[from] || []); s.has(p.idx) ? s.delete(p.idx) : s.add(p.idx); st.crosses[from] = [...s]; broadcast(); }
  }
  function assignRoles() { members.forEach((m, i) => { st.roles[m.id] = ROLES[(i + (st.g || 0)) % ROLES.length].id; }); }
  function maybeReveal() {
    const voters = members.filter((m) => st.votes[m.id] !== undefined).length;
    if (voters >= members.length) reveal();
  }
  function reveal() {
    ensureBuilt();
    const q = built.items[st.qi];
    const counts = {}; Object.values(st.votes).forEach((v) => (counts[v] = (counts[v] || 0) + 1));
    const max = Math.max(0, ...Object.values(counts));
    const top = Object.keys(counts).filter((k) => counts[k] === max).map(Number);
    const team = top.length === 1 ? top[0] : (st.votes[st.host] !== undefined && top.includes(st.votes[st.host]) ? st.votes[st.host] : top[0]);
    const ok = team === q.answer;
    st.phase = 'reveal'; st.team = team; st.answered++; if (ok) st.score++;
    st.hist.push({ skill: q.skill, ok });
  }

  function membersHTML() {
    return `<div class="team">${members.map((m) => {
      const b = bubbles[m.id] && Date.now() - bubbles[m.id].at < 4000 ? `<div class="say">${esc(bubbles[m.id].text)}</div>` : '';
      const voted = st && st.phase === 'q' && st.votes[m.id] !== undefined ? '<div class="vote">✓</div>' : '';
      const role = st && st.roles[m.id] ? ROLES.find((r) => r.id === st.roles[m.id]) : null;
      const expr = st && st.phase === 'reveal' ? (st.team === built?.items[st.qi]?.answer ? 'celebra' : 'triste') : b ? 'feliz' : 'neutral';
      return `<div class="member">${b}${voted}${avatarSVG(m.avatar, expr, 74)}<div>${esc(m.name)}${st && m.id === st.host ? ' 👑' : ''}</div>${role ? `<div class="role">${role.icon} ${role.name}</div>` : ''}</div>`;
    }).join('')}</div>`;
  }
  function talkHTML() {
    ensureBuilt();
    const nParas = built && built.texts.length ? Math.max(...built.texts.map((t) => t.paragraphs.length)) : 6;
    return `<div class="card" style="margin-top:10px"><div class="phrases">${PHRASES.filter((p) => !(p === 'Creo que es la D' && (levelId === 'L01' || levelId === 'L02'))).map((p) => `<button data-say="${esc(p)}">${esc(p)}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><span class="emotes">${EMOTES.map((e) => `<button data-emote="${e}">${e}</button>`).join('')}</span>
      <span class="grow"></span><select data-para style="width:auto">${Array.from({ length: nParas }, (_, i) => `<option>${i + 1}</option>`).join('')}</select><button class="btn peq azul" data-point>📍 Miren el párrafo</button></div></div>`;
  }
  function bindTalk() {
    $$('[data-say]', el).forEach((b) => (b.onclick = () => room.send('say', { text: b.dataset.say })));
    $$('[data-emote]', el).forEach((b) => (b.onclick = () => room.send('emote', { text: b.dataset.emote })));
    const pt = $('[data-point]', el); if (pt) pt.onclick = () => room.send('say', { text: `📍 ¡Miren el párrafo ${$('[data-para]', el).value}!` });
  }

  function render() {
    if (!st) { el.innerHTML = `<div class="card center"><h2>Sala ${code}</h2><p>Conectando con la sala… Si nadie la ha creado, vuelve atrás y revisa el código.</p>${membersHTML()}<button class="btn suave" data-leave>Salir</button></div>`; $('[data-leave]', el).onclick = leave; return; }
    ensureBuilt();
    const head = `<div class="card celeste"><div class="row"><h2 class="grow" style="margin:0">🤝 ${esc(GROUP_NAMES[st.g - 1] || '')}</h2><span class="pill">Sala <b>${code}</b></span><span class="pill verde">Equipo: ${st.score}/${st.answered}</span><button class="btn suave peq" data-leave>Salir</button></div></div>`;
    const myRole = ROLES.find((r) => r.id === st.roles[me.id]);
    let body = '';
    if (st.phase === 'lobby') {
      body = `<div class="card center" style="margin-top:10px"><h3>Esperando al equipo (${members.length}/10)</h3>
        <p>Código para compartir: <b style="font-size:1.6rem;letter-spacing:3px">${code}</b></p>
        ${myRole ? `<p>Tu rol: <b>${myRole.icon} ${myRole.name}</b><br><span class="small">${myRole.tip}</span></p>` : ''}
        ${isHostNow() ? `<button class="btn verde" data-start ${members.length < 2 && !guideMode() ? 'disabled' : ''}>Comenzar (${members.length < 2 ? (guideMode() ? 'probar sola/o: vista docente' : 'mínimo 2 jugadores') : '¡listos!'})</button>` : '<p class="muted">La persona con 👑 comenzará el desafío.</p>'}</div>`;
    } else if (st.phase === 'read') {
      body = `<div class="card amarillo" style="margin-top:10px"><b>Fase 1: lean juntos.</b> ${myRole ? `Tu rol: ${myRole.icon} <b>${myRole.name}</b>. ${myRole.tip}` : ''} Usen 📍 para señalar párrafos. ${isHostNow() ? '' : 'Cuando el equipo esté listo, la persona con 👑 pasará a las preguntas.'}</div>
        ${built.texts.map((t, i) => `<div class="card text-card" style="margin-top:10px"><h1>${built.texts.length > 1 ? `Texto ${i + 1}: ` : ''}${esc(t.title)}</h1>${metaHTML(t)}${textHTML(t)}</div>`).join('')}
        ${isHostNow() ? '<div class="center" style="margin-top:10px"><button class="btn verde" data-toq>Ir a las preguntas ➜</button></div>' : ''}`;
    } else if (st.phase === 'q' || st.phase === 'reveal') {
      const q = built.items[st.qi];
      const myVote = st.votes[me.id];
      const crossedByMe = new Set(st.crosses[me.id] || []);
      const allCross = {}; Object.entries(st.crosses).forEach(([u, arr]) => arr.forEach((i) => (allCross[i] = (allCross[i] || []).concat(members.find((m) => m.id === u)?.name || '?'))));
      const voteCount = {}; Object.values(st.votes).forEach((v) => (voteCount[v] = (voteCount[v] || 0) + 1));
      const t = q.textIdx !== undefined ? built.texts[q.textIdx] : null;
      body = `<div class="reader" style="margin-top:10px">
        <div class="card text-card">${t ? `<h1>${esc(t.title)}</h1>${textHTML(t)}` : '<p>Pregunta de vocabulario u ortografía: no necesita texto.</p>'}</div>
        <div class="card q-panel"><div class="q-top"><b>Reto ${st.qi + 1} de ${built.items.length}</b><div class="q-progress"><i style="width:${(st.qi / built.items.length) * 100}%"></i></div></div>
          ${skillTag(q)}<div class="stem">${esc(q.stem)}</div>
          ${guideMode() ? `<details class="pauta-box"><summary>🔑 Pauta docente <span class="small muted">(solo docentes y creadora)</span></summary>${pautaHTML(q, t)}</details>` : ''}
          ${q.options.map((o, i) => {
            const cls = st.phase === 'reveal' ? (i === q.answer ? 'correct' : i === st.team ? 'wrong' : '') : (myVote === i ? 'sel' : '') + (crossedByMe.has(i) ? ' tachada' : '');
            return `<div class="opt ${cls}" data-v="${i}"><span class="L">${LETTERS[i]}</span><span class="txt">${esc(o)}${guideMode() && i === q.answer ? ' <span class="pill verde key-badge">🔑</span>' : ''}${allCross[i] ? `<br><span class="small muted">✂️ ${esc(allCross[i].join(', '))}</span>` : ''}${st.phase === 'reveal' && voteCount[i] ? `<br><span class="small">🗳️ ${voteCount[i]} voto(s)</span>` : ''}</span><button class="tachar" data-x="${i}">✗</button></div>`;
          }).join('')}
          ${st.phase === 'q' ? `<p class="small muted">Votos: ${Object.keys(st.votes).length}/${members.length}. La respuesta del equipo es la más votada.</p>${isHostNow() ? '<button class="btn suave peq" data-force>Revelar ya</button>' : ''}` :
            `<div class="feedback ${st.team === q.answer ? 'ok' : 'bad'}"><b>${st.team === q.answer ? '¡El equipo acertó! 🎉' : 'El equipo eligió otra. ¡A la próxima!'}</b><div>${esc(q.why || '')}</div></div>
            ${isHostNow() ? `<button class="btn" data-next style="margin-top:8px">${st.qi + 1 < built.items.length ? 'Siguiente reto ➜' : 'Ver resultado final'}</button>` : '<p class="muted small">Esperando a la persona con 👑…</p>'}`}
        </div></div>`;
    } else if (st.phase === 'end') {
      const total = built.items.length; const pct = Math.round((st.score / total) * 100);
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
      body = `<div class="card center" style="margin-top:10px"><h2>¡Desafío terminado!</h2><div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p>El equipo respondió bien <b>${st.score} de ${total}</b> retos (${pct}%).</p><button class="btn verde" data-finish>Guardar y salir</button></div>`;
    }
    el.innerHTML = head + `<div class="card" style="margin-top:10px">${membersHTML()}</div>` + body + (st.phase !== 'end' ? talkHTML() : '');
    $('[data-leave]', el).onclick = leave;
    bindTalk();
    const s = $('[data-start]', el); if (s) s.onclick = () => { assignRoles(); st.phase = 'read'; broadcast(); };
    const tq = $('[data-toq]', el); if (tq) tq.onclick = () => { st.phase = 'q'; st.qi = 0; st.votes = {}; st.crosses = {}; broadcast(); };
    const fr = $('[data-force]', el); if (fr) fr.onclick = () => { if (Object.keys(st.votes).length) { reveal(); broadcast(); } else toast('Nadie ha votado todavía.'); };
    const nx = $('[data-next]', el); if (nx) nx.onclick = () => { if (st.qi + 1 < built.items.length) { st.qi++; st.phase = 'q'; st.votes = {}; st.crosses = {}; } else st.phase = 'end'; broadcast(); };
    const fi = $('[data-finish]', el); if (fi) fi.onclick = () => { const total = built.items.length; const pct = st.score / total; room.leave(); window.__hlCleanup = null; ctx.onFinish({ g: st.g, correct: st.score, total, stars: pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0, hist: st.hist, members: members.length }); };
    if (st.phase === 'q') {
      $$('.opt', el).forEach((o) => (o.onclick = (e) => {
        const x = e.target.closest('[data-x]');
        if (x) { room.send('cross', { qi: st.qi, idx: +x.dataset.x }); return; }
        const i = +o.dataset.v; room.send('vote', { qi: st.qi, idx: i }); st.votes[me.id] = i; render();
      }));
    }
  }
  function leave() { room.leave(); window.__hlCleanup = null; ctx.onLeave && ctx.onLeave(); }
  if (isHost) { assignRoles(); ensureBuilt(); }
  render();
  if (isHost) setTimeout(broadcast, 500);
}
