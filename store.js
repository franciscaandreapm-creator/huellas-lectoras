// ============================================================
//  Estado del jugador, guardado local + sincronización
// ============================================================
import { backend, uid } from './backend.js';
import { LEVELS } from './progression.js';

export const BADGES = [
  { id: 'primera', icon: '📖', name: 'Primera huella', desc: 'Terminaste tu primer texto.', test: (s) => Object.keys(s.texts).length >= 1 },
  { id: 'diez', icon: '🐾', name: 'Diez huellas', desc: 'Terminaste 10 textos.', test: (s) => Object.keys(s.texts).length >= 10 },
  { id: 'cincuenta', icon: '🏅', name: 'Lector/a constante', desc: 'Terminaste 50 textos.', test: (s) => Object.keys(s.texts).length >= 50 },
  { id: 'perfecto', icon: '💯', name: 'Texto perfecto', desc: 'Respondiste todo bien en un texto.', test: (s) => Object.values(s.texts).some((t) => t.best === t.total && t.total > 0) },
  { id: 'localiza', icon: '🔎', name: 'Detective localizador', desc: '25 respuestas correctas de Localizar.', test: (s) => s.skills.localizar.ok >= 25 },
  { id: 'interpreta', icon: '🧩', name: 'Intérprete de pistas', desc: '25 respuestas correctas de Interpretar.', test: (s) => s.skills.interpretar.ok >= 25 },
  { id: 'evalua', icon: '⚖️', name: 'Mente crítica', desc: '15 respuestas correctas de Evaluar.', test: (s) => s.skills.evaluar.ok >= 15 },
  { id: 'tacha', icon: '✂️', name: 'Experta/o en tachar', desc: 'Tachaste 50 distractores antes de responder.', test: (s) => s.tachados >= 50 },
  { id: 'resalta', icon: '🖍️', name: 'Subrayado inteligente', desc: 'Destacaste ideas en 5 textos.', test: (s) => Object.keys(s.highlights || {}).length >= 5 },
  { id: 'racha3', icon: '🔥', name: 'Racha de 3 días', desc: 'Leíste 3 días seguidos.', test: (s) => s.streak.best >= 3 },
  { id: 'racha7', icon: '🌟', name: 'Racha de 7 días', desc: 'Leíste 7 días seguidos.', test: (s) => s.streak.best >= 7 },
  { id: 'racha30', icon: '👑', name: 'Racha de 30 días', desc: 'Leíste 30 días seguidos.', test: (s) => s.streak.best >= 30 },
  { id: 'desafio', icon: '🗝️', name: 'Primera escapada', desc: 'Completaste un desafío individual.', test: (s) => Object.keys(s.challenges).length >= 1 },
  { id: 'tres-estrellas', icon: '⭐', name: 'Tres estrellas', desc: 'Lograste 3 estrellas en un desafío.', test: (s) => Object.values(s.challenges).some((c) => c.stars >= 3) },
  { id: 'equipo', icon: '🤝', name: 'Lectura en equipo', desc: 'Completaste un desafío grupal.', test: (s) => Object.keys(s.groups).length >= 1 },
  { id: 'gimnasio', icon: '🏋️', name: 'Atleta de las palabras', desc: 'Completaste 10 juegos del gimnasio de palabras.', test: (s) => Object.keys(s.gym || {}).length >= 10 },
  { id: 'evaluador', icon: '📝', name: 'Lista/o para la prueba', desc: 'Aprobaste 5 evaluaciones.', test: (s) => Object.values(s.evals || {}).filter((e) => e.passed).length >= 5 },
  { id: 'compras', icon: '🎁', name: 'Coleccionista', desc: 'Canjeaste 5 premios.', test: (s) => s.inventory.length >= 5 },
  { id: 'mil', icon: '💎', name: 'Mil puntos', desc: 'Ganaste 1.000 puntos en total.', test: (s) => s.earned >= 1000 },
];

export function emptyState() {
  return {
    v: 1, rev: 0, updatedAt: null, onboarded: false,
    avatar: null, level: 'L01', points: 0, earned: 0,
    texts: {}, challenges: {}, groups: {}, gym: {}, evals: {},
    skills: { localizar: { ok: 0, n: 0 }, interpretar: { ok: 0, n: 0 }, evaluar: { ok: 0, n: 0 }, vocabulario: { ok: 0, n: 0 }, ortografia: { ok: 0, n: 0 } },
    tachados: 0, highlights: {}, inventory: [], badges: [], palabras: [],
    streak: { count: 0, last: null, best: 0 }, days: {}, minutes: 0,
    settings: { music: false, volume: 0.35, theme: 'calma', sfx: true },
  };
}

function normalize(s) {
  const e = emptyState();
  const out = { ...e, ...(s || {}) };
  out.skills = { ...e.skills, ...(s && s.skills) };
  out.streak = { ...e.streak, ...(s && s.streak) };
  out.settings = { ...e.settings, ...(s && s.settings) };
  return out;
}

function bestMap(a = {}, b = {}, key = 'best') {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) if (!out[k] || (v[key] || 0) > (out[k][key] || 0)) out[k] = v;
  return out;
}

export function mergeStates(local, remote) {
  if (!remote || !remote.v) return local;
  if (!local || !local.v) return normalize(remote);
  const base = (remote.rev || 0) > (local.rev || 0) ? normalize(remote) : normalize(local);
  const other = base === local ? remote : local;
  base.texts = bestMap(base.texts, other.texts);
  { const seen = new Set((base.palabras || []).map((p) => p.w)); base.palabras = [...(base.palabras || []), ...((other.palabras || []).filter((p) => !seen.has(p.w)))]; }
  base.challenges = bestMap(base.challenges, other.challenges, 'stars');
  base.groups = bestMap(base.groups, other.groups, 'stars');
  base.gym = bestMap(base.gym, other.gym);
  base.evals = bestMap(base.evals, other.evals);
  base.badges = [...new Set([...(base.badges || []), ...(other.badges || [])])];
  base.inventory = [...new Set([...(base.inventory || []), ...(other.inventory || [])])];
  base.rev = Math.max(local.rev || 0, remote.rev || 0) + 1;
  return base;
}

const today = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD local

class Store {
  constructor() { this.user = null; this.state = emptyState(); this.listeners = new Set(); this.content = {}; this.pushTimer = null; }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(ev, data) { this.listeners.forEach((f) => f(ev, data)); }

  lsKey() { return 'hl_state_' + this.user.id; }
  qKey() { return 'hl_queue_' + this.user.id; }

  async login(user) {
    this.user = user;
    let local = null;
    try { local = JSON.parse(localStorage.getItem(this.lsKey()) || 'null'); } catch { }
    let remote = null;
    try { const r = await backend.loadProgress(user.id); remote = r && r.data; } catch (e) { console.warn('Sin conexión, uso progreso local', e); }
    this.state = normalize(mergeStates(local, remote));
    if (user.avatar && user.avatar.base && !this.state.avatar) this.state.avatar = user.avatar;
    this.touchStreak();
    this.persist();
    this.flush();
    window.addEventListener('online', () => this.flush());
  }
  logout() { this.user = null; this.state = emptyState(); }

  touchStreak() {
    const t = today(); const s = this.state.streak;
    if (s.last === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yesterday = y.toLocaleDateString('sv-SE');
    s.count = s.last === yesterday ? s.count + 1 : 1;
    s.last = t; s.best = Math.max(s.best, s.count);
  }

  persist() {
    if (!this.user) return;
    this.state.rev = (this.state.rev || 0) + 1;
    this.state.updatedAt = new Date().toISOString();
    localStorage.setItem(this.lsKey(), JSON.stringify(this.state));
    this.checkBadges();
    this.emit('state', this.state);
    clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => this.flush(), 1500);
  }

  async flush() {
    if (!this.user || !navigator.onLine) { this.emit('sync', 'offline'); return; }
    try {
      await backend.saveProgress(this.user.id, this.state);
      const q = JSON.parse(localStorage.getItem(this.qKey()) || '[]');
      if (q.length) { await backend.logAttempts(q); localStorage.setItem(this.qKey(), '[]'); }
      this.emit('sync', 'ok');
    } catch (e) { console.warn('Sync pendiente', e); this.emit('sync', 'pending'); }
  }

  checkBadges() {
    for (const b of BADGES) {
      if (!this.state.badges.includes(b.id) && b.test(this.state)) {
        this.state.badges.push(b.id);
        this.emit('badge', b);
      }
    }
  }

  addPoints(n) { this.state.points += n; this.state.earned += n; this.state.days[today()] = (this.state.days[today()] || 0) + n; }

  recordAnswer(skill, ok) {
    const s = this.state.skills[skill] || (this.state.skills[skill] = { ok: 0, n: 0 });
    s.n++; if (ok) s.ok++;
  }

  /** Guarda un intento (texto, desafío o grupal) y lo deja en cola para sincronizar. */
  logAttempt({ kind, level, item_id, score, total, points, skills, duration_s }) {
    const a = { client_id: uid(), user_id: this.user.id, kind, level, item_id, score, total, points, skills, duration_s: Math.round(duration_s || 0), created_at: new Date().toISOString() };
    const q = JSON.parse(localStorage.getItem(this.qKey()) || '[]'); q.push(a);
    localStorage.setItem(this.qKey(), JSON.stringify(q));
    this.state.minutes += Math.round((duration_s || 0) / 60);
  }

  async level(levelId) {
    if (this.content[levelId]) return this.content[levelId];
    const n = levelId.slice(1);
    try {
      const r = await fetch(`level-${n}.json`);
      if (!r.ok) throw new Error(r.status);
      this.content[levelId] = await r.json();
    } catch (e) {
      this.content[levelId] = { level: levelId, texts: [], vocab: [], ortho: [] };
    }
    return this.content[levelId];
  }
}

export const store = new Store();
export { LEVELS };
