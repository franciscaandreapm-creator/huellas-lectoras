// ============================================================
//  Los tres formatos de desafío individual
//   1) Sala de escape: 9 candados, cada uno se abre con un reto.
//   2) Tablero: avanzas con un dado cuando resuelves retos.
//   3) Laberinto de zanahorias: recorres un laberinto, comes
//      zanahorias y cada zanahoria dorada trae un reto lector.
// ============================================================
import { esc, rng, $, $$ } from '../ui.js';
import { buildTrials, runTrial } from './trials.js';
import { avatarSVG } from '../avatar.js';
import { audio } from '../audio.js';

export const FORMATS = {
  escape: { name: 'Sala de escape', icon: '🗝️', desc: 'Abre 9 candados resolviendo retos lectores para escapar.' },
  tablero: { name: 'Tablero lector', icon: '🎲', desc: 'Cada reto resuelto te deja lanzar el dado y avanzar.' },
  laberinto: { name: 'Laberinto de zanahorias', icon: '🥕', desc: 'Guía a tu mascota, come zanahorias y resuelve los retos de las zanahorias doradas.' },
};

const ROOMS = ['la biblioteca dormida', 'el faro de las palabras', 'el tren de los cuentos', 'el museo de los mitos', 'la casa del árbol', 'el observatorio', 'el barco pirata de la ortografía', 'el castillo de los poemas', 'la cueva de los enigmas', 'la torre del diccionario'];

/** Desafío k (1..10) del nivel → formato. Rotan para que haya de los tres tipos. */
export function challengeFormat(k) { return ['escape', 'tablero', 'laberinto'][(k - 1) % 3]; }

export function stars(correct, total = 9) {
  const r = correct / total; return r >= 0.95 ? 3 : r >= 0.75 ? 2 : r >= 0.55 ? 1 : 0;
}

// ------------------------------------------------------------
export async function playEscape(el, { content, id, k, onReact }) {
  const trials = buildTrials(content, id, k);
  const res = Array(9).fill(null);
  const room = ROOMS[(k - 1) % ROOMS.length];
  return new Promise((resolve) => {
    const board = () => {
      const opened = res.filter((r) => r && r.ok).length;
      el.innerHTML = `<div class="card lila center"><h2>🗝️ Escapa de ${esc(room)}</h2>
        <p>La puerta tiene <b>9 candados</b>. Cada uno se abre con un reto lector. Necesitas abrir al menos <b>5</b> para escapar.</p>
        <p class="pill">Candados abiertos: ${opened} / 9</p></div>
        <div class="locks" style="margin-top:14px">${trials.map((t, i) => `<button class="lock ${res[i] ? (res[i].ok ? 'open' : 'fail') : ''}" data-i="${i}" ${res[i] ? 'disabled' : ''}>${res[i] ? (res[i].ok ? '🔓' : '🔒') : t.icon}<small>${esc(t.label)}</small></button>`).join('')}</div>`;
      $$('.lock', el).forEach((b) => (b.onclick = () => play(+b.dataset.i)));
      if (res.every(Boolean)) setTimeout(done, 400);
    };
    const play = async (i) => {
      el.innerHTML = `<div class="card" data-t></div>`;
      const r = await runTrial($('[data-t]', el), trials[i], { onReact });
      res[i] = r; audio.sfx(r.ok ? 'ok' : 'bad'); board();
    };
    const done = () => {
      const correct = res.filter((r) => r.ok).length;
      resolve({ correct, total: 9, results: res, escaped: correct >= 5, story: correct >= 5 ? `¡La puerta de ${room} se abrió! Escapaste.` : `La puerta de ${room} sigue cerrada. ¡Inténtalo otra vez!` });
    };
    board();
  });
}

// ------------------------------------------------------------
export async function playBoard(el, { content, id, k, avatar, onReact }) {
  const trials = buildTrials(content, id, k);
  const R = rng(id + '-dados');
  const SIZE = 30;
  const special = new Set([4, 11, 17, 23]);
  const bridges = { 7: 13, 19: 25 };
  let pos = 0, turn = 0; const res = [];
  return new Promise((resolve) => {
    const order = []; // camino en zigzag por filas de 6
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) order.push(r % 2 === 0 ? r * 6 + c : r * 6 + (5 - c));
    const draw = (msg = '') => {
      const cells = Array(SIZE).fill(0).map((_, i) => i);
      const at = {}; order.forEach((cellIdx, step) => (at[cellIdx] = step));
      el.innerHTML = `<div class="card celeste center"><h2>🎲 Tablero lector</h2><p>Reto ${Math.min(turn + 1, 9)} de 9 · Casilla ${pos + 1} de ${SIZE}</p><p class="small">${msg || 'Resuelve el reto para lanzar el dado. Si te equivocas, avanzas solo 1 casilla.'}</p></div>
        <div class="board" style="margin-top:12px">${cells.map((ci) => { const s = at[ci]; const cls = s === 0 ? 'start' : s === SIZE - 1 ? 'goal' : special.has(s) ? 'special' : bridges[s] ? 'bridge' : '';
          return `<div class="sq ${cls}">${s === 0 ? 'Inicio' : s === SIZE - 1 ? '🏁' : special.has(s) ? '⭐' : bridges[s] ? '🌉' : s + 1}${s === pos ? `<div class="pawn">${avatarSVG(avatar, 'neutral', 52)}</div>` : ''}</div>`; }).join('')}</div>
        <div class="center" style="margin-top:12px"><button class="btn verde" data-go>${turn < 9 ? 'Siguiente reto ➜' : 'Ver resultado'}</button></div>`;
      $('[data-go]', el).onclick = turn < 9 ? next : done;
    };
    const next = async () => {
      el.innerHTML = `<div class="card" data-t></div>`;
      const r = await runTrial($('[data-t]', el), trials[turn], { onReact }); res.push(r); turn++;
      audio.sfx(r.ok ? 'ok' : 'bad');
      let msg;
      if (r.ok) {
        const d = 1 + Math.floor(R() * 6);
        el.innerHTML = `<div class="card center"><div class="dice roll">🎲</div><h2>¡Sacaste ${d}!</h2></div>`;
        await new Promise((x) => setTimeout(x, 900));
        pos = Math.min(SIZE - 1, pos + d); msg = `Avanzaste ${d} casillas.`;
      } else { pos = Math.min(SIZE - 1, pos + 1); msg = 'Avanzaste 1 casilla. ¡El próximo reto sale!'; }
      if (special.has(pos)) { msg += ' ⭐ ¡Casilla estrella: +15 puntos!'; res.bonus = (res.bonus || 0) + 15; audio.sfx('coin'); }
      if (bridges[pos]) { pos = bridges[pos]; msg += ' 🌉 ¡Puente! Saltas hacia adelante.'; }
      draw(msg);
    };
    const done = () => {
      const correct = res.filter((r) => r.ok).length;
      const goal = pos >= SIZE - 1;
      resolve({ correct, total: 9, results: res, bonus: (res.bonus || 0) + (goal ? 30 : 0), story: goal ? '¡Llegaste a la meta! +30 puntos.' : `Quedaste en la casilla ${pos + 1}. ¡Casi!` });
    };
    draw();
  });
}

// ------------------------------------------------------------
function makeMaze(n, R) {
  // n impar; 1 = muro, 0 = camino
  const g = Array.from({ length: n }, () => Array(n).fill(1));
  const st = [[1, 1]]; g[1][1] = 0;
  while (st.length) {
    const [r, c] = st[st.length - 1];
    const nb = [[0, 2], [2, 0], [0, -2], [-2, 0]].map(([dr, dc]) => [r + dr, c + dc, r + dr / 2, c + dc / 2]).filter(([a, b]) => a > 0 && b > 0 && a < n - 1 && b < n - 1 && g[a][b] === 1);
    if (!nb.length) { st.pop(); continue; }
    const [a, b, w1, w2] = nb[Math.floor(R() * nb.length)];
    g[w1][w2] = 0; g[a][b] = 0; st.push([a, b]);
  }
  // abre algunos muros extra para que haya varios caminos
  for (let i = 0; i < n; i++) { const r = 1 + Math.floor(R() * (n - 2)), c = 1 + Math.floor(R() * (n - 2)); if (g[r][c] === 1 && (r % 2 === 1 || c % 2 === 1)) g[r][c] = 0; }
  return g;
}

export async function playMaze(el, { content, id, k, avatar, onReact }) {
  const trials = buildTrials(content, id, k);
  const R = rng(id + '-maze');
  const n = k <= 3 ? 11 : k <= 7 ? 13 : 15;
  const g = makeMaze(n, R);
  const free = []; for (let r = 1; r < n - 1; r++) for (let c = 1; c < n - 1; c++) if (!g[r][c] && !(r === 1 && c === 1) && !(r === n - 2 && c === n - 2)) free.push([r, c]);
  free.sort(() => R() - 0.5);
  const golden = free.slice(0, 9).map(([r, c], i) => ({ r, c, i, eaten: false }));
  const carrots = new Set(free.slice(9, 9 + Math.floor(free.length * 0.45)).map(([r, c]) => r + ',' + c));
  const exit = [n - 2, n - 2]; g[exit[0]][exit[1]] = 0;
  const fluffs = k >= 4 ? free.slice(-Math.min(3, Math.floor(k / 3))).map(([r, c]) => ({ r, c })) : [];
  let me = { r: 1, c: 1 }; let busy = false; let score = 0; const res = []; let bonus = 0;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avatarSVG(avatar, 'feliz', 100).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));

  return new Promise((resolve) => {
    el.innerHTML = `<div class="card verde center"><h2>🥕 Laberinto de zanahorias</h2><p class="small">Usa las flechas, desliza el dedo o los botones. Come las zanahorias 🥕 (+2) y las <b>9 doradas</b> ✨, que traen un reto lector. Cuando las comas todas, se abre la salida 🚪.${fluffs.length ? ' Evita las pelusas ☁️: te hacen estornudar y pierdes 5 puntos.' : ''}</p>
      <p><span class="pill" data-gold>Doradas: 0/9</span> <span class="pill amarillo" data-pts>Zanahorias: 0</span></p></div>
      <canvas class="maze" width="600" height="600" style="margin-top:10px"></canvas>
      <div class="dpad"><button class="u" data-d="-1,0">▲</button><button class="l" data-d="0,-1">◀</button><button class="d" data-d="1,0">▼</button><button class="r" data-d="0,1">▶</button></div>
      <div data-t style="margin-top:12px"></div>`;
    const cv = $('canvas', el); const cx = cv.getContext('2d'); const S = 600 / n;
    const draw = () => {
      cx.clearRect(0, 0, 600, 600);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (g[r][c]) { cx.fillStyle = (r + c) % 2 ? '#c8b6f0' : '#b9a7f2'; roundRect(cx, c * S + 1, r * S + 1, S - 2, S - 2, S / 4); }
      }
      cx.font = `${S * 0.6}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      carrots.forEach((k2) => { const [r, c] = k2.split(',').map(Number); cx.globalAlpha = 0.85; cx.fillText('🥕', c * S + S / 2, r * S + S / 2); cx.globalAlpha = 1; });
      golden.filter((x) => !x.eaten).forEach(({ r, c }) => { cx.fillStyle = '#fff3c4'; cx.beginPath(); cx.arc(c * S + S / 2, r * S + S / 2, S * 0.45, 0, 7); cx.fill(); cx.fillText('🥕', c * S + S / 2, r * S + S / 2); cx.fillText('✨', c * S + S * 0.8, r * S + S * 0.25); });
      const allGold = golden.every((x) => x.eaten);
      cx.fillText(allGold ? '🚪' : '🔒', exit[1] * S + S / 2, exit[0] * S + S / 2);
      fluffs.forEach(({ r, c }) => cx.fillText('☁️', c * S + S / 2, r * S + S / 2));
      if (img.complete) cx.drawImage(img, me.c * S - S * 0.2, me.r * S - S * 0.35, S * 1.4, S * 1.4);
      $('[data-gold]', el).textContent = `Doradas: ${golden.filter((x) => x.eaten).length}/9`;
      $('[data-pts]', el).textContent = `Zanahorias: ${score}`;
    };
    img.onload = draw;
    const move = async (dr, dc) => {
      if (busy) return;
      const r = me.r + dr, c = me.c + dc;
      if (g[r] && g[r][c] === 0) { me = { r, c }; }
      const key = r + ',' + c;
      if (carrots.has(key)) { carrots.delete(key); score++; bonus += 2; audio.sfx('pop'); }
      const gold = golden.find((x) => !x.eaten && x.r === me.r && x.c === me.c);
      draw();
      if (gold) {
        busy = true; gold.eaten = true; audio.sfx('coin');
        const box = $('[data-t]', el); box.innerHTML = '<div class="card" data-in></div>';
        box.scrollIntoView({ behavior: 'smooth' });
        const rr = await runTrial($('[data-in]', box), trials[res.length], { onReact });
        res.push(rr); audio.sfx(rr.ok ? 'ok' : 'bad'); box.innerHTML = ''; busy = false; draw();
        cv.scrollIntoView({ behavior: 'smooth' });
      }
      if (fluffs.some((f) => f.r === me.r && f.c === me.c)) { bonus = Math.max(0, bonus - 5); onReact && onReact('sorpresa'); }
      if (me.r === exit[0] && me.c === exit[1] && golden.every((x) => x.eaten)) finish();
    };
    const tickF = setInterval(() => {
      if (busy) return;
      fluffs.forEach((f) => { const opts = [[0, 1], [1, 0], [0, -1], [-1, 0]].filter(([a, b]) => g[f.r + a] && g[f.r + a][f.c + b] === 0); const [a, b] = opts[Math.floor(Math.random() * opts.length)] || [0, 0]; f.r += a; f.c += b; });
      if (fluffs.some((f) => f.r === me.r && f.c === me.c)) { bonus = Math.max(0, bonus - 5); onReact && onReact('sorpresa'); }
      draw();
    }, 900 - k * 40);
    const key = (e) => { const m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (m && !busy && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); move(...m); } };
    window.addEventListener('keydown', key);
    window.__hlCleanup = () => { clearInterval(tickF); window.removeEventListener('keydown', key); };
    $$('.dpad button', el).forEach((b) => (b.onclick = () => move(...b.dataset.d.split(',').map(Number))));
    let t0 = null;
    cv.addEventListener('touchstart', (e) => { t0 = e.touches[0]; }, { passive: true });
    cv.addEventListener('touchend', (e) => { if (!t0) return; const t = e.changedTouches[0]; const dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY; if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) Math.abs(dx) > Math.abs(dy) ? move(0, Math.sign(dx)) : move(Math.sign(dy), 0); t0 = null; });
    const finish = () => {
      clearInterval(tickF); window.removeEventListener('keydown', key);
      const correct = res.filter((r) => r.ok).length;
      resolve({ correct, total: 9, results: res, bonus, story: `¡Saliste del laberinto con ${score} zanahorias!` });
    };
    draw();
  });
}

function roundRect(cx, x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); cx.fill(); }

export const PLAYERS = { escape: playEscape, tablero: playBoard, laberinto: playMaze };
