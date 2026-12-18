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
  SUPABASE_URL: 'https://nwygfofiaohtnrwjgvqt.supabase.co',

  // 2) Pega aquí la clave "anon public" de Supabase (Settings > API).
  //    Esta clave es pública por diseño; la seguridad la dan las
  //    reglas (RLS) del archivo supabase/schema.sql.
  SUPABASE_ANON_KEY: 'sb_publishable_AZdoU3MT0ZYVLq3kfh800g_OoF9csia',

  // 3) Dominio interno para convertir "nombre de usuario" en cuenta.
  //    Los usuarios nunca lo ven ni reciben correos. No lo cambies
  //    después de que haya cuentas creadas.
  USERNAME_DOMAIN: 'usuarios.onilectora.app',

  // 4) Clave de la CREADORA (solo Francisca). Aquí NO está la clave,
  //    sino su «huella» cifrada (SHA-256): aunque alguien lea este
  //    archivo en GitHub, no puede saber la clave. Para cambiarla:
  //    node tools/clave-creadora.mjs "mi clave nueva"  y pega el resultado.
  //    En modo en línea (Supabase) la creadora se define con SQL (ver guía).
  CREATOR_KEY_HASH: 'a73a5b7fe344f08a745dbbd5cbbd7ca2e731405f4d472b60c40d57251d0f6e33',

  // 5) Solo para MODO LOCAL: código que deben escribir los docentes
  //    para registrarse. En modo en línea se define en la tabla
  //    app_settings (ver guía).
  LOCAL_TEACHER_CODE: 'DOCENTE-ONI',

  APP_NAME: 'Huellas Lectoras',   // Nombre visible del juego (cámbialo aquí)
  APP_SUBTITLE: 'Detectives de la lectura con Ona',
  CREATOR: 'Francisca Piñeira',
  VERSION: '1.2.1',
};

export const ONLINE = () => Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
