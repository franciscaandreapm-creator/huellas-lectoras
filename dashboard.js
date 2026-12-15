// ============================================================
//  Panel de seguimiento
//  · Docente: sus cursos (códigos) y solo sus estudiantes.
//  · Creadora (admin): todo — docentes, cursos, estudiantes.
//  La privacidad la garantiza la base de datos (RLS), no solo la pantalla.
// ============================================================
import { backend } from './backend.js';
import { $, $$, esc, toast, modal, fmtDate } from './ui.js';
import { avatarSVG } from './avatar.js';
import { LEVELS, levelById, SKILLS, TEXTS_PER_LEVEL } from './progression.js';

const STICKERS = ['🌟', '🏆', '💛', '🐾', '🎉', '📚', '💪', '🦉'];
const pct = (v) => (v && v.n ? Math.round((v.ok / v.n) * 100) : null);

export async function renderDashboard(el, me) {
  el.innerHTML = '<div class="card">Cargando panel…</div>';
  let classes = [], users = [];
  try { [classes, users] = await Promise.all([backend.listClasses(me), backend.listUsers(me)]); } catch (e) { el.innerHTML = `<div class="card">No se pudo cargar el panel: ${esc(e.message)}. ¿Tienes internet?</div>`; return; }
  const isAdmin = me.role === 'admin';
  const students = users.filter((u) => u.role === 'student');
  const teachers = users.filter((u) => u.role === 'teacher');
  let filter = { cls: '', role: isAdmin ? '' : 'student', q: '' };

  const rows = () => users.filter((u) => (!filter.role || u.role === filter.role) && (!filter.cls || u.class_code === filter.cls) && (!filter.q || (u.display_name + u.username).toLowerCase().includes(filter.q.toLowerCase())));
  const summary = (u) => {
    const p = u.progress || {}; const sk = p.skills || {};
    return { level: p.level ? levelById(p.level).short : '—', texts: Object.keys(p.texts || {}).length, challenges: Object.keys(p.challenges || {}).length, groups: Object.keys(p.groups || {}).length, gym: Object.keys(p.gym || {}).length, points: p.earned || 0, streak: p.streak ? p.streak.count : 0, loc: pct(sk.localizar), int: pct(sk.interpretar), eva: pct(sk.evaluar), voc: pct(sk.vocabulario), ort: pct(sk.ortografia), last: p.updatedAt || u.last_seen };
  };
  const bar = (v) => (v === null ? '<span class="muted">—</span>' : `<span class="mini-bar"><i style="width:${v}%"></i></span> ${v}%`);

  const draw = () => {
    const list = rows();
    el.innerHTML = `<div class="card ${isAdmin ? 'rosa' : 'celeste'}"><h2>${isAdmin ? '👑 Gestión de la creadora · vista completa' : '🛠️ Gestión docente'}</h2>
      <p class="small"><b>Desde aquí puedes ordenar, organizar y revisar:</b> crear cursos y códigos, filtrar y buscar estudiantes, ver resultados por habilidad, revisar cada actividad, enviar felicitaciones y descargar los datos en Excel. ${isAdmin ? 'Como creadora ves a todas las personas registradas, todos los cursos y toda la actividad.' : 'Solo ves a estudiantes que se inscribieron con los códigos de tus cursos. Nadie más puede ver estos datos.'}</p>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))"><div class="card stat"><b>${students.length}</b>estudiantes</div>${isAdmin ? `<div class="card stat"><b>${teachers.length}</b>docentes</div>` : ''}<div class="card stat"><b>${classes.length}</b>cursos</div><div class="card stat"><b>${students.reduce((a, u) => a + summary(u).texts, 0)}</b>textos leídos</div></div></div>

      <div class="card" style="margin-top:14px"><h3>🏫 Cursos</h3>
        <div class="row"><input data-cname placeholder="Nombre del curso (ej: 7° básico B)" style="max-width:320px"><button class="btn verde peq" data-newc>Crear curso y código</button></div>
        <table class="data" style="margin-top:10px"><tr><th>Curso</th><th>Código para estudiantes</th>${isAdmin ? '<th>Docente</th>' : ''}<th>Estudiantes</th></tr>
        ${classes.map((c) => `<tr><td>${esc(c.name)}</td><td><b style="letter-spacing:1px">${esc(c.code)}</b></td>${isAdmin ? `<td>${esc(c.teacher)}</td>` : ''}<td>${students.filter((s) => s.class_code === c.code).length}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Aún no hay cursos. Crea uno y entrega el código a tus estudiantes: lo escriben al registrarse.</td></tr>'}</table></div>

      <div class="card" style="margin-top:14px"><div class="row"><h3 class="grow">👩‍🎓 ${isAdmin ? 'Personas' : 'Estudiantes'}</h3>
        ${isAdmin ? `<select data-role style="width:auto"><option value="">Todos los roles</option><option value="student">Estudiantes</option><option value="teacher">Docentes</option></select>` : ''}
        <select data-cls style="width:auto"><option value="">Todos los cursos</option>${classes.map((c) => `<option value="${esc(c.code)}">${esc(c.name)}</option>`).join('')}</select>
        <input data-q placeholder="Buscar…" style="width:160px"><button class="btn suave peq" data-csv>⬇ Descargar Excel (CSV)</button></div>
        <div style="overflow-x:auto;margin-top:10px"><table class="data"><tr><th></th><th>Nombre</th><th>Usuario</th>${isAdmin ? '<th>Rol</th>' : ''}<th>Curso</th><th>Nivel</th><th>Textos</th><th>Localizar</th><th>Interpretar</th><th>Evaluar</th><th>Vocab.</th><th>Ortogr.</th><th>Puntos</th><th>Racha</th><th>Última actividad</th></tr>
        ${list.map((u) => { const s = summary(u); return `<tr data-u="${u.id}" style="cursor:pointer"><td>${avatarSVG(u.progress?.avatar || u.avatar || {}, 'neutral', 34)}</td><td><b>${esc(u.display_name)}</b></td><td>${esc(u.username)}</td>${isAdmin ? `<td>${esc({ student: 'Estudiante', teacher: 'Docente', admin: 'Creadora' }[u.role])}</td>` : ''}<td>${esc(u.class_code || '—')}</td><td>${esc(s.level)}</td><td>${s.texts}</td><td>${bar(s.loc)}</td><td>${bar(s.int)}</td><td>${bar(s.eva)}</td><td>${bar(s.voc)}</td><td>${bar(s.ort)}</td><td>${s.points}</td><td>${s.streak}🔥</td><td class="small">${s.last ? fmtDate(s.last) : '—'}</td></tr>`; }).join('') || '<tr><td colspan="15" class="muted">No hay personas para mostrar.</td></tr>'}
        </table></div><p class="small muted">Toca una fila para ver todo el detalle y enviar una felicitación (el avatar del estudiante se pondrá feliz).</p></div>`;
    $('[data-newc]', el).onclick = async () => {
      const name = $('[data-cname]', el).value.trim(); if (!name) return toast('Escribe un nombre para el curso.');
      try { const c = await backend.createClass(me.id, name); classes.push({ ...c, teacher: me.display_name }); toast(`Curso creado. Código: <b>${esc(c.code)}</b>`, 5000); draw(); } catch (e) { toast(esc(e.message)); }
    };
    const r = $('[data-role]', el); if (r) { r.value = filter.role; r.onchange = () => { filter.role = r.value; draw(); }; }
    const c = $('[data-cls]', el); c.value = filter.cls; c.onchange = () => { filter.cls = c.value; draw(); };
    const q = $('[data-q]', el); q.value = filter.q; q.oninput = () => { filter.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { draw(); $('[data-q]', el).focus(); }, 400); };
    $('[data-csv]', el).onclick = () => csv(list);
    $$('[data-u]', el).forEach((tr) => (tr.onclick = () => detail(users.find((u) => u.id === tr.dataset.u))));
  };

  const csv = (list) => {
    const head = ['Nombre', 'Usuario', 'Rol', 'Curso', 'Nivel', 'Textos', 'Desafios', 'Grupales', 'Localizar %', 'Interpretar %', 'Evaluar %', 'Vocabulario %', 'Ortografia %', 'Puntos', 'Racha', 'Ultima actividad'];
    const lines = list.map((u) => { const s = summary(u); return [u.display_name, u.username, u.role, u.class_code || '', s.level, s.texts, s.challenges, s.groups, s.loc ?? '', s.int ?? '', s.eva ?? '', s.voc ?? '', s.ort ?? '', s.points, s.streak, s.last || ''].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';'); });
    const blob = new Blob(['﻿' + [head.join(';'), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `huellas-lectoras-resultados-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  const detail = async (u) => {
    const p = u.progress || {}; const sk = p.skills || {};
    const m = modal(`<div class="row">${avatarSVG(p.avatar || u.avatar || {}, 'feliz', 90)}<div><h2 style="margin:0">${esc(u.display_name)}</h2><span class="muted">@${esc(u.username)} · ${esc(u.class_code || 'sin curso')}</span></div></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));margin-top:10px">
        <div class="card stat"><b>${p.earned || 0}</b>puntos ganados</div><div class="card stat"><b>${Object.keys(p.texts || {}).length}</b>textos</div><div class="card stat"><b>${Object.keys(p.challenges || {}).length}</b>desafíos</div><div class="card stat"><b>${p.streak?.best || 0}</b>mejor racha</div><div class="card stat"><b>${p.minutes || 0}</b>minutos</div></div>
      <h3>Habilidades</h3><div class="bars">${Object.entries(SKILLS).map(([k, s]) => { const v = sk[k] || { ok: 0, n: 0 }; const x = v.n ? Math.round((v.ok / v.n) * 100) : 0; return `<div class="b"><div class="t"><span>${esc(s.label)}</span><span>${v.n ? `${x}% (${v.ok}/${v.n})` : 'sin datos'}</span></div><div class="track"><i style="width:${x}%;background:${s.color}"></i></div></div>`; }).join('')}</div>
      <h3>Avance por nivel</h3><div class="level-ladder">${LEVELS.map((L) => { const d = Object.keys(p.texts || {}).filter((k) => k.startsWith(L.id)).length; return `<span class="${d ? 'done' : ''}">${esc(L.short)}<br>${d}/${TEXTS_PER_LEVEL}</span>`; }).join('')}</div>
      ${u.role === 'student' ? `<h3>💌 Enviar felicitación</h3><div class="row">${STICKERS.map((s) => `<button class="icon-btn" data-st="${s}" style="font-size:1.4rem">${s}</button>`).join('')}</div><input data-msg placeholder="Mensaje corto (ej: ¡Qué bien localizaste la información!)" maxlength="120" style="margin-top:6px"><button class="btn rosa peq" data-send style="margin-top:6px">Enviar</button>` : ''}
      <h3>Actividad</h3><div data-att class="small">Cargando…</div>`, { wide: true });
    let sticker = '🌟';
    $$('[data-st]', m.el).forEach((b) => (b.onclick = () => { sticker = b.dataset.st; $$('[data-st]', m.el).forEach((x) => (x.style.background = x === b ? 'var(--lila)' : '#fff')); }));
    const send = $('[data-send]', m.el);
    if (send) send.onclick = async () => { try { await backend.sendKudos(me, u.id, sticker, $('[data-msg]', m.el).value.trim()); toast('¡Felicitación enviada! 💌'); send.disabled = true; } catch (e) { toast(esc(e.message)); } };
    try {
      const att = await backend.listAttempts(me, u.id);
      $('[data-att]', m.el).innerHTML = att.length ? `<table class="data"><tr><th>Fecha</th><th>Tipo</th><th>Nivel</th><th>Actividad</th><th>Resultado</th><th>Puntos</th><th>Minutos</th></tr>${att.map((a) => `<tr><td>${fmtDate(a.created_at)}</td><td>${esc(a.kind)}</td><td>${esc(levelById(a.level).short)}</td><td>${esc(a.item_id)}</td><td>${a.score}/${a.total}</td><td>${a.points}</td><td>${Math.round(a.duration_s / 60)}</td></tr>`).join('')}</table>` : '<p class="muted">Sin actividad registrada todavía.</p>';
    } catch (e) { $('[data-att]', m.el).textContent = 'No se pudo cargar: ' + e.message; }
  };
  draw();
}
