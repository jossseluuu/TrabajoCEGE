-- =====================================================================
-- CeutaPlay · Catálogo de pistas: precios (CeutaCoins) y horarios
--
-- GENERADO con: node herramientas/generar-catalogo.js
-- Ejecútalo en Supabase (SQL Editor) cada vez que cambien las tarifas o las
-- instalaciones de public/js/data.js, para que el servidor cobre lo mismo
-- que muestra la web. Necesita haber ejecutado antes plataforma.sql.
-- =====================================================================

-- Generado a partir de public/js/data.js (node herramientas/generar-catalogo.js)
insert into public.catalogo_pistas
    (instalacion_id, pista, instalacion, deporte, precio, apertura, cierre, reservable, subastable, automatica)
values
    (1, 'Pista 1', 'Pádel La Marina', 'Pádel', 40, '09:00', '22:00', true, true, true),
    (1, 'Pista 2', 'Pádel La Marina', 'Pádel', 40, '09:00', '22:00', true, true, true),
    (1, 'Pista 3', 'Pádel La Marina', 'Pádel', 40, '09:00', '22:00', true, true, true),
    (4, 'Doble 1', 'Pádel Jardines de la Hípica', 'Pádel', 40, '09:00', '22:00', true, true, true),
    (4, 'Doble 2', 'Pádel Jardines de la Hípica', 'Pádel', 40, '09:00', '22:00', true, true, true),
    (4, 'Individual', 'Pádel Jardines de la Hípica', 'Pádel', 40, '09:00', '22:00', true, true, true),
    (5, 'Pista de demostración', 'Pádel Loma Colmenar', 'Pádel', 40, '09:00', '22:00', true, true, true),
    (2, 'Campo José Benoliel', 'Campo Federativo José Benoliel', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (9, 'Pista de fútbol sala', 'Pista Polideportiva José Zurrón', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (10, 'Tuhami Al Lal', 'Campos de Fútbol del Príncipe', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (10, 'Aiman Aomar', 'Campos de Fútbol del Príncipe', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (11, 'Pista de fútbol sala', 'Pista Polígono Virgen de África', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (12, 'Campo José Martínez Pirri', 'Campo José Martínez Pirri', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (13, 'Campo Emilio Cózar', 'Campo Emilio Cózar', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (14, 'Pista polideportiva', 'Pista Deportiva Juan XXIII', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (15, 'Pista cubierta de fútbol sala', 'Polideportivo Santa Amelia', 'Fútbol', 80, '09:00', '22:00', true, false, false),
    (3, 'Pista 1', 'Tenis La Marina', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (3, 'Pista 2', 'Tenis La Marina', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (6, 'Pista 1', 'Club de Tenis y Pádel Loma Margarita', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (6, 'Pista 2', 'Club de Tenis y Pádel Loma Margarita', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (6, 'Pista 3', 'Club de Tenis y Pádel Loma Margarita', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (6, 'Pista 4', 'Club de Tenis y Pádel Loma Margarita', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (6, 'Pista 5', 'Club de Tenis y Pádel Loma Margarita', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (6, 'Pista 6', 'Club de Tenis y Pádel Loma Margarita', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (7, 'Pista 1', 'Club de Tenis Perla del Mediterráneo', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (7, 'Pista 2', 'Club de Tenis Perla del Mediterráneo', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (7, 'Pista 3', 'Club de Tenis Perla del Mediterráneo', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (8, 'Pista 1', 'Club de Tenis Ceuta', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (8, 'Pista 2', 'Club de Tenis Ceuta', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (8, 'Pista 3', 'Club de Tenis Ceuta', 'Tenis', 40, '09:00', '22:00', true, true, true),
    (16, 'Kayak 1', 'Kayak con Ceuta Kayak', 'Kayak', 12, '10:00', '19:00', true, false, false),
    (16, 'Kayak 2', 'Kayak con Ceuta Kayak', 'Kayak', 12, '10:00', '19:00', true, false, false),
    (16, 'Kayak 3', 'Kayak con Ceuta Kayak', 'Kayak', 12, '10:00', '19:00', true, false, false),
    (17, 'Tabla 1', 'Paddle surf con Ceuta Kayak', 'Paddle surf', 45, '10:00', '19:00', true, false, false),
    (17, 'Tabla 2', 'Paddle surf con Ceuta Kayak', 'Paddle surf', 45, '10:00', '19:00', true, false, false),
    (17, 'Tabla 3', 'Paddle surf con Ceuta Kayak', 'Paddle surf', 45, '10:00', '19:00', true, false, false),
    (18, 'Piragua 1', 'Piragüismo con Ceuta Kayak', 'Piragüismo', 15, '10:00', '19:00', true, false, false),
    (18, 'Piragua 2', 'Piragüismo con Ceuta Kayak', 'Piragüismo', 15, '10:00', '19:00', true, false, false),
    (19, 'Calle 1', 'Piscina Municipal Guillermo Molina', 'Natación', 5, '08:00', '21:00', true, false, false),
    (19, 'Calle 2', 'Piscina Municipal Guillermo Molina', 'Natación', 5, '08:00', '21:00', true, false, false),
    (19, 'Calle 3', 'Piscina Municipal Guillermo Molina', 'Natación', 5, '08:00', '21:00', true, false, false),
    (19, 'Calle 4', 'Piscina Municipal Guillermo Molina', 'Natación', 5, '08:00', '21:00', true, false, false)

on conflict (instalacion_id, pista) do update set
    instalacion = excluded.instalacion, deporte = excluded.deporte, precio = excluded.precio,
    apertura = excluded.apertura, cierre = excluded.cierre, reservable = excluded.reservable,
    subastable = excluded.subastable, automatica = excluded.automatica;
