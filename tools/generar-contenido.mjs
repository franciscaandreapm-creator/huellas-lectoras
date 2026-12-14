#!/usr/bin/env node
// ============================================================
//  GENERADOR DE TEXTOS CON CLAUDE · Huellas Lectoras
//
//  Escribe textos originales con sus preguntas, siguiendo la progresión
//  del juego (js/progression.js): cada 10 textos sube la extensión, la
//  cantidad de preguntas y la dificultad de los distractores.
//
//  Uso (desde la carpeta del proyecto):
//     cd tools && npm install && cd ..
//     node tools/generar-contenido.mjs --nivel 05                 (los 10 textos siguientes)
//     node tools/generar-contenido.mjs --nivel 05 --cantidad 30   (30 textos, de a 1 por llamada)
//     node tools/generar-contenido.mjs --nivel 05 --hasta 365     (completar el nivel)
//     node tools/generar-contenido.mjs --nivel 05 --prueba        (muestra el encargo sin llamar a Claude)
//
//  Credenciales:  ant auth login   (o define la variable ANTHROPIC_API_KEY)
//
//  Cada texto se guarda en content-src/generado/level-NN-tNNN.txt (formato
//  simple, editable a mano) y luego se convierte a content/level-NN.json.
//  IMPORTANTE: revisa siempre lo generado antes de usarlo con estudiantes.
// ============================================================
import fs from 'fs';
import path from 'path';
import { parse, convertLevel } from './txt-a-json.mjs';
import { validateLevel } from './validar-contenido.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'content-src');
const GEN = path.join(SRC, 'generado');
const MODEL = process.env.HL_MODELO || 'claude-opus-5-5';

// ---------- argumentos ----------
const args = process.argv.slice(2);
const arg = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : def; };
const nn = String(arg('nivel', '')).padStart(2, '0');
if (!/^(0[1-9]|1[0-4])$/.test(nn)) {
  console.log('Indica el nivel: node tools/generar-contenido.mjs --nivel 01   (01 = 1° básico … 14 = Adultos)');
  process.exit(1);
}
const levelId = 'L' + nn;
const DRY = !!arg('prueba', false);

// ---------- progresión (se lee el mismo archivo que usa el juego) ----------
const progSrc = fs.readFileSync(path.join(ROOT, 'js/progression.js'), 'utf8');
const P = await import('data:text/javascript;base64,' + Buffer.from(progSrc).toString('base64'));
const L = P.levelById(levelId);

// ---------- qué textos faltan ----------
const jsonFile = path.join(ROOT, 'content', `level-${nn}.json`);
const current = fs.existsSync(jsonFile) ? JSON.parse(fs.readFileSync(jsonFile, 'utf8')) : { texts: [] };
const have = new Set(current.texts.map((t) => t.n));
const desde = +arg('desde', 1);
const hasta = Math.min(P.TEXTS_PER_LEVEL, +arg('hasta', P.TEXTS_PER_LEVEL));
const cantidad = arg('hasta', null) ? Infinity : +arg('cantidad', 10);
const todo = [];
for (let n = desde; n <= hasta && todo.length < cantidad; n++) if (!have.has(n)) todo.push(n);
if (!todo.length) { console.log(`El nivel ${L.short} ya tiene todos los textos pedidos.`); process.exit(0); }

// ---------- ejemplo de formato (primer texto escrito a mano del nivel) ----------
function exampleBlock() {
  const f = path.join(SRC, `level-${nn}.txt`);
  const fallback = path.join(SRC, 'level-08.txt');
  const txt = fs.readFileSync(fs.existsSync(f) && /@texto/.test(fs.readFileSync(f, 'utf8')) ? f : fallback, 'utf8');
  const start = txt.indexOf('@texto');
  const next = txt.indexOf('@texto', start + 6);
  return txt.slice(start, next > 0 ? next : txt.indexOf('@vocab')).trim();
}

const SYSTEM = `Eres especialista chilena en didáctica de la lectura y escribes material para «Huellas Lectoras», un juego de comprensión lectora para estudiantes chilenos de 1° básico a adultos.

Principios que sigues siempre:
- Textos 100 % originales, escritos por ti, en español de Chile cuidado (con chilenismos solo cuando aportan), adecuados a la edad. Nunca copies ni parafrasees obras existentes; si mencionas datos reales, deben ser verificables y prudentes; si son inventados, dilo en el texto («datos ficticios»).
- Contenidos apropiados para la escuela: sin violencia explícita, sin estereotipos dañinos, con diversidad de personajes, regiones de Chile y pueblos originarios tratados con respeto.
- Preguntas alineadas a las Bases Curriculares de Lenguaje del MINEDUC y a los lineamientos de evaluación de lectura (SIMCE/PAES): Localizar (L), Interpretar y relacionar (I), Reflexionar y evaluar (E), con correspondencia a la taxonomía de Bloom (recordar → comprender/aplicar/analizar → evaluar).
- Cada pregunta tiene UNA sola respuesta correcta indiscutible, que se puede justificar con el texto. Los distractores son verosímiles, de extensión parecida a la correcta, y cada uno trae una explicación breve de por qué es incorrecto (para la estrategia de «tachar lo malo»).
- No uses «todas las anteriores» ni «ninguna de las anteriores».
- Los párrafos se numeran solos: cuentan P:, V: (cada estrofa), TABLA:, CAJAS: e IMG:. H: (subtítulo) NO cuenta. Cuando una pregunta remite a un párrafo, indica el número correcto.
- Respondes SOLO con el formato pedido, sin comentarios antes ni después, sin bloques de código.`;

function buildPrompt(n) {
  const spec = P.specFor(levelId, n);
  const tipo = L.types[(n - 1) % L.types.length];
  const nE = Math.round((spec.qCount * spec.mix[2]) / 100);
  const nL = Math.round((spec.qCount * spec.mix[0]) / 100);
  const nI = spec.qCount - nE - nL;
  const titles = current.texts.map((t) => t.title).slice(-60).join(' · ');
  return `Escribe el texto número ${n} de 365 del nivel ${L.name} (${L.ages}).

PROGRESIÓN (tramo ${spec.step} de ${P.STEPS_PER_LEVEL}; escalón ${spec.globalStep} de ${P.LEVELS.length * P.STEPS_PER_LEVEL}):
- Tipo de texto sugerido: ${tipo}. (Tipos del nivel: ${L.types.join(', ')}.)
- Extensión: entre ${spec.words[0]} y ${spec.words[1]} palabras.
- Exactamente ${spec.qCount} preguntas: ${nL} de Localizar (L), ${nI} de Interpretar (I) y ${nE} de Evaluar (E). Ordénalas de menor a mayor dificultad.
- ${spec.options} alternativas por pregunta (una con +, las demás con -).
- Distractores: ${P.DISTRACTOR_INFO[spec.distractors]}
- Foco curricular del nivel: ${L.focus}
- Incluye al menos una pregunta de vocabulario en contexto y, cuando corresponda al tipo de texto, una sobre la función de un párrafo, título, subtítulo o imagen.
- Tareas posibles (segundo campo de cada pregunta): ${Object.keys(P.TASKS).join(', ')}.

Títulos ya usados en este nivel (no los repitas ni repitas sus temas): ${titles || '—'}

Al final del texto agrega:
@vocab
6 a 10 líneas «palabra | definición | sinónimo | oración de ejemplo | antónimo» con palabras del texto (deja el antónimo vacío si no existe).
@orto
4 a 6 líneas «forma correcta | error1 ; error2 | regla breve | enunciado» sobre ortografía literal, acentual o puntual adecuada al nivel. Si el enunciado tiene un espacio para completar, escríbelo como ___. Los errores no pueden ser también correctos según la RAE.

FORMATO EXACTO (una instrucción por línea; usa el número ${n} en @texto):
@texto ${n} | Título | Tipo de texto | narrativo/lírico/dramático/no literario | continuo/discontinuo/mixto
P: párrafo
V: verso / verso / verso       (una estrofa por línea V:)
H: subtítulo
IMG: emoji | descripción de la imagen
TABLA: título | col1;col2 | dato;dato || dato;dato | fuente: origen de los datos (opcional)
CAJAS: título | emoji~Subtítulo~texto || emoji~Subtítulo~texto
GLOS: palabra = significado
?: L|I|E | tarea | número de párrafo (o vacío) | enunciado
+ alternativa correcta
- alternativa incorrecta :: por qué es incorrecta
= explicación de la respuesta correcta citando el texto

EJEMPLO DE UN TEXTO YA APROBADO DE ESTE JUEGO:
${exampleBlock()}`;
}

// ---------- Claude ----------
let client = null;
async function getClient() {
  if (client) return client;
  let Anthropic;
  try { ({ default: Anthropic } = await import('@anthropic-ai/sdk')); } catch {
    console.log('Falta instalar la biblioteca. Ejecuta:  cd tools && npm install && cd ..');
    process.exit(1);
  }
  client = new Anthropic();
  return client;
}

async function ask(prompt) {
  // Para probar sin gastar: HL_SIMULAR=archivo.txt usa ese archivo como respuesta.
  if (process.env.HL_SIMULAR) return fs.readFileSync(process.env.HL_SIMULAR, 'utf8');
  const c = await getClient();
  const msg = await c.beta.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default', // si el modelo declina, el servidor reintenta con otro modelo
    output_config: { effort: 'high' },
    system: SYSTEM,
    messages: [{ role: 'user', content: prompt }],
  }).finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error('Claude no quiso escribir este texto (refusal). Prueba otro número o tipo de texto.');
  if (msg.stop_reason === 'max_tokens') throw new Error('La respuesta quedó cortada (max_tokens).');
  return msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
}

function check(dsl, n) {
  const spec = P.specFor(levelId, n);
  const body = `@nivel ${levelId}\n${dsl.replace(/^```\w*\n?|```$/gm, '').trim()}\n`;
  const d = parse(body, `texto ${n}`);
  if (d.texts.length !== 1) throw new Error(`se esperaba 1 texto y llegaron ${d.texts.length}`);
  const t = d.texts[0];
  if (t.n !== n) throw new Error(`el texto viene numerado ${t.n} y debía ser ${n}`);
  const { errs } = validateLevel(d, levelId);
  if (errs.length) throw new Error(errs.join('\n'));
  const words = t.paragraphs.map((p) => (typeof p === 'string' ? p : p.text || '')).join(' ').split(/\s+/).filter(Boolean).length;
  const problems = [];
  if (Math.abs(t.questions.length - spec.qCount) > 1) problems.push(`tiene ${t.questions.length} preguntas y se pedían ${spec.qCount}`);
  if (words < spec.words[0] * 0.75) problems.push(`es muy corto (${words} palabras; mínimo ${spec.words[0]})`);
  if (problems.length) throw new Error(problems.join('; '));
  return { body, t, words };
}

// ---------- principal ----------
fs.mkdirSync(GEN, { recursive: true });
console.log(`Nivel ${L.name}: se generarán ${todo.length} texto(s): ${todo.length > 12 ? todo.slice(0, 12).join(', ') + '…' : todo.join(', ')}`);
if (DRY) { console.log('\n--- ENCARGO DE EJEMPLO (no se llamó a Claude) ---\n'); console.log(buildPrompt(todo[0])); process.exit(0); }

let ok = 0;
for (const n of todo) {
  const prompt = buildPrompt(n);
  let last = '';
  for (let intento = 1; intento <= 3; intento++) {
    try {
      process.stdout.write(`Texto ${n} (intento ${intento})… `);
      const extra = last ? `\n\nTu respuesta anterior tenía este problema; corrígelo y entrega todo de nuevo:\n${last}` : '';
      const dsl = await ask(prompt + extra);
      const { body, t, words } = check(dsl, n);
      fs.writeFileSync(path.join(GEN, `level-${nn}-t${String(n).padStart(3, '0')}.txt`), body);
      console.log(`✔ «${t.title}» (${words} palabras, ${t.questions.length} preguntas)`);
      current.texts.push({ n, title: t.title });
      ok++; break;
    } catch (e) {
      last = e.message;
      console.log(`✗ ${e.message.split('\n')[0]}`);
      if (/refusal|autentic|api key|401|403/i.test(e.message)) break;
    }
  }
}
const r = convertLevel(nn);
console.log(`\nListo: ${ok} de ${todo.length} textos nuevos. El nivel ahora tiene ${r ? r.data.texts.length : '?'} textos.`);
console.log('Revisa los archivos en content-src/generado/ y luego ejecuta: node tools/validar-contenido.mjs');
