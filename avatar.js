// ============================================================
//  Avatares soft-animé en SVG (dibujados por código, sin imágenes)
//  Basados en las mascotas reales de la creadora + otros animales
//  (gato, gato negro, gorrión, ardilla, delfín, hámster, loro, demonio
//  de Tasmania, koala, pingüino de Humboldt, zorro culpeo, pudú,
//  conejo y chuncho).
// ============================================================

export const BASES = {
  ona: {
    name: 'Ona', kind: 'dog', creatorOnly: true, photo: 'assets/fotos/ona.jpg',
    desc: 'La guía del juego. Tricolor, orejas traviesas y su placa de corazón.',
    fur: '#2f2f3a', face: '#2f2f3a', blaze: '#fbfbff', muzzle: '#fbfbff', points: '#d9a06b',
    ears: 'semi', earColor: '#2f2f3a', eye: '#6b4a2b', collar: '#8fd3b5', tag: 'heart', body: '#fbfbff',
  },
  mafalda: {
    name: 'Mafalda', kind: 'dog', photo: 'assets/fotos/mafalda.jpg',
    desc: 'Negra y fuego, orejas en punta y mirada de exploradora.',
    fur: '#2b2a33', face: '#2b2a33', blaze: null, muzzle: '#d99a5b', points: '#d99a5b',
    ears: 'pointy', earColor: '#2b2a33', eye: '#5a3a1f', collar: '#f3b3c8', body: '#d99a5b',
  },
  vader: {
    name: 'Vader', kind: 'dog', photo: 'assets/fotos/vader.jpg',
    desc: 'Negro brillante, orejas suaves y un corazón enorme.',
    fur: '#25242c', face: '#25242c', blaze: null, muzzle: '#5a5866', points: null,
    ears: 'floppy', earColor: '#1d1c23', eye: '#4a3320', collar: '#9ccbf0', body: '#25242c',
  },
  haruko: {
    name: 'Haruko', kind: 'dog', photo: 'assets/fotos/haruko.jpg',
    desc: 'Blanca con manchas café y negras; siempre con su chaleco rosado.',
    fur: '#fdfbf7', face: '#fdfbf7', blaze: null, muzzle: '#fdfbf7', points: null,
    patches: ['#8a5a3b', '#2d2b31'], ears: 'semi', earColor: '#8a5a3b', eye: '#3b2a1e',
    collar: '#c8b6f0', body: '#f6b6cc', sweater: true,
  },
  rize: {
    name: 'Rize', kind: 'dog', photo: 'assets/fotos/rize.jpg',
    desc: 'Pequeño, negro y blanco, con una franja blanca en la carita.',
    fur: '#2a2930', face: '#2a2930', blaze: '#ffffff', muzzle: '#ffffff', points: null,
    ears: 'floppy', earColor: '#2a2930', eye: '#3a2a20', collar: '#ffe08a', body: '#ffffff',
  },
  isolina: {
    name: 'Isolina', kind: 'dog', photo: 'assets/fotos/isolina.jpg',
    desc: 'Esponjosa color crema, orejitas damasco y sonrisa eterna.',
    fur: '#fbf1e1', face: '#fbf1e1', blaze: null, muzzle: '#fffaf2', points: null,
    ears: 'floppy', earColor: '#f2c79a', eye: '#3b2a1e', collar: '#f7a8b8', body: '#fbf1e1', fluffy: true, tongue: true,
  },
  gato: {
    name: 'Gato', kind: 'cat', photo: null,
    desc: 'Un gato curioso que lee hasta la letra chica.',
    fur: '#a7a9be', face: '#a7a9be', blaze: null, muzzle: '#f4f1fa', points: null,
    ears: 'cat', earColor: '#a7a9be', eye: '#6fbf73', collar: '#b5e3f5', body: '#a7a9be', stripes: '#7f8199',
    furOptions: ['#a7a9be', '#f2b880', '#3a3842', '#f5efe6', '#c9a27e'],
  },
  gorrion: {
    name: 'Gorrión', kind: 'bird', photo: null,
    desc: 'Un gorrión chileno que vuela de texto en texto buscando pistas.',
    fur: '#b98a5e', face: '#9fa0a8', blaze: null, muzzle: null, points: null,
    ears: 'none', cap: '#8b5a3c', bib: '#3a3238', eye: '#2a2228', collar: null, body: '#e9dccb', wing: '#8b5e3c',
  },
  gatonegro: {
    name: 'Gato negro', kind: 'cat', photo: null,
    desc: 'Elegante y misterioso; sus ojos amarillos encuentran pistas en la oscuridad.',
    fur: '#2a2832', face: '#2a2832', blaze: null, muzzle: '#3a3844', points: null,
    ears: 'cat', earColor: '#2a2832', eye: '#f2c94c', collar: '#ffb3cf', body: '#2a2832',
  },
  ardilla: {
    name: 'Ardilla', kind: 'critter', photo: null,
    desc: 'Rápida y curiosa: guarda palabras nuevas como si fueran nueces.',
    fur: '#c9773e', face: '#c9773e', blaze: null, muzzle: '#f6e2c8', points: null,
    ears: 'tuft', earColor: '#b5652f', eye: '#3a2418', collar: '#9fe0c4', body: '#c9773e', belly: '#f6e2c8',
    tail: 'squirrel', tailColor: '#d98a4e', noseStyle: 'pink', whiskers: true, teeth: true,
  },
  delfin: {
    name: 'Delfín', kind: 'dolphin', photo: null,
    desc: 'Nada entre párrafos y salta de alegría con cada respuesta correcta.',
    fur: '#7fa7c9', face: '#7fa7c9', eye: '#1f2a3a', body: '#7fa7c9', belly: '#e6f0f8', fin: '#6890b4', collar: null, ears: 'none',
  },
  hamster: {
    name: 'Hámster', kind: 'critter', photo: null,
    desc: 'Pequeño y redondito; lee con las mejillas llenas de ideas.',
    fur: '#e8b36a', face: '#e8b36a', blaze: '#fff6ea', muzzle: '#fff6ea', points: null,
    ears: 'round', earColor: '#e0a25a', eye: '#2a1e18', collar: '#c8b6f0', body: '#fff6ea',
    cheeks: '#fff1e0', noseStyle: 'pink', whiskers: true,
  },
  loro: {
    name: 'Loro', kind: 'bird', variant: 'parrot', photo: null,
    desc: 'Repite las palabras difíciles hasta que le salen perfectas.',
    fur: '#3fb26b', face: '#5cc97f', ears: 'none', cap: '#e8473f', bib: null, eye: '#2a2228', collar: null,
    body: '#ffd24a', wing: '#2f8fd8', beak: 'hook', beakColor: '#f4ecd8',
  },
  tasmania: {
    name: 'Demonio de Tasmania', kind: 'critter', photo: null,
    desc: 'Un torbellino de energía que se calma con un buen libro.',
    fur: '#2c2a30', face: '#2c2a30', blaze: null, muzzle: '#3e3a44', points: null,
    ears: 'devil', earColor: '#2c2a30', eye: '#3a2418', collar: null, body: '#2c2a30', chest: '#fbfbff',
    tongue: true, whiskers: true,
  },
  koala: {
    name: 'Koala', kind: 'critter', photo: null,
    desc: 'Tranquilo y sabio; abraza los textos largos sin apuro.',
    fur: '#a3a6b4', face: '#a3a6b4', blaze: null, muzzle: null, points: null,
    ears: 'koala', earColor: '#a3a6b4', eye: '#2a2630', collar: '#ffe08a', body: '#a3a6b4', belly: '#eceef4',
    noseStyle: 'koala',
  },
  pinguino: {
    name: 'Pingüino de Humboldt', kind: 'bird', variant: 'penguin', photo: null,
    desc: 'Vive en las costas de Chile y Perú; anda de frac, listo para leer.',
    fur: '#2b2a33', face: '#2b2a33', ears: 'none', cap: '#2b2a33', bib: null, eye: '#2a2228', collar: null,
    body: '#fbfbff', wing: '#2b2a33', beak: 'short', beakColor: '#3a3840', mask: '#fbfbff',
  },
  zorro: {
    name: 'Zorro culpeo', kind: 'critter', photo: null,
    desc: 'Astuto zorro de la cordillera chilena; ningún distractor lo engaña.',
    fur: '#d9783a', face: '#d9783a', blaze: null, muzzle: '#fff8f0', points: null,
    ears: 'fox', earColor: '#c96a2e', eye: '#6b4a1b', collar: '#9ccbf0', body: '#d9783a', belly: '#fff8f0',
    tail: 'fox', tailColor: '#d9783a', whiskers: true,
  },
  pudu: {
    name: 'Pudú', kind: 'critter', photo: null,
    desc: 'El ciervo más pequeño del mundo vive en los bosques del sur de Chile.',
    fur: '#9a6a44', face: '#9a6a44', blaze: null, muzzle: '#c9a27e', points: null,
    ears: 'pudu', earColor: '#8a5c3a', eye: '#2a1e18', collar: '#f7a8b8', body: '#9a6a44', horns: '#6b4a2e',
  },
  conejo: {
    name: 'Conejo', kind: 'critter', photo: null,
    desc: 'Salta de capítulo en capítulo con sus orejas atentas.',
    fur: '#f1eef4', face: '#f1eef4', blaze: null, muzzle: '#ffffff', points: null,
    ears: 'bunny', earColor: '#f1eef4', eye: '#3a2a30', collar: '#9fe0c4', body: '#f1eef4',
    noseStyle: 'pink', whiskers: true, teeth: true,
    furOptions: ['#f1eef4', '#c9a27e', '#8a8796', '#f2d3b0'],
  },
  chuncho: {
    name: 'Chuncho', kind: 'bird', variant: 'owl', photo: null,
    desc: 'Pequeño búho chileno; lee de noche con sus ojos enormes.',
    fur: '#8a6a4e', face: '#a8876a', ears: 'none', cap: '#7a5a40', bib: null, eye: '#f2c94c', collar: null,
    body: '#d8c3a8', wing: '#7a5a40', beak: 'short', beakColor: '#e0b04a', tufts: true, discs: '#efe2cf',
  },
};

export const PLAYABLE = Object.keys(BASES).filter((k) => !BASES[k].creatorOnly);

// ---------- Expresiones ----------
// neutral | feliz | triste | pensando | sorpresa | amor | celebra | duerme
function eyes(e, eyeColor, kind) {
  const L = 76, R = 124, Y = 100;
  const dark = '#24212b';
  if (e === 'feliz' || e === 'celebra') {
    return `<path d="M${L - 11} ${Y + 3} Q${L} ${Y - 10} ${L + 11} ${Y + 3}" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M${R - 11} ${Y + 3} Q${R} ${Y - 10} ${R + 11} ${Y + 3}" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  if (e === 'duerme') {
    return `<path d="M${L - 10} ${Y} Q${L} ${Y + 7} ${L + 10} ${Y}" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M${R - 10} ${Y} Q${R} ${Y + 7} ${R + 10} ${Y}" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
  if (e === 'amor') {
    const h = (x) => `<path transform="translate(${x - 11},${Y - 11}) scale(1.1)" d="M10 18 C-4 8 2 -2 10 5 C18 -2 24 8 10 18Z" fill="#ff7aa8"/>`;
    return h(L) + h(R);
  }
  const ry = e === 'sorpresa' ? 15 : 14;
  const look = e === 'pensando' ? -4 : 0;
  const one = (x) => `
    <ellipse cx="${x}" cy="${Y}" rx="12" ry="${ry}" fill="${dark}"/>
    <ellipse cx="${x}" cy="${Y + 3 + look}" rx="8" ry="${ry - 5}" fill="${eyeColor}" opacity=".85"/>
    <circle cx="${x - 4}" cy="${Y - 5 + look}" r="4.6" fill="#fff"/>
    <circle cx="${x + 4}" cy="${Y + 5 + look}" r="2.2" fill="#fff" opacity=".9"/>`;
  let s = one(L) + one(R);
  if (e === 'triste') {
    s += `<path d="M${L - 12} ${Y - 18} L${L + 9} ${Y - 13}" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>
          <path d="M${R + 12} ${Y - 18} L${R - 9} ${Y - 13}" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>
          <path d="M${R + 8} ${Y + 12} q4 8 0 12 q-4 -4 0 -12z" fill="#8fd0ff"/>`;
  }
  return s;
}

function mouth(e, kind, tongue) {
  const y = kind === 'bird' ? 0 : 126;
  if (kind === 'bird') return '';
  const dark = '#3a2a30';
  if (e === 'feliz' || e === 'celebra' || e === 'amor') {
    return `<path d="M88 ${y} Q100 ${y + 18} 112 ${y} Z" fill="#7a3346"/><path d="M93 ${y + 6} Q100 ${y + 16} 107 ${y + 6}Z" fill="#ff8fa8"/>`;
  }
  if (e === 'sorpresa') return `<ellipse cx="100" cy="${y + 5}" rx="6" ry="8" fill="#7a3346"/>`;
  if (e === 'triste') return `<path d="M91 ${y + 7} Q100 ${y - 1} 109 ${y + 7}" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const t = tongue ? `<path d="M95 ${y + 3} q5 12 10 0z" fill="#ff8fa8"/>` : '';
  return `<path d="M90 ${y} Q95 ${y + 6} 100 ${y} Q105 ${y + 6} 110 ${y}" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>${t}`;
}

function ears(b, side) {
  const c = b.earColor;
  const s = side; // -1 izquierda, 1 derecha
  const x = 100 + s * 46;
  if (b.ears === 'floppy') {
    return `<ellipse cx="${x + s * 6}" cy="96" rx="17" ry="34" fill="${c}" transform="rotate(${s * -18} ${x} 70)"/>`;
  }
  if (b.ears === 'pointy') {
    return `<path d="M${100 + s * 22} 52 L${100 + s * 60} 6 Q${100 + s * 66} 2 ${100 + s * 64} 14 L${100 + s * 58} 78 Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>
            <path d="M${100 + s * 36} 52 L${100 + s * 57} 22 L${100 + s * 54} 66 Z" fill="#f4b6c2" opacity=".55"/>`;
  }
  if (b.ears === 'semi') {
    // oreja que se levanta y dobla la punta hacia afuera (como Ona)
    return `<path d="M${100 + s * 26} 50 Q${100 + s * 52} 12 ${100 + s * 82} 34 Q${100 + s * 74} 46 ${100 + s * 62} 76 Z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
  }
  if (b.ears === 'round' || b.ears === 'devil') {
    const r = b.ears === 'devil' ? 20 : 17;
    return `<circle cx="${100 + s * 46}" cy="54" r="${r}" fill="${c}"/><circle cx="${100 + s * 46}" cy="56" r="${r - 8}" fill="${b.ears === 'devil' ? '#f39aae' : '#f7c6d0'}"/>`;
  }
  if (b.ears === 'tuft') {
    return `<path d="M${100 + s * 26} 56 Q${100 + s * 40} 10 ${100 + s * 56} 4 Q${100 + s * 54} 24 ${100 + s * 62} 66 Z" fill="${c}"/><path d="M${100 + s * 38} 54 Q${100 + s * 46} 28 ${100 + s * 52} 22 L${100 + s * 54} 60Z" fill="#f2c2a6"/>`;
  }
  if (b.ears === 'koala') {
    return `${[0, 1, 2, 3, 4].map((i) => `<circle cx="${100 + s * (54 + Math.cos(i * 1.2) * 22)}" cy="${62 + Math.sin(i * 1.2) * 22}" r="12" fill="${c}"/>`).join('')}<circle cx="${100 + s * 56}" cy="62" r="30" fill="${c}"/><circle cx="${100 + s * 58}" cy="64" r="17" fill="#eceef4"/>`;
  }
  if (b.ears === 'bunny') {
    return `<g transform="rotate(${s * 12} ${100 + s * 26} 60)"><ellipse cx="${100 + s * 26}" cy="36" rx="15" ry="34" fill="${c}"/><ellipse cx="${100 + s * 26}" cy="38" rx="7" ry="24" fill="#f7c6d0"/></g>`;
  }
  if (b.ears === 'fox') {
    return `<path d="M${100 + s * 18} 58 L${100 + s * 56} 0 L${100 + s * 64} 72 Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><path d="M${100 + s * 32} 56 L${100 + s * 54} 20 L${100 + s * 58} 64 Z" fill="#3a2a24" opacity=".75"/>`;
  }
  if (b.ears === 'pudu') {
    return `<ellipse cx="${100 + s * 62}" cy="70" rx="22" ry="11" fill="${c}" transform="rotate(${s * -25} ${100 + s * 62} 70)"/><ellipse cx="${100 + s * 62}" cy="70" rx="13" ry="5" fill="#e8b9a8" transform="rotate(${s * -25} ${100 + s * 62} 70)"/>${b.horns ? `<path d="M${100 + s * 18} 48 L${100 + s * 24} 22 L${100 + s * 30} 46Z" fill="${b.horns}"/>` : ''}`;
  }
  if (b.ears === 'cat') {
    return `<path d="M${100 + s * 18} 56 L${100 + s * 52} 14 L${100 + s * 60} 72 Z" fill="${c}" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>
            <path d="M${100 + s * 30} 54 L${100 + s * 50} 28 L${100 + s * 54} 64 Z" fill="#f7c6d0"/>`;
  }
  return '';
}

function beakSVG(b, e) {
  const c = b.beakColor || '#f2b04a';
  if (b.beak === 'hook') return `<path d="M88 108 Q100 96 114 108 Q118 128 102 136 Q106 122 92 116Z" fill="${c}" stroke="#3a3238" stroke-width="2.5" stroke-linejoin="round"/><path d="M93 120 Q100 128 108 122" stroke="#3a3238" stroke-width="2" fill="none"/>`;
  if (b.beak === 'short') return `<path d="M92 110 L108 110 L100 124 Z" fill="${c}" stroke="#2a2830" stroke-width="2" stroke-linejoin="round"/>${b.variant === 'penguin' ? '<path d="M92 110 Q100 106 108 110" stroke="#f39aae" stroke-width="4" fill="none"/>' : ''}`;
  return `<path d="M90 112 L110 112 L100 126 Z" fill="${c}" stroke="#d48f2a" stroke-width="2" stroke-linejoin="round"/>${e === 'feliz' || e === 'celebra' ? '<path d="M93 118 L107 118 L100 124Z" fill="#c76a3a"/>' : ''}`;
}

function dolphin(b, e) {
  return `
    <ellipse cx="100" cy="182" rx="50" ry="34" fill="${b.body}"/>
    <ellipse cx="100" cy="190" rx="32" ry="22" fill="${b.belly}"/>
    <path d="M52 168 Q24 176 30 198 Q50 188 64 176Z" fill="${b.fin}"/>
    <path d="M148 168 Q176 176 170 198 Q150 188 136 176Z" fill="${b.fin}"/>
    <path d="M88 52 Q108 2 132 34 Q118 40 112 56Z" fill="${b.fin}"/>
    <ellipse cx="100" cy="98" rx="62" ry="56" fill="${b.face}"/>
    <ellipse cx="100" cy="124" rx="46" ry="26" fill="${b.belly}"/>
    <ellipse cx="100" cy="132" rx="24" ry="13" fill="${b.face}" opacity=".9"/>
    <path d="M80 132 Q100 ${e === 'triste' ? 126 : 142} 120 132" stroke="#3a4a5e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="50" rx="5" ry="2.5" fill="#4f7396"/>
    ${eyes(e, b.eye, 'bird')}
    <ellipse cx="58" cy="114" rx="10" ry="6" fill="#ff9fb5" opacity=".45"/>
    <ellipse cx="142" cy="114" rx="10" ry="6" fill="#ff9fb5" opacity=".45"/>`;
}

function bird(b, fur, e, eq) {
  if (b.variant) return birdV(b, fur, e);
  return `
    <ellipse cx="100" cy="168" rx="50" ry="40" fill="${b.body}"/>
    <path d="M52 150 Q30 175 58 196 Q70 170 70 150Z" fill="${b.wing}"/>
    <path d="M148 150 Q170 175 142 196 Q130 170 130 150Z" fill="${b.wing}"/>
    <ellipse cx="100" cy="98" rx="62" ry="58" fill="${b.face}"/>
    <path d="M40 92 Q48 34 100 34 Q152 34 160 92 Q130 70 100 72 Q70 70 40 92Z" fill="${fur}"/>
    <path d="M46 70 Q70 44 100 42 Q130 44 154 70 Q128 58 100 58 Q72 58 46 70Z" fill="${b.cap}"/>
    <path d="M84 126 Q100 150 116 126 Q100 134 84 126Z" fill="${b.bib}"/>
    ${eyes(e, b.eye, 'bird')}
    <path d="M90 112 L110 112 L100 126 Z" fill="#f2b04a" stroke="#d48f2a" stroke-width="2" stroke-linejoin="round"/>
    ${e === 'feliz' || e === 'celebra' ? '<path d="M93 118 L107 118 L100 124Z" fill="#c76a3a"/>' : ''}
    <ellipse cx="62" cy="118" rx="10" ry="6" fill="#ff9fb5" opacity=".5"/>
    <ellipse cx="138" cy="118" rx="10" ry="6" fill="#ff9fb5" opacity=".5"/>`;
}

function birdV(b, fur, e) {
  const v = b.variant;
  const tufts = b.tufts ? `<path d="M52 62 L44 18 L78 46Z" fill="${b.cap}"/><path d="M148 62 L156 18 L122 46Z" fill="${b.cap}"/>` : '';
  const discs = b.discs ? `<circle cx="76" cy="100" r="24" fill="${b.discs}"/><circle cx="124" cy="100" r="24" fill="${b.discs}"/>` : '';
  const mask = b.mask ? `<path d="M44 108 Q48 60 100 56 Q152 60 156 108 Q150 82 132 74 Q100 64 68 74 Q50 82 44 108Z" fill="${b.mask}"/><ellipse cx="100" cy="112" rx="40" ry="30" fill="${b.mask}"/>` : '';
  const cap = v === 'parrot' ? `<path d="M46 76 Q66 36 100 34 Q134 36 154 76 Q128 56 100 56 Q72 56 46 76Z" fill="${b.cap}"/><circle cx="76" cy="100" r="19" fill="#fff" opacity=".85"/><circle cx="124" cy="100" r="19" fill="#fff" opacity=".85"/>` : '';
  return `
    <ellipse cx="100" cy="170" rx="52" ry="40" fill="${v === 'penguin' ? fur : b.wing}"/>
    <ellipse cx="100" cy="176" rx="36" ry="32" fill="${b.body}"/>
    <path d="M50 150 Q28 176 56 198 Q68 172 68 150Z" fill="${b.wing}"/>
    <path d="M150 150 Q172 176 144 198 Q132 172 132 150Z" fill="${b.wing}"/>
    ${tufts}
    <ellipse cx="100" cy="98" rx="62" ry="58" fill="${b.face}"/>
    <path d="M40 92 Q48 34 100 34 Q152 34 160 92 Q130 70 100 72 Q70 70 40 92Z" fill="${fur}"/>
    ${mask}${cap}${discs}
    ${eyes(e, b.eye, 'bird')}
    ${beakSVG(b, e)}
    <ellipse cx="60" cy="124" rx="10" ry="6" fill="#ff9fb5" opacity=".45"/>
    <ellipse cx="140" cy="124" rx="10" ry="6" fill="#ff9fb5" opacity=".45"/>`;
}

// ---------- Accesorios (banco de premios) ----------
export const ITEMS = [
  // gorros
  { id: 'gorro-lana', slot: 'head', name: 'Gorro de lana', price: 60, svg: (c) => `<path d="M58 54 Q100 0 142 54 Z" fill="${c || '#b9a7f2'}"/><rect x="54" y="48" width="92" height="12" rx="6" fill="#fff" opacity=".9"/><circle cx="100" cy="10" r="9" fill="#fff"/>` },
  { id: 'corona', slot: 'head', name: 'Corona lectora', price: 400, svg: () => `<path d="M62 50 L70 18 L86 38 L100 12 L114 38 L130 18 L138 50 Z" fill="#ffd66b" stroke="#e9b23a" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="36" r="5" fill="#ff8fb1"/>` },
  { id: 'lazo', slot: 'head', name: 'Lazo gigante', price: 50, svg: (c) => `<g transform="translate(128,40)"><path d="M0 0 L-22 -14 L-22 14Z M0 0 L22 -14 L22 14Z" fill="${c || '#ffb3cf'}"/><circle r="6" fill="#ff8fb1"/></g>` },
  { id: 'gorro-detective', slot: 'head', name: 'Gorro de detective', price: 150, svg: () => `<path d="M54 56 Q100 4 146 56 Z" fill="#c9a77c"/><path d="M50 56 L150 56 Q140 66 100 64 Q60 66 50 56Z" fill="#a8845a"/><path d="M60 40 L140 40" stroke="#8c6a45" stroke-width="3"/>` },
  { id: 'birrete', slot: 'head', name: 'Birrete de graduación', price: 900, svg: () => `<path d="M100 18 L156 36 L100 54 L44 36Z" fill="#3c3a52"/><rect x="74" y="42" width="52" height="16" rx="4" fill="#3c3a52"/><path d="M150 38 L152 66" stroke="#ffd66b" stroke-width="3"/><circle cx="152" cy="68" r="4" fill="#ffd66b"/>` },
  { id: 'flores', slot: 'head', name: 'Corona de flores', price: 120, svg: () => [60, 80, 100, 120, 140].map((x, i) => `<circle cx="${x}" cy="${46 - (i % 2) * 6}" r="9" fill="${['#ffb3cf', '#c8b6f0', '#ffe08a', '#9fe0c4', '#9ccbf0'][i]}"/><circle cx="${x}" cy="${46 - (i % 2) * 6}" r="3" fill="#fff"/>`).join('') },
  { id: 'audifonos', slot: 'head', name: 'Audífonos de concentración', price: 220, svg: (c) => `<path d="M44 96 Q44 30 100 30 Q156 30 156 96" stroke="${c || '#9ccbf0'}" stroke-width="8" fill="none"/><rect x="34" y="84" width="18" height="30" rx="8" fill="${c || '#9ccbf0'}"/><rect x="148" y="84" width="18" height="30" rx="8" fill="${c || '#9ccbf0'}"/>` },
  { id: 'gorro-mago', slot: 'head', name: 'Sombrero de mago de las palabras', price: 650, svg: () => `<path d="M66 54 L104 -6 L136 54Z" fill="#8f7fe0"/><circle cx="96" cy="24" r="3" fill="#ffe08a"/><circle cx="112" cy="40" r="3" fill="#ffe08a"/><ellipse cx="100" cy="56" rx="48" ry="8" fill="#7465c9"/>` },
  // lentes
  { id: 'lentes-redondos', slot: 'eyes', name: 'Lentes redondos', price: 80, svg: (c) => `<circle cx="76" cy="100" r="17" fill="none" stroke="${c || '#6d6a86'}" stroke-width="4"/><circle cx="124" cy="100" r="17" fill="none" stroke="${c || '#6d6a86'}" stroke-width="4"/><path d="M93 100 L107 100" stroke="${c || '#6d6a86'}" stroke-width="4"/>` },
  { id: 'lentes-corazon', slot: 'eyes', name: 'Lentes de corazón', price: 180, svg: () => `<g fill="#ff9ec0" opacity=".85">${[76, 124].map((x) => `<path transform="translate(${x - 18},${84}) scale(1.8)" d="M10 18 C-4 8 2 -2 10 5 C18 -2 24 8 10 18Z"/>`).join('')}</g>` },
  { id: 'lupa', slot: 'eyes', name: 'Monóculo detective', price: 260, svg: () => `<circle cx="124" cy="100" r="18" fill="#dff3ff" opacity=".35" stroke="#c9a77c" stroke-width="4"/><path d="M140 112 L156 140" stroke="#c9a77c" stroke-width="3"/>` },
  // cuello
  { id: 'bufanda', slot: 'neck', name: 'Bufanda', price: 90, svg: (c) => `<path d="M58 140 Q100 162 142 140 L144 152 Q100 174 56 152Z" fill="${c || '#9fe0c4'}"/><rect x="120" y="148" width="16" height="34" rx="6" fill="${c || '#9fe0c4'}"/>` },
  { id: 'humita', slot: 'neck', name: 'Humita elegante', price: 70, svg: (c) => `<g transform="translate(100,150)"><path d="M0 0 L-18 -10 L-18 10Z M0 0 L18 -10 L18 10Z" fill="${c || '#c8b6f0'}"/><circle r="5" fill="#a48fe0"/></g>` },
  { id: 'medalla', slot: 'neck', name: 'Medalla de oro', price: 500, svg: () => `<path d="M84 140 L100 166 L116 140" stroke="#9ccbf0" stroke-width="6" fill="none"/><circle cx="100" cy="172" r="11" fill="#ffd66b" stroke="#e9b23a" stroke-width="3"/><path d="M96 172 l3 3 l6 -7" stroke="#fff" stroke-width="2.5" fill="none"/>` },
  { id: 'panuelo', slot: 'neck', name: 'Pañuelo huaso', price: 110, svg: (c) => `<path d="M64 142 Q100 156 136 142 L100 178Z" fill="${c || '#ff9a9a'}"/>` },
  // fondos
  { id: 'fondo-cielo', slot: 'bg', name: 'Fondo cielo pastel', price: 40, bg: 'linear-gradient(180deg,#cfe9ff,#f3e8ff)' },
  { id: 'fondo-pradera', slot: 'bg', name: 'Fondo pradera', price: 60, bg: 'linear-gradient(180deg,#e0f7ff 55%,#c9f2d8 55%)' },
  { id: 'fondo-biblioteca', slot: 'bg', name: 'Fondo biblioteca', price: 300, bg: 'repeating-linear-gradient(90deg,#f6d6b8 0 14px,#c8b6f0 14px 22px,#9fe0c4 22px 34px,#ffe08a 34px 44px)' },
  { id: 'fondo-noche', slot: 'bg', name: 'Fondo noche estrellada', price: 350, bg: 'radial-gradient(circle at 20% 30%,#fff 1px,transparent 2px),radial-gradient(circle at 70% 20%,#fff 1px,transparent 2px),linear-gradient(180deg,#3d3a6b,#8f7fe0)' },
  { id: 'fondo-arcoiris', slot: 'bg', name: 'Fondo arcoíris', price: 700, bg: 'linear-gradient(135deg,#ffd1dc,#ffe9b0,#d4f5d4,#cfe9ff,#e6d9ff)' },
  { id: 'fondo-playa', slot: 'bg', name: 'Fondo playa de Chile', price: 250, bg: 'linear-gradient(180deg,#cfe9ff 50%,#9ccbf0 50% 68%,#fbe7c0 68%)' },
  // efectos
  { id: 'brillos', slot: 'fx', name: 'Brillitos', price: 200, svg: () => `<g fill="#ffe08a">${[[30, 40], [170, 60], [160, 160], [36, 150]].map(([x, y]) => `<path transform="translate(${x},${y})" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/>`).join('')}</g>` },
  { id: 'libro', slot: 'fx', name: 'Libro favorito', price: 140, svg: () => `<g transform="translate(150,150) rotate(-12)"><rect x="-20" y="-14" width="40" height="28" rx="3" fill="#9ccbf0"/><path d="M0 -14 L0 14" stroke="#fff" stroke-width="2"/><path d="M-16 -6 h12 M-16 0 h12 M4 -6 h12 M4 0 h12" stroke="#fff" stroke-width="1.5"/></g>` },
  { id: 'globo', slot: 'fx', name: 'Globo de colores', price: 100, svg: (c) => `<path d="M168 70 Q164 120 156 160" stroke="#888" stroke-width="1.5" fill="none"/><ellipse cx="168" cy="52" rx="16" ry="20" fill="${c || '#ffb3cf'}"/>` },
  { id: 'mariposas', slot: 'fx', name: 'Mariposas', price: 320, svg: () => [[34, 60, '#c8b6f0'], [168, 120, '#9fe0c4']].map(([x, y, c]) => `<g transform="translate(${x},${y})"><ellipse cx="-6" cy="0" rx="7" ry="9" fill="${c}"/><ellipse cx="6" cy="0" rx="7" ry="9" fill="${c}"/><rect x="-1" y="-8" width="2" height="16" fill="#555"/></g>`).join('') },
  { id: 'aureola', slot: 'fx', name: 'Aureola de sabiduría', price: 1200, svg: () => `<ellipse cx="100" cy="16" rx="34" ry="8" fill="none" stroke="#ffe08a" stroke-width="5"/>` },
  // marcos
  { id: 'marco-estrella', slot: 'frame', name: 'Marco de estrellas', price: 450, frame: '0 0 0 4px #ffe08a, 0 0 0 9px #fff6d1' },
  { id: 'marco-arcoiris', slot: 'frame', name: 'Marco arcoíris', price: 800, frame: '0 0 0 4px #ffb3cf, 0 0 0 8px #ffe08a, 0 0 0 12px #9fe0c4, 0 0 0 16px #9ccbf0' },
  // títulos (se muestran bajo el nombre)
  { id: 'titulo-detective', slot: 'title', name: 'Título: Detective de pistas', price: 150, title: 'Detective de pistas' },
  { id: 'titulo-tachador', slot: 'title', name: 'Título: Maestra/o del tachado', price: 300, title: 'Maestra/o del tachado' },
  { id: 'titulo-poeta', slot: 'title', name: 'Título: Alma poeta', price: 300, title: 'Alma poeta' },
  { id: 'titulo-sabio', slot: 'title', name: 'Título: Sabiduría lectora', price: 1500, title: 'Sabiduría lectora' },
  // temas musicales
  { id: 'musica-lluvia', slot: 'music', name: 'Música: lluvia suave', price: 200, music: 'lluvia' },
  { id: 'musica-estrellas', slot: 'music', name: 'Música: caja de estrellas', price: 350, music: 'estrellas' },
];

export const ITEM_COLORS = ['#b9a7f2', '#9ccbf0', '#9fe0c4', '#ffe08a', '#ffb3cf', '#ffc9a3', '#ffffff'];

export function itemById(id) { return ITEMS.find((i) => i.id === id); }

/**
 * Dibuja un avatar.
 * @param {object} av  { base, fur?, colors:{slot:color}, equipped:{slot:itemId} }
 * @param {string} expr expresión
 * @param {number} size px
 */
export function avatarSVG(av = {}, expr = 'neutral', size = 120) {
  const b = BASES[av.base] || BASES.mafalda;
  const fur = av.fur || b.fur;
  const eq = av.equipped || {};
  const col = av.colors || {};
  const layer = (slot) => {
    const it = eq[slot] && itemById(eq[slot]);
    return it && it.svg ? it.svg(col[slot]) : '';
  };
  let inner;
  if (b.kind === 'bird') {
    inner = bird(b, fur, expr, eq);
  } else if (b.kind === 'dolphin') {
    inner = dolphin(b, expr);
  } else {
    const face = b.kind === 'cat' || b.furOptions ? fur : (av.fur ? fur : b.face);
    const body = b.sweater ? (col.sweater || b.body) : (b.kind === 'cat' || b.furOptions ? fur : b.body);
    const ec = b.furOptions && b.kind !== 'cat' ? { ...b, earColor: fur } : b;
    const tail = b.tail === 'squirrel' ? `<path d="M136 196 Q196 190 184 120 Q176 70 140 84 Q170 100 160 140 Q150 170 128 176Z" fill="${b.tailColor}"/><path d="M150 150 Q172 130 160 100" stroke="#f6e2c8" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>`
      : b.tail === 'fox' ? `<path d="M132 192 Q190 196 192 150 Q178 168 150 170 Q140 176 132 192Z" fill="${b.tailColor}"/><path d="M178 170 Q192 160 192 150 Q186 168 172 172Z" fill="#fff8f0"/>` : '';
    const belly = b.belly ? `<ellipse cx="100" cy="190" rx="30" ry="22" fill="${b.belly}"/>` : '';
    const chest = b.chest ? `<path d="M60 158 Q100 176 140 158 L138 170 Q100 186 62 170Z" fill="${b.chest}"/>` : '';
    const cheeks = b.cheeks ? `<ellipse cx="62" cy="122" rx="22" ry="18" fill="${b.cheeks}"/><ellipse cx="138" cy="122" rx="22" ry="18" fill="${b.cheeks}"/>` : '';
    const teeth = b.teeth ? '<rect x="95" y="128" width="10" height="9" rx="2" fill="#fff" stroke="#d8d4e0" stroke-width="1"/>' : '';
    const patches = b.patches
      ? `<path d="M48 70 Q60 46 96 48 L92 96 Q66 100 50 96Z" fill="${b.patches[0]}"/>
         <path d="M152 70 Q140 46 104 48 L108 96 Q134 100 150 96Z" fill="${b.patches[0]}"/>
         <path d="M70 56 Q100 40 130 56 L118 66 Q100 58 82 66Z" fill="${b.patches[1]}" opacity=".9"/>`
      : '';
    const blaze = b.blaze ? `<path d="M92 50 Q100 44 108 50 L114 112 L86 112Z" fill="${b.blaze}"/>` : '';
    const points = b.points
      ? `<ellipse cx="72" cy="82" rx="7" ry="5" fill="${b.points}"/><ellipse cx="128" cy="82" rx="7" ry="5" fill="${b.points}"/>
         <ellipse cx="58" cy="120" rx="12" ry="10" fill="${b.points}" opacity=".95"/><ellipse cx="142" cy="120" rx="12" ry="10" fill="${b.points}" opacity=".95"/>`
      : '';
    const stripes = b.stripes ? `<path d="M90 44 l4 14 M100 42 l0 16 M110 44 l-4 14" stroke="${b.stripes}" stroke-width="4" stroke-linecap="round"/>
       <path d="M42 98 l14 3 M42 110 l14 0 M158 98 l-14 3 M158 110 l-14 0" stroke="${b.stripes}" stroke-width="3" stroke-linecap="round"/>` : '';
    const fluff = b.fluffy ? [50, 64, 80, 100, 120, 136, 150].map((x, i) => `<circle cx="${x}" cy="${52 + Math.abs(3 - i) * 5}" r="12" fill="${face}"/>`).join('') : '';
    const whiskers = b.kind === 'cat' || b.whiskers ? `<path d="M70 122 L40 116 M70 128 L40 130 M130 122 L160 116 M130 128 L160 130" stroke="#6d6a86" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>` : '';
    const tag = b.tag === 'heart' ? `<path transform="translate(92,162) scale(.9)" d="M10 18 C-4 8 2 -2 10 5 C18 -2 24 8 10 18Z" fill="#e0475b"/>` : '';
    const collar = b.collar && !eq.neck ? `<path d="M62 146 Q100 162 138 146" stroke="${col.collar || b.collar}" stroke-width="9" fill="none" stroke-linecap="round"/>${tag}` : '';
    const sweaterBtns = b.sweater ? `<circle cx="100" cy="176" r="3" fill="#fff"/><circle cx="100" cy="190" r="3" fill="#fff"/>` : '';
    const nose = b.noseStyle === 'koala'
      ? `<ellipse cx="100" cy="114" rx="15" ry="19" fill="#2f2c36"/><ellipse cx="95" cy="106" rx="4" ry="3" fill="#fff" opacity=".5"/>`
      : b.kind === 'cat' || b.noseStyle === 'pink'
      ? `<path d="M94 113 L106 113 L100 120Z" fill="#f08aa0"/>`
      : `<path d="M88 110 Q100 104 112 110 Q108 122 100 122 Q92 122 88 110Z" fill="#2a2630"/><ellipse cx="96" cy="110" rx="4" ry="2" fill="#fff" opacity=".6"/>`;
    inner = `
      ${tail}
      <ellipse cx="100" cy="182" rx="48" ry="36" fill="${body}"/>
      ${belly}${chest}
      ${sweaterBtns}
      ${ears(ec, -1)}${ears(ec, 1)}
      ${fluff}
      <ellipse cx="100" cy="98" rx="60" ry="55" fill="${face}"/>
      ${patches}${stripes}${blaze}${points}
      ${cheeks}
      ${b.muzzle ? `<ellipse cx="100" cy="122" rx="26" ry="18" fill="${b.muzzle}"/>` : ''}
      ${eyes(expr, b.eye, b.kind)}
      ${nose}
      ${mouth(expr, b.kind, b.tongue)}${teeth}
      ${whiskers}
      <ellipse cx="60" cy="116" rx="10" ry="6" fill="#ff9fb5" opacity=".45"/>
      <ellipse cx="140" cy="116" rx="10" ry="6" fill="#ff9fb5" opacity=".45"/>
      ${collar}`;
  }
  const extra = expr === 'pensando' ? `<text x="160" y="50" font-size="34" fill="#8f7fe0" font-family="sans-serif" font-weight="700">?</text>` :
    expr === 'celebra' ? `<g fill="#ffd66b"><path transform="translate(30,40)" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z"/><path transform="translate(172,46)" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z"/></g>` :
    expr === 'duerme' ? `<text x="150" y="50" font-size="22" fill="#8f7fe0" font-family="sans-serif">z z</text>` : '';
  return `<svg class="avatar-svg anim-${expr}" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Avatar ${b.name} (${expr})">
    ${inner}${layer('neck')}${layer('eyes')}${layer('head')}${layer('fx')}${extra}</svg>`;
}

export function avatarBox(av, expr = 'neutral', size = 120, cls = '') {
  const eq = (av && av.equipped) || {};
  const bg = eq.bg && itemById(eq.bg) ? itemById(eq.bg).bg : 'linear-gradient(180deg,#eaf6ff,#f6efff)';
  const fr = eq.frame && itemById(eq.frame) ? itemById(eq.frame).frame : 'none';
  return `<div class="avatar-box ${cls}" style="width:${size}px;height:${size}px;background:${bg};box-shadow:${fr}">${avatarSVG(av, expr, size)}</div>`;
}

export function onaAvatar() { return { base: 'ona', equipped: { neck: null } }; }
