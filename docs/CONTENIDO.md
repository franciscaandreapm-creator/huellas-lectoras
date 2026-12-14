# Contenido del juego: qué está listo y cómo completarlo

## Qué está completo

**Todo el juego funciona en los 14 niveles:**
- ingreso;
- avatares y tienda;
- lectura con sus herramientas;
- los 10 desafíos individuales y los 10 grupales por nivel;
- los 100 + 100 juegos del gimnasio de palabras;
- el panel de gestión;
- el modo sin internet.

Los desafíos y el gimnasio **se arman automáticamente** con los textos y los bancos de palabras de cada nivel. Mientras más textos tenga un nivel, más variados serán.

## Qué es contenido base (semilla)

Cada nivel trae textos originales escritos para el juego, revisados uno por uno:
- preguntas con la habilidad indicada;
- explicación de cada distractor;
- glosario;
- un banco de vocabulario (con sinónimos y antónimos) y un banco de ortografía.

| Nivel | Textos | Preguntas | Palabras (vocabulario) | Ítems de ortografía | Títulos |
|---|---|---|---|---|---|
| 1° básico | 3 | 12 | 37 | 26 | El paraguas de Tito · La luna paseadora · ¡Ven a la fiesta de los libros! |
| 2° básico | 3 | 12 | 37 | 21 | La semilla de Amanda · Cómo hacer una brocheta de frutas · El zorro y la gaviota |
| 3° básico | 3 | 15 | 36 | 20 | El picaflor y el fuego · Los pingüinos de Humboldt · Gabriela, la niña que escribía |
| 4° básico | 3 | 18 | 34 | 19 | La bicicleta de dos dueños · El remedio del rey · Niños de Coquimbo limpian su playa |
| 5° básico | 3 | 18 | 34 | 18 | El mapa de la abuela Elena · Oda al lápiz · ¿Tareas para la casa? Sí, pero pocas |
| 6° básico | 3 | 24 | 25 | 14 | El último faro de la isla · Reseña: «Mi planta de naranja lima» · ¿Cuánta agua usamos en un día? |
| 7° básico | 3 | 24 | 24 | 10 | La tejedora de estrellas · Romance del niño y el río · Celulares en la sala: menos prohibición, más educación |
| 8° básico | 3 | 30 | 22 | 10 | El caso de la bicicleta invisible · Dos miradas sobre los perros comunitarios · Una visita inesperada (fragmento de comedia) |
| I° medio | 2 | 20 | 20 | 20 | La última función del cine Rex · Defensa del aburrimiento |
| II° medio | 2 | 24 | 17 | 20 | Inventario de mi abuela · Glaciares: el agua que se está yendo |
| III° medio | 2 | 24 | 17 | 20 | La feria de los martes · ¿Somos lo que nos muestra el algoritmo? |
| IV° medio | 2 | 28 | 17 | 20 | El hombre que coleccionaba lunes · Discurso de una exalumna en la licenciatura de cuarto medio |
| Universitario | 2 | 32 | 17 | 19 | La lectura lenta como forma de resistencia · Resultados de una encuesta sobre hábitos lectores universitarios |
| Adultos | 2 | 32 | 17 | 20 | Cómo leer una liquidación de sueldo · Los botones de la señora Irma |

**Total: 36 textos originales y 313 preguntas.** Para llegar a los 365 textos por nivel (5.110 en total) se usa el **generador** que se explica abajo. Los textos que faltan aparecen en el mapa como «pronto», con su tramo y dificultad ya definidos.

> Este enfoque es intencional. Escribir 5.110 textos de una vez sin revisión pedagógica sería riesgoso. El generador permite crearlos por lotes, revisarlos y publicarlos de a poco, por ejemplo un tramo de 10 textos por semana.

---

## Opción A · Generador automático con Claude (recomendado para volumen)

Necesitas un computador con **Node.js** (<https://nodejs.org>, versión LTS) y una cuenta en la Consola de Claude (<https://platform.claude.com>), que cobra por uso.

1. Abre una terminal en la carpeta del juego e instala las herramientas (solo la primera vez):
   ```
   cd tools
   npm install
   cd ..
   ```
2. Inicia sesión una vez:
   ```
   ant auth login
   ```
   Como alternativa, define la variable `ANTHROPIC_API_KEY` con una clave de la Consola.
3. Genera textos:
   ```
   node tools/generar-contenido.mjs --nivel 05                (los 10 textos siguientes de 5° básico)
   node tools/generar-contenido.mjs --nivel 05 --cantidad 30  (30 textos)
   node tools/generar-contenido.mjs --nivel 05 --hasta 365    (completar el nivel)
   node tools/generar-contenido.mjs --nivel 05 --prueba       (ver el encargo sin gastar)
   ```

**Qué hace el generador con cada texto:**
- Calcula su tramo con la misma progresión del juego: extensión, número de preguntas, porcentaje de cada habilidad, número de alternativas y tipo de distractores.
- Le pide a Claude (modelo `claude-opus-5-5`) un texto original con el foco curricular y los tipos de texto del nivel. Usa como modelo un texto ya aprobado.
- Lo revisa automáticamente:
  - formato;
  - una sola respuesta correcta;
  - párrafos citados que existen;
  - cantidad de preguntas;
  - extensión.

  Si algo falla, pide la corrección (hasta 3 intentos).
- Lo guarda en `content-src/generado/level-NN-tNNN.txt`, un archivo de texto simple que puedes abrir y editar. Luego lo convierte para el juego.

**Siempre revisa lo generado antes de usarlo con estudiantes.** Para corregir algo:
1. Edita el archivo `.txt`.
2. Ejecuta `node tools/txt-a-json.mjs NN`.
3. Ejecuta `node tools/validar-contenido.mjs`.

## Opción B · Pedírselo a Claude en el chat (sin instalar nada)

1. En una conversación con Claude, pide por ejemplo: *«Escribe el texto 4 del nivel 6° básico de Huellas Lectoras en el formato del archivo content-src/level-06.txt»*. Adjunta ese archivo como ejemplo.
2. Copia la respuesta en un archivo nuevo `content-src/generado/level-06-t004.txt`. La primera línea debe ser `@nivel L06`.
3. Ejecuta `node tools/txt-a-json.mjs 06`, o pídele a Claude que lo haga en una sesión de código.

## Opción C · Escribir textos a mano

Abre `content-src/level-NN.txt` y agrega un bloque al final, antes de `@vocab`:

```
@texto 4 | Título | Tipo de texto | narrativo | continuo
P: Primer párrafo…
P: Segundo párrafo…
GLOS: palabra = significado
?: L | dato_explicito | 1 | ¿Pregunta de localizar?
+ Alternativa correcta
- Alternativa incorrecta :: por qué es incorrecta
- Otra incorrecta :: por qué
- Otra incorrecta :: por qué
= Explicación de la respuesta, citando el texto.
```

**Guía rápida del formato:**
- `P:` párrafo.
- `V:` estrofa, con los versos separados por ` / `.
- `H:` subtítulo; no se numera.
- `IMG:` imagen, como `emoji | descripción`.
- `TABLA:` y `CAJAS:` para textos discontinuos. La fuente de una tabla va al final como `| fuente: …`. Mira los ejemplos en los niveles 06, 10, 13 y 14.
- En `?:`, la habilidad es `L` (localizar), `I` (interpretar) o `E` (evaluar). Le siguen la tarea, el número de párrafo (puede ir vacío) y el enunciado.
- En la sección `@vocab`, cada línea es: `palabra | definición | sinónimo | ejemplo | antónimo`.
- En la sección `@orto`, cada línea es: `correcta | error1 ; error2 | regla | enunciado`. Si el enunciado tiene `___`, el juego siempre lo muestra con su oración.
- Las alternativas se desordenan solas al convertir. No importa dónde pongas la correcta.

## Herramientas

| Comando | Para qué |
|---|---|
| `node tools/txt-a-json.mjs` | Convierte todos los `.txt`, más los generados, a los archivos que lee el juego. |
| `node tools/validar-contenido.mjs` | Revisa todos los niveles y avisa errores, como preguntas sin respuesta correcta o párrafos inexistentes. |
| `node tools/generar-contenido.mjs --nivel NN` | Genera textos nuevos con Claude. |

Después de agregar textos, sube los archivos cambiados de `content/` a GitHub. Si quieres que los teléfonos se actualicen de inmediato, cambia la versión en `sw.js`.
