// ============================================================
//  📘 Contenidos de Lengua y Literatura / Lenguaje y Comunicación
//  Organizado de forma didáctica:
//   · 🗺️ Por curso: red de contenidos por eje, imprescindibles
//     (OA basales, Priorización Curricular 2023) y habilidades
//     esperadas al terminar el año.
//   · 🧠 Habilidades lectoras (SIMCE, PAES y Bloom).
//   · 🧭 Estrategias de comprensión paso a paso.
//   · 📝 SIMCE y PAES.
//  Fuentes: Bases Curriculares y Programas de Estudio Mineduc
//  (1° a 6° básico 2012; 7° a II° medio 2015; III° y IV° medio
//  2019), Actualización de la Priorización Curricular 2023,
//  Estándares de Aprendizaje (Agencia de Calidad), temario DEMRE
//  y los Lineamientos comunes del Departamento de Lengua y
//  Literatura (7° básico a IV° medio).
// ============================================================
import { $, $$, esc } from './ui.js';
import { LEVELS } from './progression.js';

const EJES = {
  lectura: { icon: '📖', name: 'Lectura', color: 'celeste' },
  literaria: { icon: '📖', name: 'Lectura literaria', color: 'celeste' },
  noliteraria: { icon: '📰', name: 'Lectura no literaria', color: 'lila' },
  escritura: { icon: '✍️', name: 'Escritura', color: 'rosa' },
  oral: { icon: '🗣️', name: 'Comunicación oral', color: 'amarillo' },
  investigacion: { icon: '🔎', name: 'Investigación', color: 'verde' },
};

/** Una ficha por curso. red: [eje, [contenidos…]] */
export const CURSOS = {
  L01: {
    intro: 'En 1° básico aprendes a leer y escribir: descubres que las letras representan sonidos y que los textos traen mensajes. Lees cuentos, poemas y textos breves, y conversas sobre ellos.',
    red: [
      ['lectura', ['Conciencia fonológica: sílabas y sonidos', 'Correspondencia letra-sonido', 'Leer palabras y oraciones con fluidez', 'Cuentos, fábulas, poemas, rimas y adivinanzas', 'Textos no literarios breves: instrucciones, invitaciones, afiches', 'Personajes, lugares y acciones de un cuento']],
      ['escritura', ['Escribir para comunicar ideas, hechos y sentimientos', 'Letra clara y separación de palabras', 'Mayúscula al inicio y punto final']],
      ['oral', ['Escuchar cuentos y textos orales', 'Conversar respetando turnos', 'Expresarse con frases completas']],
    ],
    oa: 'OA basales 2023: 1, 3, 4, 5, 8, 9, 10, 11, 13, 18, 21, 23 y 25.',
    imprescindibles: ['Reconoce que los textos transmiten mensajes y tienen un propósito.', 'Identifica sonidos y sílabas, y relaciona letras con sonidos.', 'Lee en voz alta palabras y textos breves.', 'Comprende cuentos y poemas: quién, dónde, qué pasó.', 'Escribe oraciones para contar algo.', 'Conversa respetando turnos.'],
    habilidades: ['Localiza personajes, lugares y acciones.', 'Ordena inicio, desarrollo y final.', 'Expresa qué le gustó del texto.'],
    saber: ['cuento', 'fábula', 'rima', 'adivinanza', 'afiche'],
  },
  L02: {
    intro: 'En 2° básico lees con más fluidez y comprendes historias completas: personajes, problema y solución. También buscas información en textos no literarios.',
    red: [
      ['lectura', ['Palabras con diptongo, hiato y grupos consonánticos (bl, pr, tr…)', 'Fluidez lectora', 'Secuencia de una narración', 'Personajes y sus características', 'Poemas: rima y ritmo', 'Textos no literarios: receta, carta, artículo breve, cómic']],
      ['escritura', ['Escribir con frecuencia: poemas, diarios, cartas', 'Planificar a partir de imágenes y conversaciones', 'Escribir, revisar y editar', 'Mayúsculas, punto y plurales']],
      ['oral', ['Comprender textos orales', 'Conversar manteniendo el tema', 'Hablar con volumen adecuado y vocabulario variado']],
    ],
    oa: 'OA basales 2023: 1, 2, 5, 6, 7, 8, 10, 12, 16, 17, 23, 25, 27 y 29.',
    imprescindibles: ['Lee con fluidez palabras con combinaciones difíciles.', 'Comprende narraciones: secuencia, personajes, problema y solución.', 'Extrae información de textos no literarios.', 'Escribe textos breves y los revisa.', 'Conversa con empatía y sin salirse del tema.'],
    habilidades: ['Localiza información explícita.', 'Relaciona lo leído con su experiencia.', 'Deduce el significado de palabras por el contexto.'],
    saber: ['leyenda', 'cómic', 'receta', 'carta', 'personaje'],
  },
  L03: {
    intro: 'En 3° básico usas estrategias para comprender (releer, visualizar, hacer preguntas) y analizas personajes, conflicto y ambiente. Lees textos informativos con imágenes y subtítulos.',
    red: [
      ['lectura', ['Fluidez respetando la puntuación', 'Conflicto, ambiente y personajes de una narración', 'Mitos y leyendas', 'Poemas y lenguaje figurado sencillo', 'Textos informativos: títulos, subtítulos, imágenes', 'Biografía, noticia e infografía']],
      ['investigacion', ['Buscar información en fuentes dadas', 'Clasificar la información encontrada']],
      ['escritura', ['Planificar según propósito y destinatario', 'Párrafos con conectores (primero, luego, finalmente)', 'ce-ci, que-qui, ge-gi, gue-gui, güe-güi', 'Signos de interrogación y exclamación']],
      ['oral', ['Conversar con foco en el tema', 'Exponer con introducción y desarrollo', 'Caracterizar personajes al dramatizar']],
    ],
    oa: 'OA basales 2023: 1, 4, 5, 6, 7, 9, 12, 17, 18, 24, 26, 28 y 30.',
    imprescindibles: ['Comprende narraciones identificando conflicto, ambiente y opiniones de los personajes.', 'Interpreta lenguaje figurado sencillo en poemas.', 'Usa títulos, subtítulos e imágenes para comprender textos informativos.', 'Escribe párrafos organizados con conectores.', 'Expone ideas con introducción y desarrollo.'],
    habilidades: ['Describe características y motivaciones de personajes.', 'Infiere información sencilla.', 'Usa organizadores del texto para buscar datos.'],
    saber: ['mito', 'biografía', 'infografía', 'comparación', 'conector'],
  },
  L04: {
    intro: '4° básico es nivel SIMCE: aprendes a encontrar información que no está destacada, a inferir causas y consecuencias y a leer textos discontinuos como tablas y gráficos.',
    red: [
      ['lectura', ['Consecuencias de las acciones de los personajes', 'Problema y solución', 'Comparar textos de un mismo autor', 'Poemas: sentimientos y figuras', 'Textos discontinuos: tablas, gráficos, infografías', 'Noticia y carta formal', 'Texto dramático breve']],
      ['investigacion', ['Buscar y clasificar información', 'Registrar lo aprendido']],
      ['escritura', ['Escribir noticias, cartas y cuentos', 'Conectores y registro adecuado', 'Acentuación: agudas, graves y esdrújulas', 'Uso de b, v, h frecuentes; mp y mb']],
      ['oral', ['Fundamentar opiniones al conversar', 'Exponer con introducción, desarrollo y cierre']],
    ],
    oa: 'OA basales 2023: 1, 4, 5, 6, 7, 9, 11, 16, 17, 23, 25, 27 y 29.',
    imprescindibles: ['Explica consecuencias de acciones y la solución de un problema.', 'Extrae información de tablas y gráficos.', 'Reconoce el propósito de textos no literarios.', 'Escribe con conectores y revisa ortografía.', 'Fundamenta sus opiniones.'],
    habilidades: ['Localiza información no destacada.', 'Infiere causas y consecuencias.', 'Explica la función de imágenes y títulos.'],
    saber: ['noticia', 'tabla', 'texto dramático', 'propósito', 'agudas'],
  },
  L05: {
    intro: 'En 5° básico analizas acciones y ambientes, interpretas lenguaje figurado y distingues hechos de opiniones. Comienzas a evaluar quién escribe un texto y con qué propósito.',
    red: [
      ['lectura', ['Acciones de los personajes y ambiente', 'Lenguaje figurado: personificación y comparación', 'Poemas: rima, ritmo y figuras', 'Novela (fragmentos), mito y entrevista', 'Hecho y opinión', 'Emisor y propósito de un texto']],
      ['investigacion', ['Buscar y seleccionar información relevante', 'Sintetizar ideas de varias fuentes']],
      ['escritura', ['Narraciones con estructura y diálogos', 'Artículos informativos', 'Raya en el diálogo', 'Uso de c, s, z; tildes en agudas, graves y esdrújulas']],
      ['oral', ['Registrar información de textos orales', 'Dialogar buscando acuerdos', 'Exposiciones orales']],
    ],
    oa: 'OA basales 2023: 1, 3, 4, 5, 6, 7, 9, 11, 14, 15, 17, 18, 24, 26 y 28.',
    imprescindibles: ['Interpreta lenguaje figurado en narraciones y poemas.', 'Hace inferencias en textos no literarios.', 'Distingue hecho de opinión y evalúa el propósito del emisor.', 'Escribe narraciones y artículos informativos.', 'Expone y dialoga buscando acuerdos.'],
    habilidades: ['Infiere motivaciones de personajes.', 'Sintetiza ideas de un texto informativo.', 'Distingue hechos de opiniones.'],
    saber: ['personificación', 'hecho', 'entrevista', 'raya', 'emisor'],
  },
  L06: {
    intro: 'En 6° básico analizas personajes con profundidad, comparas dos textos sobre un mismo tema y evalúas fuentes y noticias. Es el puente hacia el análisis literario de 7°.',
    red: [
      ['lectura', ['Análisis de personajes, ambiente y conclusiones', 'Hipérbole, aliteración y onomatopeya', 'Comparar dos textos sobre un mismo tema', 'Evaluar fuentes y comparar noticias', 'Textos de opinión y publicidad']],
      ['investigacion', ['Buscar y comparar información', 'Citar de dónde sale la información']],
      ['escritura', ['Narraciones y artículos con fuentes', 'Ejemplos y justificaciones', 'Acento diacrítico y tilde en hiatos', 'Coma en frases explicativas y vocativos']],
      ['oral', ['Distinguir puntos de vista en textos orales', 'Dialogar con sugerencias y acuerdos', 'Exposiciones orales']],
    ],
    oa: 'OA basales 2023: 1, 3, 4, 5, 6, 7, 9, 11, 14, 15, 17, 18, 24, 27 y 29.',
    imprescindibles: ['Analiza personajes y saca conclusiones de una narración.', 'Interpreta figuras literarias en poemas.', 'Compara dos textos y evalúa sus fuentes.', 'Escribe textos con ejemplos y justificaciones.', 'Distingue puntos de vista al escuchar.'],
    habilidades: ['Compara información de dos textos.', 'Evalúa la confiabilidad de una fuente.', 'Fundamenta con ejemplos del texto.'],
    saber: ['hipérbole', 'aliteración', 'onomatopeya', 'fuente', 'publicidad'],
  },
  L07: {
    intro: 'En 7° básico pasas de la comprensión al análisis literario inicial: identificas los elementos de narraciones y poemas, y distingues hechos de opiniones en textos argumentativos y de medios.',
    red: [
      ['literaria', ['Narración: narrador, personajes, conflicto, ambiente, tiempo y secuencia', 'Poesía: hablante, figuras literarias, efectos sonoros', 'Romances y poesía popular', 'Relatos mitológicos y su contexto']],
      ['noliteraria', ['Textos argumentativos: hecho y opinión, tesis y argumentos', 'Textos de medios: noticia, publicidad, propósito, estereotipos', 'Textos multimodales']],
      ['escritura', ['Escritura creativa: narraciones y poemas', 'Texto explicativo con varias fuentes', 'Texto persuasivo y proceso de escritura', 'Oración, sujeto y predicado', 'Tiempos verbales del indicativo en la narración', 'Ortografía literal, acentual y puntual (punto, coma, raya, dos puntos)']],
      ['oral', ['Comprender y evaluar textos orales y audiovisuales', 'Exposición oral con apoyo visual', 'Debate y discusión con turnos y registro adecuado']],
      ['investigacion', ['Búsqueda en fuentes confiables', 'Selección y síntesis de información', 'Registro de fuentes']],
    ],
    oa: 'Imprescindibles para pasar a 8° (OA basales 2023): Lectura OA 3, 4, 7, 8, 9 · Escritura OA 12, 14, 15, 17 · Oral OA 20, 21 · Investigación OA 24, 25.',
    imprescindibles: ['Analiza narraciones y poemas usando sus elementos.', 'Formula una interpretación con evidencia.', 'Reconoce tesis y argumentos.', 'Analiza el propósito de un texto de medios.', 'Escribe un texto creativo y uno persuasivo con el proceso de escritura; usa conectores y referentes.', 'Evalúa un texto oral y debate respetando turnos.', 'Investiga en varias fuentes y sintetiza.'],
    habilidades: ['Localiza información explícita dicha con sinónimos o paráfrasis.', 'Infiere causas, consecuencias y motivaciones de personajes.', 'Explica el sentido de una figura literaria sencilla (comparación, personificación, metáfora).', 'Distingue hechos de opiniones y reconoce la tesis de un texto breve.', 'Opina sobre lo leído con al menos una cita del texto.'],
    saber: ['narrador', 'hablante lírico', 'tesis', 'estereotipo', 'romance'],
  },
  L08: {
    intro: 'En 8° básico amplías los géneros (drama, epopeya y comedia) y comparas textos. Es nivel SIMCE: se refuerza el trabajo con información que compite.',
    red: [
      ['literaria', ['Narraciones, incluido el relato policial', 'Poemas', 'Textos dramáticos y comedia: personajes tipo, conflicto, acotaciones', 'Epopeya y héroe épico']],
      ['noliteraria', ['Textos argumentativos: tesis, argumentos, contraargumentos', 'Medios: noticia, reportaje, carta al director, columna, publicidad y redes sociales', 'Comparación de fuentes']],
      ['escritura', ['Narraciones y textos explicativos', 'Textos persuasivos y proceso de escritura', 'Oraciones complejas', 'Correferencia: pronombres, sinónimos, hiperónimos', 'Modos verbales; ortografía y puntuación']],
      ['oral', ['Evaluar textos orales y audiovisuales', 'Exposiciones', 'Diálogo argumentativo']],
      ['investigacion', ['Investigación con fuentes variadas', 'Registro y cita de fuentes', 'Síntesis oral o escrita']],
    ],
    oa: 'Imprescindibles para pasar a I° medio: Lectura OA 3, 4, 8, 9, 10 · Escritura OA 13, 15, 16, 18 · Oral OA 21, 22 · Investigación OA 25, 26.',
    imprescindibles: ['Analiza narraciones y poemas.', 'Reconoce tesis y argumentos y evalúa su pertinencia.', 'Analiza críticamente textos de medios y compara cómo tratan un mismo tema.', 'Escribe textos explicativos y persuasivos; mantiene la referencia sin repetir palabras.', 'Dialoga, debate y expone con claridad.', 'Evalúa la confiabilidad de las fuentes.'],
    habilidades: ['Distingue información explícita que compite con otra parecida en el mismo párrafo.', 'Identifica tema y conflicto de un relato y la tesis de un texto argumentativo.', 'Compara dos textos y detecta qué información aparece solo en uno.', 'Infiere el propósito de un texto cuando no está dicho.', 'Juzga si un argumento es pertinente y detecta estereotipos en medios.'],
    saber: ['epopeya', 'comedia', 'acotación', 'contraargumento', 'columna'],
  },
  L09: {
    intro: 'En I° medio el análisis literario se vuelve contextual: la tragedia y el Romanticismo se leen relacionando la obra con su época y su visión de mundo. Escribes tu primer ensayo.',
    red: [
      ['literaria', ['Narraciones: narrador, focalización, tiempo', 'Poesía romántica', 'Tragedia: héroe trágico, conflicto, destino, catarsis', 'Drama romántico', 'Visión de mundo y contexto de producción']],
      ['noliteraria', ['Ensayo', 'Discursos argumentativos: tesis, argumentos, recursos persuasivos', 'Textos de medios', 'Resumen de textos argumentativos']],
      ['escritura', ['Ensayo breve', 'Texto argumentativo con contraargumento', 'Análisis literario', 'Estilo directo e indirecto', 'Metáfora y metonimia como cohesión léxica']],
      ['oral', ['Evaluar discursos: recursos verbales, paraverbales y no verbales', 'Debate y foro']],
      ['investigacion', ['Investigación literaria o de actualidad con fuentes evaluadas y citadas']],
    ],
    oa: 'Imprescindibles para pasar a II° medio: Lectura OA 3, 5, 8, 9, 10 · Escritura OA 12, 14, 15, 17 · Oral OA 19, 21 · Investigación OA 24.',
    imprescindibles: ['Analiza narraciones y tragedias con evidencia.', 'Analiza y evalúa textos argumentativos y de medios.', 'Escribe textos argumentativos y de análisis.', 'Evalúa discursos y dialoga argumentando.', 'Realiza una investigación breve.'],
    habilidades: ['Localiza información dispersa en párrafos largos.', 'Explica el conflicto trágico y lo relaciona con el contexto de producción.', 'Resume un texto argumentativo: tesis, argumentos y conclusión.', 'Evalúa si los argumentos de un discurso sostienen su tesis.', 'Escribe un ensayo breve con tesis, dos argumentos y un contraargumento.'],
    saber: ['tragedia', 'catarsis', 'romanticismo', 'ensayo', 'metonimia'],
  },
  L10: {
    intro: 'II° medio cierra las Bases de 7° a II° medio, que son también el marco de la PAES. Interpretas el punto de vista del narrador y los recursos retóricos, y evalúas la postura de un texto. Es nivel SIMCE.',
    red: [
      ['literaria', ['Siglo de Oro y Barroco', 'Cuento latinoamericano moderno y contemporáneo', 'Punto de vista y focalización del narrador', 'Poesía: lírica mística, simbolismo', 'Drama moderno']],
      ['noliteraria', ['Postura del emisor', 'Recursos retóricos: preguntas retóricas, ironía, citas de autoridad, ejemplos', 'Falacias evidentes', 'Textos discontinuos y múltiples']],
      ['escritura', ['Ensayo y análisis literario con citas', 'Textos argumentativos', 'Frases nominales complejas', 'Conectores y marcadores']],
      ['oral', ['Evaluar discursos y su postura', 'Debate formal', 'Exposición con apoyo audiovisual']],
      ['investigacion', ['Fuentes variadas y su confiabilidad', 'Cita y referencia de fuentes']],
    ],
    oa: 'Imprescindibles para pasar a III° medio: Lectura OA 3, 5, 8, 9, 10 · Escritura OA 12, 14, 15, 17 · Oral OA 19, 21 · Investigación OA 24.',
    imprescindibles: ['Analiza narraciones y dramas considerando el punto de vista y el contexto.', 'Evalúa textos argumentativos y de medios: postura y recursos del emisor.', 'Escribe ensayos y análisis literarios.', 'Construye frases nominales complejas para precisar ideas.', 'Investiga citando fuentes.'],
    habilidades: ['Localiza información en textos discontinuos y en dos textos a la vez.', 'Jerarquiza ideas: principal y secundarias.', 'Interpreta cómo el punto de vista del narrador condiciona lo que sabe el lector.', 'Identifica la postura del emisor y el efecto de un recurso retórico.', 'Detecta falacias o argumentos débiles evidentes.'],
    saber: ['focalización', 'ironía', 'falacia', 'barroco', 'pregunta retórica'],
  },
  L11: {
    intro: 'En III° medio rigen las Bases Curriculares 2019 (comprensión, producción e investigación). El foco es interpretar con autonomía, analizar críticamente los discursos, incluidos los digitales, y producir textos para un público real.',
    red: [
      ['literaria', ['Interpretación de obras de distintos géneros relacionándolas con su contexto y con otras obras', 'Efecto estético', 'Temas existenciales: identidad, libertad, sentido']],
      ['noliteraria', ['Evaluación crítica: postura, sesgos, recursos', 'Géneros discursivos digitales: redes sociales, foros, publicidad']],
      ['escritura', ['Textos orales, escritos o audiovisuales con propósito y audiencia definidos', 'Diálogo argumentativo']],
      ['investigacion', ['Investigación literaria o cultural con fuentes evaluadas']],
    ],
    oa: 'Imprescindibles (OA basales): OA 1, 3, 4, 6 y 9.',
    imprescindibles: ['Formula interpretaciones de obras relacionándolas entre sí.', 'Evalúa críticamente textos no literarios.', 'Analiza críticamente discursos digitales.', 'Produce textos orales, escritos o audiovisuales.', 'Investiga.'],
    habilidades: ['Integra información de varias fuentes.', 'Formula interpretaciones propias relacionando la obra con su contexto.', 'Analiza críticamente textos no literarios y discursos digitales.', 'Produce textos para un público real.'],
    saber: ['sesgo', 'intertextualidad', 'interpretación', 'discurso digital', 'contexto de producción'],
  },
  L12: {
    intro: 'En IV° medio comparas obras que tratan un mismo tema, contrastas interpretaciones y evalúas la relación de los textos con el poder y la ideología. Preparas directamente la PAES.',
    red: [
      ['literaria', ['Comparación de obras con un mismo tema', 'Múltiples interpretaciones de una obra', 'Crítica literaria']],
      ['noliteraria', ['Evaluación crítica de textos no literarios', 'Relación con el poder y la ideología', 'Manipulación del lenguaje']],
      ['escritura', ['Textos de análisis e interpretación', 'Ensayo', 'Diálogo argumentativo para construir acuerdos']],
      ['investigacion', ['Proyecto de investigación: pregunta, fuentes, análisis y comunicación de resultados']],
    ],
    oa: 'Imprescindibles (OA basales): OA 1, 2, 3, 5 y 8.',
    imprescindibles: ['Compara obras que abordan un mismo tema.', 'Contrasta varias interpretaciones de una obra.', 'Evalúa críticamente textos no literarios.', 'Produce textos.', 'Investiga.'],
    habilidades: ['Integra información implícita de partes distantes y de varios textos.', 'Sostiene una interpretación propia y la contrasta con otras.', 'Evalúa la validez de argumentos y detecta sesgos y manipulación.', 'Juzga la pertinencia de recursos verbales y no verbales.', 'Produce un ensayo o proyecto con tesis, evidencia y fuentes citadas.'],
    saber: ['ideología', 'crítica literaria', 'manipulación', 'ensayo', 'tesis'],
  },
  L13: {
    intro: 'Nivel universitario: lectura académica y preparación PAES de Competencia Lectora. Integras información implícita de partes distantes, evalúas argumentos y lees textos especializados.',
    red: [
      ['noliteraria', ['Artículos científicos y de divulgación', 'Ensayos, reseñas, crónicas, biografías', 'Leyes, documentos del Estado e instructivos', 'Textos continuos y discontinuos (tablas, gráficos)']],
      ['literaria', ['Cuentos y fragmentos de novela', 'Interpretación con contexto y teoría']],
      ['escritura', ['Resumen y síntesis académica', 'Ensayo argumentativo con fuentes citadas']],
      ['investigacion', ['Búsqueda y evaluación crítica de fuentes', 'Citación y referencias']],
    ],
    oa: 'Referencia: temario PAES Competencia Lectora (DEMRE), basado en el eje de Lectura de 7° básico a II° medio.',
    imprescindibles: ['Localiza información que compite o está dispersa.', 'Interpreta relaciones entre ideas, inferencias locales y globales, síntesis y jerarquía.', 'Evalúa la intención del autor, su postura y la pertinencia de los recursos.', 'Aplica la información a otros contextos.'],
    habilidades: ['Nivel CL2-CL3: integra información implícita de distintas partes del texto y la aplica a otros contextos.'],
    saber: ['tesis', 'falacia', 'síntesis', 'paráfrasis', 'texto discontinuo'],
  },
  L14: {
    intro: 'Nivel adultos: lectura para la vida, el trabajo y la ciudadanía. Comprendes documentos, noticias, contratos e instructivos, y evalúas críticamente lo que lees en medios y redes.',
    red: [
      ['noliteraria', ['Noticias, columnas y reportajes', 'Documentos del Estado, contratos e instructivos', 'Tablas, gráficos y formularios', 'Discursos digitales y publicidad']],
      ['literaria', ['Cuento, crónica y poesía para el disfrute']],
      ['escritura', ['Cartas formales, reclamos y solicitudes', 'Textos de opinión']],
      ['oral', ['Diálogo argumentativo y acuerdos']],
    ],
    oa: 'Referencia: habilidades SIMCE/PAES aplicadas a la vida adulta.',
    imprescindibles: ['Encuentra datos clave en documentos y formularios.', 'Distingue hecho de opinión y detecta sesgos.', 'Evalúa la confiabilidad de una fuente.', 'Escribe textos formales claros.'],
    habilidades: ['Integra información de varios textos para tomar decisiones.', 'Evalúa argumentos y detecta manipulación.'],
    saber: ['hecho', 'sesgo', 'fuente', 'carta', 'publicidad'],
  },
};

const HABILIDADES = [
  ['Localizar', 'Encontrar información explícita, aunque esté dicha con sinónimos o compita con información parecida.', 'Localizar y obtener información', 'Localizar', 'Recordar', 'Según el texto, ¿quién / dónde / cuándo…?'],
  ['Interpretar', 'Construir significados que no están escritos: inferir, relacionar ideas, sintetizar, jerarquizar, dar sentido a expresiones.', 'Interpretar y relacionar', 'Interpretar', 'Comprender · Aplicar · Analizar', '¿Por qué…? ¿Qué se puede inferir…?'],
  ['Evaluar o reflexionar', 'Juzgar el texto: propósito, postura, efecto de los recursos, validez de los argumentos, utilidad en otro contexto.', 'Reflexionar', 'Evaluar', 'Evaluar', '¿Con qué propósito…? ¿Estás de acuerdo…? Justifica.'],
  ['Crear', 'Producir un texto, producto o respuesta nueva a partir de lo leído.', 'No se evalúa', 'No se evalúa', 'Crear', 'Reescribe el final… Crea un diario del personaje…'],
];

const CONCEPTOS = [
  ['Texto continuo', 'Organizado en párrafos u oraciones (cuento, noticia, ensayo).'],
  ['Texto discontinuo', 'Organizado en tablas, gráficos, infografías, afiches o listas.'],
  ['Inferencia local / global', 'Local: conclusión a partir de una parte del texto. Global: sobre el sentido o tema del texto completo.'],
  ['Información que compite', 'Datos parecidos o cercanos que pueden confundir. Es la principal fuente de error en SIMCE y PAES.'],
  ['Propósito comunicativo', 'Para qué se escribió el texto o una parte de él: informar, persuadir, entretener, ejemplificar, contrastar.'],
  ['Tesis, argumento y contraargumento', 'Postura del emisor, razones que la sostienen y objeciones que responde.'],
  ['Mundo narrado', 'Narrador, personajes, acciones, conflicto, espacio y tiempo.'],
  ['Hablante, actitud y objeto lírico', 'Quién habla en el poema, desde qué actitud y sobre qué.'],
  ['Proceso de escritura', 'Planificar, escribir, revisar, reescribir y editar.'],
];

const ESTRATEGIAS = [
  { t: 'Secuencia común de toda estrategia', i: '🔁', pasos: ['Antes de leer: propósito, contexto y pregunta guía.', 'Modelar: la profesora piensa en voz alta.', 'Durante la lectura: práctica guiada en parejas o grupos.', 'Después de leer: conversar y registrar con citas.', 'Práctica autónoma y producto.', 'Retroalimentar con pauta o rúbrica: un logro y un paso siguiente.'], por: 'Los pasos 2 y 5 no se saltan: sin modelado no se ve la estrategia, y sin aplicación individual no hay evidencia de logro.' },
  { t: 'Ideas principales: tema, idea y macrorreglas', i: '🎯', pasos: ['Lee el texto completo una vez, sin subrayar.', 'Párrafo por párrafo: ¿de qué habla? (tema, 1 a 4 palabras).', '¿Qué dice sobre eso? Busca o construye la oración que lo afirma.', 'Macrorreglas: suprimir detalles, generalizar listas, construir la idea con tus palabras.', 'Une las ideas en una oración global y comprueba que todos los párrafos caben.'], por: 'El tema va antes que la idea, porque la idea principal es una afirmación sobre el tema.', ej: 'Abejas: «las abejas» es el tema; la idea es «las abejas son clave para producir alimentos porque polinizan los cultivos».' },
  { t: 'Tesis, argumentos y respaldos', i: '⚖️', pasos: ['Escribe el tema como pregunta polémica: ¿Debería…?', 'Busca la tesis: la respuesta del autor.', 'Pregúntale a la tesis «¿por qué?»: cada respuesta es un argumento.', 'Pregúntale a cada argumento «¿cómo lo sabe?»: ese es el respaldo.', 'Busca contraargumentos (si bien, aunque) y cómo los refuta.', 'Evalúa: ¿el respaldo prueba de verdad el argumento?'], por: 'Argumentos y respaldos solo se reconocen en relación con la tesis; por eso se busca primero.' },
  { t: 'Propósito del texto', i: '🧭', pasos: ['Mira el formato: título, imágenes, fuente, fecha.', 'Identifica emisor y destinatario.', 'Marca las pistas del lenguaje.', '¿Qué quiere el autor que yo sepa, piense, haga o sienta? Escríbelo: verbo + qué + a quién.', 'Comprueba con el texto completo; distingue propósito global y de una parte.'], por: 'Informar: datos y tono neutro · Persuadir: opinión e imperativos · Instruir: pasos numerados · Entretener o expresar: narración y lenguaje figurado.' },
  { t: 'Analizar la pregunta y descartar alternativas', i: '✂️', pasos: ['Subraya la tarea del enunciado (se infiere, idea principal, propósito, excepto) y reformúlala: «Me piden…».', 'Vuelve al texto y responde con tus palabras antes de mirar las alternativas.', 'Lee todas las alternativas, aunque la primera parezca correcta.', 'Descarta con los 5 filtros y anota qué error tiene cada una.', 'Elige la que responde lo pedido y tiene respaldo en el texto; confírmala.'], por: '5 filtros: ❶ Absoluto (siempre, nunca, todos) ❷ No está en el texto ❸ Contradice el texto ❹ Verdadera, pero no responde ❺ Parcial o cambiada. ¡Es la estrategia «tacha lo malo» del juego!' },
  { t: 'Círculo literario (roles)', i: '👥', pasos: ['Director/a de la discusión: prepara 3 preguntas abiertas (Evaluar).', 'Buscador/a de citas: elige 2 o 3 fragmentos clave (Localizar, analizar).', 'Conector/a: relaciona con su vida, otra obra o la actualidad (Aplicar).', 'Ilustrador/a: representa una escena o símbolo (Comprender, crear).', 'Detective de palabras: palabras nuevas y expresiones figuradas (Comprender).', 'Resumidor/a: sintetiza en 5 líneas (Comprender).'], por: 'El rol se prepara antes de conversar para que todos lleguen con algo que aportar; los roles rotan para practicar las tres habilidades.' },
];

function chips(arr) { return arr.map((x) => `<span class="chip">${esc(x)}</span>`).join(''); }

export function renderContenidos(el, { levelId, onSaber, tab: tab0, curso: curso0 } = {}) {
  let tab = tab0 || 'curso', curso = curso0 || levelId || 'L07';
  const draw = () => {
    const tabs = [['curso', '🗺️ Por curso'], ['habilidades', '🧠 Habilidades'], ['estrategias', '🧭 Estrategias'], ['pruebas', '📝 SIMCE y PAES'], ['glosario', '💡 Glosario por tipo de texto']];
    let body = '';
    if (tab === 'curso') {
      const L = LEVELS.find((x) => x.id === curso) || LEVELS[0]; const c = CURSOS[L.id];
      body = `<div class="row" style="margin:6px 0 12px;flex-wrap:wrap;gap:6px">${LEVELS.map((x) => `<button class="btn peq ${x.id === curso ? 'azul' : 'suave'}" data-curso="${x.id}">${esc(x.short)}</button>`).join('')}</div>
        <div class="card celeste"><h2>🎓 ${esc(L.name)}</h2><p>${esc(c.intro)}</p></div>
        <div class="card" style="margin-top:10px"><h3>🕸️ Red de contenidos</h3>
          <div class="red">
            <div class="red-centro">${esc(L.short)}</div>
            <div class="red-ramas">${c.red.map(([e, items]) => `<div class="red-rama ${EJES[e].color}"><h4>${EJES[e].icon} ${esc(EJES[e].name)}</h4><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
          </div></div>
        <div class="grid2" style="margin-top:10px">
          <div class="card verde"><h3>✅ Imprescindibles</h3><p class="small muted">${esc(c.oa)}</p><ul class="check">${c.imprescindibles.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="card lila"><h3>💪 Al terminar el año podrás…</h3><ul class="check">${c.habilidades.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        </div>
        <div class="card amarillo" style="margin-top:10px"><h3>📚 Tipos de texto que lees en Huellas Lectoras</h3><div>${chips(L.types)}</div>
          <h3 style="margin-top:12px">💡 Repasa en el glosario</h3><div>${c.saber.map((w) => `<button class="btn suave peq" data-saberq="${esc(w)}">🔎 ${esc(w)}</button>`).join(' ')}</div></div>`;
    } else if (tab === 'habilidades') {
      body = `<div class="card"><h3>🧠 Las habilidades de comprensión lectora</h3><p class="small">Las mismas tres habilidades se trabajan de 1° básico a IV° medio; lo que cambia es la complejidad del texto y de la tarea. En 7° y 8° el foco está en recordar, comprender y aplicar con apoyo; en I° y II° medio, en analizar con evidencia; en III° y IV° medio, en evaluar y crear con autonomía.</p>
        <div class="tabla-scroll"><table class="rank"><tr><th>Habilidad</th><th>Qué significa</th><th>SIMCE</th><th>PAES</th><th>Bloom</th><th>Preguntas típicas</th></tr>
        ${HABILIDADES.map((h) => `<tr><td><b>${esc(h[0])}</b></td><td class="small">${esc(h[1])}</td><td class="small">${esc(h[2])}</td><td class="small">${esc(h[3])}</td><td class="small">${esc(h[4])}</td><td class="small"><i>${esc(h[5])}</i></td></tr>`).join('')}</table></div>
        <p class="small muted">Distribución sugerida en evaluaciones: 7° y 8°: 30 % localizar, 50 % interpretar, 20 % evaluar. Desde I° medio: 20 %, 50 % y 30 % (pauta interna del departamento).</p></div>
        <div class="card" style="margin-top:10px"><h3>📌 Conceptos que usamos en todos los niveles</h3>${CONCEPTOS.map(([t, d]) => `<details class="card" style="margin:6px 0;padding:10px 14px"><summary style="cursor:pointer;font-weight:800">${esc(t)}</summary><p style="margin:8px 0 0">${esc(d)}</p></details>`).join('')}</div>`;
    } else if (tab === 'estrategias') {
      body = ESTRATEGIAS.map((s) => `<details class="card" style="margin:8px 0" ${s.i === '✂️' ? 'open' : ''}><summary style="cursor:pointer;font-weight:800;font-size:1.05rem">${s.i} ${esc(s.t)}</summary>
        <ol class="pasos">${s.pasos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
        <p class="small"><b>¿Por qué en este orden?</b> ${esc(s.por)}</p>${s.ej ? `<p class="small"><b>Ejemplo:</b> ${esc(s.ej)}</p>` : ''}</details>`).join('');
    } else if (tab === 'pruebas') {
      body = `<div class="card celeste"><h3>📝 SIMCE de Lectura (4° y 8° básico, II° medio)</h3>
        <p class="small">Prueba de la Agencia de Calidad. Preguntas de selección múltiple y algunas abiertas sobre textos breves, continuos y discontinuos, a veces dos textos sobre un mismo tema.</p>
        <ul><li><b>Localizar y obtener información:</b> error típico: elegir un dato cercano pero incorrecto.</li><li><b>Interpretar y relacionar:</b> error típico: quedarse con una idea secundaria o con lo literal.</li><li><b>Reflexionar:</b> error típico: responder con opinión personal sin apoyarse en el texto.</li></ul>
        <p class="small"><b>Niveles de logro:</b> Adecuado (8°: 286+ · II°: 295+), Elemental (8°: 227-285 · II°: 250-294), Insuficiente. La diferencia entre Elemental y Adecuado está casi siempre en la <b>información que compite</b>: por eso en el juego practicamos «¿por qué las otras alternativas son incorrectas?».</p></div>
        <div class="card lila" style="margin-top:10px"><h3>🎓 PAES de Competencia Lectora</h3>
        <p class="small">La elabora el DEMRE. 65 preguntas de selección múltiple con 4 opciones (60 cuentan), 2 horas y 30 minutos (confirma cada año en demre.cl). Evalúa el eje de Lectura de 7° básico a II° medio.</p>
        <ul><li><b>Localizar:</b> información que compite, en párrafos largos o dispersa.</li><li><b>Interpretar:</b> relaciones entre ideas, inferencias locales y globales, sentido figurado, síntesis, jerarquía, función de un elemento.</li><li><b>Evaluar:</b> intención del autor, postura, pertinencia de recursos, aplicación a otros contextos.</li></ul>
        <p class="small"><b>Textos:</b> mayoría no literarios (divulgación, crónicas, biografías, reportajes, ensayos, instructivos, leyes, reseñas) y narrativos literarios; continuos y discontinuos.</p>
        <p class="small"><b>Niveles:</b> CL3 (804-1000) · CL2 (654-803) · CL1B (535-653) · CL1A (382-534) · CL0 (100-381).</p></div>
        <div class="card" style="margin-top:10px"><h3>🧩 Banco de preguntas modelo</h3>
        <p><b>Localizar:</b> Según el texto, ¿quién / dónde / cuándo…? · ¿Qué hace … después de …? · Según la tabla, ¿cuál es …?</p>
        <p><b>Interpretar:</b> ¿De qué se trata principalmente el texto? · ¿Por qué … reacciona así? · ¿A qué se refiere la expresión «…»? · ¿Cuál es la consecuencia de …?</p>
        <p><b>Reflexionar / Evaluar:</b> ¿Con qué propósito se incluye …? · ¿Para qué el autor cita a …? · ¿Qué efecto produce …? · ¿Cuál es la postura del emisor frente a …?</p></div>`;
    }
    el.innerHTML = `<div class="card amarillo"><h2>📘 Contenidos de Lenguaje y Literatura</h2>
      <p class="small">Todo lo que se aprende en cada curso, organizado por ejes: lectura, escritura, comunicación oral e investigación. Basado en las Bases Curriculares y Programas del Mineduc, la Priorización Curricular 2023 y los Lineamientos del Departamento de Lengua y Literatura.</p>
      <div class="tabs" style="flex-wrap:wrap">${tabs.map(([k, l]) => `<button data-ct="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div style="margin-top:12px">${body}</div>
      <p class="small muted" style="margin-top:10px">Fuentes: curriculumnacional.cl (Bases Curriculares y Programas de Estudio; Actualización de la Priorización Curricular 2023), Agencia de Calidad de la Educación (Estándares de Aprendizaje SIMCE), DEMRE (temario PAES) y Lineamientos comunes de Lengua y Literatura 7° básico a IV° medio.</p>`;
    $$('[data-ct]', el).forEach((b) => (b.onclick = () => { if (b.dataset.ct === 'glosario') return onSaber && onSaber(''); tab = b.dataset.ct; draw(); }));
    $$('[data-curso]', el).forEach((b) => (b.onclick = () => { curso = b.dataset.curso; draw(); }));
    $$('[data-saberq]', el).forEach((b) => (b.onclick = () => onSaber && onSaber(b.dataset.saberq)));
  };
  draw();
}
