# 🐾 Huellas Lectoras

**Detectives de la lectura con Ona** · *Creado por Francisca Piñeira*

Huellas Lectoras es un juego en línea de comprensión lectora para estudiantes chilenos, desde 1° básico hasta la universidad y la vida adulta. Funciona en celulares, tablets y computadores, con o sin internet.

## Qué incluye

- **Tres tipos de ingreso:**
  - **Creadora:** ve y gestiona todo.
  - **Docentes:** ven solo a sus cursos.
  - **Estudiantes:** ven solo su avance.
- **Avatares de mascotas** en estilo anime suave:
  - Ona es la guía y el avatar de la creadora.
  - Los jugadores pueden elegir a Mafalda, Vader, Haruko, Rize, Isolina, un gato o un gorrión.
  - Los avatares reaccionan a los logros.
- **14 niveles**, de 1° básico a Adultos. Cada uno tiene una progresión de **365 textos** en 37 tramos de dificultad creciente.
- **Lectura guiada:**
  - párrafos numerados, destacador de colores y contador de palabras;
  - la habilidad indicada en cada pregunta (Localizar, Interpretar, Evaluar…);
  - la estrategia «tachar lo malo» con explicación de cada distractor.
- **10 desafíos individuales por nivel:** sala de escape, tablero y laberinto de zanahorias. Cada uno tiene 9 pruebas.
- **10 desafíos grupales por nivel**, para 2 a 10 jugadores, que se comunican a través de sus avatares.
- **Gimnasio de palabras:** 100 juegos de vocabulario y 100 de ortografía por nivel.
- **Motivación:** puntos, tienda de accesorios, insignias, rachas, stickers del docente y música de concentración.
- **Panel de gestión:**
  - cursos con código;
  - avance por habilidad;
  - detalle de respuestas;
  - exportación a Excel.

## Documentación

- 📘 [Guía de instalación paso a paso](docs/GUIA-INSTALACION.md): GitHub Pages + Supabase.
- 🎓 [Marco pedagógico](docs/MARCO-PEDAGOGICO.md): habilidades, progresión, SIMCE/PAES y Bloom.
- 📝 [Contenido y generador de textos](docs/CONTENIDO.md): qué está listo y cómo llegar a 365 textos por nivel.

## Probarlo en tu computador

Abre una terminal en esta carpeta y ejecuta:

```
python3 -m http.server 8000
```

Luego entra a <http://localhost:8000>. En modo local, la pestaña **Creadora** usa el código definido en `js/config.js`.

## Estructura

| Carpeta o archivo | Contenido |
|---|---|
| `index.html`, `css/`, `js/` | El juego (HTML, CSS y JavaScript, sin compilación) |
| `content/` | Textos y preguntas de cada nivel (JSON que lee el juego) |
| `content-src/` | Los mismos textos en formato simple y editable |
| `tools/` | Conversor, validador y generador de textos con Claude |
| `supabase/schema.sql` | Base de datos y reglas de seguridad |
| `sw.js`, `manifest.webmanifest` | Funcionamiento sin internet e instalación como app |

---

Los textos del juego son originales. Las imágenes de las mascotas son de la creadora. La música se genera en el navegador y no usa grabaciones con derechos de autor.

© Francisca Piñeira. Todos los derechos reservados.
