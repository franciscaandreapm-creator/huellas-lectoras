-- ============================================================
--  Huellas Lectoras · Base de datos (Supabase / PostgreSQL)
--  Copia TODO este archivo en Supabase > SQL Editor > New query
--  y presiona "Run". Se puede ejecutar más de una vez.
--
--  Privacidad (Row Level Security):
--   · admin (creadora): ve y gestiona todo.
--   · teacher (docente): ve solo a estudiantes inscritos con
--     los códigos de SUS cursos.
--   · student (estudiante): ve solo sus propios datos.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Tablas ----------
create table if not exists public.app_settings (
  key text primary key,
  value text not null
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  role text not null default 'student' check (role in ('student','teacher','admin')),
  class_code text,
  avatar jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  last_seen timestamptz default now()
);

create table if not exists public.classes (
  code text primary key,
  name text not null,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists public.progress (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,          -- texto | desafio | grupal
  level text not null,
  item_id text not null,
  score int not null default 0,
  total int not null default 0,
  points int not null default 0,
  skills jsonb default '{}'::jsonb,
  duration_s int default 0,
  created_at timestamptz default now(),
  client_id text unique        -- evita duplicados al sincronizar sin internet
);
create index if not exists attempts_user_idx on public.attempts(user_id, created_at desc);

create table if not exists public.kudos (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  sticker text not null,
  message text,
  from_name text,
  seen boolean default false,
  created_at timestamptz default now()
);

alter table public.kudos add column if not exists from_name text;

-- Código que deben escribir los docentes al registrarse.
-- CÁMBIALO por uno tuyo y compártelo solo con docentes:
insert into public.app_settings(key, value) values ('teacher_code', 'DOCENTE-ONI')
on conflict (key) do nothing;

-- ---------- Funciones de apoyo (security definer) ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_teacher_of(student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(
    select 1 from profiles s join classes c on c.code = s.class_code
    where s.id = student and c.teacher_id = auth.uid()
  );
$$;

create or replace function public.class_exists(p_code text) returns text
language sql stable security definer set search_path = public as $$
  select name from classes where code = upper(p_code);
$$;

-- Crea el perfil al registrarse. El rol "teacher" solo se concede
-- si el código docente es correcto; "admin" NUNCA se concede aquí.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  wanted text := coalesce(new.raw_user_meta_data->>'role', 'student');
  tcode text := new.raw_user_meta_data->>'teacher_code';
  real_code text;
  final_role text := 'student';
begin
  select value into real_code from app_settings where key = 'teacher_code';
  if wanted = 'teacher' and tcode is not null and tcode = real_code then
    final_role := 'teacher';
  end if;
  insert into profiles(id, username, display_name, role, class_code)
  values (
    new.id,
    lower(new.raw_user_meta_data->>'username'),
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'username'),
    final_role,
    nullif(upper(new.raw_user_meta_data->>'class_code'), '')
  );
  insert into progress(user_id, data) values (new.id, '{}'::jsonb);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Nadie puede cambiarse el rol a sí mismo desde el juego (solo la admin).
-- Los cambios hechos en el SQL Editor de Supabase (sin usuario del juego,
-- auth.role() vacío) sí se permiten: así se nombra a la creadora.
create or replace function public.protect_role() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  from_app boolean := coalesce(auth.role(), '') in ('anon', 'authenticated');
begin
  if from_app and new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  if from_app and new.username is distinct from old.username and not public.is_admin() then
    new.username := old.username;
  end if;
  return new;
end $$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role before update on public.profiles
for each row execute function public.protect_role();

-- ---------- Seguridad por filas ----------
alter table public.app_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.progress enable row level security;
alter table public.attempts enable row level security;
alter table public.kudos enable row level security;

-- app_settings: solo admin
drop policy if exists settings_admin on public.app_settings;
create policy settings_admin on public.app_settings for all using (public.is_admin()) with check (public.is_admin());

-- profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (
  id = auth.uid() or public.is_admin() or public.is_teacher_of(id)
);
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update using (
  id = auth.uid() or public.is_admin()
);
drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles for delete using (public.is_admin());

-- classes
drop policy if exists classes_select on public.classes;
create policy classes_select on public.classes for select using (
  teacher_id = auth.uid() or public.is_admin()
);
drop policy if exists classes_insert on public.classes;
create policy classes_insert on public.classes for insert with check (
  teacher_id = auth.uid() and exists(select 1 from profiles where id = auth.uid() and role in ('teacher','admin'))
);
drop policy if exists classes_modify on public.classes;
create policy classes_modify on public.classes for update using (teacher_id = auth.uid() or public.is_admin());
drop policy if exists classes_delete on public.classes;
create policy classes_delete on public.classes for delete using (teacher_id = auth.uid() or public.is_admin());

-- progress
drop policy if exists progress_select on public.progress;
create policy progress_select on public.progress for select using (
  user_id = auth.uid() or public.is_admin() or public.is_teacher_of(user_id)
);
drop policy if exists progress_upsert on public.progress;
create policy progress_upsert on public.progress for insert with check (user_id = auth.uid());
drop policy if exists progress_update on public.progress;
create policy progress_update on public.progress for update using (user_id = auth.uid());

-- attempts
drop policy if exists attempts_select on public.attempts;
create policy attempts_select on public.attempts for select using (
  user_id = auth.uid() or public.is_admin() or public.is_teacher_of(user_id)
);
drop policy if exists attempts_insert on public.attempts;
create policy attempts_insert on public.attempts for insert with check (user_id = auth.uid());

-- kudos (felicitaciones del docente → reacción del avatar)
drop policy if exists kudos_select on public.kudos;
create policy kudos_select on public.kudos for select using (
  to_id = auth.uid() or from_id = auth.uid() or public.is_admin()
);
drop policy if exists kudos_insert on public.kudos;
create policy kudos_insert on public.kudos for insert with check (
  from_id = auth.uid() and (public.is_admin() or public.is_teacher_of(to_id))
);
drop policy if exists kudos_update on public.kudos;
create policy kudos_update on public.kudos for update using (to_id = auth.uid());

-- ============================================================
--  PASO FINAL (solo una vez): conviértete en creadora/admin.
--  1) Regístrate en el juego como "Docente" con tu usuario.
--  2) Cambia 'francisca' por tu nombre de usuario y ejecuta:
--
--  update public.profiles set role = 'admin' where username = 'francisca';
-- ============================================================

-- ---------- Permisos de la API (por si no se marcaron al crear el proyecto) ----------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.class_exists(text) to anon, authenticated;

-- ---------- Ranking (v1.1) ----------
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
