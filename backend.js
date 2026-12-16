// ============================================================
//  Backend: Supabase (en línea) o Local (solo este dispositivo)
//  La interfaz es la misma; el resto del juego no sabe cuál usa.
// ============================================================
import { CONFIG, ONLINE } from './config.js';

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
export const clean = (u) => String(u || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');

export const CREATOR_SALT = 'huellas-lectoras-creadora-v1:';
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function makeClassCode(name = '') {
  const base = (name.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || 'CURSO');
  const n = Math.floor(1000 + Math.random() * 9000);
  return `${base}-${n}`;
}

// ------------------------------------------------------------
//  LOCAL
// ------------------------------------------------------------
class LocalBackend {
  constructor() { this.mode = 'local'; this.key = 'hl_db_v1'; }
  db() {
    try { return JSON.parse(localStorage.getItem(this.key)) || this.empty(); } catch { return this.empty(); }
  }
  empty() { return { users: {}, classes: {}, progress: {}, attempts: [], kudos: [] }; }
  save(d) { localStorage.setItem(this.key, JSON.stringify(d)); }
  async init() { return true; }

  async signUp({ username, password, displayName, role, classCode, roleCode }) {
    const d = this.db();
    const u = clean(username);
    if (u.length < 3) throw new Error('El nombre de usuario debe tener al menos 3 letras o números.');
    if (Object.values(d.users).some((x) => x.username === u)) throw new Error('Ese nombre de usuario ya existe: cada usuario es único. Elige otro (por ejemplo, agrega un número o tu inicial).');
    let finalRole = 'student';
    if (role === 'teacher') {
      if (roleCode !== CONFIG.LOCAL_TEACHER_CODE) throw new Error('El código docente no es correcto.');
      finalRole = 'teacher';
    }
    if (role === 'admin') {
      // Solo la creadora: se compara la huella cifrada de la clave (la clave no está en el código).
      if (!roleCode || (await sha256(CREATOR_SALT + roleCode)) !== CONFIG.CREATOR_KEY_HASH) throw new Error('La clave de creadora no es correcta. Si eres docente o estudiante, usa las otras pestañas.');
      if (Object.values(d.users).some((x) => x.role === 'admin')) throw new Error('Ya existe la cuenta de la creadora en este dispositivo. Entra con ella en la pestaña «Entrar».');
      finalRole = 'admin';
    }
    if (classCode && !d.classes[classCode.toUpperCase()]) throw new Error('No existe un curso con ese código.');
    const id = uid();
    const salt = uid();
    d.users[id] = {
      id, username: u, display_name: displayName || u, role: finalRole,
      class_code: classCode ? classCode.toUpperCase() : null,
      salt, hash: await sha256(salt + password), created_at: new Date().toISOString(), avatar: {},
    };
    d.progress[id] = { data: {}, updated_at: new Date().toISOString() };
    this.save(d);
    localStorage.setItem('hl_session', id);
    return this.publicUser(d.users[id]);
  }
  publicUser(x) { const { hash, salt, ...rest } = x; return rest; }
  async signIn(username, password) {
    const d = this.db();
    const u = Object.values(d.users).find((x) => x.username === clean(username));
    if (!u || (await sha256(u.salt + password)) !== u.hash) throw new Error('Usuario o clave incorrectos.');
    localStorage.setItem('hl_session', u.id);
    return this.publicUser(u);
  }
  async signOut() { localStorage.removeItem('hl_session'); }
  async currentUser() {
    const id = localStorage.getItem('hl_session');
    const u = id && this.db().users[id];
    return u ? this.publicUser(u) : null;
  }
  async updateProfile(id, patch) {
    const d = this.db(); Object.assign(d.users[id], patch); this.save(d); return this.publicUser(d.users[id]);
  }
  async joinClass(id, code) {
    const d = this.db(); const c = d.classes[code.toUpperCase()];
    if (!c) throw new Error('No existe un curso con ese código.');
    d.users[id].class_code = code.toUpperCase(); this.save(d); return c.name;
  }
  async loadProgress(id) { const p = this.db().progress[id]; return p ? p : null; }
  async saveProgress(id, data) {
    const d = this.db(); d.progress[id] = { data, updated_at: new Date().toISOString() }; this.save(d);
  }
  async logAttempts(list) {
    const d = this.db();
    for (const a of list) if (!d.attempts.some((x) => x.client_id === a.client_id)) d.attempts.push(a);
    this.save(d);
  }
  // --- docentes / admin ---
  async createClass(teacherId, name) {
    const d = this.db(); let code;
    do { code = makeClassCode(name); } while (d.classes[code]);
    d.classes[code] = { code, name, teacher_id: teacherId, created_at: new Date().toISOString() };
    this.save(d); return d.classes[code];
  }
  visible(me) {
    const d = this.db();
    if (me.role === 'admin') return Object.values(d.users);
    const codes = Object.values(d.classes).filter((c) => c.teacher_id === me.id).map((c) => c.code);
    return Object.values(d.users).filter((u) => u.id === me.id || (u.class_code && codes.includes(u.class_code)));
  }
  async listClasses(me) {
    const d = this.db();
    return Object.values(d.classes).filter((c) => me.role === 'admin' || c.teacher_id === me.id)
      .map((c) => ({ ...c, teacher: d.users[c.teacher_id]?.display_name || '—' }));
  }
  async listUsers(me) {
    const d = this.db();
    return this.visible(me).filter((u) => u.id !== me.id).map((u) => ({ ...this.publicUser(u), progress: d.progress[u.id]?.data || {} }));
  }
  async listAttempts(me, userId) {
    const ok = this.visible(me).some((u) => u.id === userId);
    if (!ok) return [];
    return this.db().attempts.filter((a) => a.user_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 300);
  }
  /** Ranking de estudiantes por puntos (todo el juego, un nivel o un curso). */
  async leaderboard({ level = null, classCode = null, limit = 50 } = {}) {
    const d = this.db(); const cc = classCode ? classCode.toUpperCase() : null;
    const tot = {};
    for (const a of d.attempts) {
      if (level && a.level !== level) continue;
      const t = (tot[a.user_id] = tot[a.user_id] || { points: 0, items: 0 }); t.points += a.points || 0; t.items++;
    }
    return Object.values(d.users)
      .filter((u) => u.role === 'student' && (!cc || u.class_code === cc) && tot[u.id] && tot[u.id].points > 0)
      .map((u) => ({ user_id: u.id, display_name: u.display_name, avatar: u.avatar || {}, class_code: u.class_code, class_name: d.classes[u.class_code]?.name || null, ...tot[u.id] }))
      .sort((a, b) => b.points - a.points || b.items - a.items || a.display_name.localeCompare(b.display_name))
      .slice(0, limit);
  }
  async sendKudos(me, toId, sticker, message) {
    if (!this.visible(me).some((u) => u.id === toId)) throw new Error('Sin permiso.');
    const d = this.db(); d.kudos.push({ id: uid(), from_id: me.id, to_id: toId, sticker, message, seen: false, created_at: new Date().toISOString(), from_name: me.display_name });
    this.save(d);
  }
  async myKudos(me) { return this.db().kudos.filter((k) => k.to_id === me.id && !k.seen); }
  async markKudosSeen(me, ids) { const d = this.db(); d.kudos.forEach((k) => { if (ids.includes(k.id)) k.seen = true; }); this.save(d); }

  // --- tiempo real (mismo dispositivo, varias pestañas) ---
  room(code, me, onEvent) { return new LocalRoom(code, me, onEvent); }
}

class LocalRoom {
  constructor(code, me, onEvent) {
    this.me = me; this.onEvent = onEvent; this.peers = {};
    this.ch = new BroadcastChannel('hl-room-' + code);
    this.ch.onmessage = (m) => this.handle(m.data);
    this.beat = setInterval(() => this.ping(), 2000);
    this.ping();
  }
  ping() { this.ch.postMessage({ t: '_presence', from: this.me.id, me: this.me, at: Date.now() }); this.prune(); }
  prune() {
    const now = Date.now(); let changed = false;
    for (const [k, v] of Object.entries(this.peers)) if (now - v.at > 7000) { delete this.peers[k]; changed = true; }
    if (changed) this.onEvent('presence', this.presence());
  }
  presence() { return [this.me, ...Object.values(this.peers).map((p) => p.me)]; }
  handle(msg) {
    if (msg.t === '_presence') {
      const isNew = !this.peers[msg.from];
      this.peers[msg.from] = { me: msg.me, at: msg.at };
      if (isNew) { this.onEvent('presence', this.presence()); this.ping(); }
      return;
    }
    if (msg.t === '_leave') { delete this.peers[msg.from]; this.onEvent('presence', this.presence()); return; }
    this.onEvent(msg.t, msg.payload, msg.from);
  }
  send(t, payload) { this.ch.postMessage({ t, payload, from: this.me.id }); this.onEvent(t, payload, this.me.id); }
  leave() { this.ch.postMessage({ t: '_leave', from: this.me.id }); clearInterval(this.beat); this.ch.close(); }
}

// ------------------------------------------------------------
//  SUPABASE
// ------------------------------------------------------------
class SupabaseBackend {
  constructor() { this.mode = 'online'; this.sb = null; }
  async init() {
    const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    this.sb = mod.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
    return true;
  }
  email(u) { return `${clean(u)}@${CONFIG.USERNAME_DOMAIN}`; }
  err(e) {
    const m = (e && e.message) || String(e);
    if (/already registered|already exists|duplicate key|Database error saving new user/i.test(m)) return new Error('Ese nombre de usuario ya existe: cada usuario es único. Elige otro (por ejemplo, agrega un número o tu inicial).');
    if (/Invalid login/i.test(m)) return new Error('Usuario o clave incorrectos.');
    if (/Password should be/i.test(m)) return new Error('La clave debe tener al menos 6 caracteres.');
    if (/Failed to fetch|NetworkError/i.test(m)) return new Error('Sin conexión a internet. Para crear cuenta o entrar por primera vez necesitas internet.');
    return new Error(m);
  }
  async signUp({ username, password, displayName, role, classCode, roleCode }) {
    const u = clean(username);
    if (u.length < 3) throw new Error('El nombre de usuario debe tener al menos 3 letras o números.');
    if (classCode) {
      const { data } = await this.sb.rpc('class_exists', { p_code: classCode });
      if (!data) throw new Error('No existe un curso con ese código.');
    }
    const { error } = await this.sb.auth.signUp({
      email: this.email(u), password,
      options: { data: { username: u, display_name: displayName || u, role: role === 'teacher' ? 'teacher' : 'student', teacher_code: roleCode || null, class_code: classCode || null } },
    });
    if (error) throw this.err(error);
    const me = await this.currentUser(true);
    if (!me) throw new Error('Cuenta creada. Si no entras automáticamente, revisa que "Confirm email" esté desactivado en Supabase (ver guía).');
    if (role === 'teacher' && me.role !== 'teacher') throw new Error('Cuenta creada como estudiante: el código docente no era correcto. Pide ayuda a la administradora.');
    return me;
  }
  async signIn(username, password) {
    const { error } = await this.sb.auth.signInWithPassword({ email: this.email(username), password });
    if (error) throw this.err(error);
    return this.currentUser(true);
  }
  async signOut() { await this.sb.auth.signOut(); localStorage.removeItem('hl_profile_cache'); }
  async currentUser(force = false) {
    const { data } = await this.sb.auth.getSession();
    const session = data && data.session;
    if (!session) return null;
    const cached = JSON.parse(localStorage.getItem('hl_profile_cache') || 'null');
    if (!force && cached && cached.id === session.user.id && !navigator.onLine) return cached;
    try {
      const { data: p, error } = await this.sb.from('profiles').select('*').eq('id', session.user.id).single();
      if (error) throw error;
      localStorage.setItem('hl_profile_cache', JSON.stringify(p));
      this.sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', p.id).then(() => {});
      return p;
    } catch (e) {
      if (cached && cached.id === session.user.id) return cached; // sin internet
      throw this.err(e);
    }
  }
  async updateProfile(id, patch) {
    const { data, error } = await this.sb.from('profiles').update(patch).eq('id', id).select().single();
    if (error) throw this.err(error);
    localStorage.setItem('hl_profile_cache', JSON.stringify(data));
    return data;
  }
  async joinClass(id, code) {
    const { data } = await this.sb.rpc('class_exists', { p_code: code });
    if (!data) throw new Error('No existe un curso con ese código.');
    await this.updateProfile(id, { class_code: code.toUpperCase() });
    return data;
  }
  async loadProgress(id) {
    const { data, error } = await this.sb.from('progress').select('data, updated_at').eq('user_id', id).maybeSingle();
    if (error) throw this.err(error);
    return data;
  }
  async saveProgress(id, data) {
    const { error } = await this.sb.from('progress').upsert({ user_id: id, data, updated_at: new Date().toISOString() });
    if (error) throw this.err(error);
  }
  async logAttempts(list) {
    if (!list.length) return;
    const rows = list.map(({ from_name, ...a }) => a);
    const { error } = await this.sb.from('attempts').upsert(rows, { onConflict: 'client_id', ignoreDuplicates: true });
    if (error) throw this.err(error);
  }
  async createClass(teacherId, name) {
    for (let i = 0; i < 5; i++) {
      const code = makeClassCode(name);
      const { data, error } = await this.sb.from('classes').insert({ code, name, teacher_id: teacherId }).select().single();
      if (!error) return data;
      if (!/duplicate/i.test(error.message)) throw this.err(error);
    }
    throw new Error('No se pudo crear el curso. Intenta de nuevo.');
  }
  async listClasses(me) {
    const { data, error } = await this.sb.from('classes').select('*, teacher:profiles(display_name)').order('created_at');
    if (error) throw this.err(error);
    return data.map((c) => ({ ...c, teacher: c.teacher?.display_name || '—' }));
  }
  async listUsers(me) {
    const { data, error } = await this.sb.from('profiles').select('*, progress(data, updated_at)').neq('id', me.id).order('display_name');
    if (error) throw this.err(error);
    return data.map((u) => ({ ...u, progress: (Array.isArray(u.progress) ? u.progress[0]?.data : u.progress?.data) || {} }));
  }
  async listAttempts(me, userId) {
    const { data, error } = await this.sb.from('attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(300);
    if (error) throw this.err(error);
    return data;
  }
  async leaderboard({ level = null, classCode = null, limit = 50 } = {}) {
    const { data, error } = await this.sb.rpc('leaderboard', { p_level: level || null, p_class: classCode || null, p_limit: limit });
    if (error) {
      if (/leaderboard|function|schema cache|404/i.test(error.message || '') || error.code === 'PGRST202') {
        const e = new Error('RANKING_SQL'); e.needsSql = true; throw e;
      }
      throw this.err(error);
    }
    return (data || []).map((r) => ({ ...r, points: Number(r.points), items: Number(r.items) }));
  }
  async sendKudos(me, toId, sticker, message) {
    const { error } = await this.sb.from('kudos').insert({ from_id: me.id, to_id: toId, sticker, message, from_name: me.display_name });
    if (error) throw this.err(error);
  }
  async myKudos(me) {
    const { data } = await this.sb.from('kudos').select('*').eq('to_id', me.id).eq('seen', false);
    return data || [];
  }
  async markKudosSeen(me, ids) { if (ids.length) await this.sb.from('kudos').update({ seen: true }).in('id', ids); }

  room(code, me, onEvent) {
    const ch = this.sb.channel('room-' + code, { config: { presence: { key: me.id }, broadcast: { self: true } } });
    ch.on('presence', { event: 'sync' }, () => {
      const st = ch.presenceState();
      onEvent('presence', Object.values(st).map((arr) => arr[0].me));
    });
    ch.on('broadcast', { event: 'msg' }, ({ payload }) => onEvent(payload.t, payload.payload, payload.from));
    ch.subscribe(async (status) => { if (status === 'SUBSCRIBED') await ch.track({ me }); });
    return {
      send: (t, payload) => ch.send({ type: 'broadcast', event: 'msg', payload: { t, payload, from: me.id } }),
      leave: () => { ch.untrack(); this.sb.removeChannel(ch); },
    };
  }
}

export const backend = ONLINE() ? new SupabaseBackend() : new LocalBackend();
export { uid };
