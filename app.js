// ============================================================
//  Huellas Lectoras · aplicación principal
//  Creado por Francisca Piñeira
// ============================================================
import { CONFIG } from './config.js';
import { clean, backend } from './backend.js';
import { renderViewer } from './viewer.js';
import { SABER, norm } from './saber.js';
import { store, BADGES } from './store.js';
import { audio } from './audio.js';
import { BASES, PLAYABLE, ITEMS, ITEM_COLORS, itemById, avatarSVG, avatarBox, onaAvatar } from './avatar.js';
import { LEVELS, levelById, levelIndex, specFor, pointsFor, stepLabel, SKILLS, TEXTS_PER_LEVEL, TEXTS_PER_STEP, STEPS_PER_LEVEL, DISTRACTOR_INFO } from './progression.js';
import { $, $$, esc, toast, modal, confirmBox, fmtDate } from './ui.js';
import { textHTML, metaHTML, enableHighlighter, askQuestion, textWords, setGuideMode } from './reader.js';
import { pautaHTML, answerKeyHTML } from './pauta.js';
import { renderRanking } from './ranking.js';
import { renderContenidos } from './contenidos.js';
import { renderPalabras, wordPopup } from './palabras.js';
import { PLAYERS, FORMATS, challengeFormat, stars as starsFor } from './games.js';
import { groupLobby, GROUP_NAMES } from './group.js';
import { renderDashboard } from './dashboard.js';
import { EVALS, PASS, buildEval, evalSpec, notaChilena } from './evaluaciones.js';
import { GYM_GAMES, gymGameInfo, buildGym, playGym } from './wordgym.js';

const app = document.getElementById('app');
let user = null;
let mascotExpr = 'neutral';

// ---------------- utilidades de pantalla ----------------
/** Creadora y docentes: ven y prueban todo sin bloqueos. */
const staff = () => !!user && user.role !== 'student';
const STAFF_NOTE = '<p class="small" style="background:var(--amarillo,#fff3c4);padding:6px 10px;border-radius:10px">👀 <b>Vista docente:</b> todo está desbloqueado (también lo bloqueado) y en cada pregunta verás la 🔑 respuesta correcta con su justificación. Tus estudiantes no ven nada de esto.</p>';

function cleanup() { if (window.__hlCleanup) { try { window.__hlCleanup(); } catch { } window.__hlCleanup = null; } }
function screen(html, { bar = true, onSkip = null, skipLabel = 'Saltar instrucciones' } = {}) {
  cleanup();
  setGuideMode(staff());
  const top = bar === 'mini' ? miniBarHTML(onSkip, skipLabel) : bar ? topbarHTML() : '';
  const cur = HIST[HIST.length - 1];
  const back = bar === true && cur && cur.name !== 'home' ? '<div class="back-row"><button class="btn suave peq" data-goback>⬅ Volver</button></div>' : '';
  app.innerHTML = top + `<main class="wrap">${back}${html}</main>` + footerHTML();
  const gb = $('[data-goback]'); if (gb) gb.onclick = goBack;
  if (bar === 'mini') {
    $('[data-nav="salir"]').onclick = () => nav('salir');
    const sk = $('[data-skip]'); if (sk) sk.onclick = onSkip;
  } else if (bar) bindTopbar();
  window.scrollTo(0, 0);
  return $('main', app);
}
function footerHTML() {
  return `<footer class="credit"><div class="paws">🐾 🐾 🐾</div>${esc(CONFIG.APP_NAME)} · Creado por <b>${esc(CONFIG.CREATOR)}</b> · con Ona como guía 🐶<br><span class="small">Versión ${CONFIG.VERSION} · ${backend.mode === 'local' ? 'Modo local (este dispositivo)' : 'Modo en línea'}</span></footer>`;
}
const av = () => store.state.avatar || { base: 'mafalda' };
const titleOf = () => { const t = store.state.avatar?.equipped?.title; return t && itemById(t) ? itemById(t).title : roleName(user.role); };
const roleName = (r) => ({ admin: 'Creadora', teacher: 'Docente', student: 'Detective lector' }[r] || '');

export function react(expr) {
  mascotExpr = expr;
  $$('[data-mascot]').forEach((m) => { m.innerHTML = avatarSVG(av(), expr, +m.dataset.size || 90); });
  if (expr !== 'neutral') setTimeout(() => react('neutral'), 2200);
}

// ---------------- barra superior ----------------
// Orden pedido: avatar · instrucciones · nivel · progreso · tienda · música · salir
function topbarHTML() {
  const s = store.state; const L = levelById(s.level);
  return `<header class="topbar">
    <button class="who" data-nav="avatar" title="Mi avatar">${avatarBox(av(), 'neutral', 46)}<span><b>${esc(user.display_name)}</b><small>${esc(titleOf())}</small></span></button>
    ${user.role !== 'student' ? `<button class="icon-btn gestion" data-nav="panel" title="Gestión: ordenar, organizar y revisar cursos, estudiantes y resultados">${user.role === 'admin' ? '👑' : '🛠️'} <span>Gestión</span></button>` : ''}
    <button class="icon-btn" data-nav="instrucciones" title="Instrucciones">📖 <span class="lbl">Instrucciones</span></button>
    <button class="icon-btn" data-nav="contenidos" title="Contenidos por curso, habilidades, estrategias y glosario">📘 <span class="lbl">Contenidos</span></button>
    <button class="icon-btn" data-nav="nivel" title="Cambiar nivel">🎓 <span>${esc(L.short)}</span></button>
    <button class="icon-btn" data-nav="progreso" title="Mapa de progreso">🗺️ <span class="lbl">Progreso</span> ⭐${s.points} 🔥${s.streak.count}</button>
    <button class="icon-btn" data-nav="evaluaciones" title="Evaluaciones: 20 por nivel para probar lo que sabes">📝 <span class="lbl">Evaluaciones</span></button>
    <button class="icon-btn" data-nav="palabras" title="Mis palabras: significado, sinónimos y antónimos">📒 <span class="lbl">Mis palabras</span></button>
    <button class="icon-btn" data-nav="ranking" title="Ranking: todo el juego, por nivel y por curso">🏆 <span class="lbl">Ranking</span></button>
    <button class="icon-btn" data-nav="tienda" title="Tienda de premios">🎁 <span class="lbl">Tienda</span></button>
    <button class="icon-btn" data-nav="musica" title="Música">${s.settings.music ? '🎵' : '🔇'}</button>
    <span class="sep"></span>
    <button class="icon-btn" data-nav="inicio" title="Inicio">🏠</button>
    <span class="sync-dot" data-sync title="Estado de guardado"></span>
    <button class="icon-btn" data-nav="salir" title="Cerrar sesión">🚪 <span class="lbl">Salir</span></button>
  </header>`;
}
/** Barra simple para la bienvenida y la creación del avatar: siempre se puede salir. */
function miniBarHTML(onSkip, skipLabel) {
  return `<header class="topbar">
    <span class="who"><span><b>${esc(user.display_name || '')}</b><small>${esc(roleName(user.role))}</small></span></span>
    <span style="flex:1"></span>
    ${onSkip ? `<button class="icon-btn" data-skip title="${esc(skipLabel)}">⏭️ <span class="lbl-on">${esc(skipLabel)}</span></button>` : ''}
    <button class="icon-btn" data-nav="salir" title="Cerrar sesión">🚪 <span class="lbl">Salir</span></button>
  </header>`;
}
function bindTopbar() {
  $$('[data-nav]').forEach((b) => (b.onclick = () => nav(b.dataset.nav)));
  setSync(navigator.onLine ? 'ok' : 'offline');
}
function setSync(st) { const d = $('[data-sync]'); if (d) { d.className = 'sync-dot ' + st; d.title = { ok: 'Todo guardado en línea', pending: 'Guardado en el dispositivo; se sincroniza al volver internet', offline: 'Sin internet: guardando en el dispositivo' }[st] || ''; } }

async function nav(to) {
  if (to === 'avatar') return avatarScreen();
  if (to === 'instrucciones') return onboarding(true);
  if (to === 'saber') return saberScreen();
  if (to === 'contenidos') return contenidosScreen();
  if (to === 'ranking') return rankingScreen();
  if (to === 'palabras') return palabrasScreen();
  if (to === 'evaluaciones') return evalsScreen();
  if (to === 'nivel') return levelPicker();
  if (to === 'progreso') return progressModal();
  if (to === 'tienda') return shopScreen();
  if (to === 'musica') { store.state.settings.music = !store.state.settings.music; store.state.settings.music ? audio.start(store.state.settings.theme) : audio.stop(); store.persist(); $('[data-nav="musica"]').textContent = store.state.settings.music ? '🎵' : '🔇'; return; }
  if (to === 'panel') return dashboardScreen();
  if (to === 'inicio') return home();
  if (to === 'salir') { if (await confirmBox('¿Cerrar sesión? Tu avance queda guardado.')) await logout(); }
}

/** Cierra la sesión siempre, aunque falle la sincronización o no haya internet. */
async function logout() {
  try { audio.stop(); } catch { }
  try { await Promise.race([store.flush(), new Promise((r) => setTimeout(r, 4000))]); } catch { }
  try { await backend.signOut(); } catch { }
  try { localStorage.removeItem('hl_session'); localStorage.removeItem('hl_profile_cache'); } catch { }
  store.logout(); user = null;
  document.querySelectorAll('.modal-bg').forEach((m) => m.remove());
  window.__hlCleanup && window.__hlCleanup(); window.__hlCleanup = null;
  authScreen();
  toast('Sesión cerrada. ¡Hasta pronto! 🐾');
}

// ---------------- ingreso ----------------
function authScreen(tab = 'entrar') {
  const main = screen(`<div class="hero"><div class="float" style="display:inline-block">${avatarBox(onaAvatar(), 'feliz', 150)}</div>
    <h1 class="logo">${esc(CONFIG.APP_NAME)}</h1><div class="logo-sub">${esc(CONFIG.APP_SUBTITLE)}</div></div>
    <div class="card" style="max-width:480px;margin:16px auto">
      <div class="tabs"><button data-tab="entrar">Entrar</button><button data-tab="estudiante">Soy jugador/a</button><button data-tab="docente">Soy docente</button>${backend.mode === 'local' ? '<button data-tab="creadora">Creadora</button>' : ''}</div>
      <form data-form class="stack" autocomplete="on"></form>
    </div>`, { bar: false });
  const form = $('[data-form]', main);
  const draw = (t) => {
    $$('[data-tab]', main).forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
    const common = `<div><label>Nombre de usuario</label><input name="u" required minlength="3" autocomplete="username" placeholder="ej: sofia.r o profe.lenguaje"><p class="small muted" data-uhint style="margin:4px 0 0">🔒 Debe ser <b>único</b>: nadie más puede usar el mismo. Anótalo junto a tu clave.</p></div>
      <div><label>Clave</label><input name="p" type="password" required minlength="6" autocomplete="${t === 'entrar' ? 'current-password' : 'new-password'}" placeholder="mínimo 6 caracteres"></div>`;
    const name = `<div><label>¿Cómo te llamas? (lo verá tu docente)</label><input name="n" required placeholder="Nombre y apellido"></div>`;
    form.innerHTML = t === 'entrar' ? common + '<button class="btn verde">Entrar 🐾</button>'
      : t === 'estudiante' ? name + common + `<div><label>Código de curso (opcional, te lo da tu docente)</label><input name="c" placeholder="ej: 7BAS-4821" style="text-transform:uppercase"></div><button class="btn verde">Crear mi cuenta</button>`
      : t === 'docente' ? name + common + `<div><label>Código docente (te lo entrega la creadora del juego)</label><input name="k" required></div><button class="btn azul">Crear cuenta docente</button>`
      : `<p class="small">👑 Solo para la creadora del juego. Docentes y estudiantes usan las otras pestañas.</p>` + name + common + `<div><label>Clave privada de creadora</label><input name="k" type="password" autocomplete="off" required></div><button class="btn rosa">Crear cuenta de creadora</button>`;
    form.innerHTML += '<div class="err" data-err></div>';
    form.dataset.t = t;
    const hint = $('[data-uhint]', form), uin = $('[name=u]', form);
    if (t === 'entrar') hint.remove();
    else uin.oninput = () => {
      const c = clean(uin.value);
      hint.innerHTML = '🔒 Debe ser <b>único</b>: nadie más puede usar el mismo. Anótalo junto a tu clave.' + (uin.value && c !== uin.value.trim() ? `<br>Tu usuario quedará así: <b>${esc(c || '—')}</b> (sin espacios, tildes ni mayúsculas)` : '');
    };
  };
  $$('[data-tab]', main).forEach((b) => (b.onclick = () => draw(b.dataset.tab)));
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(form); const t = form.dataset.t; const err = $('[data-err]', form);
    const btn = $('button.btn', form); btn.disabled = true; err.textContent = '';
    try {
      const u = t === 'entrar' ? await backend.signIn(f.get('u'), f.get('p'))
        : await backend.signUp({ username: f.get('u'), password: f.get('p'), displayName: f.get('n'), role: t === 'docente' ? 'teacher' : t === 'creadora' ? 'admin' : 'student', classCode: (f.get('c') || '').trim(), roleCode: (f.get('k') || '').trim() });
      await afterLogin(u);
    } catch (ex) { err.textContent = ex.message; btn.disabled = false; }
  };
  draw(tab);
}

async function afterLogin(u) {
  user = u;
  await store.login(u);
  if (store.state.settings.music) { const go = () => { audio.start(store.state.settings.theme); window.removeEventListener('pointerdown', go); }; window.addEventListener('pointerdown', go); }
  if (!store.state.onboarded) return onboarding(false);
  if (!store.state.avatar) return avatarScreen(true);
  home();
}

// ---------------- bienvenida e instrucciones (Ona) ----------------
function onboarding(again) {
  const teacher = user.role !== 'student';
  const slides = [
    { e: 'celebra', t: `¡Hola, ${esc(user.display_name.split(' ')[0])}! Soy Ona 🐾`, b: `<p>Bienvenido/a a <b>${esc(CONFIG.APP_NAME)}</b>, un juego para convertirte en detective de la lectura. Yo seré tu guía. ${teacher ? 'Como docente, podrás jugar todo lo que juegan tus estudiantes y además ver sus avances.' : ''}</p><p>Aquí cada texto deja una huella en tu mapa. ¡Mientras más lees, más lejos llegas!</p>` },
    { e: 'feliz', t: '¿Para qué sirve este juego?', b: `<ul><li>📏 <b>Evaluar</b> tu comprensión lectora.</li><li>🚀 <b>Mejorar</b> tu comprensión jugando.</li><li>🧠 Practicar preguntas de comprensión en <b>muchos formatos</b>.</li><li>📚 <b>Ampliar tu vocabulario</b>.</li><li>🎯 Desarrollar las habilidades que miden los estándares actuales, como <b>SIMCE</b> y <b>PAES</b>.</li></ul>` },
    { e: 'pensando', t: 'Las tres grandes habilidades', b: `<p>Junto a cada pregunta verás entre paréntesis la habilidad que pone a prueba:</p>
      <div class="grid"><div class="card celeste"><b>🔎 (Localizar)</b><br><span class="small">Encontrar información que está escrita, aunque esté dicha con otras palabras. <i>Bloom: Recordar.</i></span></div>
      <div class="card lila"><b>🧩 (Interpretar y relacionar)</b><br><span class="small">Descubrir lo que no está escrito: inferir, relacionar ideas, idea principal, motivaciones. <i>Bloom: Comprender, Aplicar, Analizar.</i></span></div>
      <div class="card verde"><b>⚖️ (Reflexionar y evaluar)</b><br><span class="small">Juzgar el texto: propósito, postura del autor, efecto de los recursos. <i>Bloom: Evaluar.</i></span></div></div>
      <p class="small">También practicarás <b>(Vocabulario)</b> y <b>(Ortografía)</b> en los desafíos.</p>` },
    { e: 'sorpresa', t: 'Cómo está organizado', b: `<p>Hay <b>14 niveles</b>: de 1° básico a IV° medio, nivel universitario y adultos.</p>
      <p>Cada nivel tiene <b>365 textos</b> (¡uno para cada día del año!): cuentos, poemas, noticias, infografías, obras dramáticas, artículos y más. Cada texto trae <b>entre 4 y 65 preguntas</b>.</p>
      <p>📈 La dificultad sube <b>cada 10 textos</b> (eso es un <i>tramo</i>). Con los tramos crecen el largo de los textos, la cantidad de preguntas y lo difícil de las alternativas. Y el último tramo de un nivel se conecta con el primero del siguiente: todo el recorrido es una gran escalera de <b>${LEVELS.length * STEPS_PER_LEVEL} escalones</b>.</p>` },
    { e: 'pensando', t: 'El truco del detective: ¡tacha lo malo! ✂️', b: `<p>En las preguntas con alternativas, antes de elegir, <b>tacha</b> con el botón ✗ las alternativas que <b>sabes que están mal</b>:</p>
      <ol><li>Lee la pregunta y piensa tu respuesta <b>antes</b> de mirar las alternativas.</li><li>Lee cada alternativa y <b>compárala con el texto</b>: vuelve al párrafo.</li><li>Tacha las que el texto <b>contradice</b>, las que <b>no aparecen</b> en el texto y las que son verdad pero <b>no responden</b> lo que se pregunta.</li><li>Elige entre las que quedan la que <b>mejor y más exactamente</b> responde.</li></ol>
      <p>Las alternativas incorrectas se llaman <b>distractores</b>: están hechos para parecer correctos. Tacharlos te ayuda a no caer en la trampa. ¡Pruébalo aquí abajo!</p><div class="card amarillo" data-demo></div>` },
    { e: 'feliz', t: 'Tus herramientas de lectura', b: `<ul><li>🔢 <b>Párrafos numerados</b>: así es fácil decir “está en el párrafo 3”.</li><li>🖍️ <b>Destacador</b>: selecciona palabras o frases y píntalas de colores. Destaca ideas importantes, personajes o palabras difíciles.</li><li>📝 <b>Contador de palabras</b> en cada texto.</li><li>🎵 <b>Música para concentrarte</b> (botón en la barra de arriba).</li></ul>` },
    { e: 'celebra', t: 'Desafíos para jugar', b: `<p>En cada nivel hay <b>10 desafíos individuales</b>, cada vez más complejos, en tres formatos:</p>
      <ul><li>🗝️ <b>Sala de escape</b>: abre 9 candados con retos lectores.</li><li>🎲 <b>Tablero lector</b>: resuelve retos para lanzar el dado y avanzar.</li><li>🥕 <b>Laberinto de zanahorias</b>: guía a tu mascota y resuelve retos en las zanahorias doradas.</li></ul>
      <p>Los retos incluyen idea principal, personajes, motivaciones, función de párrafos, función de títulos e imágenes, vocabulario, ortografía y <b>sopas de letras</b>.</p>
      <p>🏋️ En el <b>Gimnasio de palabras</b> hay <b>100 juegos de vocabulario</b> (sinónimos, antónimos, palabras en contexto…) y <b>100 de ortografía</b> por nivel.</p><p>Y hay <b>10 desafíos en equipo</b> por nivel para jugar <b>al mismo tiempo entre 2 y 10 personas</b>: cada uno tiene un rol, conversan con sus avatares y votan las respuestas.</p>` },
    { e: 'amor', t: 'Puntos, premios y rachas', b: `<p>Cada respuesta correcta te da <b>puntos ⭐</b>. Las preguntas más difíciles dan más.</p><p>Puedes <b>canjear tus puntos en la Tienda 🎁</b> por objetos para tu avatar: gorros, lentes, bufandas, fondos, marcos, títulos y más.</p><p>Si lees un poquito cada día, tu <b>racha 🔥</b> crece y ganas <b>insignias</b>. ${teacher ? 'Tus estudiantes verán tus felicitaciones cuando las envíes desde 🛠️ Gestión: ¡su avatar se pondrá feliz!' : 'Tu docente puede enviarte felicitaciones: ¡tu avatar se pondrá muy feliz!'}</p>` },
  ];
  if (teacher) slides.push({ e: 'feliz', t: user.role === 'admin' ? 'Tu panel de creadora' : 'Tu panel docente', b: user.role === 'admin' ? `<p>Como creadora ves <b>todo</b>: docentes, cursos, estudiantes, resultados por habilidad y cada actividad. Entra con el botón 👑 Gestión de la barra de arriba.</p>` : `<p>En 🛠️ <b>Gestión</b> (barra de arriba) crea tus cursos: cada curso tiene un <b>código</b> que entregas a tus estudiantes. Solo verás a quienes se inscriban con tus códigos: sus puntajes, textos leídos, avance por habilidad y cada actividad.</p>` });
  let i = 0;
  const main = screen('<div class="slides" data-s></div>', again ? { bar: true } : { bar: 'mini', onSkip: () => { store.state.onboarded = true; store.persist(); avatarScreen(true); } });
  const draw = () => {
    const s = slides[i];
    $('[data-s]', main).innerHTML = `<div class="ona-talk"><div class="float">${avatarBox(onaAvatar(), s.e, 120)}</div><div class="bubble"><h2>${s.t}</h2>${s.b}</div></div>
      <div class="dots">${slides.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row" style="justify-content:center">${i > 0 ? '<button class="btn suave" data-prev>⬅ Atrás</button>' : ''}<button class="btn verde" data-next>${i < slides.length - 1 ? 'Siguiente ➜' : again ? 'Volver al juego' : '¡Crear mi avatar! 🐾'}</button></div>`;
    if ($('[data-demo]', main)) demoTachar($('[data-demo]', main));
    $('[data-next]', main).onclick = () => { if (i < slides.length - 1) { i++; draw(); } else if (again) home(); else { store.state.onboarded = true; store.persist(); avatarScreen(true); } };
    const p = $('[data-prev]', main); if (p) p.onclick = () => { i--; draw(); };
  };
  draw();
}

function demoTachar(el) {
  const q = { skill: 'localizar', task: 'info_compite', stem: 'Texto: «Lucía tiene un gato gris y un perro café. El gato duerme en la ventana.» ¿Dónde duerme el gato de Lucía?', options: ['En la cama de Lucía', 'En la ventana', 'Junto al perro café'], answer: 1, why: 'El texto dice: «El gato duerme en la ventana».', distractors: ['No aparece en el texto: se tacha.', '', 'El perro aparece en el texto, pero no se dice que el gato duerma con él: información que compite.'] };
  askQuestion(el, q, { onReact: () => { } }).then(() => { el.innerHTML = '<b>¡Así se hace! ✂️ Tachar primero te ayuda a pensar.</b>'; });
}

// ---------------- avatar ----------------
function avatarScreen(first = false) {
  const cur = JSON.parse(JSON.stringify(store.state.avatar || { base: user.role === 'admin' ? 'ona' : 'mafalda', equipped: {}, colors: {} }));
  const bases = user.role === 'admin' ? ['ona', ...PLAYABLE] : PLAYABLE;
  const main = screen(`<div class="card lila"><div class="ona-talk">${avatarBox(onaAvatar(), 'feliz', 80)}<div class="bubble"><b>${first ? '¡Elige a tu compañero/a de lectura!' : 'Personaliza tu avatar'}</b><br><span class="small">Todos están inspirados en las mascotas de la creadora del juego, más muchos otros animales: gatos, gorrión, ardilla, delfín, hámster, loro, demonio de Tasmania, koala, pingüino de Humboldt, zorro culpeo, pudú, conejo y chuncho. Después podrás vestirlos con premios de la tienda.</span></div></div></div>
    <div class="row" style="align-items:flex-start;margin-top:14px;gap:16px">
      <div class="card center" style="min-width:240px"><div data-prev></div><h3 data-name></h3><p class="small muted" data-desc></p>
        <div class="row" style="justify-content:center">${['feliz', 'pensando', 'sorpresa', 'celebra'].map((e) => `<button class="icon-btn" data-e="${e}">${{ feliz: '😊', pensando: '🤔', sorpresa: '😮', celebra: '🥳' }[e]}</button>`).join('')}</div></div>
      <div class="grow stack">
        <div class="pick">${bases.map((b) => `<button data-b="${b}">${avatarSVG({ base: b }, 'neutral', 90)}${BASES[b].photo ? `<img class="foto" src="${BASES[b].photo}" alt="Foto de ${BASES[b].name}">` : ''}${BASES[b].name}</button>`).join('')}</div>
        <div class="card" data-fur></div>
        <div class="card"><h3>Lo que tienes puesto</h3><div data-eq></div><p class="small muted">Consigue más cosas en la 🎁 Tienda con tus puntos.</p></div>
        <button class="btn verde" data-save>${first ? '¡Listo, a leer! 🐾' : 'Guardar'}</button>
      </div></div>`, { bar: first ? 'mini' : true });
  const draw = (expr = 'feliz') => {
    $('[data-prev]', main).innerHTML = avatarBox(cur, expr, 200);
    $('[data-name]', main).textContent = BASES[cur.base].name;
    $('[data-desc]', main).textContent = BASES[cur.base].desc;
    $$('[data-b]', main).forEach((b) => b.classList.toggle('on', b.dataset.b === cur.base));
    const fo = BASES[cur.base].furOptions;
    $('[data-fur]', main).innerHTML = fo ? `<h3>Color del pelaje</h3><div class="swatches">${fo.map((c) => `<button style="background:${c}" data-f="${c}" class="${(cur.fur || BASES[cur.base].fur) === c ? 'on' : ''}"></button>`).join('')}</div>` : `<h3>Color del collar</h3><div class="swatches">${ITEM_COLORS.map((c) => `<button style="background:${c}" data-col="${c}"></button>`).join('')}</div>`;
    $$('[data-f]', main).forEach((b) => (b.onclick = () => { cur.fur = b.dataset.f; draw(); }));
    $$('[data-col]', main).forEach((b) => (b.onclick = () => { cur.colors = { ...cur.colors, collar: b.dataset.col, sweater: b.dataset.col }; draw(); }));
    const owned = store.state.inventory.map(itemById).filter(Boolean);
    const slots = { head: 'Cabeza', eyes: 'Ojos', neck: 'Cuello', fx: 'Efecto', bg: 'Fondo', frame: 'Marco', title: 'Título' };
    $('[data-eq]', main).innerHTML = owned.length ? Object.entries(slots).map(([s, n]) => {
      const its = owned.filter((x) => x.slot === s); if (!its.length) return '';
      return `<div style="margin-bottom:6px"><b>${n}:</b> <select data-slot="${s}" style="width:auto"><option value="">(nada)</option>${its.map((x) => `<option value="${x.id}" ${cur.equipped?.[s] === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
        ${['head', 'eyes', 'neck', 'fx'].includes(s) ? `<span class="swatches" style="display:inline-flex">${ITEM_COLORS.slice(0, 5).map((c) => `<button style="background:${c};width:22px;height:22px" data-ic="${s}|${c}"></button>`).join('')}</span>` : ''}</div>`;
    }).join('') : '<p class="muted">Aún no tienes premios. ¡Lee y gana puntos!</p>';
    $$('[data-slot]', main).forEach((s) => (s.onchange = () => { cur.equipped = { ...cur.equipped, [s.dataset.slot]: s.value || null }; draw(); }));
    $$('[data-ic]', main).forEach((b) => (b.onclick = () => { const [s, c] = b.dataset.ic.split('|'); cur.colors = { ...cur.colors, [s]: c }; draw(); }));
  };
  $$('[data-b]', main).forEach((b) => (b.onclick = () => { cur.base = b.dataset.b; if (!BASES[cur.base].furOptions) delete cur.fur; draw('celebra'); audio.sfx('pop'); }));
  $$('[data-e]', main).forEach((b) => (b.onclick = () => draw(b.dataset.e)));
  $('[data-save]', main).onclick = async () => {
    store.state.avatar = cur; store.persist();
    try { await backend.updateProfile(user.id, { avatar: cur }); } catch { }
    audio.sfx('win'); home();
  };
  draw();
}

// ---------------- inicio ----------------
const TIPS = [
  'Antes de mirar las alternativas, intenta responder con tus palabras.',
  'Si dos alternativas parecen correctas, vuelve al párrafo: una suele ser más exacta.',
  'El título y las imágenes te dan pistas sobre el tema antes de leer.',
  'Destaca con un color los personajes y con otro lo que sienten.',
  'Las palabras “siempre”, “nunca” y “todos” suelen delatar a un distractor.',
  'Pregúntate: ¿para qué habrá escrito esto el autor?',
  'Si no conoces una palabra, mira las oraciones que la rodean.',
  'Una alternativa puede ser verdadera… ¡y aun así no responder la pregunta!',
];
async function home() {
  const s = store.state; const L = levelById(s.level);
  const content = await store.level(s.level);
  const done = Object.keys(s.texts).filter((k) => k.startsWith(s.level)).length;
  const kudos = await backend.myKudos(user).catch(() => []);
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const todayRead = (s.days[new Date().toLocaleDateString('sv-SE')] || 0) > 0;
  const main = screen(`<div class="card home-hero">
      <div data-mascot data-size="150" class="float">${avatarSVG(av(), kudos.length ? 'amor' : 'feliz', 150)}</div>
      <div><h1>¡Hola, ${esc(user.display_name.split(' ')[0])}! 🐾</h1>
        <p>${kudos.length ? `💌 <b>¡Tienes ${kudos.length} felicitación${kudos.length > 1 ? 'es' : ''}!</b>` : todayRead ? '¡Ya leíste hoy! Tu racha está a salvo. 🔥' : 'Lee un texto hoy para mantener tu racha 🔥.'}</p>
        <div class="row"><span class="pill">🎓 ${esc(L.name)}</span><span class="pill amarillo">⭐ ${s.points} puntos</span><span class="pill rosa">🔥 Racha: ${s.streak.count} día${s.streak.count === 1 ? '' : 's'}</span><span class="pill verde">📖 ${done} de ${TEXTS_PER_LEVEL} textos</span></div>
        <div class="ona-talk" style="margin-top:10px">${avatarBox(onaAvatar(), 'neutral', 54)}<div class="bubble small"><b>Consejo de Ona:</b> ${esc(tip)}</div></div>
      </div></div>
    <div data-kudos></div>
    <div class="modes" style="margin-top:16px">
      <button class="mode card celeste" data-go="textos"><span class="em">📚</span><h3>Leer textos</h3><span class="small">${content.texts.length} textos disponibles en ${esc(L.short)}. Tramo actual: ${specFor(s.level, Math.min(done + 1, TEXTS_PER_LEVEL)).step} de ${STEPS_PER_LEVEL}.</span></button>
      <button class="mode card lila" data-go="desafios"><span class="em">🗝️</span><h3>Desafíos individuales</h3><span class="small">Sala de escape, tablero y laberinto de zanahorias. ${Object.keys(s.challenges).filter((k) => k.startsWith(s.level)).length}/10 jugados.</span></button>
      <button class="mode card verde" data-go="grupo"><span class="em">🤝</span><h3>Desafíos en equipo</h3><span class="small">De 2 a 10 jugadores al mismo tiempo.</span></button>
      <button class="mode card rosa" data-go="gimnasio"><span class="em">🏋️</span><h3>Gimnasio de palabras</h3><span class="small">100 juegos de vocabulario y 100 de ortografía: sinónimos, antónimos, contexto, letras difíciles y más.</span></button>
      <button class="mode card lila" data-go="evaluaciones"><span class="em">📝</span><h3>Evaluaciones</h3><span class="small">20 pruebas de ${esc(L.short)} que suben de dificultad: comprensión, vocabulario, ortografía y contenidos. ${Object.keys(s.evals || {}).filter((k) => k.startsWith(s.level)).length}/${EVALS} rendidas.</span></button>
      ${staff() ? '<button class="mode card amarillo" data-go="revisar"><span class="em">👀</span><h3>Revisar contenido y pautas</h3><span class="small">Todos los textos, preguntas, desafíos y juegos con sus respuestas correctas, tal como los ven tus estudiantes.</span></button>' : ''}
      <button class="mode card celeste" data-go="contenidos"><span class="em">📘</span><h3>Contenidos</h3><span class="small">Lo que se aprende en cada curso (red de contenidos), habilidades, estrategias, SIMCE y PAES, y un glosario por tipo de texto.</span></button>
      <button class="mode card amarillo" data-go="palabras"><span class="em">📒</span><h3>Mis palabras</h3><span class="small">Las palabras que guardaste al leer, con su significado, 3 sinónimos y 3 antónimos.</span></button>
      <button class="mode card verde" data-go="ranking"><span class="em">🏆</span><h3>Ranking</h3><span class="small">De todo el juego, por nivel y por curso.</span></button>
      <button class="mode card amarillo" data-go="tienda"><span class="em">🎁</span><h3>Tienda de premios</h3><span class="small">Canjea tus puntos por cosas para tu avatar.</span></button>
    </div>
    ${user.role === 'student' && !user.class_code ? `<div class="card" style="margin-top:16px"><b>¿Tu docente te dio un código de curso?</b><div class="row" style="margin-top:6px"><input data-cc placeholder="Código de curso" style="max-width:220px;text-transform:uppercase"><button class="btn peq azul" data-join>Unirme</button></div></div>` : ''}`);
  $$('[data-go]', main).forEach((b) => (b.onclick = () => ({ textos: textsMap, desafios: challengesScreen, grupo: groupScreen, tienda: shopScreen, gimnasio: () => gymScreen('vocab'), revisar: viewerScreen, saber: () => saberScreen(), contenidos: () => contenidosScreen(), ranking: () => rankingScreen(), palabras: () => palabrasScreen(), evaluaciones: () => evalsScreen() }[b.dataset.go]())));
  const j = $('[data-join]', main);
  if (j) j.onclick = async () => { try { const n = await backend.joinClass(user.id, $('[data-cc]', main).value.trim()); user.class_code = $('[data-cc]', main).value.trim().toUpperCase(); toast(`¡Te uniste al curso ${esc(n.name || n)}!`); home(); } catch (e) { toast(esc(e.message)); } };
  if (kudos.length) {
    $('[data-kudos]', main).innerHTML = `<div class="card rosa" style="margin-top:14px">${kudos.map((k) => `<div class="row"><span style="font-size:2rem">${esc(k.sticker)}</span><div><b>${esc(k.from_name || 'Tu docente')}</b> te dice: ${esc(k.message || '¡Muy bien!')}</div></div>`).join('')}<button class="btn peq" data-seen style="margin-top:8px">¡Gracias! 💛</button></div>`;
    audio.sfx('win');
    $('[data-seen]', main).onclick = async () => { await backend.markKudosSeen(user, kudos.map((k) => k.id)); store.addPoints(10 * kudos.length); store.persist(); toast(`+${10 * kudos.length} ⭐ por tus felicitaciones`); home(); };
  }
}

// ---------------- niveles ----------------
function levelPicker() {
  const s = store.state;
  const m = modal(`<h2>🎓 Elige tu nivel</h2><p class="small muted">Puedes cambiar cuando quieras; tu avance en cada nivel queda guardado.</p>
    <div class="grid">${LEVELS.map((L) => { const d = Object.keys(s.texts).filter((k) => k.startsWith(L.id)).length; return `<button class="mode card ${L.id === s.level ? 'lila' : ''}" data-l="${L.id}" style="min-height:auto"><h3>${esc(L.name)}</h3><span class="small">${esc(L.ages)} · ${L.q[0]}–${L.q[1]} preguntas · ${L.w[0]}–${L.w[1]} palabras</span><br><span class="pill verde">${d}/${TEXTS_PER_LEVEL}</span></button>`; }).join('')}</div>`, { wide: true });
  $$('[data-l]', m.el).forEach((b) => (b.onclick = () => { store.state.level = b.dataset.l; store.persist(); m.close(); home(); }));
}

// ---------------- mapa de textos ----------------
async function textsMap() {
  const s = store.state; const L = levelById(s.level);
  const content = await store.level(s.level);
  const byN = Object.fromEntries(content.texts.map((t) => [t.n, t]));
  let html = `<div class="card celeste"><h2>📚 Textos de ${esc(L.name)}</h2><p class="small">${esc(L.focus)}</p>
    ${staff() ? STAFF_NOTE : ''}<p class="small"><b>Tipos de texto del nivel:</b> ${L.types.map(esc).join(' · ')}</p>
    <p class="small muted">Cada círculo es un texto. Se desbloquean en orden. La dificultad sube cada 10 textos (tramo). ${content.texts.length < TEXTS_PER_LEVEL ? `Disponibles ahora: <b>${content.texts.length}</b>; los marcados “pronto” se agregan con el generador de contenidos.` : ''}</p></div>`;
  for (let st = 0; st < STEPS_PER_LEVEL; st++) {
    const from = st * TEXTS_PER_STEP + 1, to = Math.min(TEXTS_PER_LEVEL, from + TEXTS_PER_STEP - 1);
    const spec = specFor(s.level, from);
    const anyAvail = Array.from({ length: to - from + 1 }, (_, i) => byN[from + i]).some(Boolean);
    if (!anyAvail && st > 2) { if (st === 3 || st === STEPS_PER_LEVEL - 1) html += `<div class="step-head"><b>${st === 3 ? `Tramos ${st + 1} a ${STEPS_PER_LEVEL}` : ''}</b><span class="bar"></span></div><p class="small muted">${st === 3 ? `Textos ${from}–${TEXTS_PER_LEVEL}: en preparación (hasta ${L.q[1]} preguntas y ${L.w[1]} palabras al final del nivel).` : ''}</p>`; continue; }
    html += `<div class="step-head"><b>Tramo ${st + 1}</b><span class="small muted">${spec.qCount} preguntas · ~${spec.words[1]} palabras · ${spec.distractors}</span><span class="bar"></span></div><div class="path">`;
    for (let n = from; n <= to; n++) {
      const t = byN[n]; const id = `${s.level}-T${String(n).padStart(3, '0')}`; const r = s.texts[id];
      const prevId = `${s.level}-T${String(n - 1).padStart(3, '0')}`;
      const unlocked = staff() || n === 1 || s.texts[prevId] || (t && !byN[n - 1]);
      const cls = !t ? 'soon' : r ? (r.best === r.total ? 'perfect' : 'done') : unlocked ? 'next' : 'locked';
      html += `<button class="node ${cls}" data-n="${n}" ${!t || (!unlocked && !r) ? 'disabled' : ''} title="${t ? esc(t.title) : 'Pronto'}">${r ? (r.best === r.total ? '⭐' : '✓') : n}<small>${t ? (r ? `${r.best}/${r.total}` : esc(t.type || '').slice(0, 9)) : 'pronto'}</small></button>`;
    }
    html += '</div>';
  }
  const main = screen(html);
  $$('[data-n]', main).forEach((b) => (b.onclick = () => readText(byN[+b.dataset.n])));
}

// ---------------- leer un texto ----------------
async function readText(t) {
  const s = store.state; const spec = specFor(s.level, t.n);
  const hl = (s.highlights[t.id] = s.highlights[t.id] || {});
  const t0 = Date.now();
  const main = screen(`<div class="row" style="margin-bottom:10px"><button class="btn suave peq" data-back>⬅ Mapa</button><span class="pill amarillo">${esc(stepLabel(spec))}</span><span class="pill">${esc(DISTRACTOR_INFO[spec.distractors].split(':')[0])}</span></div>
    <div class="reader"><article class="card text-card" data-text><h1>${esc(t.title)}</h1>${t.author ? `<div class="small muted" style="margin-top:-8px;margin-bottom:8px">${esc(t.author)}</div>` : ''}${metaHTML(t, spec)}<div data-body>${textHTML(t, hl)}</div>
      ${t.glossary && t.glossary.length ? `<div class="glossary card amarillo"><b>📚 Glosario</b><ul>${t.glossary.map((g) => `<li><b>${esc(g[0])}:</b> ${esc(g[1])}</li>`).join('')}</ul></div>` : ''}
      ${t.source ? `<p class="small muted">${esc(t.source)}</p>` : ''}</article>
    <aside class="card q-panel"><div class="row"><div data-mascot data-size="90">${avatarSVG(av(), 'neutral', 90)}</div><div class="grow"><b>¡A leer con calma!</b><br><span class="small">Lee el texto completo primero. Usa el destacador para marcar lo importante. Cuando quieras, empieza las preguntas.</span></div></div>
      <div class="row" style="margin-top:10px"><button class="btn verde" data-start>Comenzar preguntas (${t.questions.length}) ➜</button>${staff() ? '<button class="btn amarillo" data-pauta>🔑 Ver pauta completa</button>' : ''}</div>
      <div class="small muted" style="margin-top:8px">${esc(DISTRACTOR_INFO[spec.distractors])}</div><div data-q style="margin-top:12px"></div></aside></div>`);
  $('[data-back]', main).onclick = textsMap;
  const pb = $('[data-pauta]', main);
  if (pb) pb.onclick = () => { const qEl = $('[data-q]', main); const open = !qEl.dataset.pauta; qEl.dataset.pauta = open ? '1' : ''; pb.textContent = open ? '🙈 Ocultar pauta' : '🔑 Ver pauta completa'; qEl.innerHTML = open ? `<h3>🔑 Pauta docente</h3><p class="small muted">Solo la ven docentes y creadora.</p><p class="small"><b>Hoja de respuestas:</b></p>${answerKeyHTML(t)}${t.questions.map((q, i) => `<div class="card" style="margin:8px 0"><b>${i + 1}. ${esc(q.stem)}</b>${pautaHTML(q, t)}</div>`).join('')}` : ''; };
  enableHighlighter($('[data-text]', main), hl, () => store.persist(), { onWord: (w) => wordPopup(w, { store, source: t.title }) });
  $('[data-start]', main).onclick = async () => {
    $('[data-start]', main).remove(); $('[data-pauta]', main)?.remove();
    const qEl = $('[data-q]', main);
    let correct = 0, pts = 0; const sk = {};
    const prev = s.texts[t.id];
    const factor = prev ? 0.25 : 1;
    for (let i = 0; i < t.questions.length; i++) {
      const q = t.questions[i];
      const r = await askQuestion(qEl, q, { index: i, total: t.questions.length, hint: spec.step <= 20, onReact: react, text: t });
      store.recordAnswer(q.skill, r.ok);
      store.state.tachados += r.tachadosOk;
      sk[q.skill] = sk[q.skill] || { ok: 0, n: 0 }; sk[q.skill].n++;
      if (r.ok) { correct++; sk[q.skill].ok++; const p = Math.round(pointsFor(spec, q.skill) * factor); pts += p; audio.sfx('ok'); } else audio.sfx('bad');
      if (window.innerWidth < 900) qEl.scrollIntoView({ behavior: 'smooth' });
    }
    const total = t.questions.length; const perfect = correct === total;
    if (perfect) pts += Math.round(20 * factor);
    store.addPoints(pts);
    const best = Math.max(prev ? prev.best : 0, correct);
    store.state.texts[t.id] = { best, total, tries: (prev ? prev.tries : 0) + 1, date: new Date().toISOString() };
    store.logAttempt({ kind: 'texto', level: s.level, item_id: t.id, score: correct, total, points: pts, skills: sk, duration_s: (Date.now() - t0) / 1000 });
    store.persist();
    react(perfect ? 'celebra' : correct / total >= 0.6 ? 'feliz' : 'triste');
    audio.sfx(perfect ? 'win' : 'coin');
    const nextT = (await store.level(s.level)).texts.find((x) => x.n === t.n + 1);
    qEl.innerHTML = `<div class="center"><h2>${perfect ? '¡Perfecto! 🌟' : correct / total >= 0.6 ? '¡Muy bien! 🎉' : '¡Buen intento! 💪'}</h2>
      <p>Respondiste bien <b>${correct} de ${total}</b> preguntas.</p><p class="pill amarillo" style="font-size:1.1rem">+${pts} ⭐</p>
      <div class="bars">${Object.entries(sk).map(([k, v]) => `<div class="b"><div class="t"><span>${esc(SKILLS[k]?.label || k)}</span><span>${v.ok}/${v.n}</span></div><div class="track"><i style="width:${(v.ok / v.n) * 100}%;background:${SKILLS[k]?.color}"></i></div></div>`).join('')}</div>
      ${prev ? '<p class="small muted">Como ya habías leído este texto, los puntos valen un 25%.</p>' : ''}
      <div class="row" style="justify-content:center;margin-top:10px">${nextT ? '<button class="btn verde" data-next>Siguiente texto ➜</button>' : ''}<button class="btn suave" data-map>Volver al mapa</button><button class="btn suave" data-again>Repetir</button></div></div>`;
    const nx = $('[data-next]', qEl); if (nx) nx.onclick = () => readText(nextT);
    $('[data-map]', qEl).onclick = textsMap; $('[data-again]', qEl).onclick = () => readText(t);
  };
}

// ---------------- desafíos individuales ----------------
async function challengesScreen() {
  const s = store.state; const L = levelById(s.level);
  const cards = Array.from({ length: 10 }, (_, i) => {
    const k = i + 1; const id = `${s.level}-D${String(k).padStart(2, '0')}`; const f = challengeFormat(k); const r = s.challenges[id];
    const unlocked = staff() || k === 1 || s.challenges[`${s.level}-D${String(k - 1).padStart(2, '0')}`];
    return `<button class="mode card ${r ? 'verde' : unlocked ? 'lila' : ''}" data-k="${k}" ${unlocked ? '' : 'disabled style="opacity:.5"'}><span class="em">${FORMATS[f].icon}</span><h3>Desafío ${k}: ${esc(FORMATS[f].name)}</h3><span class="small">${esc(FORMATS[f].desc)}</span><br><span class="stars" style="font-size:1.2rem">${r ? '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : unlocked ? '¡Juega!' : '🔒'}</span><br><span class="small muted">Dificultad ${'●'.repeat(Math.ceil(k / 2))}${'○'.repeat(5 - Math.ceil(k / 2))}${k >= 4 ? ' · con reloj' : ''}</span></button>`;
  }).join('');
  const main = screen(`<div class="card lila"><h2>🗝️ Desafíos individuales · ${esc(L.name)}</h2>${staff() ? STAFF_NOTE : ''}<p>10 desafíos, cada uno con <b>9 pruebas</b>: idea principal, personajes, motivaciones, función de párrafo, función de título o imagen, vocabulario, ortografía, sopa de letras y un reto final. Se vuelven más complejos: menos ayudas, reloj y sopas de letras más grandes.</p></div><div class="modes" style="margin-top:14px">${cards}</div>`);
  $$('[data-k]', main).forEach((b) => (b.onclick = () => playChallenge(+b.dataset.k)));
}

async function playChallenge(k) {
  const s = store.state; const content = await store.level(s.level);
  const id = `${s.level}-D${String(k).padStart(2, '0')}`; const f = challengeFormat(k);
  const main = screen(`<div class="row" style="margin-bottom:10px"><button class="btn suave peq" data-back>⬅ Desafíos</button><div class="grow"></div><div data-mascot data-size="70">${avatarSVG(av(), 'neutral', 70)}</div></div><div data-g></div>`);
  $('[data-back]', main).onclick = challengesScreen;
  const t0 = Date.now();
  if (!content.texts.length) { $('[data-g]', main).innerHTML = '<div class="card">Este nivel aún no tiene textos cargados.</div>'; return; }
  const res = await PLAYERS[f]($('[data-g]', main), { content, id, k, avatar: av(), onReact: react });
  const st = starsFor(res.correct, res.total);
  const prev = s.challenges[id];
  const sk = {};
  res.results.forEach((r) => { if (!r) return; store.recordAnswer(r.skill, r.ok); sk[r.skill] = sk[r.skill] || { ok: 0, n: 0 }; sk[r.skill].n++; if (r.ok) sk[r.skill].ok++; store.state.tachados += r.tachadosOk || 0; });
  let pts = Math.round(res.correct * 12 * (1 + k / 10) + (res.bonus || 0) + st * 15);
  if (prev && prev.stars >= st) pts = Math.round(pts * 0.25);
  store.addPoints(pts);
  s.challenges[id] = { stars: Math.max(st, prev ? prev.stars : 0), best: Math.max(res.correct, prev ? prev.best : 0), date: new Date().toISOString() };
  store.logAttempt({ kind: 'desafio', level: s.level, item_id: id, score: res.correct, total: res.total, points: pts, skills: sk, duration_s: (Date.now() - t0) / 1000 });
  store.persist();
  react(st >= 2 ? 'celebra' : st === 1 ? 'feliz' : 'triste'); audio.sfx(st ? 'win' : 'bad');
  $('[data-g]', main).innerHTML = `<div class="card center"><h2>${esc(res.story || '')}</h2><div class="stars">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</div><p>Pruebas superadas: <b>${res.correct} de ${res.total}</b></p><p class="pill amarillo" style="font-size:1.1rem">+${pts} ⭐</p>
    <div class="row" style="justify-content:center">${k < 10 ? '<button class="btn verde" data-nx>Siguiente desafío ➜</button>' : ''}<button class="btn suave" data-again>Jugar otra vez</button><button class="btn suave" data-list>Ver desafíos</button></div></div>`;
  const nx = $('[data-nx]', main); if (nx) nx.onclick = () => playChallenge(k + 1);
  $('[data-again]', main).onclick = () => playChallenge(k); $('[data-list]', main).onclick = challengesScreen;
}

// ---------------- desafíos en equipo ----------------
async function groupScreen() {
  const s = store.state; const content = await store.level(s.level);
  const main = screen('<div data-gr></div>');
  const t0 = Date.now();
  groupLobby({
    el: $('[data-gr]', main), user, avatar: av(), levelId: s.level, content,
    onLeave: home,
    onFinish: (r) => {
      const id = `${s.level}-G${String(r.g).padStart(2, '0')}`; const prev = s.groups[id];
      const sk = {}; r.hist.forEach((h) => { store.recordAnswer(h.skill, h.ok); sk[h.skill] = sk[h.skill] || { ok: 0, n: 0 }; sk[h.skill].n++; if (h.ok) sk[h.skill].ok++; });
      let pts = Math.round(r.correct * 15 + r.stars * 40 + r.members * 5);
      if (prev && prev.stars >= r.stars) pts = Math.round(pts * 0.25);
      store.addPoints(pts); s.groups[id] = { stars: Math.max(r.stars, prev ? prev.stars : 0), date: new Date().toISOString() };
      store.logAttempt({ kind: 'grupal', level: s.level, item_id: id, score: r.correct, total: r.total, points: pts, skills: sk, duration_s: (Date.now() - t0) / 1000 });
      store.persist(); toast(`🤝 +${pts} ⭐ por el trabajo en equipo`); home();
    },
  });
}


// ---------------- gimnasio de palabras ----------------
async function gymScreen(kind = 'vocab') {
  const s = store.state; s.gym = s.gym || {}; const L = levelById(s.level);
  const content = await store.level(s.level);
  const pre = `${s.level}-${kind === 'vocab' ? 'V' : 'O'}`;
  const tiles = Array.from({ length: GYM_GAMES }, (_, i) => {
    const n = i + 1; const id = `${pre}${String(n).padStart(3, '0')}`; const r = s.gym[id]; const info = gymGameInfo(kind, n);
    const unlocked = staff() || n === 1 || s.gym[`${pre}${String(n - 1).padStart(3, '0')}`];
    const cls = r ? (r.best === r.total ? 'perfect' : 'done') : unlocked ? 'next' : 'locked';
    return `<button class="node ${cls}" data-g="${n}" ${unlocked || r ? '' : 'disabled'} title="${esc(info.name)}">${r ? (r.best === r.total ? '⭐' : '✓') : info.icon}<small>${n}</small></button>`;
  }).join('');
  const bankN = kind === 'vocab' ? (content.vocab || []).length : (content.ortho || []).length;
  const main = screen(`<div class="card rosa"><h2>🏋️ Gimnasio de palabras · ${esc(L.short)}</h2>${staff() ? STAFF_NOTE : ''}
    <div class="tabs" style="max-width:460px"><button data-k="vocab" class="${kind === 'vocab' ? 'on' : ''}">📚 Vocabulario (100)</button><button data-k="orto" class="${kind === 'orto' ? 'on' : ''}">✏️ Ortografía (100)</button></div>
    <p class="small">${kind === 'vocab' ? 'Significado, sinónimos, antónimos, palabra en contexto, unir palabras con su significado, letras desordenadas y palabra escondida.' : '¿Cuál está bien escrita?, completa la letra (b/v, c/s/z, g/j, ll/y, h), escucha y escribe, detecta el error y retos mixtos.'} Cada juego tiene entre 5 y 9 retos; desde el juego 51 hay reloj.</p>
    <p class="small muted">Banco del nivel: ${bankN} ${kind === 'vocab' ? 'palabras' : 'casos de ortografía'}.</p></div>
    <div class="path" style="margin-top:14px">${tiles}</div>`);
  $$('[data-k]', main).forEach((b) => (b.onclick = () => gymScreen(b.dataset.k)));
  $$('[data-g]', main).forEach((b) => (b.onclick = () => playGymGame(kind, +b.dataset.g)));
}
async function playGymGame(kind, n) {
  const s = store.state; const content = await store.level(s.level);
  const g = buildGym(content, s.level, kind, n);
  const id = `${s.level}-${kind === 'vocab' ? 'V' : 'O'}${String(n).padStart(3, '0')}`;
  const main = screen(`<div class="row" style="margin-bottom:10px"><button class="btn suave peq" data-back>⬅ Gimnasio</button><span class="pill rosa">${g.info.icon} Juego ${n} · ${esc(g.info.name)}</span><div class="grow"></div><div data-mascot data-size="70">${avatarSVG(av(), 'neutral', 70)}</div></div><div class="card" data-play></div>`);
  $('[data-back]', main).onclick = () => gymScreen(kind);
  if ((kind === 'vocab' ? content.vocab : content.ortho || []).length < 4) { $('[data-play]', main).innerHTML = 'Este nivel aún no tiene banco de palabras suficiente.'; return; }
  const t0 = Date.now();
  const r = await playGym($('[data-play]', main), g, { onReact: react });
  const skill = kind === 'vocab' ? 'vocabulario' : 'ortografia';
  const sk = s.skills[skill] || (s.skills[skill] = { ok: 0, n: 0 }); sk.ok += r.correct; sk.n += r.total;
  const prev = s.gym[id];
  let pts = Math.round(r.correct * 6 * (1 + n / 100) + (r.correct === r.total ? 10 : 0));
  if (prev && prev.best >= r.correct) pts = Math.round(pts * 0.25);
  store.addPoints(pts);
  s.gym[id] = { best: Math.max(r.correct, prev ? prev.best : 0), total: r.total, date: new Date().toISOString() };
  store.logAttempt({ kind: 'gimnasio', level: s.level, item_id: id, score: r.correct, total: r.total, points: pts, skills: { [skill]: { ok: r.correct, n: r.total } }, duration_s: (Date.now() - t0) / 1000 });
  store.persist();
  react(r.correct === r.total ? 'celebra' : r.correct / r.total >= 0.6 ? 'feliz' : 'triste'); audio.sfx('coin');
  $('[data-play]', main).innerHTML = `<div class="center"><h2>${r.correct === r.total ? '¡Perfecto! 🌟' : '¡Buen trabajo! 💪'}</h2><p>Lograste <b>${r.correct} de ${r.total}</b>.</p><p class="pill amarillo" style="font-size:1.1rem">+${pts} ⭐</p>
    <div class="row" style="justify-content:center">${n < GYM_GAMES ? '<button class="btn verde" data-nx>Siguiente juego ➜</button>' : ''}<button class="btn suave" data-again>Repetir</button><button class="btn suave" data-list>Ver juegos</button></div></div>`;
  const nx = $('[data-nx]', main); if (nx) nx.onclick = () => playGymGame(kind, n + 1);
  $('[data-again]', main).onclick = () => playGymGame(kind, n); $('[data-list]', main).onclick = () => gymScreen(kind);
}

// ---------------- tienda ----------------
function shopScreen() {
  const s = store.state;
  const cats = { head: '🎩 Cabeza', eyes: '👓 Ojos', neck: '🧣 Cuello', fx: '✨ Efectos', bg: '🖼️ Fondos', frame: '🖼️ Marcos', title: '🏷️ Títulos', music: '🎵 Música' };
  const main = screen(`<div class="card amarillo"><div class="row"><h2 class="grow">🎁 Tienda de premios</h2><span class="pill amarillo" style="font-size:1.2rem">⭐ ${s.points}</span></div><p class="small">Canjea tus puntos por objetos para tu avatar. Lo que compras es tuyo para siempre: póntelo o sácatelo desde “Mi avatar”.</p></div>
    ${Object.entries(cats).map(([slot, name]) => `<h3 style="margin-top:18px">${name}</h3><div class="shop">${ITEMS.filter((i) => i.slot === slot).sort((a, b) => a.price - b.price).map((it) => {
      const owned = s.inventory.includes(it.id); const on = s.avatar?.equipped?.[slot] === it.id || (slot === 'music' && s.settings.theme === it.music);
      const preview = it.svg || it.bg || it.frame ? avatarBox({ ...av(), equipped: { ...(av().equipped || {}), [slot]: it.id } }, 'feliz', 90) : `<div style="font-size:2.4rem">${slot === 'title' ? '🏷️' : '🎵'}</div>`;
      return `<div class="item ${owned ? 'owned' : ''}">${preview}<b class="small">${esc(it.name)}</b>${owned ? `<button class="btn peq ${on ? 'suave' : 'verde'}" data-eq="${it.id}">${on ? 'Quitar' : 'Usar'}</button>` : `<span class="price">⭐ ${it.price}</span><button class="btn peq amarillo" data-buy="${it.id}" ${s.points < it.price ? 'disabled' : ''}>Canjear</button>`}</div>`;
    }).join('')}</div>`).join('')}`);
  $$('[data-buy]', main).forEach((b) => (b.onclick = async () => {
    const it = itemById(b.dataset.buy);
    if (s.points < it.price) return;
    if (!(await confirmBox(`¿Canjear «${esc(it.name)}» por ${it.price} ⭐?`))) return;
    s.points -= it.price; s.inventory.push(it.id); equip(it); store.persist(); audio.sfx('win'); toast(`¡${esc(it.name)} es tuyo! 🎉`); shopScreen();
  }));
  $$('[data-eq]', main).forEach((b) => (b.onclick = () => { equip(itemById(b.dataset.eq), true); store.persist(); shopScreen(); }));
}
function equip(it, toggle = false) {
  const s = store.state;
  if (it.slot === 'music') { s.settings.theme = toggle && s.settings.theme === it.music ? 'calma' : it.music; if (s.settings.music) audio.setTheme(s.settings.theme); return; }
  s.avatar = s.avatar || { base: 'mafalda' }; s.avatar.equipped = s.avatar.equipped || {};
  s.avatar.equipped[it.slot] = toggle && s.avatar.equipped[it.slot] === it.id ? null : it.id;
  backend.updateProfile(user.id, { avatar: s.avatar }).catch(() => { });
}

// ---------------- mapa de progreso ----------------
function progressModal() {
  const s = store.state; const idx = levelIndex(s.level);
  const totalDone = Object.keys(s.texts).length;
  const lvlDone = (id) => Object.keys(s.texts).filter((k) => k.startsWith(id)).length;
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = d.toLocaleDateString('sv-SE'); return { k, v: s.days[k] || 0, l: d.toLocaleDateString('es-CL', { weekday: 'narrow' }) }; });
  const maxD = Math.max(1, ...days.map((d) => d.v));
  const doneCur = lvlDone(s.level); const spec = specFor(s.level, Math.min(TEXTS_PER_LEVEL, doneCur + 1));
  modal(`<h2>🗺️ Mi mapa de progreso</h2>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">
      <div class="card stat"><b>⭐ ${s.points}</b>puntos para canjear</div><div class="card stat"><b>${s.earned}</b>puntos ganados</div>
      <div class="card stat"><b>📖 ${totalDone}</b>textos leídos</div><div class="card stat"><b>🔥 ${s.streak.count}</b>días de racha (récord ${s.streak.best})</div>
      <div class="card stat"><b>🗝️ ${Object.keys(s.challenges).length}</b>desafíos</div><div class="card stat"><b>⏱️ ${s.minutes}</b>minutos jugados</div></div>
    <h3 style="margin-top:16px">Escalera lectora (14 niveles)</h3>
    <div class="level-ladder">${LEVELS.map((L, i) => `<span class="${i === idx ? 'on' : lvlDone(L.id) >= TEXTS_PER_LEVEL ? 'done' : ''}" title="${esc(L.name)}">${esc(L.short)}<br>${lvlDone(L.id)}</span>`).join('')}</div>
    <p class="small">Estás en <b>${esc(levelById(s.level).name)}</b>, ${esc(stepLabel(spec))}. ${doneCur}/${TEXTS_PER_LEVEL} textos del nivel.</p>
    <div class="track" style="height:14px;border-radius:7px;background:#eeeaf8;overflow:hidden"><i style="display:block;height:100%;width:${(doneCur / TEXTS_PER_LEVEL) * 100}%;background:linear-gradient(90deg,#9ccbf0,#b9a7f2)"></i></div>
    <h3 style="margin-top:16px">Avance por habilidad</h3>
    <div class="bars">${Object.entries(SKILLS).map(([k, sk]) => { const v = s.skills[k] || { ok: 0, n: 0 }; const p = v.n ? Math.round((v.ok / v.n) * 100) : 0; return `<div class="b"><div class="t"><span>${esc(sk.label)} <span class="muted small">(${esc(sk.bloom)})</span></span><span>${v.n ? `${p}% · ${v.ok}/${v.n}` : 'sin datos'}</span></div><div class="track"><i style="width:${p}%;background:${sk.color}"></i></div></div>`; }).join('')}</div>
    <h3 style="margin-top:16px">Mis últimos 14 días</h3>
    <div style="display:flex;gap:4px;align-items:flex-end;height:80px">${days.map((d) => `<div style="flex:1;text-align:center"><div title="${d.k}: ${d.v} pts" style="height:${(d.v / maxD) * 60 + 2}px;background:var(--lila-2);border-radius:6px"></div><span class="small">${d.l}</span></div>`).join('')}</div>
    <h3 style="margin-top:16px">Insignias (${s.badges.length}/${BADGES.length})</h3>
    <div class="badges">${BADGES.map((b) => `<div class="badge ${s.badges.includes(b.id) ? '' : 'off'}"><div class="i">${b.icon}</div><b>${esc(b.name)}</b><div class="muted">${esc(b.desc)}</div></div>`).join('')}</div>`, { wide: true });
}

// ---------------- panel ----------------
function dashboardScreen() {
  const main = screen('<div class="row" style="margin-bottom:10px"><button class="btn amarillo" data-rev>👀 Revisar contenido y pautas</button></div><div data-dash></div>');
  $('[data-rev]', main).onclick = () => viewerScreen();
  renderDashboard($('[data-dash]', main), user);
}

function viewerScreen() {
  const main = screen('<div data-view></div>');
  renderViewer($('[data-view]', main), {
    loadLevel: (lv) => store.level(lv), levelId: store.state.level,
    onPlay: ({ what, level, n, text }) => {
      if (store.state.level !== level) { store.state.level = level; store.persist(); }
      if (what === 'texto' && text) readText(text); else playChallenge(n);
    },
  });
}

// ---------------- rincón del saber ----------------
function saberScreen(cat = SABER[0].id, q = '') {
  const lvlTag = (l) => (l === 'B' ? '<span class="pill verde small">Básica</span>' : '<span class="pill lila small">7° básico en adelante</span>');
  const card = (it) => `<details class="card" style="margin:6px 0;padding:10px 14px"><summary style="cursor:pointer;font-weight:800">${esc(it[0])}</summary>
    <p style="margin:8px 0 4px">${esc(it[1])}</p>${it[2] ? `<p class="small" style="margin:4px 0"><b>Ejemplo:</b> ${esc(it[2])}</p>` : ''}${lvlTag(it[3])}</details>`;
  let body = '';
  if (q.trim()) {
    const nq = norm(q.trim());
    const hits = [];
    SABER.forEach((c) => c.groups.forEach((g) => g.items.forEach((it) => { if (norm(it[0] + ' ' + it[1] + ' ' + it[2]).includes(nq)) hits.push([c, it]); })));
    body = `<div class="card"><h3>Resultados para «${esc(q)}» (${hits.length})</h3>${hits.length ? hits.map(([c, it]) => `<p class="small muted" style="margin:10px 0 0">${c.icon} ${esc(c.name)}</p>${card(it)}`).join('') : '<p>No encontré nada. Prueba con otra palabra, por ejemplo «metáfora», «tesis» o «tilde».</p>'}</div>`;
  } else {
    const c = SABER.find((x) => x.id === cat) || SABER[0];
    body = `<div class="card ${c.color}"><h2>${c.icon} ${esc(c.name)}</h2><p>${esc(c.intro)}</p></div>` +
      c.groups.map((g) => `<div class="card" style="margin-top:10px"><h3>${esc(g.title)}</h3>${g.items.map(card).join('')}</div>`).join('');
  }
  const main = screen(`<div class="card amarillo"><div class="ona-talk">${avatarBox(onaAvatar(), 'pensando', 70)}<div class="bubble"><b>💡 Glosario por tipo de texto</b> <button class="btn suave peq" data-vercont>📘 Ver contenidos por curso</button><br><span class="small">¿Tienes una duda? Elige un tipo de texto o busca una palabra. Toca cada tema para ver la explicación y un ejemplo.</span></div></div>
      <div class="row" style="margin-top:10px"><input data-q placeholder="Buscar: metáfora, tesis, tilde, conector…" value="${esc(q)}" style="max-width:420px"><button class="btn azul peq" data-buscar>Buscar</button>${q ? '<button class="btn suave peq" data-limpiar>Ver por tipo de texto</button>' : ''}</div></div>
    <div class="tabs" style="margin-top:12px;flex-wrap:wrap">${SABER.map((c) => `<button data-cat="${c.id}" class="${!q && c.id === cat ? 'on' : ''}">${c.icon} ${esc(c.name)}</button>`).join('')}</div>
    <div style="margin-top:12px">${body}</div>`);
  const input = $('[data-q]', main);
  $('[data-vercont]', main).onclick = () => contenidosScreen();
  $('[data-buscar]', main).onclick = () => saberScreen(cat, input.value);
  input.onkeydown = (e) => { if (e.key === 'Enter') saberScreen(cat, input.value); };
  const lim = $('[data-limpiar]', main); if (lim) lim.onclick = () => saberScreen(cat, '');
  $$('[data-cat]', main).forEach((b) => (b.onclick = () => saberScreen(b.dataset.cat, '')));
}

// ---------------- contenidos y ranking ----------------
function contenidosScreen(tab, curso) {
  const main = screen('<div data-cont></div>');
  renderContenidos($('[data-cont]', main), { levelId: store.state.level, tab, curso, onSaber: (q) => saberScreen(SABER[0].id, q || '') });
}
function palabrasScreen() {
  const main = screen('<div data-pal></div>');
  renderPalabras($('[data-pal]', main), { store });
}
function rankingScreen() {
  const main = screen('<div data-rank></div>');
  renderRanking($('[data-rank]', main), { me: user, backend, levelId: store.state.level });
}

// ---------------- evaluaciones (20 por nivel) ----------------
const EVAL_TYPE = { texto: '📚 Comprensión lectora', vocab: '📖 Vocabulario en contexto', orto: '✏️ Ortografía', concepto: '📘 Contenidos de Lengua' };
const evalId = (lv, n) => `${lv}-E${String(n).padStart(2, '0')}`;
async function evalsScreen() {
  const s = store.state; s.evals = s.evals || {}; const L = levelById(s.level);
  const groups = [['Inicial', 1, 5, 'verde'], ['Intermedia', 6, 10, 'celeste'], ['Avanzada', 11, 15, 'lila'], ['Experta', 16, 20, 'rosa']];
  const tile = (n) => {
    const r = s.evals[evalId(s.level, n)]; const prev = s.evals[evalId(s.level, n - 1)];
    const unlocked = staff() || n === 1 || (prev && prev.passed);
    const cls = r ? (r.best === r.total ? 'perfect' : r.passed ? 'done' : 'next') : unlocked ? 'next' : 'locked';
    return `<button class="node ${cls}" data-e="${n}" ${unlocked || r ? '' : 'disabled'} title="Evaluación ${n}">${r ? (r.passed ? '✓' : '↻') : unlocked ? '📝' : '🔒'}<small>${n}${r ? ` · ${String(r.nota).replace('.', ',')}` : ''}</small></button>`;
  };
  const main = screen(`<div class="card lila"><h2>📝 Evaluaciones · ${esc(L.name)}</h2>${staff() ? STAFF_NOTE : ''}
    <p>20 evaluaciones que suben de dificultad. Cada una mezcla <b>comprensión lectora</b>, <b>vocabulario en contexto</b>, <b>ortografía</b> y <b>contenidos de Lengua</b>. Se aprueban con el <b>60 %</b> (nota 4,0) y así se abre la siguiente.</p>
    <p class="small">🟢 1-5 Inicial: un texto, más preguntas de localizar y ayuda para tachar. 🔵 6-10 Intermedia: más preguntas de interpretar. 🟣 11-15 Avanzada: ${levelIndex(s.level) <= 2 ? 'preguntas más difíciles' : 'dos textos'} y reloj. 🌸 16-20 Experta: más preguntas de reflexionar y menos tiempo.</p></div>
    ${groups.map(([name, a, b, color]) => `<div class="card ${color}" style="margin-top:12px"><h3 style="margin:0 0 8px">${name} (${a} a ${b})</h3><div class="path">${Array.from({ length: b - a + 1 }, (_, i) => tile(a + i)).join('')}</div></div>`).join('')}`);
  $$('[data-e]', main).forEach((b) => (b.onclick = () => playEval(+b.dataset.e)));
}
function evalPautaModal(ev, n) {
  const L = levelById(store.state.level);
  modal(`<h2>🔑 Pauta · Evaluación ${n} · ${esc(L.short)}</h2><p class="small muted">Solo la ven docentes y la creadora. ${ev.items.length} preguntas · textos: ${ev.texts.map((t) => `«${esc(t.title)}»`).join(' y ')}.</p>
    <div class="row" style="margin:6px 0 10px">${ev.items.map((it, i) => `<span class="pill"><b>${i + 1}</b> → ${'ABCDE'[it.q.answer]}</span>`).join(' ')}</div>
    ${ev.items.map((it, i) => `<div class="card" style="margin-top:10px"><div class="small muted">${EVAL_TYPE[it.type]}${it.type === 'texto' ? ` · «${esc(ev.texts[it.textIdx].title)}»` : ''}</div><b>${i + 1}. ${esc(it.q.stem)}</b>${it.q.context ? `<div class="box-info small">${esc(it.q.context)}</div>` : ''}${pautaHTML(it.q, it.type === 'texto' ? ev.texts[it.textIdx] : null)}</div>`).join('')}`, { wide: true });
}
async function playEval(n) {
  const s = store.state; s.evals = s.evals || {}; const content = await store.level(s.level); const L = levelById(s.level);
  const ev = buildEval(content, s.level, n); const sp = ev.spec; const id = evalId(s.level, n);
  const main = screen(`<div class="row" style="margin-bottom:10px"><button class="btn suave peq" data-back>⬅ Evaluaciones</button><span class="pill lila">📝 Evaluación ${n} de ${EVALS} · ${esc(sp.label)}</span><div class="grow"></div><div data-mascot data-size="70">${avatarSVG(av(), 'neutral', 70)}</div></div><div class="card" data-play></div>`);
  $('[data-back]', main).onclick = () => evalsScreen();
  const box = $('[data-play]', main);
  if (!ev.items.length) { box.innerHTML = 'Este nivel aún no tiene contenido suficiente para evaluar.'; return; }
  const count = (t) => ev.items.filter((x) => x.type === t).length;
  const prev = s.evals[id];
  box.innerHTML = `<h2>📝 Evaluación ${n} · ${esc(L.short)}</h2>
    <p>Tiene <b>${ev.items.length} preguntas</b>:</p><ul>${Object.keys(EVAL_TYPE).filter(count).map((t) => `<li>${EVAL_TYPE[t]}: ${count(t)}</li>`).join('')}</ul>
    <p>📖 Texto${ev.texts.length > 1 ? 's' : ''}: ${ev.texts.map((t) => `<b>${esc(t.title)}</b>`).join(' y ')}. Puedes volver a leerlo${ev.texts.length > 1 ? 's' : ''} en cada pregunta.</p>
    ${sp.seconds ? `<p>⏱️ Tienes <b>${sp.seconds} segundos</b> por pregunta. Si se acaba el tiempo puedes responder igual, pero sin puntos extra.</p>` : '<p>Sin reloj: tómate tu tiempo.</p>'}
    <p class="small muted">Se aprueba con el 60 % (nota 4,0).${prev ? ` Tu mejor resultado: ${prev.best} de ${prev.total} (nota ${String(prev.nota).replace('.', ',')}).` : ''}</p>
    <div class="row"><button class="btn verde" data-start>¡Comenzar! ✏️</button>${staff() ? '<button class="btn amarillo" data-pauta>🔑 Ver pauta completa</button>' : ''}</div>`;
  const pb = $('[data-pauta]', box); if (pb) pb.onclick = () => evalPautaModal(ev, n);
  await new Promise((r) => ($('[data-start]', box).onclick = r));
  const t0 = Date.now(); let ok = 0, bonus = 0; const byType = {}; const skillsAcc = {};
  let lastText = -1;
  for (let i = 0; i < ev.items.length; i++) {
    const it = ev.items[i]; const q = it.q;
    let extraTop = '';
    if (it.type === 'texto') {
      const t = ev.texts[it.textIdx]; const first = lastText !== it.textIdx; lastText = it.textIdx;
      extraTop += `<details class="card" style="margin-bottom:10px" ${first ? 'open' : ''}><summary style="cursor:pointer;font-weight:800">📖 ${esc(t.title)} (toca para ${first ? 'ocultar' : 'leer'})</summary><div class="text-card" data-wordable="${esc(t.title)}" style="margin-top:10px">${metaHTML(t)}${textHTML(t)}</div></details>`;
    } else extraTop += `<div class="pill" style="margin-bottom:8px">${EVAL_TYPE[it.type]}</div>`;
    if (sp.seconds) extraTop += `<div class="pill amarillo" data-clock>⏱️ ${sp.seconds}s</div>`;
    const p = askQuestion(box, q, { index: i, total: ev.items.length, hint: sp.hints, onReact: react, extraTop, text: it.type === 'texto' ? ev.texts[it.textIdx] : null });
    let left = sp.seconds, late = false, timer = null;
    if (sp.seconds) timer = setInterval(() => { left--; const c = $('[data-clock]', box); if (c) c.textContent = left > 0 ? `⏱️ ${left}s` : '⏱️ ¡Tiempo! Responde igual, sin puntos extra.'; if (left <= 0) { late = true; clearInterval(timer); } }, 1000);
    const res = await p; clearInterval(timer);
    const bt = byType[it.type] || (byType[it.type] = { ok: 0, n: 0 }); bt.n++;
    const sk = it.type === 'vocab' ? 'vocabulario' : it.type === 'orto' ? 'ortografia' : (q.skill || 'interpretar');
    const sa = skillsAcc[sk] || (skillsAcc[sk] = { ok: 0, n: 0 }); sa.n++;
    if (res.ok) { ok++; bt.ok++; sa.ok++; if (sp.seconds && !late) bonus++; }
    if (res.tachadosOk) s.tachados = (s.tachados || 0) + res.tachadosOk;
  }
  const total = ev.items.length; const nota = notaChilena(ok, total); const passed = ok / total >= PASS;
  for (const [k, v] of Object.entries(skillsAcc)) { const g = s.skills[k] || (s.skills[k] = { ok: 0, n: 0 }); g.ok += v.ok; g.n += v.n; }
  let pts = Math.round(ok * 8 * (1 + n / 20) + bonus * 2 + (ok === total ? 25 : 0) + (passed ? 15 : 0));
  if (prev && prev.best >= ok) pts = Math.round(pts * 0.25);
  store.addPoints(pts);
  s.evals[id] = { best: Math.max(ok, prev ? prev.best : 0), total, nota: Math.max(nota, prev ? prev.nota : 1), passed: passed || !!(prev && prev.passed), date: new Date().toISOString() };
  store.logAttempt({ kind: 'evaluacion', level: s.level, item_id: id, score: ok, total, points: pts, skills: skillsAcc, duration_s: (Date.now() - t0) / 1000 });
  store.persist();
  react(ok === total ? 'celebra' : passed ? 'feliz' : 'triste'); audio.sfx(passed ? 'win' : 'coin');
  box.innerHTML = `<div class="center"><h2>${ok === total ? '¡Perfecto! 🌟' : passed ? '¡Aprobaste! 🎉' : '¡Casi! Vuelve a intentarlo 💪'}</h2>
    <p>Respondiste bien <b>${ok} de ${total}</b> (${Math.round((ok / total) * 100)} %).</p>
    <p class="pill ${passed ? 'verde' : 'rosa'}" style="font-size:1.4rem">Nota ${nota.toFixed(1).replace('.', ',')}</p>
    <p class="pill amarillo" style="font-size:1.1rem">+${pts} ⭐</p></div>
    <table class="disc" style="margin:10px auto"><tr><th>Parte</th><th>Correctas</th></tr>${Object.entries(byType).map(([t, v]) => `<tr><td>${EVAL_TYPE[t]}</td><td>${v.ok} de ${v.n}</td></tr>`).join('')}</table>
    ${passed ? '' : '<p class="small center">Tip: vuelve a leer el texto con calma, subraya las ideas importantes y tacha las alternativas que el texto contradice.</p>'}
    <div class="row" style="justify-content:center">${passed && n < EVALS ? '<button class="btn verde" data-nx>Siguiente evaluación ➜</button>' : ''}<button class="btn suave" data-again>Repetir</button><button class="btn suave" data-list>Ver evaluaciones</button>${staff() ? '<button class="btn amarillo" data-pauta>🔑 Pauta</button>' : ''}</div>`;
  const nx = $('[data-nx]', box); if (nx) nx.onclick = () => playEval(n + 1);
  $('[data-again]', box).onclick = () => playEval(n); $('[data-list]', box).onclick = () => evalsScreen();
  const pp = $('[data-pauta]', box); if (pp) pp.onclick = () => evalPautaModal(ev, n);
}

// ---------------- botón «Volver» (historial de pantallas) ----------------
const HIST = [];
function tracked(fn, name) {
  return function (...args) {
    if (name === 'home') HIST.length = 0;
    const entry = { name, run: () => fn(...args) };
    if (HIST.length && HIST[HIST.length - 1].name === name) HIST[HIST.length - 1] = entry; // misma pantalla (cambio de pestaña): se reemplaza
    else HIST.push(entry);
    if (HIST.length > 40) HIST.shift();
    return fn(...args);
  };
}
function goBack() {
  HIST.pop();
  const prev = HIST[HIST.length - 1];
  if (prev) prev.run(); else home();
}
home = tracked(home, 'home');
textsMap = tracked(textsMap, 'textos');
readText = tracked(readText, 'leer');
challengesScreen = tracked(challengesScreen, 'desafios');
playChallenge = tracked(playChallenge, 'desafio');
groupScreen = tracked(groupScreen, 'grupo');
gymScreen = tracked(gymScreen, 'gimnasio');
playGymGame = tracked(playGymGame, 'gimnasio-juego');
shopScreen = tracked(shopScreen, 'tienda');
dashboardScreen = tracked(dashboardScreen, 'gestion');
viewerScreen = tracked(viewerScreen, 'revisar');
avatarScreen = tracked(avatarScreen, 'avatar');
onboarding = tracked(onboarding, 'instrucciones');
saberScreen = tracked(saberScreen, 'saber');
contenidosScreen = tracked(contenidosScreen, 'contenidos');
rankingScreen = tracked(rankingScreen, 'ranking');
palabrasScreen = tracked(palabrasScreen, 'palabras');
evalsScreen = tracked(evalsScreen, 'evaluaciones');
playEval = tracked(playEval, 'evaluacion');

// doble toque sobre una palabra en textos de desafíos → ficha de la palabra
document.addEventListener('dblclick', (e) => {
  const c = e.target.closest('[data-wordable]'); if (!c || !user) return;
  import('./palabras.js').then(({ wordAt }) => { const w = wordAt(e.clientX, e.clientY); if (w) { window.getSelection()?.removeAllRanges(); wordPopup(w, { store, source: c.dataset.wordable }); } });
});

// ---------------- arranque ----------------
store.on((ev, data) => {
  if (ev === 'badge') { toast(`<span style="font-size:1.6rem">${data.icon}</span> ¡Nueva insignia: ${esc(data.name)}!`, 4000); audio.sfx('win'); react('celebra'); }
  if (ev === 'sync') setSync(data);
  if (ev === 'state') { const p = $('[data-nav="progreso"]'); if (p) p.innerHTML = `🗺️ <span class="lbl">Progreso</span> ⭐${data.points} 🔥${data.streak.count}`; }
});
window.addEventListener('offline', () => setSync('offline'));
window.addEventListener('online', () => setSync('pending'));

async function boot() {
  app.innerHTML = `<div class="hero"><div class="float" style="display:inline-block">${avatarBox(onaAvatar(), 'feliz', 140)}</div><h1 class="logo">${esc(CONFIG.APP_NAME)}</h1><p>Cargando… 🐾</p></div>`;
  try { await backend.init(); } catch (e) {
    app.innerHTML = `<div class="wrap"><div class="card"><h2>No se pudo conectar</h2><p>Para entrar por primera vez necesitas internet. Si ya habías entrado antes en este dispositivo, revisa tu conexión y vuelve a intentar.</p><button class="btn" onclick="location.reload()">Reintentar</button></div></div>`;
    return;
  }
  try { const u = await backend.currentUser(); if (u) return afterLogin(u); } catch (e) { console.warn(e); }
  authScreen();
}

try {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => reg.update()).catch(() => { });
    // Cuando llega una versión nueva del juego, se recarga sola una vez.
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
  }
} catch { /* vista previa sin service worker */ }
document.title = CONFIG.APP_NAME;
boot();
