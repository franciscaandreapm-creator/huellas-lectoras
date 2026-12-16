// ============================================================
//  Ranking de detectives lectores
//  · 🌎 Todo el juego  · 🎓 Por nivel  · 🏫 Por curso
//  Se ordena por estrellas ganadas (textos, desafíos, en equipo y
//  gimnasio). Solo aparecen estudiantes, con su nombre visible,
//  avatar y curso.
// ============================================================
import { $, $$, esc } from './ui.js';
import { LEVELS, levelById } from './progression.js';
import { avatarBox } from './avatar.js';

const MEDAL = ['🥇', '🥈', '🥉'];

export async function renderRanking(el, { me, backend, levelId }) {
  const staff = me.role !== 'student';
  let tab = 'global', lv = levelId || 'L01', cc = staff ? '' : (me.class_code || '');
  let classes = [];
  if (staff) { try { classes = await backend.listClasses(me); } catch { classes = []; } if (!cc && classes[0]) cc = classes[0].code; }

  const draw = async () => {
    const head = `<div class="card amarillo"><h2>🏆 Ranking de detectives lectores</h2>
      <p class="small">Se ordena por las ⭐ estrellas ganadas leyendo textos, en desafíos, en equipo y en el gimnasio. ¡Cada lectura cuenta!</p>
      <div class="tabs">${[['global', '🌎 Todo el juego'], ['nivel', '🎓 Por nivel'], ['curso', '🏫 Por curso']].map(([k, l]) => `<button data-rt="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="row" style="margin-top:10px">${tab === 'nivel' ? `<label style="margin:0">Nivel</label><select data-rlv style="max-width:260px">${LEVELS.map((x) => `<option value="${x.id}" ${x.id === lv ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}
      ${tab === 'curso' && staff ? (classes.length ? `<label style="margin:0">Curso</label><select data-rcc style="max-width:300px">${classes.map((c) => `<option value="${esc(c.code)}" ${c.code === cc ? 'selected' : ''}>${esc(c.name)} (${esc(c.code)})</option>`).join('')}</select>` : '<span class="small muted">Aún no tienes cursos. Créalos en 🛠️ Gestión.</span>') : ''}</div></div>`;
    el.innerHTML = head + '<div data-rlist><p class="muted">Cargando ranking…</p></div>';
    $$('[data-rt]', el).forEach((b) => (b.onclick = () => { tab = b.dataset.rt; draw(); }));
    const sl = $('[data-rlv]', el); if (sl) sl.onchange = () => { lv = sl.value; draw(); };
    const sc = $('[data-rcc]', el); if (sc) sc.onchange = () => { cc = sc.value; draw(); };
    const box = $('[data-rlist]', el);
    if (tab === 'curso' && !cc) {
      box.innerHTML = `<div class="card"><p>${staff ? 'Elige o crea un curso para ver su ranking.' : 'Aún no estás en un curso. Pídele el código a tu profe y escríbelo en la pantalla de inicio.'}</p></div>`;
      return;
    }
    let rows;
    try {
      rows = await backend.leaderboard({ level: tab === 'nivel' ? lv : null, classCode: tab === 'curso' ? cc : null, limit: 50 });
    } catch (e) {
      box.innerHTML = `<div class="card"><p>${e.needsSql
        ? (staff ? '⚙️ Para activar el ranking en línea, abre Supabase → <b>SQL Editor</b> → <b>New query</b>, pega el archivo <b>supabase/ranking.sql</b> y presiona <b>Run</b>. Es una sola vez.' : '⏳ El ranking se está preparando. ¡Vuelve pronto!')
        : 'No se pudo cargar el ranking. Revisa tu conexión e inténtalo de nuevo.'}</p></div>`;
      return;
    }
    const title = tab === 'global' ? 'Todo el juego' : tab === 'nivel' ? levelById(lv).name : (classes.find((c) => c.code === cc)?.name || `Mi curso (${cc})`);
    if (!rows.length) { box.innerHTML = `<div class="card"><h3>${esc(title)}</h3><p class="muted">Todavía nadie gana estrellas aquí. ¡Puedes ser la primera persona del ranking! 🐾</p></div>`; return; }
    const mine = rows.findIndex((r) => r.user_id === me.id);
    const podium = rows.slice(0, 3).map((r, i) => `<div class="podio p${i + 1} ${r.user_id === me.id ? 'yo' : ''}">${avatarBox(r.avatar && r.avatar.base ? r.avatar : { base: 'gato' }, 'feliz', i === 0 ? 96 : 78)}<div class="medal">${MEDAL[i]}</div><b>${esc(r.display_name)}</b><span class="small">⭐ ${r.points}</span></div>`).join('');
    box.innerHTML = `<div class="card"><h3>${esc(title)}</h3>
      ${mine >= 0 ? `<p class="pill verde">Tu lugar: #${mine + 1} de ${rows.length}</p>` : (!staff ? '<p class="small muted">Aún no apareces aquí: ¡gana estrellas para entrar al ranking!</p>' : '')}
      <div class="podios">${podium}</div>
      <table class="rank"><tr><th>#</th><th></th><th>Detective</th>${tab !== 'curso' ? '<th>Curso</th>' : ''}<th>⭐ Estrellas</th><th>Actividades</th></tr>
      ${rows.map((r, i) => `<tr class="${r.user_id === me.id ? 'yo' : ''}"><td>${MEDAL[i] || i + 1}</td><td>${avatarBox(r.avatar && r.avatar.base ? r.avatar : { base: 'gato' }, 'neutral', 38)}</td><td><b>${esc(r.display_name)}</b>${r.user_id === me.id ? ' <span class="pill">Tú</span>' : ''}</td>${tab !== 'curso' ? `<td class="small">${esc(r.class_name || '—')}</td>` : ''}<td><b>${r.points}</b></td><td class="small">${r.items}</td></tr>`).join('')}</table>
      <p class="small muted">Se muestran los primeros 50.</p></div>`;
  };
  await draw();
}
