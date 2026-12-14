// ============================================================
//  Huellas Lectoras · Configuración
//  Este es el ÚNICO archivo que necesitas editar para conectar
//  el juego a tu base de datos en línea (Supabase).
//  Mira docs/GUIA-INSTALACION.md, paso 3.
// ============================================================

export const CONFIG = {
  // 1) Pega aquí la "Project URL" de Supabase (Settings > API).
  //    Si lo dejas vacío, el juego funciona en "modo local":
  //    todo se guarda solo en este dispositivo (ideal para probar).
  SUPABASE_URL: '',

  // 2) Pega aquí la clave "anon public" de Supabase (Settings > API).
  //    Esta clave es pública por diseño; la seguridad la dan las
  //    reglas (RLS) del archivo supabase/schema.sql.
  SUPABASE_ANON_KEY: '',

  // 3) Dominio interno para convertir "nombre de usuario" en cuenta.
  //    Los usuarios nunca lo ven ni reciben correos. No lo cambies
  //    después de que haya cuentas creadas.
  USERNAME_DOMAIN: 'usuarios.onilectora.app',

  // 4) Solo para MODO LOCAL (sin Supabase): código para crear la
  //    cuenta de creadora en este dispositivo. Cámbialo.
  //    En modo en línea, la creadora se define con SQL (ver guía).
  LOCAL_ADMIN_CODE: 'ONA-CREADORA-2026',

  // 5) Solo para MODO LOCAL: código que deben escribir los docentes
  //    para registrarse. En modo en línea se define en la tabla
  //    app_settings (ver guía).
  LOCAL_TEACHER_CODE: 'DOCENTE-ONI',

  APP_NAME: 'Huellas Lectoras',   // Nombre visible del juego (cámbialo aquí)
  APP_SUBTITLE: 'Detectives de la lectura con Ona',
  CREATOR: 'Francisca Piñeira',
  VERSION: '1.0.0',
};

export const ONLINE = () => Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
