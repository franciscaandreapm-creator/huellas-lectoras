-- ============================================================
--  Huellas Lectoras · RANKING (versión 1.1)
--  Copia este archivo en Supabase > SQL Editor > New query y
--  presiona "Run". Se puede ejecutar más de una vez.
--  (También viene incluido al final de schema.sql.)
--
--  Devuelve el ranking de ESTUDIANTES por puntos ganados:
--   · todo el juego (p_level y p_class vacíos)
--   · por nivel     (p_level = 'L01' … 'L14')
--   · por curso     (p_class = código del curso)
--  Solo muestra nombre visible, avatar y curso: nunca usuarios,
--  claves ni respuestas.
-- ============================================================
create or replace function public.leaderboard(p_level text default null, p_class text default null, p_limit int default 50)
returns table(user_id uuid, display_name text, avatar jsonb, class_code text, class_name text, points bigint, items bigint)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name, coalesce(p.avatar, '{}'::jsonb), p.class_code, c.name,
         coalesce(sum(a.points), 0)::bigint as points, count(a.id)::bigint as items
  from profiles p
  left join classes c on c.code = p.class_code
  left join attempts a on a.user_id = p.id and (coalesce(p_level, '') = '' or a.level = p_level)
  where p.role = 'student'
    and (coalesce(p_class, '') = '' or p.class_code = upper(p_class))
  group by p.id, c.name
  having coalesce(sum(a.points), 0) > 0
  order by points desc, items desc, p.display_name
  limit greatest(1, least(coalesce(p_limit, 50), 200));
$$;
grant execute on function public.leaderboard(text, text, int) to authenticated;
