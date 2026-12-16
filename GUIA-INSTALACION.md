# Guía de instalación de Huellas Lectoras

*Paso a paso, sin necesidad de saber programar.*

El juego funciona de dos maneras:

| Modo | Qué hace | Para qué sirve |
|---|---|---|
| **Modo local** (viene listo) | Guarda todo en el navegador del dispositivo. | Probar el juego, usarlo en un solo computador o sin internet. |
| **Modo en línea** (con Supabase, gratis) | Guarda cuentas y avances en una base de datos segura. | Que estudiantes y docentes entren desde cualquier celular o computador y que tú veas todos los resultados. |

Te recomiendo seguir los pasos en orden: primero publicas el juego (pasos 1 y 2) y después activas el modo en línea (pasos 3 a 6).

---

## 1. Subir el juego a GitHub

1. Crea una cuenta en <https://github.com> (si no tienes).
2. Arriba a la derecha, presiona **+ → New repository**.
   - **Repository name:** `huellas-lectoras`
   - Déjalo como **Public**. GitHub Pages gratis necesita que sea público; las contraseñas **no** quedan en el código.
   - Presiona **Create repository**.
3. En la página del repositorio nuevo, presiona **uploading an existing file**.
4. Descomprime el archivo `huellas-lectoras.zip` en tu computador. Luego arrastra **todo el contenido** de la carpeta a la página: `index.html`, `js`, `css`, `assets`, `content`, etc.
   - No arrastres la carpeta misma, sino lo que tiene adentro.
5. Abajo, presiona **Commit changes**.

## 2. Publicar con GitHub Pages

1. En el repositorio, entra a **Settings → Pages**.
2. En **Build and deployment → Source**, elige **Deploy from a branch**.
3. En **Branch**, elige `main` y la carpeta `/ (root)`. Presiona **Save**.
4. Espera 1 a 3 minutos y recarga la página. Aparecerá tu dirección, por ejemplo: `https://tu-usuario.github.io/huellas-lectoras/`.

✅ **El juego ya funciona en modo local.** Puedes abrirlo en el celular, y desde el menú del navegador elegir **"Agregar a la pantalla de inicio"** para instalarlo como una app.

> **Tu acceso de creadora en modo local:** en la pantalla de ingreso aparece la pestaña **Creadora**. Ahí solo puedes entrar tú, con la clave privada que te entregó Claude. Esa clave no está escrita en el código: `js/config.js` guarda solo su «huella» cifrada (`CREATOR_KEY_HASH`), así que nadie puede leerla en GitHub. Además, en cada dispositivo puede existir una sola cuenta de creadora. Para cambiar la clave, ejecuta `node tools/clave-creadora.mjs "clave nueva"` y pega el resultado en `CREATOR_KEY_HASH`.
>
> El código para docentes en modo local es `DOCENTE-ONI` (`LOCAL_TEACHER_CODE`).

---

## 3. Crear la base de datos gratuita (Supabase)

1. Entra a <https://supabase.com> y crea una cuenta. Puedes entrar con tu cuenta de GitHub.
2. Presiona **New project**.
   - **Name:** `huellas-lectoras`
   - **Database password:** inventa una y guárdala.
   - **Region:** elige la más cercana. Por ejemplo, *South America (São Paulo)*.
3. Espera unos minutos mientras se crea.

## 4. Crear las tablas y la seguridad

1. En el menú izquierdo de Supabase, entra a **SQL Editor → New query**.
2. Abre el archivo `supabase/schema.sql` del juego (con el Bloc de notas), copia **todo** y pégalo.
3. Presiona **Run**. Debe decir *Success*.

Esto crea las tablas de usuarios, cursos, progreso, respuestas y stickers. También crea las reglas de seguridad:
- Cada estudiante ve solo lo suyo.
- Cada docente ve solo a sus estudiantes.
- La creadora ve todo.

## 5. Ajustes de ingreso

1. Ve a **Authentication → Sign In / Providers → Email**.
2. **Desactiva "Confirm email"** y guarda. Así los estudiantes entran solo con nombre de usuario y contraseña, sin correo real.
3. **Cambia el código de docentes.** En **SQL Editor**, ejecuta (con tu propio código):
   ```sql
   update public.app_settings set value = 'MI-CODIGO-DOCENTE' where key = 'teacher_code';
   ```
   Solo quien conozca este código podrá registrarse como docente. Compártelo únicamente con profesoras y profesores.

## 6. Conectar el juego con Supabase

1. En Supabase, entra a **Project Settings → API Keys** (o **Data API**). Copia:
   - la **Project URL** (algo como `https://abcd1234.supabase.co`);
   - la **Publishable key** (empieza con `sb_publishable_…`). Si tu proyecto muestra la clave antigua, copia la **anon public**.

   ⚠️ **Nunca** copies la *secret key* ni la *service_role*.
2. En GitHub, abre el archivo `js/config.js`, presiona el lápiz ✏️ (**Edit**) y completa:
   ```js
   SUPABASE_URL: 'https://abcd1234.supabase.co',
   SUPABASE_ANON_KEY: 'sb_publishable_xxxxxxxx',
   ```
3. Presiona **Commit changes**. En 1 a 2 minutos, el juego publicado ya usa el modo en línea.

## 7. Convertirte en creadora (administradora)

1. Abre el juego y regístrate como **docente**, con tu nombre de usuario (por ejemplo `francisca`) y el código docente.
2. En Supabase → **SQL Editor**, ejecuta:
   ```sql
   update public.profiles set role = 'admin' where username = 'francisca';
   ```
3. Cierra sesión y vuelve a entrar. Verás el botón **👑 Gestión** en la barra superior, con la vista completa.

Por seguridad, nadie puede darse a sí mismo el rol de creadora desde el juego: solo se asigna con este paso.

---

## 7b. Activar el ranking (versión 1.1, una sola vez)

1. En Supabase abre **SQL Editor → New query**.
2. Copia todo el archivo `supabase/ranking.sql`, pégalo y presiona **Run**.
3. Listo: el botón **🏆 Ranking** muestra el ranking de todo el juego, por nivel y por curso.
   Solo aparecen estudiantes, con su nombre visible, avatar y curso.

## Cómo lo usan docentes y estudiantes

- **Docente:**
  1. Se registra con el código docente.
  2. Entra a **🛠️ Gestión** y crea un curso. Obtiene un código de curso, por ejemplo `7BSI-2227`.
  3. Comparte ese código con sus estudiantes.
- **Estudiante:**
  1. Se registra con nombre de usuario y contraseña.
  2. En el inicio, escribe el código de curso y presiona **Unirme**.
- **Desde Gestión**, el o la docente ve los avances por habilidad, revisa las respuestas, envía stickers de felicitación y descarga los resultados en Excel (CSV).

## Sin internet (offline)

- La primera vez que alguien abre el juego con internet, el teléfono guarda una copia.
- Después funciona sin conexión: lectura, desafíos individuales y gimnasio de palabras.
- Las respuestas se guardan en el dispositivo y se **sincronizan solas** al volver la conexión. El punto de color junto a 🚪 lo indica.
- Los **desafíos grupales** necesitan internet, porque conectan a varias personas a la vez.

## Cambiar el nombre, los códigos o la versión

Todo está en `js/config.js`:
- `APP_NAME`: nombre del juego.
- `APP_SUBTITLE`: subtítulo.
- `CREATOR_KEY_HASH`: huella cifrada de tu clave de creadora.
- `LOCAL_TEACHER_CODE`: código docente del modo local.

Si cambias archivos y los teléfonos siguen mostrando la versión antigua, abre `sw.js` y cambia `hl-v1.0.0` por `hl-v1.0.1`. Así se actualiza la copia guardada en los dispositivos.

## Problemas frecuentes

| Problema | Solución |
|---|---|
| "Usuario o contraseña incorrectos" al registrarse en línea | Revisa que **Confirm email** esté desactivado (paso 5). |
| El docente no puede registrarse | El código docente no coincide con el de `app_settings` (paso 5.3). |
| No veo el botón 👑 Gestión | Ejecuta el paso 7 con tu nombre de usuario exacto, en minúsculas, y vuelve a entrar. |
| Los cambios no aparecen en el celular | Cambia la versión en `sw.js` y recarga dos veces. |
