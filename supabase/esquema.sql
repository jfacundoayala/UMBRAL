-- UMBRAL database. Run once on an empty Supabase project.
-- Contains no keys.

do $$
begin
  create type public.estado_huella as enum ('pendiente', 'publicada', 'retirada');
exception
  when duplicate_object then null;
end
$$;

create schema if not exists privado;

create table if not exists public.huellas (
  id text primary key,
  digest text not null,
  tx_hash text unique,
  autor text not null,
  artista text not null,
  moneda text not null,
  padre text references public.huellas(id),
  sala text,
  estado public.estado_huella not null default 'pendiente',
  nombre text not null,
  titulo text,
  descripcion text,
  texto text,
  foto_ruta text,
  audio_ruta text,
  enlace text,
  sal text not null,
  creado text not null,
  recibido timestamptz not null default now(),
  raiz text,
  respuestas_publicadas integer not null default 0,
  constraint huellas_id_hex check (id ~ '^[0-9a-f]{64}$'),
  constraint huellas_digest_hex check (digest ~ '^[0-9a-f]{64}$'),
  constraint huellas_tx_hash_hex check (tx_hash is null or tx_hash ~ '^[0-9a-f]{64}$'),
  constraint huellas_autor_stellar check (autor ~ '^[GC][A-Z2-7]{55}$'),
  constraint huellas_artista_stellar check (artista ~ '^[GC][A-Z2-7]{55}$'),
  constraint huellas_moneda_sac check (moneda ~ '^C[A-Z2-7]{55}$'),
  constraint huellas_sala_hex check (sala is null or sala ~ '^[0-9a-f]{64}$'),
  constraint huellas_nombre_largo check (char_length(nombre) between 1 and 80),
  constraint huellas_titulo_obra check (
    (padre is null
      and titulo is not null
      and char_length(btrim(titulo)) between 1 and 200
      and array_length(regexp_split_to_array(btrim(titulo), E'\\s+'), 1) <= 20)
    or (padre is not null and titulo is null)
  ),
  constraint huellas_descripcion_larga check (
    descripcion is null or char_length(descripcion) <= 400
  ),
  constraint huellas_solo_obras check (
    padre is null
    or (titulo is null and descripcion is null and foto_ruta is null and audio_ruta is null)
  ),
  constraint huellas_texto_largo check (texto is null or char_length(texto) <= 300),
  constraint huellas_texto_respuesta check (
    padre is null or (texto is not null and char_length(btrim(texto)) >= 3)
  ),
  constraint huellas_nombre_sin_espacios check (nombre = btrim(nombre)),
  constraint huellas_foto_ruta check (
    foto_ruta is null
    or (padre is null and char_length(foto_ruta) <= 300 and foto_ruta like id || '/%')
  ),
  constraint huellas_audio_ruta check (
    audio_ruta is null
    or (padre is null and char_length(audio_ruta) <= 300 and audio_ruta like id || '/%')
  ),
  constraint huellas_enlace check (
    enlace is null or (enlace ~ '^https?://' and char_length(enlace) <= 500)
  ),
  constraint huellas_sal check (char_length(sal) between 16 and 128),
  constraint huellas_creado_iso check (creado ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T'),
  constraint huellas_respuestas_no_negativas check (
    respuestas_publicadas >= 0 and (padre is null or respuestas_publicadas = 0)
  )
);

create table if not exists public.favoritos (
  cuenta text not null check (cuenta ~ '^G[A-Z2-7]{55}$'),
  huella_id text not null references public.huellas(id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (cuenta, huella_id)
);

create index if not exists huellas_obras_por_respuestas_idx
  on public.huellas (respuestas_publicadas desc)
  where padre is null and estado = 'publicada';

create index if not exists huellas_obras_recientes_idx
  on public.huellas (recibido desc)
  where padre is null and estado = 'publicada';

create index if not exists huellas_raiz_recibido_publicadas_idx
  on public.huellas (raiz, recibido)
  where estado = 'publicada';

create index if not exists huellas_padre_idx on public.huellas (padre);
create index if not exists favoritos_huella_id_idx on public.favoritos (huella_id);

create index if not exists huellas_pendientes_recibido_idx
  on public.huellas (recibido)
  where estado = 'pendiente';

create or replace function public.huellas_antes_insertar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_raiz text;
begin
  new.recibido := pg_catalog.now();
  new.respuestas_publicadas := 0;

  if new.padre is null then
    new.raiz := null;
  else
    select coalesce(p.raiz, p.id)
      into v_raiz
      from public.huellas as p
      where p.id = new.padre;
    new.raiz := v_raiz;
  end if;

  return new;
end;
$$;

create or replace function public.huellas_actualizar_conteo_respuestas()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.raiz is not null and new.estado = 'publicada' then
      update public.huellas
        set respuestas_publicadas = respuestas_publicadas + 1
        where id = new.raiz and padre is null;
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.raiz is not null and old.estado = 'publicada' then
      update public.huellas
        set respuestas_publicadas = respuestas_publicadas - 1
        where id = old.raiz and padre is null;
    end if;
    return old;
  else
    if old.raiz is not null and old.estado = 'publicada' and new.estado <> 'publicada' then
      update public.huellas
        set respuestas_publicadas = respuestas_publicadas - 1
        where id = old.raiz and padre is null;
    elsif new.raiz is not null and old.estado <> 'publicada' and new.estado = 'publicada' then
      update public.huellas
        set respuestas_publicadas = respuestas_publicadas + 1
        where id = new.raiz and padre is null;
    end if;
    return new;
  end if;
end;
$$;

drop trigger if exists huellas_antes_insertar on public.huellas;
create trigger huellas_antes_insertar
before insert on public.huellas
for each row execute function public.huellas_antes_insertar();

drop trigger if exists huellas_contar_respuesta_insertada on public.huellas;
create trigger huellas_contar_respuesta_insertada
after insert on public.huellas
for each row execute function public.huellas_actualizar_conteo_respuestas();

drop trigger if exists huellas_contar_respuesta_actualizada on public.huellas;
create trigger huellas_contar_respuesta_actualizada
after update of estado on public.huellas
for each row execute function public.huellas_actualizar_conteo_respuestas();

drop trigger if exists huellas_contar_respuesta_borrada on public.huellas;
create trigger huellas_contar_respuesta_borrada
after delete on public.huellas
for each row execute function public.huellas_actualizar_conteo_respuestas();


-- ---------------------------------------------------------------------------
-- Automatic filter before charging. The app saves the stamp as pending
-- BEFORE asking for the signature: if the text fails, payment never starts.
-- The word list is loaded from the server; the browser never sees it.
-- ---------------------------------------------------------------------------
create table if not exists privado.palabras_bloqueadas (
  palabra text primary key check (palabra = lower(palabra) and char_length(palabra) >= 3)
);
revoke all on table privado.palabras_bloqueadas from anon, authenticated;

create or replace function privado.texto_permitido(p_texto text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_texto is null or not exists (
    select 1
    from privado.palabras_bloqueadas as b
    where pg_catalog.lower(p_texto) ~ ('(^|[^[:alnum:]])' || b.palabra || '($|[^[:alnum:]])')
  );
$$;
revoke execute on function privado.texto_permitido(text) from public;
grant execute on function privado.texto_permitido(text) to anon, authenticated;

-- How many drafts waiting for payment an account has in the last hour. A
-- draft is not a stamp: nobody sees it and it is not published without payment.
-- At 5 it stops, so nobody can fill the database with drafts.
-- NOTE: this per-account limit let a third party stall someone (the account is
-- written by the browser without a signature). It is replaced by the section
-- "Payment limits and security (28 Nov 2026)", part A: per account AND per
-- request origin, plus a cap per origin. That section drops this function.
create or replace function privado.pendientes_de(p_autor text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.huellas as h
  where h.autor = p_autor
    and h.estado = 'pendiente'
    and h.recibido > pg_catalog.now() - interval '1 hour';
$$;
revoke execute on function privado.pendientes_de(text) from public;
grant execute on function privado.pendientes_de(text) to anon, authenticated;

alter table public.huellas enable row level security;
alter table public.favoritos enable row level security;

revoke all on table public.huellas from anon, authenticated;
grant select, insert on table public.huellas to anon, authenticated;
revoke update, delete, truncate on table public.huellas from anon, authenticated;
grant all on table public.huellas to service_role;

drop policy if exists huellas_leer_publicadas on public.huellas;
create policy huellas_leer_publicadas
  on public.huellas
  for select
  to anon, authenticated
  using (estado = 'publicada');

drop policy if exists huellas_insertar_pendientes on public.huellas;
create policy huellas_insertar_pendientes
  on public.huellas
  for insert
  to anon, authenticated
  with check (
    estado = 'pendiente'
    and tx_hash is null
    -- The automatic filter applies only to replies from the public. Artists'
    -- works are not filtered: if there is a problem, a person reviews them.
    and (padre is null or (privado.texto_permitido(nombre) and privado.texto_permitido(texto)))
    and privado.pendientes_de(autor) < 5
    and (
      (padre is null and artista = autor and raiz is null)
      or exists (
        select 1
        from public.huellas as p
        where p.id = huellas.padre
          and p.estado = 'publicada'
          and p.artista = huellas.artista
          and p.sala is not distinct from huellas.sala
      )
    )
  );

revoke all on table public.favoritos from anon, authenticated;
grant select on table public.favoritos to anon, authenticated;
grant all on table public.favoritos to service_role;

drop policy if exists favoritos_leer on public.favoritos;
create policy favoritos_leer
  on public.favoritos
  for select
  to anon, authenticated
  using (true);

create or replace view public.huellas_publicas
with (security_invoker = false)
as
select
  h.id,
  h.digest,
  h.tx_hash,
  h.autor,
  h.artista,
  h.moneda,
  h.padre,
  h.sala,
  h.estado,
  case when h.estado = 'retirada' then null else h.nombre end as nombre,
  case when h.estado = 'retirada' then null else h.titulo end as titulo,
  case when h.estado = 'retirada' then null else h.descripcion end as descripcion,
  case when h.estado = 'retirada' then null else h.texto end as texto,
  case when h.estado = 'retirada' then null else h.foto_ruta end as foto_ruta,
  case when h.estado = 'retirada' then null else h.audio_ruta end as audio_ruta,
  case when h.estado = 'retirada' then null else h.enlace end as enlace,
  case when h.estado = 'retirada' then null else h.sal end as sal,
  h.creado,
  h.recibido,
  h.raiz,
  h.respuestas_publicadas
from public.huellas as h
where h.estado in ('publicada', 'retirada');

alter view public.huellas_publicas owner to postgres;
comment on view public.huellas_publicas is
  'security_invoker=false view, owned by postgres: shows published and withdrawn rows; on withdrawn rows it hides name, title, description, text, photo, audio, link and salt (with the salt, a short text could be guessed against the code that remains on the network).';
grant select on public.huellas_publicas to anon, authenticated;

create or replace view public.obras_con_conteo
with (security_invoker = true)
as
select h.*
from public.huellas as h
where h.padre is null and h.estado = 'publicada';

alter view public.obras_con_conteo owner to postgres;
comment on view public.obras_con_conteo is
  'Published works; respuestas_publicadas counts every reply in the chain through raiz.';
grant select on public.obras_con_conteo to anon, authenticated;

create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to anon, authenticated;

create or replace function privado.es_obra_pendiente(p_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.huellas as h
    where h.id = p_id
      and h.estado = 'pendiente'
      and h.padre is null
  );
$$;

revoke execute on function privado.es_obra_pendiente(text) from public;
grant execute on function privado.es_obra_pendiente(text) to anon, authenticated;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'obras',
  'obras',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'audios',
  'audios',
  true,
  5242880,
  array['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/webm', 'audio/ogg']
)
on conflict (id) do nothing;

drop policy if exists obras_subir_a_obra_pendiente on storage.objects;
create policy obras_subir_a_obra_pendiente
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'obras'
    and privado.es_obra_pendiente((storage.foldername(name))[1])
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  );

drop policy if exists audios_subir_a_obra_pendiente on storage.objects;
create policy audios_subir_a_obra_pendiente
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'audios'
    and privado.es_obra_pendiente((storage.foldername(name))[1])
    and lower(storage.extension(name)) in ('mp3', 'm4a', 'webm', 'ogg')
  );

-- Manual cleanup; afterwards the Storage files have to be deleted through the API.
-- delete from public.huellas where estado = 'pendiente' and tx_hash is null and recibido < now() - interval '24 hours';

-- ---------------------------------------------------------------------------
-- Works that belong to a room's show. A work enters when the room chose it;
-- the artist's signature is read from the contract. Only the server writes.
-- ---------------------------------------------------------------------------
create table if not exists public.muestra_obras (
  sala text not null check (sala ~ '^[0-9a-f]{64}$'),
  huella_id text not null references public.huellas(id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (sala, huella_id)
);
alter table public.muestra_obras enable row level security;
revoke all on table public.muestra_obras from anon, authenticated;
grant select on table public.muestra_obras to anon, authenticated;
grant all on table public.muestra_obras to service_role;

drop policy if exists muestra_obras_leer on public.muestra_obras;
create policy muestra_obras_leer
  on public.muestra_obras
  for select
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- Lockdown applied on 27 Nov 2026 to the "umbral" project (requested by the
-- Supabase security reviewer).
-- ---------------------------------------------------------------------------
revoke execute on function public.huellas_antes_insertar() from public, anon, authenticated;
revoke execute on function public.huellas_actualizar_conteo_respuestas() from public, anon, authenticated;
alter table privado.palabras_bloqueadas enable row level security;
grant usage on schema privado to service_role;
grant all on table privado.palabras_bloqueadas to service_role;
-- Function Supabase creates when "enable RLS on new tables" is checked.
-- If it does not exist in the project, delete this line.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Withdrawal and cleanup (applied 27 Nov 2026).
-- A withdrawn stamp stores no content: title and text may be empty.
-- ---------------------------------------------------------------------------
alter table public.huellas drop constraint huellas_titulo_obra;
alter table public.huellas add constraint huellas_titulo_obra check (
  estado = 'retirada'
  or (padre is null
      and titulo is not null
      and char_length(btrim(titulo)) between 1 and 200
      and array_length(regexp_split_to_array(btrim(titulo), E'\s+'), 1) <= 20)
  or (padre is not null and titulo is null)
);
alter table public.huellas drop constraint huellas_texto_respuesta;
alter table public.huellas add constraint huellas_texto_respuesta check (
  estado = 'retirada' or padre is null or (texto is not null and char_length(btrim(texto)) >= 3)
);

-- Drafts that were never paid are deleted on their own after 24 hours.
create extension if not exists pg_cron;
select cron.schedule(
  'umbral-borrar-borradores-viejos',
  '17 * * * *',
  $$delete from public.huellas where estado = 'pendiente' and tx_hash is null and recibido < now() - interval '24 hours'$$
);

-- ---------------------------------------------------------------------------
-- Rights in the work (27 Nov 2026): whoever opens a work declares whether they
-- are the author, whether it is in the public domain, or whether they have
-- permission. It goes into the digest.
-- ---------------------------------------------------------------------------
alter table public.huellas add column if not exists derechos text null;
alter table public.huellas drop constraint if exists huellas_derechos_valores;
alter table public.huellas add constraint huellas_derechos_valores
  check (derechos is null or derechos in ('autoria','dominio_publico','autorizacion'));
alter table public.huellas drop constraint if exists huellas_derechos_solo_obras;
alter table public.huellas add constraint huellas_derechos_solo_obras
  check (
    (padre is null and (derechos is not null or estado = 'retirada'))
    or (padre is not null and derechos is null)
  );

-- ---------------------------------------------------------------------------
-- Fixes from the code audit (27 Nov 2026).
-- 1. The 20-word title limit: '\s+' (with standard_conforming_strings)
--    is the whitespace pattern. Earlier versions split on a literal "\s" or on "s".
-- 2. A paid draft that was never published is kept for 7 days, not 24 hours:
--    `publicar` no longer needs the receipt, so it can be published on return.
-- 3. Only the file names the app uses are accepted: one file per draft.
-- ---------------------------------------------------------------------------
alter table public.huellas drop constraint huellas_titulo_obra;
alter table public.huellas add constraint huellas_titulo_obra check (
  estado = 'retirada'
  or (padre is null
      and titulo is not null
      and char_length(btrim(titulo)) between 1 and 200
      and array_length(regexp_split_to_array(btrim(titulo), '\s+'), 1) <= 20)
  or (padre is not null and titulo is null)
);

select cron.schedule(
  'umbral-borrar-borradores-viejos',
  '17 * * * *',
  $$delete from public.huellas where estado = 'pendiente' and tx_hash is null and recibido < now() - interval '7 days'$$
);

drop policy if exists obras_subir_a_obra_pendiente on storage.objects;
create policy obras_subir_a_obra_pendiente
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'obras'
    and name ~ '^[0-9a-f]{64}/foto\.(jpg|png|webp)$'
    and privado.es_obra_pendiente((storage.foldername(name))[1])
  );

drop policy if exists audios_subir_a_obra_pendiente on storage.objects;
create policy audios_subir_a_obra_pendiente
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'audios'
    and name ~ '^[0-9a-f]{64}/audio\.(mp3|m4a|webm|ogg)$'
    and privado.es_obra_pendiente((storage.foldername(name))[1])
  );

-- ---------------------------------------------------------------------------
-- Feedback from people trying UMBRAL (28 Nov 2026). NOT APPLIED YET.
-- Short optional form, with no wallet and no account. It is used to improve
-- the app and, only if the person checks the box, to quote them in the delivery.
-- It asks for no personal data. The browser can only insert: nobody reads it
-- from the app (it is read from the Supabase dashboard).
-- ---------------------------------------------------------------------------
create table if not exists public.opiniones (
  id bigint generated always as identity primary key,
  creada timestamptz not null default now(),
  desde text not null default 'pie',
  rol text not null,
  pudo text not null,
  costo text null,
  cambiaria text null,
  apodo text null,
  citar boolean not null default false,
  constraint opiniones_desde check (desde in ('huella', 'pie')),
  constraint opiniones_rol check (rol in ('artista', 'sala', 'publico')),
  constraint opiniones_pudo check (pudo in ('si', 'con_ayuda', 'no')),
  constraint opiniones_costo_largo check (costo is null or char_length(costo) <= 500),
  constraint opiniones_cambiaria_largo check (cambiaria is null or char_length(cambiaria) <= 500),
  constraint opiniones_apodo_largo check (apodo is null or char_length(btrim(apodo)) between 1 and 40)
);

alter table public.opiniones enable row level security;

-- Insert only, and only these columns: the database sets id and the timestamp.
revoke all on public.opiniones from anon, authenticated;
grant insert (desde, rol, pudo, costo, cambiaria, apodo, citar) on public.opiniones to anon, authenticated;

drop policy if exists opiniones_insertar on public.opiniones;
create policy opiniones_insertar
  on public.opiniones
  for insert
  to anon, authenticated
  with check (
    privado.texto_permitido(costo)
    and privado.texto_permitido(cambiaria)
    and privado.texto_permitido(apodo)
  );

-- ---------------------------------------------------------------------------
-- Payment limits and security (28 Nov 2026). Applied on 28 Nov.
-- Run as a whole, in one go (it is a single transaction). Contains no keys.
--
-- A. Unsigned drafts: the limit is no longer counted only per account (anyone
--    could leave 5 drafts in another account's name and stall it for an hour),
--    but per account and per request origin.
-- B. The huellas_publicas view comes to respect the table's rules
--    (security_invoker). For that, withdrawal clears the row in the database.
-- C. Paid drafts: before the 7-day cleanup deletes them, the database
--    asks the `publicar` function to publish them. `publicar` reads the
--    contract: if the stamp is paid, it stays published and is no longer deleted.
--    It also covers whoever paid, closed the tab and did not come back.
--
-- Before applying C, two settings have to be loaded (see the end of the file).
-- ---------------------------------------------------------------------------
begin;

-- ===========================================================================
-- A. Drafts: limit per account and per origin
-- ===========================================================================

-- Where the request came from, without storing the address in the clear. It lives only while
-- the row is a draft: it is cleared on publish or withdrawal (see B).
alter table public.huellas add column if not exists origen text null;
comment on column public.huellas.origen is
  'Drafts only: code (md5) of the address the request came from. Used for the draft limit. Cleared on publish or withdrawal.';

create index if not exists huellas_pendientes_origen_idx
  on public.huellas (origen, recibido)
  where estado = 'pendiente';

-- Supabase's gateway puts the address in the request headers.
-- (Supabase guide "Securing your API": x-forwarded-for, first value.)
create or replace function privado.origen_del_pedido()
returns text
language sql
stable
set search_path = ''
as $$
  select pg_catalog.md5(
    coalesce(
      nullif(pg_catalog.btrim(x.h ->> 'cf-connecting-ip'), ''),
      nullif(pg_catalog.btrim(pg_catalog.split_part(x.h ->> 'x-forwarded-for', ',', 1)), ''),
      'sin-origen'
    )
  )
  from (
    select nullif(pg_catalog.current_setting('request.headers', true), '')::json as h
  ) as x;
$$;
revoke execute on function privado.origen_del_pedido() from public, anon, authenticated;

-- The database always sets the origin: whatever the browser sends in that column is overwritten.
create or replace function public.huellas_poner_origen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.origen := privado.origen_del_pedido();
  return new;
end;
$$;
revoke execute on function public.huellas_poner_origen() from public, anon, authenticated;

drop trigger if exists huellas_poner_origen on public.huellas;
create trigger huellas_poner_origen
before insert on public.huellas
for each row execute function public.huellas_poner_origen();

-- Drafts of that account FROM THAT ORIGIN in the last hour. Ones another
-- person leaves in their name from somewhere else do not count against them.
create or replace function privado.pendientes_de(p_autor text, p_origen text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.huellas as h
  where h.autor = p_autor
    and h.origen is not distinct from p_origen
    and h.estado = 'pendiente'
    and h.recibido > pg_catalog.now() - interval '1 hour';
$$;
revoke execute on function privado.pendientes_de(text, text) from public;
grant execute on function privado.pendientes_de(text, text) to anon, authenticated;

-- Drafts from that origin, of any account, in the last hour. It stops
-- whoever switches accounts to fill the database. A paid draft stops
-- counting as soon as it is published, so a busy room does not hit the cap.
create or replace function privado.pendientes_del_origen(p_origen text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.huellas as h
  where h.origen is not distinct from p_origen
    and h.estado = 'pendiente'
    and h.recibido > pg_catalog.now() - interval '1 hour';
$$;
revoke execute on function privado.pendientes_del_origen(text) from public;
grant execute on function privado.pendientes_del_origen(text) to anon, authenticated;

-- The same rule as before, with the two new limits instead of pendientes_de(autor).
drop policy if exists huellas_insertar_pendientes on public.huellas;
create policy huellas_insertar_pendientes
  on public.huellas
  for insert
  to anon, authenticated
  with check (
    estado = 'pendiente'
    and tx_hash is null
    and (padre is null or (privado.texto_permitido(nombre) and privado.texto_permitido(texto)))
    and privado.pendientes_de(autor, origen) < 5
    and privado.pendientes_del_origen(origen) < 40
    and (
      (padre is null and artista = autor and raiz is null)
      or exists (
        select 1
        from public.huellas as p
        where p.id = huellas.padre
          and p.estado = 'publicada'
          and p.artista = huellas.artista
          and p.sala is not distinct from huellas.sala
      )
    )
  );

-- The old version (per account only) is no longer used by anyone.
drop function if exists privado.pendientes_de(text);

-- ===========================================================================
-- B. The public view respects the table's rules
-- ===========================================================================

-- Rows already withdrawn: their salt is changed now, BEFORE creating the
-- trigger (which afterwards will not let the salt of a withdrawn row be touched).
-- `retirar` had already deleted the content; it is gone over again anyway.
update public.huellas
  set sal = pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''),
      nombre = '—', titulo = null, descripcion = null, texto = null,
      foto_ruta = null, audio_ruta = null, enlace = null
  where estado = 'retirada';

-- When a row stops being a draft, the origin is cleared. On withdrawal, the database
-- itself deletes the content and changes the salt (with the old salt, a short text could
-- be guessed against the code that remains on the network). This used to depend on the
-- `retirar` function and on the view hiding the salt.
create or replace function public.huellas_antes_actualizar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.estado <> 'pendiente' then
    new.origen := null;
  end if;
  if new.estado = 'retirada' then
    new.nombre := '—';
    new.titulo := null;
    new.descripcion := null;
    new.texto := null;
    new.foto_ruta := null;
    new.audio_ruta := null;
    new.enlace := null;
    if old.estado is distinct from 'retirada' then
      new.sal := pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', '');
    else
      new.sal := old.sal;
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.huellas_antes_actualizar() from public, anon, authenticated;

drop trigger if exists huellas_antes_actualizar on public.huellas;
create trigger huellas_antes_actualizar
before update on public.huellas
for each row execute function public.huellas_antes_actualizar();

-- Anyone can read published and withdrawn rows. A withdrawn row keeps only what
-- is already public on the network: id, code, receipt, accounts and dates.
drop policy if exists huellas_leer_publicadas on public.huellas;
create policy huellas_leer_publicadas
  on public.huellas
  for select
  to anon, authenticated
  using (estado in ('publicada', 'retirada'));

-- Same view, same columns. It now runs with the permissions of whoever is querying.
-- The hidden columns of withdrawn rows remain as a second barrier.
alter view public.huellas_publicas set (security_invoker = true);
comment on view public.huellas_publicas is
  'security_invoker=true view: shows published and withdrawn rows under the huellas_leer_publicadas policy. Withdrawn rows have no content (the huellas_antes_actualizar trigger deletes it) and the view hides it as well.';

-- ===========================================================================
-- C. Paid drafts: publish them before cleanup deletes them
-- ===========================================================================

create extension if not exists pg_net;

-- Two values the database needs to call `publicar`: the project
-- address and the public key (the same one the web uses; it is not secret).
create table if not exists privado.ajustes (
  clave text primary key,
  valor text not null
);
alter table privado.ajustes enable row level security;
revoke all on table privado.ajustes from public, anon, authenticated;
grant all on table privado.ajustes to service_role;

-- Asks to publish drafts that may be paid:
--   · recent ones (between 10 minutes and 3 hours): they paid and closed the tab;
--   · the rest, 40 at random each time, so every draft gets its turn before the daily cleanup.
-- `publicar` trusts nobody: it reads the contract and publishes only if the stamp
-- is paid. If it is not, it answers no and the draft continues on its course.
-- Returns how many requests it sent. Without the settings loaded, it does nothing.
create or replace function privado.reintentar_borradores()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_clave text;
  v_mandados integer := 0;
  v_id text;
begin
  select a.valor into v_url from privado.ajustes as a where a.clave = 'url_proyecto';
  select a.valor into v_clave from privado.ajustes as a where a.clave = 'clave_publica';
  if v_url is null or v_clave is null then
    return 0;
  end if;

  for v_id in
    (
      select h.id
      from public.huellas as h
      where h.estado = 'pendiente'
        and h.tx_hash is null
        and h.recibido < pg_catalog.now() - interval '10 minutes'
        and h.recibido > pg_catalog.now() - interval '3 hours'
      order by h.recibido desc
      limit 40
    )
    union
    (
      select h.id
      from public.huellas as h
      where h.estado = 'pendiente'
        and h.tx_hash is null
        and h.recibido <= pg_catalog.now() - interval '3 hours'
      order by pg_catalog.random()
      limit 40
    )
  loop
    perform net.http_post(
      url := v_url || '/functions/v1/publicar',
      headers := pg_catalog.jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', v_clave,
        'Authorization', 'Bearer ' || v_clave,
        -- So these requests do not count toward the limit of `publicar`.
        'x-umbral-interno', coalesce((select a.valor from privado.ajustes as a where a.clave = 'clave_interna'), '')
      ),
      body := pg_catalog.jsonb_build_object('id', v_id),
      timeout_milliseconds := 20000
    );
    v_mandados := v_mandados + 1;
  end loop;
  return v_mandados;
end;
$$;
revoke execute on function privado.reintentar_borradores() from public, anon, authenticated;

select cron.schedule(
  'umbral-publicar-pagadas',
  '7,37 * * * *',
  $$select privado.reintentar_borradores()$$
);

-- `limpiar` deletes unpaid drafts after 24 hours, and asks the contract first: a paid one is published, never deleted.

commit;

-- ---------------------------------------------------------------------------
-- AFTER applying: load the two settings (by hand; they do not go in the repository).
--
--   insert into privado.ajustes (clave, valor) values
--     ('url_proyecto', 'https://<project-ref>.supabase.co'),
--     ('clave_publica', '<the project public key>')
--   on conflict (clave) do update set valor = excluded.valor;
--
-- CHECKS (each one says what it must return):
--
-- 1. The view still reads as anonymous and does not show drafts:
--      set local role anon;
--      select estado, count(*) from public.huellas_publicas group by 1;   -- only publicada and retirada
--      select count(*) from public.huellas where estado = 'pendiente';    -- 0
--      reset role;
-- 2. No withdrawn row keeps content:
--      select count(*) from public.huellas
--      where estado = 'retirada' and (titulo is not null or texto is not null or descripcion is not null
--        or foto_ruta is not null or audio_ruta is not null or enlace is not null or nombre <> '—');   -- 0
-- 3. The origin really arrives (make ONE draft from the web and look):
--      select origen, count(*) from public.huellas where estado = 'pendiente' group by 1;
--    If every row matches
--      select md5('sin-origen');
--    the header is not arriving: the per-origin limit becomes a single limit for everyone (40 per hour).
--    In that case, report it before leaving it that way.
-- 4. No origin is stored outside drafts:
--      select count(*) from public.huellas where estado <> 'pendiente' and origen is not null;   -- 0
-- 5. The retry sends requests and `publicar` answers:
--      select privado.reintentar_borradores();
--      select status_code, content::text from net._http_response order by created desc limit 5;
--    402 = it was not paid (normal). 200 = it was published. 401 = the public key was loaded wrong.
-- 6. Both jobs are scheduled:
--      select jobname, schedule from cron.job where jobname like 'umbral-%';
--
-- TO ROLL BACK: run again the sections of esquema.sql that define
-- privado.pendientes_de(text), the huellas_insertar_pendientes policy, the
-- huellas_leer_publicadas policy and the huellas_publicas view, and
--   select cron.unschedule('umbral-publicar-pagadas');
--   drop trigger huellas_poner_origen on public.huellas;
--   drop trigger huellas_antes_actualizar on public.huellas;
-- (The salt of withdrawn rows does not come back: it was no longer needed.)
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- Requests from institutions (30 Nov 2026). The "Abrí tu exposición" form.
-- Like feedback, the browser can only insert and cannot read anything.
-- Facundo reviews it from the Supabase dashboard.
-- ---------------------------------------------------------------------------
create table if not exists public.contactos (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  lugar text not null,
  tipo text not null,
  ciudad text not null,
  contacto text not null,
  cuando text null,
  mensaje text null,
  constraint contactos_tipo check (tipo in ('museo', 'galeria', 'encuentro', 'otro')),
  constraint contactos_lugar_largo check (char_length(btrim(lugar)) between 1 and 80),
  constraint contactos_ciudad_largo check (char_length(btrim(ciudad)) between 1 and 80),
  constraint contactos_contacto_largo check (char_length(btrim(contacto)) between 5 and 120),
  constraint contactos_cuando_largo check (cuando is null or char_length(cuando) <= 80),
  constraint contactos_mensaje_largo check (mensaje is null or char_length(mensaje) <= 500)
);

alter table public.contactos enable row level security;

revoke all on public.contactos from anon, authenticated;
grant insert (lugar, tipo, ciudad, contacto, cuando, mensaje) on public.contactos to anon, authenticated;

drop policy if exists contactos_insertar on public.contactos;
create policy contactos_insertar
  on public.contactos
  for insert
  to anon, authenticated
  with check (
    privado.texto_permitido(lugar)
    and privado.texto_permitido(ciudad)
    and privado.texto_permitido(mensaje)
  );

-- ---------------------------------------------------------------------------
-- Files and cleanup (3 Dec 2026, audit W-1 and W-2).
-- 1. Only the file the draft recorded is uploaded, with that exact name.
-- 2. Cleanup of old drafts is done by the `limpiar` function: it queries
--    the contract, never deletes a paid draft (it publishes it) and deletes the
--    files along with the draft, plus files nobody uses.
-- ---------------------------------------------------------------------------
create or replace function privado.es_archivo_de_obra_pendiente(p_deposito text, p_nombre text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.huellas as h
    where h.id = pg_catalog.split_part(p_nombre, '/', 1)
      and h.estado = 'pendiente'
      and h.padre is null
      and (
        (p_deposito = 'obras' and h.foto_ruta = p_nombre)
        or (p_deposito = 'audios' and h.audio_ruta = p_nombre)
      )
  );
$$;
revoke execute on function privado.es_archivo_de_obra_pendiente(text, text) from public;
grant execute on function privado.es_archivo_de_obra_pendiente(text, text) to anon, authenticated;

drop policy if exists obras_subir_a_obra_pendiente on storage.objects;
create policy obras_subir_a_obra_pendiente
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'obras'
    and name ~ '^[0-9a-f]{64}/foto\.(jpg|png|webp)$'
    and privado.es_archivo_de_obra_pendiente(bucket_id, name)
  );

drop policy if exists audios_subir_a_obra_pendiente on storage.objects;
create policy audios_subir_a_obra_pendiente
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'audios'
    and name ~ '^[0-9a-f]{64}/audio\.(mp3|m4a|webm|ogg)$'
    and privado.es_archivo_de_obra_pendiente(bucket_id, name)
  );

-- Files no stamp uses, uploaded more than a day ago. For the server only.
create or replace function public.archivos_sin_uso(p_limite integer default 200)
returns table (deposito text, nombre text)
language sql
stable
security definer
set search_path = ''
as $$
  select o.bucket_id, o.name
  from storage.objects as o
  where o.bucket_id in ('obras', 'audios')
    and o.created_at < pg_catalog.now() - interval '1 day'
    and not exists (
      select 1 from public.huellas as h
      where h.foto_ruta = o.name or h.audio_ruta = o.name
    )
  order by o.created_at
  limit p_limite;
$$;
revoke execute on function public.archivos_sin_uso(integer) from public, anon, authenticated;
grant execute on function public.archivos_sin_uso(integer) to service_role;

-- The hourly job calls `limpiar` instead of deleting directly.
create or replace function privado.pedir_limpieza()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_clave text;
begin
  select a.valor into v_url from privado.ajustes as a where a.clave = 'url_proyecto';
  select a.valor into v_clave from privado.ajustes as a where a.clave = 'clave_publica';
  if v_url is null or v_clave is null then
    return;
  end if;
  perform net.http_post(
    url := v_url || '/functions/v1/limpiar',
    headers := pg_catalog.jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', v_clave,
      'Authorization', 'Bearer ' || v_clave
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
end;
$$;
revoke execute on function privado.pedir_limpieza() from public, anon, authenticated;

-- The hourly job no longer deletes directly: it asks for cleanup.
select cron.unschedule('umbral-borrar-borradores-viejos');
select cron.schedule('umbral-limpiar', '17 * * * *', $$select privado.pedir_limpieza()$$);

-- ---------------------------------------------------------------------------
-- Request limit per origin (3 Dec 2026, audit W-3).
-- `publicar` counts each IP's requests (stored as SHA-256, never in the clear)
-- per minute. Past the cap it answers 429. What the server itself asks for
-- (the limpiar function, with the service key) does not count, nor the database retry (which sends the internal key).
-- ---------------------------------------------------------------------------
create table if not exists privado.pedidos (
  clave text not null,
  minuto timestamptz not null,
  cantidad integer not null default 1,
  primary key (clave, minuto)
);
revoke all on privado.pedidos from public, anon, authenticated;

-- Requests the database itself sends (the retry every half hour) carry an internal
-- key and do not count toward the limit. The key is generated here and does not leave the database.
insert into privado.ajustes (clave, valor)
values ('clave_interna', pg_catalog.encode(extensions.gen_random_bytes(24), 'hex'))
on conflict (clave) do nothing;

drop function if exists public.permitir_pedido(text, integer);
create or replace function public.permitir_pedido(p_clave text, p_tope integer default 30, p_interno text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_minuto timestamptz := pg_catalog.date_trunc('minute', pg_catalog.now());
  v_cantidad integer;
begin
  if p_interno is not null and p_interno <> ''
     and p_interno = (select a.valor from privado.ajustes as a where a.clave = 'clave_interna') then
    return true;
  end if;
  insert into privado.pedidos as p (clave, minuto) values (p_clave, v_minuto)
  on conflict (clave, minuto) do update set cantidad = p.cantidad + 1
  returning p.cantidad into v_cantidad;
  if pg_catalog.random() < 0.02 then
    delete from privado.pedidos where minuto < pg_catalog.now() - interval '1 hour';
  end if;
  return v_cantidad <= p_tope;
end;
$$;
revoke execute on function public.permitir_pedido(text, integer, text) from public, anon, authenticated;
grant execute on function public.permitir_pedido(text, integer, text) to service_role;

-- ---------------------------------------------------------------------------
-- `limpiar` only answers the database itself (5 Dec 2026).
-- The database sends the internal key in x-umbral-interno; the function compares it with
-- es_interno, which only the server can call (service key).
-- ---------------------------------------------------------------------------
create or replace function public.es_interno(p_interno text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_interno is not null and p_interno <> ''
     and p_interno = (select a.valor from privado.ajustes as a where a.clave = 'clave_interna');
$$;
revoke execute on function public.es_interno(text) from public, anon, authenticated;
grant execute on function public.es_interno(text) to service_role;

create or replace function privado.pedir_limpieza()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_clave text;
  v_interna text;
begin
  select a.valor into v_url from privado.ajustes as a where a.clave = 'url_proyecto';
  select a.valor into v_clave from privado.ajustes as a where a.clave = 'clave_publica';
  select a.valor into v_interna from privado.ajustes as a where a.clave = 'clave_interna';
  if v_url is null or v_clave is null or v_interna is null then
    return;
  end if;
  perform net.http_post(
    url := v_url || '/functions/v1/limpiar',
    headers := pg_catalog.jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', v_clave,
      'Authorization', 'Bearer ' || v_clave,
      'x-umbral-interno', v_interna
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
end;
$$;
revoke execute on function privado.pedir_limpieza() from public, anon, authenticated;

-- ============================================================================
-- Network fee paid by UMBRAL (sponsored transaction, "fee bump").
-- The paying account's key is created by the `patrocinar` function the first time
-- and stays only here: nobody writes it or sees it. If two requests create it at once,
-- the first one wins and both use the same key.
create or replace function public.clave_patrocinio(p_nueva text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v text;
begin
  select a.valor into v from privado.ajustes as a where a.clave = 'clave_patrocinio';
  if v is null and p_nueva is not null and p_nueva <> '' then
    insert into privado.ajustes (clave, valor) values ('clave_patrocinio', p_nueva)
    on conflict (clave) do nothing;
    select a.valor into v from privado.ajustes as a where a.clave = 'clave_patrocinio';
  end if;
  return v;
end;
$$;
revoke execute on function public.clave_patrocinio(text) from public, anon, authenticated;
grant execute on function public.clave_patrocinio(text) to service_role;

-- ---------------------------------------------------------------------------
-- Daily cap for the function that pays the network fee (6 Dec 2026).
-- `permitir_pedido` counts per minute; this counts per day (UTC), so the paying
-- account cannot spend more than a daily maximum even if the abuse is slow.
create table if not exists privado.pedidos_dia (
  clave text not null,
  dia date not null,
  cantidad integer not null default 1,
  primary key (clave, dia)
);
revoke all on privado.pedidos_dia from public, anon, authenticated;

create or replace function public.permitir_por_dia(p_clave text, p_tope integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dia date := (pg_catalog.now() at time zone 'utc')::date;
  v_cantidad integer;
begin
  insert into privado.pedidos_dia as p (clave, dia) values (p_clave, v_dia)
  on conflict (clave, dia) do update set cantidad = p.cantidad + 1
  returning p.cantidad into v_cantidad;
  if pg_catalog.random() < 0.02 then
    delete from privado.pedidos_dia where dia < v_dia - 7;
  end if;
  return v_cantidad <= p_tope;
end;
$$;
revoke execute on function public.permitir_por_dia(text, integer) from public, anon, authenticated;
grant execute on function public.permitir_por_dia(text, integer) to service_role;

-- Gives back one use of a daily counter (22 Dec 2026). The demo helpers count before they send, and a send that
-- never reached the network must not use up the person's day.
create or replace function public.devolver_por_dia(p_clave text)
returns void
language sql
security definer
set search_path = ''
as $$
  update privado.pedidos_dia set cantidad = greatest(cantidad - 1, 0)
  where clave = p_clave and dia = (pg_catalog.now() at time zone 'utc')::date;
$$;
revoke execute on function public.devolver_por_dia(text) from public, anon, authenticated;
grant execute on function public.devolver_por_dia(text) to service_role;

-- ---------------------------------------------------------------------------
-- Cap on inserts into opiniones and contactos (6 Dec 2026): 10 per minute and 200
-- per day from the same origin. Without this, anyone could fill those tables.
-- ---------------------------------------------------------------------------
create or replace function public.limitar_altas()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clave text := 'altas:' || tg_table_name || ':' || privado.origen_del_pedido();
begin
  if not public.permitir_pedido(v_clave, 10) or not public.permitir_por_dia(v_clave, 200) then
    raise exception 'Demasiados envíos seguidos. Esperá un rato y probá de nuevo.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.limitar_altas() from public, anon, authenticated;

drop trigger if exists opiniones_limitar_altas on public.opiniones;
create trigger opiniones_limitar_altas
before insert on public.opiniones
for each row execute function public.limitar_altas();

drop trigger if exists contactos_limitar_altas on public.contactos;
create trigger contactos_limitar_altas
before insert on public.contactos
for each row execute function public.limitar_altas();

-- Money spent on network fees per day (UTC), in stroops (1 XLM = 10,000,000).
create table if not exists privado.gasto_dia (
  clave text not null,
  dia date not null,
  gastado bigint not null,
  primary key (clave, dia)
);
revoke all on privado.gasto_dia from public, anon, authenticated;

-- Sets an amount aside only if it fits under the day's ceiling. In a single statement, so two
-- requests at the same time cannot go over it together.
create or replace function public.gastar_por_dia(p_clave text, p_monto bigint, p_tope bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_monto is null or p_tope is null or p_monto <= 0 or p_monto > p_tope then
    return false;
  end if;
  insert into privado.gasto_dia as g (clave, dia, gastado)
  values (p_clave, (pg_catalog.now() at time zone 'utc')::date, p_monto)
  on conflict (clave, dia) do update set gastado = g.gastado + excluded.gastado
  where g.gastado + excluded.gastado <= p_tope;
  return found;
end;
$$;
revoke execute on function public.gastar_por_dia(text, bigint, bigint) from public, anon, authenticated;
grant execute on function public.gastar_por_dia(text, bigint, bigint) to service_role;

-- Which transaction created each account opened with the phone, so its owner can come back in from another device.
-- The key is a hash and everything else is already public on the network.
create table if not exists privado.cuentas_celular (
  sal text primary key check (sal ~ '^[0-9a-f]{64}$'),
  contrato text not null check (contrato ~ '^C[A-Z2-7]{55}$'),
  codigo text not null check (codigo ~ '^[0-9a-f]{64}$'),
  tx text not null check (tx ~ '^[0-9a-f]{64}$'),
  creada timestamptz not null default now()
);
revoke all on privado.cuentas_celular from public, anon, authenticated;

-- `segura`: the network confirmed that this transaction created the account (23 Dec 2026). An account is created only
-- once, so a sure note stays. One that is not sure can be replaced by the next one. The notes from before were checked
-- one by one on the network: all of them are sure.
alter table privado.cuentas_celular add column if not exists segura boolean not null default true;

drop function if exists public.anotar_cuenta_celular(text, text, text, text);
create or replace function public.anotar_cuenta_celular(p_sal text, p_contrato text, p_codigo text, p_tx text, p_segura boolean default false)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into privado.cuentas_celular as c (sal, contrato, codigo, tx, segura) values (p_sal, p_contrato, p_codigo, p_tx, p_segura)
  on conflict (sal) do update set contrato = excluded.contrato, codigo = excluded.codigo, tx = excluded.tx, segura = excluded.segura
  where excluded.segura or not c.segura;
$$;
revoke execute on function public.anotar_cuenta_celular(text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.anotar_cuenta_celular(text, text, text, text, boolean) to service_role;

create or replace function public.buscar_cuenta_celular(p_sal text)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.json_build_object('sal', c.sal, 'contrato', c.contrato, 'codigo', c.codigo, 'tx', c.tx)
  from privado.cuentas_celular c where c.sal = p_sal;
$$;
revoke execute on function public.buscar_cuenta_celular(text) from public, anon, authenticated;
grant execute on function public.buscar_cuenta_celular(text) to service_role;

-- ---------------------------------------------------------------------------
-- A switch to hide a work or a stamp (24 Dec 2026).
-- Works are not filtered by words: a person reviews them. This is what that person uses. A hidden row leaves
-- every public read at once (the page, the lists, the collection, the counters), and comes back by turning the
-- switch off. Nothing is deleted and the network is not touched: withdrawing for good is still done on the contract.
-- Only the server can turn it: the browser cannot update the table.
--
--   To hide a work or a stamp, with everything people left under it:
--     select public.ocultar('<id>');
--   To show it again:
--     select public.ocultar('<id>', false);
--
-- The switch hides the row, not its files. The photo and the audio live in public storage under the id, so whoever
-- kept the address can still open them. To take them out as well, move `<id>/foto.*` and `<id>/audio.*` out of the
-- `obras` and `audios` buckets from the dashboard. A sample work also ships its small image with the web, in
-- app/public/muestra.
-- ---------------------------------------------------------------------------
begin;

alter table public.huellas add column if not exists oculta boolean not null default false;
comment on column public.huellas.oculta is
  'Hidden by a person after review (public.ocultar). A hidden row is not returned by any public read. Nothing is deleted, and its files stay in storage.';

-- Both public views run with the permissions of whoever asks, so this one rule covers them too.
alter policy huellas_leer_publicadas on public.huellas
  using (estado in ('publicada', 'retirada') and not oculta);

-- Nobody can reply to a hidden work or stamp.
alter policy huellas_insertar_pendientes on public.huellas
  with check (
    estado = 'pendiente'
    and tx_hash is null
    and not oculta
    and (padre is null or (privado.texto_permitido(nombre) and privado.texto_permitido(texto)))
    and privado.pendientes_de(autor, origen) < 5
    and privado.pendientes_del_origen(origen) < 40
    and (
      (padre is null and artista = autor and raiz is null)
      or exists (
        select 1
        from public.huellas as p
        where p.id = huellas.padre
          and p.estado = 'publicada'
          and not p.oculta
          and p.artista = huellas.artista
          and p.sala is not distinct from huellas.sala
      )
    )
  );

-- A draft saved before its parent was hidden is born hidden when it gets published.
create or replace function public.huellas_heredar_oculta()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.estado = 'publicada' and old.estado is distinct from 'publicada' and new.padre is not null
     and exists (select 1 from public.huellas as p where p.id = new.padre and p.oculta) then
    new.oculta := true;
  end if;
  return new;
end;
$$;
revoke execute on function public.huellas_heredar_oculta() from public, anon, authenticated;

drop trigger if exists huellas_heredar_oculta on public.huellas;
create trigger huellas_heredar_oculta
before update of estado on public.huellas
for each row execute function public.huellas_heredar_oculta();

-- The counter of a work counts the replies people can see: published and not hidden.
create or replace function public.huellas_actualizar_conteo_respuestas()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_antes boolean := false;
  v_ahora boolean := false;
begin
  if tg_op <> 'INSERT' then
    v_antes := old.raiz is not null and old.estado = 'publicada' and not old.oculta;
  end if;
  if tg_op <> 'DELETE' then
    v_ahora := new.raiz is not null and new.estado = 'publicada' and not new.oculta;
  end if;
  if v_antes and not v_ahora then
    update public.huellas set respuestas_publicadas = respuestas_publicadas - 1 where id = old.raiz and padre is null;
  elsif v_ahora and not v_antes then
    update public.huellas set respuestas_publicadas = respuestas_publicadas + 1 where id = new.raiz and padre is null;
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists huellas_contar_respuesta_actualizada on public.huellas;
create trigger huellas_contar_respuesta_actualizada
after update of estado, oculta on public.huellas
for each row execute function public.huellas_actualizar_conteo_respuestas();

-- Hides or shows a row with everything under it. Returns how many rows changed.
create or replace function public.ocultar(p_id text, p_oculta boolean default true)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cuantas integer;
begin
  with recursive rama as (
    select h.id from public.huellas as h where h.id = p_id
    union all
    select h.id from public.huellas as h join rama on h.padre = rama.id
  )
  update public.huellas as h set oculta = p_oculta
  where h.id in (select rama.id from rama) and h.oculta is distinct from p_oculta;
  get diagnostics v_cuantas = row_count;
  return v_cuantas;
end;
$$;
revoke execute on function public.ocultar(text, boolean) from public, anon, authenticated;
grant execute on function public.ocultar(text, boolean) to service_role;

commit;
