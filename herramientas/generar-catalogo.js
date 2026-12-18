// Genera el catálogo de pistas del servidor (precios y horarios) a partir de
// public/js/data.js y lo escribe en dos sitios:
//   · supabase/plataforma.sql   (bloque "Generado a partir de public/js/data.js")
//   · supabase/catalogo.sql     (solo el catálogo, para ejecutarlo suelto en Supabase)
//
//   node herramientas/generar-catalogo.js
//
// Vuelve a ejecutarlo cuando cambies instalaciones, pistas, tarifas u horarios.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.join(__dirname, "..");
const ctx = { Intl, Math, Date, console };
vm.createContext(ctx);
const fuente = fs.readFileSync(path.join(raiz, "public", "js", "data.js"), "utf8")
    .replace(/^const (\w+) =/gm, "var $1 =");
vm.runInContext(fuente, ctx);
const { INSTALACIONES, SUBASTA_AUTOMATICA, horarioDe, aHora, esReservable } = ctx;

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const filas = [];
for (const i of INSTALACIONES) {
    if (!i.pistas || !i.pistas.length) continue;
    const { apertura, cierre } = horarioDe(i);
    const subastable = i.subastable !== false;
    const automatica = i.subastaAutomatica !== undefined
        ? Boolean(i.subastaAutomatica)
        : subastable && SUBASTA_AUTOMATICA.deportes.includes(i.deporte);
    for (const pista of i.pistas) {
        filas.push(`    (${i.id}, ${q(pista)}, ${q(i.nombre)}, ${q(i.deporte)}, ${i.precioPrueba}, ` +
            `${q(aHora(apertura))}, ${q(aHora(cierre))}, ${esReservable(i)}, ${subastable}, ${automatica})`);
    }
}

const insert = `-- Generado a partir de public/js/data.js (node herramientas/generar-catalogo.js)
insert into public.catalogo_pistas
    (instalacion_id, pista, instalacion, deporte, precio, apertura, cierre, reservable, subastable, automatica)
values
${filas.join(",\n")}

on conflict (instalacion_id, pista) do update set
    instalacion = excluded.instalacion, deporte = excluded.deporte, precio = excluded.precio,
    apertura = excluded.apertura, cierre = excluded.cierre, reservable = excluded.reservable,
    subastable = excluded.subastable, automatica = excluded.automatica;`;

const plataforma = path.join(raiz, "supabase", "plataforma.sql");
const sql = fs.readFileSync(plataforma, "utf8");
const patron = /-- Generado a partir de public\/js\/data\.js[^\n]*\ninsert into public\.catalogo_pistas[\s\S]*?subastable = excluded\.subastable, automatica = excluded\.automatica;/;
if (!patron.test(sql)) throw new Error("No encuentro el catálogo en supabase/plataforma.sql");
fs.writeFileSync(plataforma, sql.replace(patron, insert));

fs.writeFileSync(path.join(raiz, "supabase", "catalogo.sql"), `-- =====================================================================
-- CeutaPlay · Catálogo de pistas: precios (CeutaCoins) y horarios
--
-- GENERADO con: node herramientas/generar-catalogo.js
-- Ejecútalo en Supabase (SQL Editor) cada vez que cambien las tarifas o las
-- instalaciones de public/js/data.js, para que el servidor cobre lo mismo
-- que muestra la web. Necesita haber ejecutado antes plataforma.sql.
-- =====================================================================

${insert}
`);
console.log(`Catálogo generado: ${filas.length} pistas.`);
