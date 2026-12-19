// Página plan-financiero.html (solo administradores): pinta la plantilla financiera (js/finanzas.js,
// generado desde el .xls) y las tarifas de js/data.js.
//
// Gráficos en SVG hechos a mano, sin librerías. Colores por variables CSS
// (--graf-1, --graf-2, --graf-gris…), así el modo oscuro funciona solo.
// Cada gráfico lleva etiquetas directas y una tabla con los mismos datos.

(() => {
    const F = typeof FINANZAS !== "undefined" ? FINANZAS : null;
    const $ = (id) => document.getElementById(id);
    const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const fmt = (n, dec = 0) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" }).format(n);
    const eur = (n, dec = 0) => `${fmt(n, dec)} €`;
    const miles = (n) => `${fmt(n / 1000, 1)}k`;
    const pct = (n, dec = 1) => `${fmt(n, dec)} %`;

    // ---------- piezas comunes ----------

    function kpi(valor, texto, detalle = "", clase = "") {
        return `<div class="fin-kpi ${clase}">
            <strong>${valor}</strong><span>${texto}</span>${detalle ? `<small>${detalle}</small>` : ""}</div>`;
    }

    function tabla(cabeceras, filas, { numericas = [], totales = [] } = {}) {
        const th = cabeceras.map((c, i) => `<th scope="col"${numericas.includes(i) ? ' class="num"' : ""}>${c}</th>`).join("");
        const tr = filas.map((f, k) => `<tr${totales.includes(k) ? ' class="fin-total"' : ""}>${f.map((c, i) =>
            i === 0 ? `<th scope="row">${c}</th>` : `<td${numericas.includes(i) ? ' class="num"' : ""}>${c}</td>`).join("")}</tr>`).join("");
        return `<table class="fin-tabla"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
    }

    // Tabla con los datos de un gráfico (para quien no distingue el color o usa lector)
    const verTabla = (html) => `<details class="fin-tabla-detalle"><summary>Ver los datos en tabla</summary><div class="fin-tabla-wrap">${html}</div></details>`;

    const leyenda = (series) => `<ul class="fin-leyenda">${series.map((s) =>
        `<li><span class="fin-muestra" style="background:var(${s.color})"></span>${s.nombre}</li>`).join("")}</ul>`;

    // ---------- tooltip ----------

    const tip = $("fin-tooltip");
    function mostrarTip(el, x, y) {
        tip.innerHTML = el.dataset.tip;
        tip.hidden = false;
        const r = tip.getBoundingClientRect();
        tip.style.left = `${Math.min(window.innerWidth - r.width - 8, Math.max(8, x - r.width / 2))}px`;
        tip.style.top = `${Math.max(8, y - r.height - 14)}px`;
    }
    document.addEventListener("pointermove", (e) => {
        const el = e.target.closest && e.target.closest("[data-tip]");
        if (el && !el.classList.contains("fin-pm-capa")) mostrarTip(el, e.clientX, e.clientY);
        else if (!el) tip.hidden = true;
    });
    document.addEventListener("focusin", (e) => {
        const el = e.target.closest && e.target.closest("[data-tip]");
        if (!el) return;
        const r = el.getBoundingClientRect();
        mostrarTip(el, r.left + r.width / 2, r.top);
    });
    document.addEventListener("focusout", () => { tip.hidden = true; });

    // ---------- gráficos ----------

    // Barra con las esquinas de arriba redondeadas (4 px), apoyada en la base
    function barraArriba(x, base, w, h) {
        const r = Math.min(4, w / 2, h);
        return `M${x},${base} V${base - h + r} Q${x},${base - h} ${x + r},${base - h} H${x + w - r} Q${x + w},${base - h} ${x + w},${base - h + r} V${base} Z`;
    }
    // Barra horizontal; solo el último tramo lleva el extremo redondeado
    function barraDerecha(x, y, w, h, redondo = true) {
        const r = redondo ? Math.min(4, h / 2, w) : 0;
        return `M${x},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x} Z`;
    }

    // Barras verticales agrupadas: categorías × series, un solo eje en euros
    function barrasAgrupadas(cont, categorias, series) {
        const W = 720, H = 300, m = { t: 28, r: 12, b: 34, l: 12 };
        const max = Math.max(...series.flatMap((s) => s.valores)) * 1.08;
        const grupo = (W - m.l - m.r) / categorias.length;
        const ancho = Math.min(56, (grupo * 0.7) / series.length);
        const y = (v) => m.t + (H - m.t - m.b) * (1 - v / max);
        let svg = "";
        for (let g = 0; g <= 4; g++) {
            const yy = m.t + ((H - m.t - m.b) * g) / 4;
            svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}" class="fin-rejilla"/>`;
        }
        categorias.forEach((cat, i) => {
            const x0 = m.l + grupo * i + (grupo - ancho * series.length - 2 * (series.length - 1)) / 2;
            series.forEach((s, k) => {
                const v = s.valores[i];
                const x = x0 + k * (ancho + 2);
                const alto = Math.max(1, H - m.b - y(v));
                svg += `<path d="${barraArriba(x, H - m.b, ancho, alto)}" style="fill:var(${s.color})"
                    tabindex="0" data-tip="<b>${cat}</b><br>${s.nombre}: ${eur(v)}"/>`;
                svg += `<text x="${x + ancho / 2}" y="${y(v) - 7}" text-anchor="middle" class="fin-etiqueta">${miles(v)}</text>`;
            });
            svg += `<text x="${m.l + grupo * i + grupo / 2}" y="${H - 10}" text-anchor="middle" class="fin-eje">${cat}</text>`;
        });
        svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" class="fin-base"/>`;
        cont.innerHTML = `${leyenda(series)}<svg viewBox="0 0 ${W} ${H}" class="fin-svg" role="img"
            aria-label="${series.map((s) => s.nombre).join(" y ")} por año">${svg}</svg>`;
    }

    // Barras horizontales, apiladas si hay varias series
    function barrasHorizontales(cont, filas, series, { etiqueta } = {}) {
        const W = 720, fila = 30, m = { t: 6, r: 160, b: 6, l: 220 };
        const H = m.t + m.b + fila * filas.length;
        const max = Math.max(...filas.map((f) => series.reduce((a, s) => a + f[s.campo], 0)));
        const x = (v) => ((W - m.l - m.r) * v) / max;
        let svg = "";
        filas.forEach((f, i) => {
            const yy = m.t + i * fila + 6;
            const alto = fila - 12;
            let acumulado = 0;
            const visibles = series.filter((s) => f[s.campo] > 0);
            visibles.forEach((s, k) => {
                const v = f[s.campo];
                const ultimo = k === visibles.length - 1;
                const ancho = Math.max(1, x(v) - (ultimo ? 0 : 2));   // 2 px de separación entre tramos
                svg += `<path d="${barraDerecha(m.l + x(acumulado), yy, ancho, alto, ultimo)}"
                    style="fill:var(${s.color})" tabindex="0"
                    data-tip="<b>${esc(f.nombre)}</b><br>${series.length > 1 ? `${s.nombre}: ` : ""}${eur(v)}"/>`;
                acumulado += v;
            });
            svg += `<text x="${m.l - 10}" y="${yy + alto / 2 + 4}" text-anchor="end" class="fin-eje">${esc(f.nombre)}</text>`;
            svg += `<text x="${m.l + x(acumulado) + 8}" y="${yy + alto / 2 + 4}" class="fin-etiqueta">${etiqueta ? etiqueta(f) : eur(acumulado)}</text>`;
        });
        cont.innerHTML = `${series.length > 1 ? leyenda(series) : ""}<svg viewBox="0 0 ${W} ${H}" class="fin-svg" role="img"
            aria-label="Gráfico de barras horizontales">${svg}</svg>`;
    }

    // ---------- secciones ----------

    const resultadoNeto = () => F.pyg.find((p) => p.concepto === "Resultado neto").valores;

    function resumen() {
        const fin = F.financiacion;
        const pm = F.puntoMuerto;
        const neto = resultadoNeto();
        $("fin-kpis").innerHTML = [
            kpi(eur(fin.totalInversion), "Inversión inicial", "MVP 20.000 € + equipos", "fin-kpi--destacado"),
            kpi(eur(fin.capital), "Capital propio", `${fin.socios.length} socios × ${eur(fin.socios[0])}`),
            kpi(eur(fin.prestamo), "Préstamo bancario", `${F.prestamo.anios} años al ${pct(F.prestamo.interes, 0)}`),
            kpi(eur(F.totalIngresos), "Volumen de reservas 2027", `${fmt(F.totalUnidades)} reservas`),
            kpi(eur(neto[0]), "Resultado neto 2027", `${eur(neto[3])} en 2030`, "fin-kpi--destacado"),
            kpi(fmt(Math.round(pm.unidades)), "Reservas/año: punto muerto", `${pct(pm.porcentaje)} del volumen previsto`),
            kpi(eur(F.precioMedio, 2), "Precio medio por reserva", "Media ponderada de las tarifas"),
            kpi(eur(F.van.van), `VAN al ${pct(F.van.tasa, 0)}`, "Según el plan financiero", "fin-kpi--destacado"),
            kpi(pct(F.van.tir), "TIR", "Según el plan financiero", "fin-kpi--destacado"),
        ].join("");
    }

    function tarifas() {
        if (typeof TARIFAS_CC === "undefined" || typeof INSTALACIONES === "undefined") return;
        const icono = (dep) => (DEPORTES.find((d) => d.nombre === dep) || {}).icono || "🏅";
        const reservables = INSTALACIONES.filter((i) => i.pistas && i.pistas.length);
        $("fin-tarifas").innerHTML = Object.entries(TARIFAS_CC).map(([dep, precio]) => {
            const n = reservables.filter((i) => i.deporte === dep).length;
            return `<div class="fin-tarifa">
                <span class="fin-tarifa-icono" aria-hidden="true">${icono(dep)}</span>
                <strong>${fmt(precio)} CC</strong>
                <span>${dep}</span>
                <small>${n} ${n === 1 ? "instalación" : "instalaciones"} · valle ${fmt(precio * TURNOS.factorValle, 0)} CC</small>
            </div>`;
        }).join("");
        const filas = reservables
            .slice()
            .sort((a, b) => a.deporte.localeCompare(b.deporte, "es") || a.nombre.localeCompare(b.nombre, "es"))
            .map((i) => {
                const automatica = i.subastable !== false && SUBASTA_AUTOMATICA.deportes.includes(i.deporte);
                return [esc(i.nombre), `${icono(i.deporte)} ${i.deporte}`, i.gestion === "icd" ? "ICD (municipal)" : "Club / empresa",
                    `${fmt(i.precioPrueba)} CC`, `${fmt(i.precioPrueba * TURNOS.factorValle, 0)} CC`,
                    automatica ? `Sí, desde ${fmt(Math.ceil(i.precioPrueba / 2))} CC` : "No"];
            });
        $("fin-instalaciones").innerHTML = tabla(
            ["Instalación", "Deporte", "Gestión", "Hora punta", "Hora valle", "Subasta de última hora"], filas, { numericas: [3, 4] });
    }

    function volumen() {
        const ventas = F.pyg.find((p) => p.concepto.startsWith("Ventas")).valores;
        const neto = resultadoNeto();
        const anios = F.anios.map(String);
        barrasAgrupadas($("graf-volumen"), anios, [
            { nombre: "Volumen de reservas", color: "--graf-1", valores: ventas },
            { nombre: "Resultado neto", color: "--graf-2", valores: neto },
        ]);
        $("graf-volumen").insertAdjacentHTML("beforeend", verTabla(tabla(["Año", "Volumen de reservas", "Resultado neto", "Margen neto"],
            anios.map((a, i) => [a, eur(ventas[i]), eur(neto[i]), pct((neto[i] / ventas[i]) * 100)]), { numericas: [1, 2, 3] })));

        const lineas = F.ingresos.map((l) => ({ ...l, nombre: l.linea.replace(/^Reservas /, "").replace(/^futbol/i, "fútbol").replace(/^./, (c) => c.toUpperCase()) }))
            .sort((a, b) => b.total - a.total);
        barrasHorizontales($("graf-lineas"), lineas, [{ nombre: "Volumen", campo: "total", color: "--graf-1" }],
            { etiqueta: (f) => `${eur(f.total)} · ${pct((f.total / F.totalIngresos) * 100)}` });
        $("graf-lineas").insertAdjacentHTML("beforeend", verTabla(tabla(["Línea", "Reservas/año", "Precio", "Volumen", "% del total"],
            lineas.map((l) => [esc(l.nombre), fmt(l.unidades), eur(l.precio), eur(l.total), pct((l.total / F.totalIngresos) * 100)]),
            { numericas: [1, 2, 3, 4] })));
    }

    function gastos() {
        const t = F.totales;
        const pf = (t.fijos / t.gastos) * 100;
        $("gastos-reparto").innerHTML = `
            <p class="fin-total-gastos"><strong>${eur(t.gastos)}</strong> de gastos totales</p>
            <div class="fin-reparto" role="img" aria-label="Fijos ${pct(pf)}, variables ${pct(100 - pf)}">
                <span style="flex:${t.fijos}" class="fin-reparto-fijo" tabindex="0" data-tip="Costes fijos: ${eur(t.fijos)}">Fijos ${pct(pf, 0)} · ${eur(t.fijos)}</span>
                <span style="flex:${t.variables}" class="fin-reparto-variable" tabindex="0" data-tip="Costes variables: ${eur(t.variables)}">Variables ${pct(100 - pf, 0)}</span>
            </div>`;
        const filas = F.gastos.map((g) => ({ ...g, nombre: g.concepto })).sort((a, b) => b.total - a.total);
        barrasHorizontales($("graf-gastos"), filas, [
            { nombre: "Parte fija", campo: "fijo", color: "--graf-1" },
            { nombre: "Parte variable", campo: "variable", color: "--graf-2" },
        ], { etiqueta: (f) => `${eur(f.total)} · ${pct((f.total / t.gastos) * 100)}` });
        $("graf-gastos").insertAdjacentHTML("beforeend", verTabla(tabla(["Gasto", "Periodicidad", "Total anual", "Fijo", "Variable"],
            filas.map((g) => [esc(g.concepto), esc(g.periodicidad), eur(g.total), eur(g.fijo), eur(g.variable)])
                .concat([["Total", "", eur(t.gastos), eur(t.fijos), eur(t.variables)]]),
            { numericas: [2, 3, 4], totales: [filas.length] })));
    }

    function puntoMuerto() {
        const pm = F.puntoMuerto;
        $("pm-texto").innerHTML = `Con unos costes fijos de <strong>${eur(pm.costesFijos)}</strong>, un coste variable de
            <strong>${eur(pm.costeVariableUnitario, 2)}</strong> y un precio medio de <strong>${eur(pm.precio, 2)}</strong> por reserva,
            CeutaPlay cubre gastos a partir de <strong>${fmt(Math.round(pm.unidades))} reservas al año</strong>
            (${eur(pm.ingresos)} de volumen): el <strong>${pct(pm.porcentaje)}</strong> de lo previsto para 2027.`;

        const W = 720, H = 320, m = { t: 20, r: 120, b: 40, l: 64 };
        const filas = pm.tabla;
        const maxX = filas[filas.length - 1].unidades;
        const maxY = Math.max(...filas.map((f) => Math.max(f.ingresos, f.costesTotales))) * 1.05;
        const x = (u) => m.l + ((W - m.l - m.r) * u) / maxX;
        const y = (v) => m.t + (H - m.t - m.b) * (1 - v / maxY);
        const linea = (campo) => filas.map((f, i) => `${i ? "L" : "M"}${x(f.unidades).toFixed(1)},${y(f[campo]).toFixed(1)}`).join(" ");
        let svg = "";
        for (let g = 0; g <= 4; g++) {
            const v = (maxY * g) / 4;
            svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" class="fin-rejilla"/>
                <text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end" class="fin-eje">${miles(v)}</text>`;
        }
        for (let u = 0; u <= maxX; u += 1000) {
            svg += `<text x="${x(u)}" y="${H - m.b + 18}" text-anchor="middle" class="fin-eje">${fmt(u)}</text>`;
        }
        svg += `<text x="${(m.l + W - m.r) / 2}" y="${H - 4}" text-anchor="middle" class="fin-eje">Reservas al año</text>`;
        svg += `<path d="${linea("costesFijos")}" class="fin-linea fin-linea--gris"/>`;
        svg += `<path d="${linea("costesTotales")}" class="fin-linea" style="stroke:var(--graf-1)"/>`;
        svg += `<path d="${linea("ingresos")}" class="fin-linea" style="stroke:var(--graf-2)"/>`;
        const ult = filas[filas.length - 1];
        svg += `<text x="${x(maxX) + 8}" y="${y(ult.ingresos) - 4}" class="fin-etiqueta">Ingresos</text>
            <text x="${x(maxX) + 8}" y="${y(ult.costesTotales) + 14}" class="fin-etiqueta">Costes totales</text>
            <text x="${x(maxX) + 8}" y="${y(ult.costesFijos) + 4}" class="fin-etiqueta fin-etiqueta--gris">Costes fijos</text>`;
        const qx = x(pm.unidades), qy = y(pm.ingresos);
        svg += `<line x1="${qx}" x2="${qx}" y1="${qy}" y2="${H - m.b}" class="fin-guia"/>`;
        svg += `<line class="fin-cruz" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" visibility="hidden"/>
            <rect class="fin-pm-capa" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent" data-tip=""/>`;
        svg += `<circle cx="${qx}" cy="${qy}" r="6" class="fin-punto" tabindex="0"
                data-tip="<b>Punto muerto</b><br>${fmt(Math.round(pm.unidades))} reservas · ${eur(pm.ingresos)}"/>
            <text x="${qx - 10}" y="${qy - 12}" text-anchor="end" class="fin-etiqueta">Punto muerto: ${fmt(Math.round(pm.unidades))} reservas</text>`;
        const cont = $("graf-pm");
        cont.innerHTML = `${leyenda([{ nombre: "Ingresos", color: "--graf-2" }, { nombre: "Costes totales", color: "--graf-1" },
            { nombre: "Costes fijos", color: "--graf-gris" }])}
            <svg viewBox="0 0 ${W} ${H}" class="fin-svg" role="img" aria-label="Ingresos y costes según las reservas al año">${svg}</svg>`;

        // Línea vertical que sigue al puntero y tooltip con la fila más cercana
        const svgEl = cont.querySelector("svg");
        const cruz = svgEl.querySelector(".fin-cruz");
        const capa = svgEl.querySelector(".fin-pm-capa");
        capa.addEventListener("pointermove", (e) => {
            const p = svgEl.createSVGPoint();
            p.x = e.clientX; p.y = e.clientY;
            const local = p.matrixTransform(svgEl.getScreenCTM().inverse());
            const u = ((local.x - m.l) / (W - m.l - m.r)) * maxX;
            const f = filas.reduce((a, b) => (Math.abs(b.unidades - u) < Math.abs(a.unidades - u) ? b : a));
            cruz.setAttribute("x1", x(f.unidades)); cruz.setAttribute("x2", x(f.unidades));
            cruz.setAttribute("visibility", "visible");
            capa.dataset.tip = `<b>${fmt(Math.round(f.unidades))} reservas</b><br>Ingresos: ${eur(f.ingresos)}<br>
                Costes totales: ${eur(f.costesTotales)}<br>Resultado: ${eur(f.beneficio)}`;
            mostrarTip(capa, e.clientX, e.clientY);
        });
        capa.addEventListener("pointerleave", () => { cruz.setAttribute("visibility", "hidden"); tip.hidden = true; });

        cont.insertAdjacentHTML("beforeend", verTabla(tabla(["Reservas", "Costes fijos", "Costes totales", "Ingresos", "Resultado"],
            filas.map((f) => [fmt(Math.round(f.unidades)), eur(f.costesFijos), eur(f.costesTotales), eur(f.ingresos), eur(f.beneficio)]),
            { numericas: [1, 2, 3, 4] })));
    }

    function simulador() {
        const base = {
            reservas: F.totalUnidades,
            precio: F.totalIngresos / F.totalUnidades,
            fijos: F.totales.fijos,
        };
        const cvu = F.totales.variables / F.totalUnidades;   // coste variable por reserva
        const campos = { reservas: $("sim-reservas"), precio: $("sim-precio"), fijos: $("sim-fijos") };
        const poner = (v) => Object.entries(v).forEach(([k, val]) => { campos[k].value = val; });
        const calcular = () => {
            const q = Number(campos.reservas.value), p = Number(campos.precio.value), cf = Number(campos.fijos.value);
            $("sim-reservas-v").textContent = fmt(q);
            $("sim-precio-v").textContent = eur(p, 2);
            $("sim-fijos-v").textContent = eur(cf);
            const margen = p - cvu;
            const resultado = q * margen - cf;
            const pmQ = margen > 0 ? cf / margen : Infinity;
            const positivo = resultado >= 0;
            $("sim-resultado").innerHTML = [
                kpi(eur(q * p), "Volumen de reservas"),
                kpi(`${positivo ? "▲" : "▼"} ${eur(resultado)}`, positivo ? "Resultado: beneficio" : "Resultado: pérdidas",
                    "Volumen − costes fijos − costes variables", positivo ? "fin-kpi--bien" : "fin-kpi--mal"),
                kpi(Number.isFinite(pmQ) ? fmt(Math.round(pmQ)) : "—", "Reservas para el punto muerto",
                    Number.isFinite(pmQ) ? `${pct((pmQ / q) * 100)} de las reservas simuladas` : "El precio no cubre el coste variable"),
                kpi(eur(margen, 2), "Margen por reserva", `Coste variable: ${eur(cvu, 2)}`),
            ].join("");
        };
        poner(base);
        $("sim-form").addEventListener("input", calcular);
        $("sim-reset").addEventListener("click", () => { poner(base); calcular(); });
        calcular();
    }

    function pyg() {
        const totales = F.pyg.map((p, i) => (p.total ? i : -1)).filter((i) => i >= 0);
        $("tabla-pyg").innerHTML = tabla(["Concepto", ...F.anios], F.pyg.map((p) => [esc(p.concepto), ...p.valores.map((v) => eur(v))]),
            { numericas: [1, 2, 3, 4], totales });
    }

    function financiacion() {
        const fin = F.financiacion;
        $("tabla-inversiones").innerHTML = tabla(["Concepto", "Unidades", "Importe"],
            F.inversiones.map((i) => [esc(i.concepto), fmt(i.unidades), eur(i.importe)]).concat([["Total", "", eur(fin.totalInversion)]]),
            { numericas: [1, 2], totales: [F.inversiones.length] });
        $("tabla-financiacion").innerHTML = tabla(["Fuente", "Importe", "%"], [
            ...fin.socios.map((s, i) => [`Aportación socio ${i + 1}`, eur(s), pct((s / fin.totalInversion) * 100)]),
            ["Préstamo bancario", eur(fin.prestamo), pct((fin.prestamo / fin.totalInversion) * 100)],
            ["Total", eur(fin.capital + fin.prestamo), pct(((fin.capital + fin.prestamo) / fin.totalInversion) * 100)],
        ], { numericas: [1, 2], totales: [fin.socios.length + 1] });

        const pr = F.prestamo;
        $("prestamo-texto").innerHTML = `${eur(pr.importe)} al ${pct(pr.interes, 0)} nominal anual durante ${pr.anios} años
            (sistema francés): <strong>${pr.anios * pr.pagosAnio} cuotas de ${eur(pr.cuota, 2)}</strong> al mes.`;
        barrasAgrupadas($("graf-prestamo"), pr.anual.map((a) => String(a.anio)), [
            { nombre: "Capital amortizado", color: "--graf-1", valores: pr.anual.map((a) => a.amortizacion) },
            { nombre: "Intereses", color: "--graf-2", valores: pr.anual.map((a) => a.intereses) },
        ]);
        $("graf-prestamo").insertAdjacentHTML("beforeend", verTabla(tabla(["Año", "Capital amortizado", "Intereses", "Pendiente al final"],
            pr.anual.map((a) => [String(a.anio), eur(a.amortizacion, 2), eur(a.intereses, 2), eur(a.pendienteFinal, 2)]),
            { numericas: [1, 2, 3] })));
    }

    function ratios() {
        const formato = (r, v) => (r.tipo === "pct" ? pct(v) : r.tipo === "euros" ? eur(v) : fmt(v, 2));
        $("tabla-ratios").innerHTML = tabla(["Ratio", ...F.anios, "Fórmula"],
            F.ratios.map((r) => [`${esc(r.nombre)} <small>${esc(r.grupo)}</small>`, ...r.valores.map((v) => formato(r, v)), esc(r.formula)]),
            { numericas: [1, 2, 3, 4] });
    }

    function vanTir() {
        const v = F.van;
        $("van-kpis").innerHTML = [
            kpi(eur(v.van), `VAN al ${pct(v.tasa, 0)}`, "Valor actual neto de los flujos", "fin-kpi--destacado"),
            kpi(pct(v.tir), "TIR", "Tasa interna de rentabilidad", "fin-kpi--destacado"),
            kpi(eur(-v.flujos[0], 2), "Inversión del año 0", "Inmovilizado del balance 2027"),
        ].join("");
        const flujos = v.flujos.map((f, i) => ({ f, i })).filter((x) => x.i === 0 || x.f);
        $("tabla-flujos").innerHTML = tabla(["Periodo", "Año", "Flujo de fondos"],
            flujos.map(({ f, i }) => [String(i), String(2026 + i), eur(f, 2)]), { numericas: [2] });
        $("fin-fuente").innerHTML = `Fuente: plantilla financiera de CeutaPlay (${esc(F.fuente)}). El plan registra como ventas el
            importe total de las reservas; el ingreso neto por comisión de CeutaPlay está pendiente de validación, igual que el VAN y la TIR,
            calculados sobre un inmovilizado de ${eur(-v.flujos[0], 2)}.`;
    }

    function iniciar() {
        if (!F) {
            document.querySelector(".fin-cuerpo").innerHTML = `<p class="form-notice">No se han podido cargar los datos financieros.</p>`;
            return;
        }
        [resumen, tarifas, volumen, gastos, puntoMuerto, simulador, pyg, financiacion, ratios, vanTir].forEach((fn) => {
            try { fn(); } catch (e) { console.error(fn.name, e); }
        });
    }

    // Solo administradores: sin sesión, al login; sin permisos, aviso.
    // (Es un control de la web; los datos en sí van en js/finanzas.js.)
    let pintado = false;
    function comprobarAcceso() {
        $("fin-cargando").hidden = true;
        if (!requireLogin()) return;
        const admin = Boolean(Store.usuarioActual()?.admin);
        $("fin-denegado").hidden = admin;
        $("fin-contenido").hidden = !admin;
        if (admin && !pintado) {
            pintado = true;
            iniciar();
        }
    }

    Store.inicializar().then(comprobarAcceso).catch((e) => {
        console.error(e);
        $("fin-cargando").textContent = "No se ha podido comprobar la sesión. Recarga la página.";
    });
    document.addEventListener("sesion-cambiada", comprobarAcceso);
})();
