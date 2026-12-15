// Utilidades de interfaz
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function toast(html, ms = 2600) {
  let box = document.getElementById('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; box.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

export function modal(html, { onClose, wide } = {}) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" ${wide ? 'style="max-width:1000px"' : ''}><button class="icon-btn close" aria-label="Cerrar">✕</button>${html}</div>`;
  const close = () => { bg.remove(); onClose && onClose(); };
  bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
  bg.querySelector('.close').onclick = close;
  document.body.appendChild(bg);
  return { el: bg.querySelector('.modal'), close };
}

export function confirmBox(text) {
  return new Promise((res) => {
    const m = modal(`<p style="font-weight:800">${text}</p><div class="row"><button class="btn verde" data-y>Sí</button><button class="btn suave" data-n>No</button></div>`, { onClose: () => res(false) });
    // Primero se responde y luego se cierra (cerrar con ✕ o afuera cuenta como «No»).
    m.el.querySelector('[data-y]').onclick = () => { res(true); m.close(); };
    m.el.querySelector('[data-n]').onclick = () => { res(false); m.close(); };
  });
}

/** Generador pseudoaleatorio con semilla (para que cada desafío sea siempre igual). */
export function rng(seed) {
  let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle(arr, rand = Math.random) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function countWords(text) { return (String(text).match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+/g) || []).length; }
export const LETTERS = ['A', 'B', 'C', 'D', 'E'];
export function fmtDate(iso) { try { return new Date(iso).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' }); } catch { return iso; } }
