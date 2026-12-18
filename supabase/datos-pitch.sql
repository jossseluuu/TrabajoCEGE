-- =====================================================================
-- CeutaPlay · Datos de demostración para el pitch
--
-- Rellena la base de datos con actividad creíble alrededor de HOY:
--   · Reservas de los últimos 7 días y de las 2 semanas siguientes en
--     todas las instalaciones (más en pádel y tenis por la tarde).
--   · Partidos abiertos con jugadores apuntados (Comunidad).
--   · Subastas de reventa variadas: instalaciones, precios, incrementos,
--     duraciones y número de pujas distintos; unas acaban en minutos y
--     otras dentro de días.
--   · Subastas automáticas de última hora con pujas, en huecos libres de
--     las próximas 12 horas.
--   · Subastas ya terminadas y adjudicadas (historial y monedero).
--   · Opiniones de la piscina del ICD.
--
-- CUÁNDO EJECUTARLO
--   Las fechas se calculan desde el momento en que se ejecuta y las subastas
--   más cortas cierran a los 40-75 minutos. Para el pitch (21-12-2026, 15:30)
--   ejecútalo entre las 15:00 y las 15:10 de ese día: así habrá subastas que
--   cierran en minutos y subastas de última hora vivas durante la demo.
--   Se puede repetir cuantas veces haga falta (por ejemplo, para ensayar los
--   días antes): primero borra lo que creó la vez anterior.
--
-- REQUISITOS
--   schema.sql, admin.sql, plataforma.sql, catalogo.sql y seed.sql (usa sus
--   usuarios de ejemplo). No toca la cuenta de administrador ni datos reales.
--
-- Úsalo solo en el proyecto de demostración.
-- =====================================================================

-- Registro de lo que crea este script, para poder borrarlo y regenerarlo.
-- Sin políticas: nadie lo ve desde la web.
create table if not exists public.datos_pitch (
    tabla  text not null,
    id     text not null
);
alter table public.datos_pitch enable row level security;
revoke all on public.datos_pitch from anon, authenticated;

do $$
declare
    v_hoy       date := public.ahora_ceuta()::date;
    v_jug       uuid[];
    v_n         integer;
    c           record;
    s           record;
    d           integer;
    h           integer;
    v_dur       integer;
    v_prob      numeric;
    v_finde     boolean;
    v_usuario   uuid;
    v_otro      uuid;
    v_res       uuid;
    v_sub       uuid;
    v_importe   numeric;
    v_publica   boolean;
    v_puja      integer;
    v_npujas    integer;
    v_hora      text;
    v_inicio    timestamptz;
    v_reservas  integer := 0;
    v_subastas  integer := 0;
    v_pujas     integer := 0;
    k           integer;
begin
    -- ---------- 0. Borrar lo creado la vez anterior ----------
    delete from public.subastas where id::text in (select id from public.datos_pitch where tabla = 'subastas');
    -- (y las que alguien haya creado durante la demo sobre esas reservas)
    delete from public.subastas where reserva_id::text in (select id from public.datos_pitch where tabla = 'reservas');
    delete from public.movimientos where id::text in (select id from public.datos_pitch where tabla = 'movimientos');
    delete from public.reservas where id::text in (select id from public.datos_pitch where tabla = 'reservas');
    delete from public.opiniones o using public.datos_pitch p
        where p.tabla = 'opiniones' and p.id = o.instalacion_id || '|' || o.usuario_id;
    delete from public.datos_pitch;

    -- ---------- 1. Jugadores de ejemplo (de seed.sql) ----------
    select array_agg(u.id order by u.email) into v_jug
    from auth.users u
    where u.email in ('ana@ceutaplay.es', 'luis@ceutaplay.es', 'marta@ceutaplay.es', 'karim@ceutaplay.es',
                      'lucia@ceutaplay.es', 'youssef@ceutaplay.es', 'paula@ceutaplay.es', 'hamza@ceutaplay.es',
                      'sara@ceutaplay.es', 'ivan@ceutaplay.es', 'nora@ceutaplay.es');
    v_n := coalesce(array_length(v_jug, 1), 0);
    if v_n < 6 then
        raise exception 'Faltan los usuarios de ejemplo: ejecuta antes supabase/seed.sql.';
    end if;

    perform setseed(0.2112);   -- mismo reparto en cada ejecución

    -- ---------- 2. Reservas: 7 días atrás y 14 por delante ----------
    -- Ocupación moderada a propósito: Supabase devuelve como mucho 1.000
    -- filas por consulta y la agenda necesita verlas todas.
    for d in -7..14 loop
        v_finde := extract(isodow from v_hoy + d) >= 6;
        for c in select * from public.catalogo_pistas where reservable order by instalacion_id, pista loop
            h := public.minutos(c.apertura);
            while h + 60 <= public.minutos(c.cierre) loop
                v_prob := case
                    when c.deporte in ('Pádel', 'Tenis') then case when v_finde or h >= 17 * 60 then 0.15 else 0.03 end
                    when c.deporte = 'Fútbol' then case when h >= 17 * 60 then 0.15 when v_finde then 0.08 else 0.02 end
                    when c.deporte = 'Natación' then case when h < 10 * 60 or h >= 18 * 60 then 0.12 else 0.04 end
                    else case when v_finde then 0.10 else 0.04 end   -- kayak, paddle surf, piragüismo
                end;
                if d < 0 then v_prob := v_prob * 0.4; end if;
                -- Hoy y mañana quedan más huecos libres en pádel y tenis por la
                -- tarde: son los que salen a subasta de última hora en el pitch
                if d between 0 and 1 and c.automatica and h >= 15 * 60 then v_prob := v_prob * 0.4; end if;

                v_dur := case
                    when c.deporte in ('Pádel', 'Tenis') then (array[60, 90, 90, 120])[1 + floor(random() * 4)::integer]
                    when c.deporte = 'Fútbol' then (array[60, 60, 90, 120])[1 + floor(random() * 4)::integer]
                    when c.deporte = 'Natación' then (array[30, 60, 60])[1 + floor(random() * 3)::integer]
                    else (array[60, 60, 120])[1 + floor(random() * 3)::integer]
                end;

                if random() < v_prob and h + v_dur <= public.minutos(c.cierre) then
                    v_usuario := v_jug[1 + floor(random() * v_n)::integer];
                    v_hora := public.hora_texto(h);
                    v_importe := public.precio_turno(c.precio, v_hoy + d, v_hora, v_dur);
                    v_publica := d >= 0 and c.deporte in ('Pádel', 'Tenis', 'Fútbol') and random() < 0.18;
                    begin
                        insert into public.reservas (usuario_id, instalacion_id, pista, fecha, hora, duracion_min,
                                                     importe, publica, mostrar_nombre, plazas, nota)
                        values (v_usuario, c.instalacion_id, c.pista, v_hoy + d, v_hora, v_dur, v_importe,
                                v_publica, v_publica,
                                case c.deporte when 'Fútbol' then 10 when 'Tenis' then 2 else 4 end,
                                case when v_publica then (array['Nivel medio, buen rollo.', 'Buscamos gente para completar.',
                                    'Partido amistoso, se reparte el precio.', 'Nivel iniciación, ¡anímate!'])[1 + floor(random() * 4)::integer]
                                     else '' end)
                        returning id into v_res;
                        insert into public.movimientos (usuario_id, importe, tipo, concepto, referencia)
                        values (v_usuario, -v_importe, 'reserva', c.instalacion || ' · ' || c.pista, v_res);
                        v_reservas := v_reservas + 1;
                        if v_publica then
                            for k in 1..(1 + floor(random() * 2)::integer) loop
                                v_otro := v_jug[1 + floor(random() * v_n)::integer];
                                continue when v_otro = v_usuario;
                                insert into public.participantes (reserva_id, usuario_id, estado, mensaje)
                                values (v_res, v_otro, (array['aceptado', 'aceptado', 'pendiente'])[1 + floor(random() * 3)::integer],
                                        '¡Me apunto!')
                                on conflict do nothing;
                            end loop;
                        end if;
                    exception when others then
                        null;   -- turno ya ocupado por otra reserva: se salta
                    end;
                    h := h + v_dur;
                else
                    h := h + 60;
                end if;
            end loop;
        end loop;
    end loop;

    -- ---------- 3. Subastas de reventa variadas ----------
    -- (instalación, días hasta el partido, hora, duración, precio de salida,
    --  incremento, minutos hasta el cierre, pujas, descripción)
    for s in select * from (values
        (1,  1, '19:00',  90, 30, 2,   75, 5, 'No puedo ir: me ha surgido trabajo. Incluye pelotas nuevas.'),
        (4,  1, '20:00',  60, 18, 1,  180, 3, 'Pista doble de la Hípica. Lesión de última hora.'),
        (6,  2, '18:00', 120, 50, 5,  600, 2, 'Dos horas de tenis en Loma Margarita. Viaje imprevisto.'),
        (3,  2, '10:00',  60, 15, 1, 1440, 0, 'Tenis junto al mar a primera hora. ¡Puja sin miedo!'),
        (7,  3, '17:30',  90, 35, 2, 2000, 4, 'Perla del Mediterráneo, pista central.'),
        (1,  4, '21:00',  60, 20, 1, 3000, 1, 'Pádel nocturno en La Marina.'),
        (5,  5, '18:30',  90, 25, 1, 4000, 0, 'Loma Colmenar. Se busca relevo.'),
        (8,  6, '19:00', 120, 60, 5, 5500, 6, 'Club de Tenis Ceuta, dos horas de tarde.'),
        (4,  7, '11:00',  60, 12, 1, 7000, 2, 'Mañana de domingo en la Hípica a precio de saldo.'),
        (6,  0, '21:00',  60, 22, 2,   40, 4, 'Esta noche: la subasta cierra en minutos.')
    ) as t(inst, dias, hora, dur, salida, incr, cierre, npujas, descripcion) loop
        select cp.* into c from public.catalogo_pistas cp
            where cp.instalacion_id = s.inst and cp.subastable
              and not exists (select 1 from public.reservas r
                              where r.instalacion_id = s.inst and r.pista = cp.pista and r.fecha = v_hoy + s.dias
                                and public.minutos(r.hora) < public.minutos(s.hora) + s.dur
                                and public.minutos(s.hora) < public.minutos(r.hora) + r.duracion_min)
            order by cp.pista desc limit 1;
        continue when not found;
        v_inicio := public.inicio_turno(v_hoy + s.dias, s.hora);
        continue when v_inicio - interval '30 minutes' <= now();
        v_usuario := v_jug[1 + floor(random() * v_n)::integer];
        v_importe := public.precio_turno(c.precio, v_hoy + s.dias, s.hora, s.dur);
        begin
            insert into public.reservas (usuario_id, instalacion_id, pista, fecha, hora, duracion_min, importe)
            values (v_usuario, c.instalacion_id, c.pista, v_hoy + s.dias, s.hora, s.dur, v_importe)
            returning id into v_res;
            insert into public.movimientos (usuario_id, importe, tipo, concepto, referencia)
            values (v_usuario, -v_importe, 'reserva', c.instalacion || ' · ' || c.pista, v_res);
            insert into public.subastas (instalacion_id, titulo, deporte, fecha, hora, descripcion, precio_salida,
                                         incremento, fin, vendedor_id, tipo, pista, reserva_id, comision_pct, ipsi_pct)
            values (c.instalacion_id, c.instalacion, c.deporte, v_hoy + s.dias, s.hora, s.descripcion, s.salida, s.incr,
                    least(now() + make_interval(mins => s.cierre), v_inicio - interval '15 minutes'),
                    v_usuario, 'reventa', c.pista, v_res, 15, 4)
            returning id into v_sub;
            v_subastas := v_subastas + 1;
            v_puja := s.salida;
            for k in 1..s.npujas loop
                v_otro := v_jug[1 + ((array_position(v_jug, v_usuario) + k - 1) % v_n)];
                insert into public.pujas (subasta_id, usuario_id, cantidad, fecha)
                values (v_sub, v_otro, v_puja, now() - make_interval(mins => (s.npujas - k + 1) * 7));
                v_puja := v_puja + s.incr * (1 + floor(random() * 2)::integer);
                v_pujas := v_pujas + 1;
            end loop;
        exception when others then
            raise notice 'Reventa omitida (%): %', s.descripcion, sqlerrm;
        end;
    end loop;

    -- ---------- 4. Subastas automáticas de última hora con pujas ----------
    -- Huecos libres de pádel y tenis que empiezan dentro de las próximas
    -- 12 horas (y al menos 30 min después de ahora). Se crean como lo haría
    -- pujar_hueco(): mitad de precio y cierre 15 min antes del partido.
    k := 0;
    for c in select cp.*, x.hora_ini
             from public.catalogo_pistas cp
             cross join lateral (
                 select public.hora_texto(m::integer) as hora_ini
                 from generate_series(public.minutos(cp.apertura), public.minutos(cp.cierre) - 60, 60) as m
             ) x
             where cp.automatica
             order by random() loop
        exit when k >= 9;
        v_inicio := public.inicio_turno(v_hoy, c.hora_ini);
        continue when v_inicio < now() + interval '30 minutes' or v_inicio > now() + interval '12 hours';
        continue when exists (select 1 from public.reservas r
                              where r.instalacion_id = c.instalacion_id and r.pista = c.pista and r.fecha = v_hoy
                                and public.minutos(r.hora) < public.minutos(c.hora_ini) + 60
                                and public.minutos(c.hora_ini) < public.minutos(r.hora) + r.duracion_min);
        continue when exists (select 1 from public.subastas x
                              where x.tipo = 'automatica' and not x.cancelada and x.instalacion_id = c.instalacion_id
                                and x.fecha = v_hoy and x.hora = c.hora_ini);
        begin
            insert into public.subastas (instalacion_id, titulo, deporte, fecha, hora, descripcion, precio_salida,
                                         incremento, fin, vendedor_id, tipo, pista, comision_pct, ipsi_pct)
            values (c.instalacion_id, c.instalacion, c.deporte, v_hoy, c.hora_ini,
                    'Subasta automática de última hora: pista libre a mitad de precio.',
                    greatest(1, ceil(public.precio_turno(c.precio, v_hoy, c.hora_ini, 60) / 2.0)::integer), 1,
                    v_inicio - interval '15 minutes', null, 'automatica', c.pista, 15, 4)
            returning id, precio_salida into v_sub, v_puja;
            v_subastas := v_subastas + 1;
            v_npujas := 1 + floor(random() * 5)::integer;
            for d in 1..v_npujas loop
                insert into public.pujas (subasta_id, usuario_id, cantidad, fecha)
                values (v_sub, v_jug[1 + floor(random() * v_n)::integer], v_puja,
                        now() - make_interval(mins => (v_npujas - d + 1) * 4));
                v_puja := v_puja + 1 + floor(random() * 3)::integer;
                v_pujas := v_pujas + 1;
            end loop;
            k := k + 1;
        exception when others then
            null;
        end;
    end loop;

    -- ---------- 5. Subastas ya terminadas (historial) ----------
    -- Reventas que cerraron hace unas horas, para partidos de los próximos días
    for s in select * from (values
        (1, 2, '20:00', 90, 25, 2, 3, 'Vendida: el partido es pasado mañana.'),
        (6, 3, '18:00', 60, 20, 1, 4, 'Vendida en la última puja.'),
        (7, 4, '19:30', 60, 18, 1, 0, 'Sin pujas: la reserva sigue siendo del vendedor.')
    ) as t(inst, dias, hora, dur, salida, incr, npujas, descripcion) loop
        select cp.* into c from public.catalogo_pistas cp
            where cp.instalacion_id = s.inst and cp.subastable
              and not exists (select 1 from public.reservas r
                              where r.instalacion_id = s.inst and r.pista = cp.pista and r.fecha = v_hoy + s.dias
                                and public.minutos(r.hora) < public.minutos(s.hora) + s.dur
                                and public.minutos(s.hora) < public.minutos(r.hora) + r.duracion_min)
            order by cp.pista limit 1;
        continue when not found;
        v_usuario := v_jug[1 + floor(random() * v_n)::integer];
        v_importe := public.precio_turno(c.precio, v_hoy + s.dias, s.hora, s.dur);
        begin
            insert into public.reservas (usuario_id, instalacion_id, pista, fecha, hora, duracion_min, importe)
            values (v_usuario, c.instalacion_id, c.pista, v_hoy + s.dias, s.hora, s.dur, v_importe)
            returning id into v_res;
            insert into public.movimientos (usuario_id, importe, tipo, concepto, referencia)
            values (v_usuario, -v_importe, 'reserva', c.instalacion || ' · ' || c.pista, v_res);
            insert into public.subastas (instalacion_id, titulo, deporte, fecha, hora, descripcion, precio_salida,
                                         incremento, fin, vendedor_id, tipo, pista, reserva_id, comision_pct, ipsi_pct, creada)
            values (c.instalacion_id, c.instalacion, c.deporte, v_hoy + s.dias, s.hora, s.descripcion, s.salida, s.incr,
                    now() - interval '3 hours', v_usuario, 'reventa', c.pista, v_res, 15, 4, now() - interval '1 day')
            returning id into v_sub;
            v_subastas := v_subastas + 1;
            v_puja := s.salida;
            for k in 1..s.npujas loop
                v_otro := v_jug[1 + ((array_position(v_jug, v_usuario) + k) % v_n)];
                insert into public.pujas (subasta_id, usuario_id, cantidad, fecha)
                values (v_sub, v_otro, v_puja, now() - interval '3 hours' - make_interval(mins => (s.npujas - k + 1) * 20));
                v_puja := v_puja + s.incr * 2;
                v_pujas := v_pujas + 1;
            end loop;
        exception when others then
            raise notice 'Subasta terminada omitida: %', sqlerrm;
        end;
    end loop;

    -- ---------- 6. Opiniones de la piscina del ICD ----------
    insert into public.opiniones (instalacion_id, usuario_id, puntuacion, comentario)
    values (19, v_jug[1], 5, 'Calles amplias y agua a buena temperatura. Reservar la calle por CeutaPlay es comodísimo.'),
           (19, v_jug[3], 4, 'A primera hora hay muy poca gente. Muy recomendable.'),
           (19, v_jug[5], 4, 'Buena piscina; los vestuarios podrían mejorar.')
    on conflict do nothing;
    insert into public.datos_pitch (tabla, id)
    select 'opiniones', o.instalacion_id || '|' || o.usuario_id from public.opiniones o
    where o.instalacion_id = 19 and o.usuario_id in (v_jug[1], v_jug[3], v_jug[5]);

    -- ---------- 7. Registrar lo creado ----------
    -- Todo lo insertado en esta ejecución lleva la misma hora: now()
    insert into public.datos_pitch (tabla, id)
    select 'subastas', id::text from public.subastas
    where creada in (now(), now() - interval '1 day');

    -- Adjudica las subastas ya terminadas (cobros, ventas y reservas)
    perform public.cerrar_subastas();

    insert into public.datos_pitch (tabla, id)
    select 'reservas', id::text from public.reservas where creada = now();
    insert into public.datos_pitch (tabla, id)
    select 'movimientos', id::text from public.movimientos where creado = now();

    raise notice 'Datos del pitch: % reservas, % subastas, % pujas.', v_reservas, v_subastas, v_pujas;
end;
$$;
