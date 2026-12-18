// ============================================================
//  Modelo de progresión pedagógica
//  Fuentes: Bases Curriculares y Programas de Estudio MINEDUC
//  (Lenguaje y Comunicación 1°–6° básico; Lengua y Literatura
//  7° básico–IV medio), Lineamientos comunes del Departamento,
//  Estándares SIMCE y temario PAES Competencia Lectora, Taxonomía de Bloom.
// ============================================================

export const TEXTS_PER_LEVEL = 365;
export const TEXTS_PER_STEP = 10;            // la dificultad sube cada 10 textos
export const STEPS_PER_LEVEL = Math.ceil(TEXTS_PER_LEVEL / TEXTS_PER_STEP); // 37 tramos

export const SKILLS = {
  localizar: { label: 'Localizar', simce: 'Localizar y obtener información', paes: 'Localizar', bloom: 'Recordar', color: '#9ccbf0' },
  interpretar: { label: 'Interpretar y relacionar', simce: 'Interpretar y relacionar', paes: 'Interpretar', bloom: 'Comprender · Aplicar · Analizar', color: '#b9a7f2' },
  evaluar: { label: 'Reflexionar y evaluar', simce: 'Reflexionar', paes: 'Evaluar', bloom: 'Evaluar', color: '#9fe0c4' },
  vocabulario: { label: 'Vocabulario', simce: 'Vocabulario en contexto', paes: 'Interpretar (sentido de palabras)', bloom: 'Comprender', color: '#ffe08a' },
  ortografia: { label: 'Ortografía', simce: '—', paes: '—', bloom: 'Recordar · Aplicar', color: '#ffb3cf' },
};

export const TASKS = {
  dato_explicito: 'Información explícita',
  info_compite: 'Información que compite',
  secuencia: 'Secuencia de hechos',
  idea_principal: 'Idea principal / tema',
  personaje: 'Personajes',
  motivacion: 'Motivaciones de personajes',
  causa_efecto: 'Causa y efecto',
  inferencia_local: 'Inferencia local',
  inferencia_global: 'Inferencia global',
  lenguaje_figurado: 'Lenguaje figurado',
  vocabulario_contexto: 'Vocabulario en contexto',
  funcion_parrafo: 'Función de un párrafo',
  funcion_paratexto: 'Función de título, subtítulo o imagen',
  proposito: 'Propósito del texto',
  hecho_opinion: 'Hecho y opinión',
  postura: 'Postura del emisor',
  recursos: 'Efecto de recursos',
  argumentos: 'Tesis y argumentos',
  sintesis: 'Síntesis',
  aplicacion: 'Aplicar a otro contexto',
  comparar_textos: 'Comparar textos',
  hablante_lirico: 'Hablante lírico',
  narrador: 'Narrador y punto de vista',
  valoracion: 'Opinión fundamentada',
  tesis: 'Tesis del texto',
  contraargumento: 'Contraargumentos',
  comparar: 'Comparar información',
  contraste: 'Contrastes',
  cambio_personaje: 'Cambio de un personaje',
  ironia: 'Ironía y humor',
  sentido_final: 'Sentido del final',
  estructura: 'Estructura del texto',
  genero: 'Género y tipo de texto',
  tema: 'Tema',
  definicion: 'Definiciones en el texto',
  relacion: 'Relacionar información',
  discontinuo: 'Texto discontinuo',
  personificacion: 'Personificación',
  simbolo: 'Símbolos',
  progresion: 'Progresión del texto',
  calculo: 'Cálculo con datos',
  sintesis_textos: 'Síntesis de varios textos',
  registro: 'Registro de habla',
  ejemplo: 'Función de los ejemplos',
  inferencia: 'Inferencia',
};

// q = preguntas por texto (mín → máx dentro del nivel)
// w = palabras por texto (mín → máx dentro del nivel)
// mix = % localizar / interpretar / evaluar al inicio y al final del nivel
export const LEVELS = [
  { id: 'L01', name: 'Primero básico', short: '1° básico', ages: '6-7 años', q: [4, 8], w: [30, 130], opts: 3,
    mix: [[65, 32, 3], [50, 42, 8]],
    types: ['Cuento breve', 'Fábula', 'Poema y rima', 'Adivinanza', 'Instructivo simple', 'Invitación', 'Afiche', 'Noticia breve'],
    focus: 'Leer textos breves en voz alta y en silencio; localizar personajes, lugares y acciones; secuencia inicio-desarrollo-final; vocabulario cotidiano (OA 1-11 Lectura).' },
  { id: 'L02', name: 'Segundo básico', short: '2° básico', ages: '7-8 años', q: [4, 10], w: [60, 200], opts: 3,
    mix: [[60, 35, 5], [45, 45, 10]],
    types: ['Cuento', 'Fábula', 'Leyenda', 'Poema', 'Cómic', 'Receta', 'Carta', 'Artículo informativo breve'],
    focus: 'Comprender narraciones (personajes, problema, solución); extraer información de textos no literarios; relacionar con experiencias; ampliar vocabulario con claves del contexto.' },
  { id: 'L03', name: 'Tercero básico', short: '3° básico', ages: '8-9 años', q: [5, 12], w: [100, 280], opts: 4,
    mix: [[55, 38, 7], [42, 45, 13]],
    types: ['Cuento', 'Mito', 'Leyenda', 'Poema', 'Biografía breve', 'Artículo informativo', 'Infografía', 'Noticia'],
    focus: 'Estrategias de comprensión (relacionar, releer, visualizar, preguntar); características y motivaciones de personajes; texto informativo con imágenes y subtítulos.' },
  { id: 'L04', name: 'Cuarto básico', short: '4° básico', ages: '9-10 años', q: [6, 14], w: [150, 380], opts: 4,
    mix: [[50, 40, 10], [38, 47, 15]],
    types: ['Cuento', 'Fábula', 'Texto dramático breve', 'Poema', 'Noticia', 'Artículo informativo', 'Tabla e infografía', 'Carta formal'],
    focus: 'Nivel SIMCE 4° básico: localizar información no destacada, inferir causas y consecuencias, propósito de textos no literarios, función de imágenes y títulos.' },
  { id: 'L05', name: 'Quinto básico', short: '5° básico', ages: '10-11 años', q: [6, 16], w: [200, 480], opts: 4,
    mix: [[45, 42, 13], [35, 48, 17]],
    types: ['Cuento', 'Fragmento de novela', 'Poema', 'Mito', 'Entrevista', 'Artículo informativo', 'Infografía', 'Texto de opinión breve'],
    focus: 'Analizar acciones y motivaciones de personajes; lenguaje figurado; distinguir hecho y opinión; sintetizar ideas de textos informativos.' },
  { id: 'L06', name: 'Sexto básico', short: '6° básico', ages: '11-12 años', q: [8, 18], w: [250, 580], opts: 4,
    mix: [[40, 43, 17], [32, 48, 20]],
    types: ['Cuento', 'Fragmento de novela', 'Poema', 'Reseña', 'Reportaje', 'Artículo de opinión', 'Texto discontinuo', 'Biografía'],
    focus: 'Interpretar el sentido global; comparar personajes y textos; evaluar la información de los medios; reconocer postura y argumentos simples.' },
  { id: 'L07', name: 'Séptimo básico', short: '7° básico', ages: '12-13 años', q: [8, 22], w: [300, 700], opts: 4,
    mix: [[32, 50, 18], [28, 50, 22]],
    types: ['Narración', 'Relato mitológico', 'Poema y romance', 'Texto argumentativo', 'Noticia', 'Publicidad', 'Texto multimodal'],
    focus: 'Lineamientos 7°: localizar información con sinónimos; inferir motivaciones y causa-efecto; sentido de metáforas sencillas; hecho y opinión; opinar con una cita (OA 3, 4, 7, 8, 9).' },
  { id: 'L08', name: 'Octavo básico', short: '8° básico', ages: '13-14 años', q: [10, 25], w: [350, 820], opts: 4,
    mix: [[30, 50, 20], [25, 50, 25]],
    types: ['Relato policial', 'Comedia', 'Epopeya', 'Poema', 'Carta al director', 'Columna', 'Reportaje', 'Dos textos sobre un tema'],
    focus: 'Lineamientos 8° (SIMCE): información que compite en el mismo párrafo; tema, conflicto y tesis; comparar dos textos; propósito implícito; estereotipos en medios.' },
  { id: 'L09', name: 'Primero medio', short: 'I° medio', ages: '14-15 años', q: [10, 30], w: [400, 950], opts: 4,
    mix: [[22, 50, 28], [20, 50, 30]],
    types: ['Narración', 'Tragedia', 'Poesía romántica', 'Ensayo', 'Discurso argumentativo', 'Texto de medios'],
    focus: 'Lineamientos I° medio: información dispersa en párrafos largos; conflicto trágico y contexto; resumir tesis-argumentos-conclusión; evaluar si los argumentos sostienen la tesis.' },
  { id: 'L10', name: 'Segundo medio', short: 'II° medio', ages: '15-16 años', q: [12, 35], w: [450, 1100], opts: 4,
    mix: [[20, 50, 30], [18, 50, 32]],
    types: ['Cuento latinoamericano', 'Fragmento del Siglo de Oro', 'Drama moderno', 'Columna', 'Discurso', 'Texto discontinuo', 'Textos múltiples'],
    focus: 'Lineamientos II° (SIMCE y base PAES): textos discontinuos y múltiples; jerarquizar ideas; punto de vista del narrador; postura y recursos retóricos; falacias evidentes.' },
  { id: 'L11', name: 'Tercero medio', short: 'III° medio', ages: '16-17 años', q: [12, 40], w: [450, 1300], opts: 4,
    mix: [[18, 50, 32], [16, 50, 34]],
    types: ['Cuento y novela contemporánea', 'Poesía', 'Ensayo', 'Discurso digital', 'Artículo de divulgación', 'Crónica', 'Documento público'],
    focus: 'Bases 2019 III° medio: interpretar obras en relación con su contexto y otras obras; evaluar críticamente textos no literarios y discursos digitales; integrar varias fuentes (preparación PAES).' },
  { id: 'L12', name: 'Cuarto medio', short: 'IV° medio', ages: '17-18 años', q: [14, 45], w: [500, 1500], opts: 4,
    mix: [[16, 50, 34], [15, 50, 35]],
    types: ['Narrativa', 'Crítica literaria', 'Ensayo', 'Artículo científico de divulgación', 'Ley o documento del Estado', 'Reseña', 'Textos múltiples'],
    focus: 'Bases 2019 IV° medio: contrastar interpretaciones; evaluar textos no literarios y su relación con poder e ideología; información implícita y distante (nivel PAES CL2-CL3).' },
  { id: 'L13', name: 'Nivel universitario', short: 'Universitario', ages: '18+ años', q: [16, 55], w: [550, 1800], opts: 4,
    mix: [[15, 50, 35], [12, 50, 38]],
    types: ['Artículo académico', 'Divulgación científica', 'Ensayo filosófico', 'Informe técnico', 'Texto jurídico', 'Crítica cultural'],
    focus: 'Lectura académica: identificar marcos teóricos, evaluar evidencia y metodología, sintetizar posiciones en debate, integrar información abstracta de varias fuentes.' },
  { id: 'L14', name: 'Adultos', short: 'Adultos', ages: 'Adultos', q: [16, 65], w: [550, 2000], opts: 4,
    mix: [[20, 48, 32], [15, 50, 35]],
    types: ['Documento de la vida diaria', 'Contrato o reglamento', 'Información de salud', 'Columna de opinión', 'Literatura', 'Divulgación', 'Infografía'],
    focus: 'Lectura para la vida y la ciudadanía: comprender documentos, contratos y trámites; evaluar fuentes e información de medios; disfrutar y analizar literatura (formato PAES completo hasta 65 preguntas).' },
];

export function levelById(id) { return LEVELS.find((l) => l.id === id) || LEVELS[0]; }
export function levelIndex(id) { return Math.max(0, LEVELS.findIndex((l) => l.id === id)); }

const lerp = (a, b, t) => a + (b - a) * t;

/** Parámetros de un texto según su número (1..365) dentro de un nivel. */
export function specFor(levelId, n) {
  const L = levelById(levelId);
  const step = Math.floor((n - 1) / TEXTS_PER_STEP);        // 0..36
  const t = step / (STEPS_PER_LEVEL - 1);
  const qCount = Math.round(lerp(L.q[0], L.q[1], t));
  const words = [Math.round(lerp(L.w[0], L.w[1], t) * 0.8), Math.round(lerp(L.w[0], L.w[1], t))];
  const mix = [0, 1, 2].map((i) => Math.round(lerp(L.mix[0][i], L.mix[1][i], t)));
  const distractors = step < 12 ? 'evidentes' : step < 25 ? 'plausibles' : 'compiten';
  const globalStep = levelIndex(levelId) * STEPS_PER_LEVEL + step + 1; // 1..518
  return { level: L.id, n, step: step + 1, qCount, words, mix, options: L.opts, distractors, globalStep };
}

export const DISTRACTOR_INFO = {
  evidentes: 'Distractores evidentes: se descartan comparando con una palabra clave del texto.',
  plausibles: 'Distractores plausibles: parecen correctos; hay que volver al párrafo y comprobar.',
  compiten: 'Información que compite: dos o más alternativas aparecen en el texto; solo una responde exactamente la pregunta.',
};

/** Puntaje de una pregunta: sube con el tramo y con la habilidad. */
export function pointsFor(spec, skill) {
  const base = { localizar: 10, interpretar: 14, evaluar: 18, vocabulario: 10, ortografia: 8 }[skill] || 10;
  return Math.round(base * (1 + (spec.globalStep - 1) / 200));
}

/** Etiqueta visible del recorrido articulado entre niveles. */
export function stepLabel(spec) {
  return `Tramo ${spec.step} de ${STEPS_PER_LEVEL} · Escalón ${spec.globalStep} de ${LEVELS.length * STEPS_PER_LEVEL}`;
}
