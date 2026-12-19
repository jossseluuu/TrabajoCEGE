// Página del pitch (pitch.html): la presentación de CeutaPlay como una web
// que se recorre deslizando. Cada escena se anima al entrar en pantalla.
//
//   · Índice lateral, barra de progreso y ajuste suave a cada escena (CSS).
//   · «Presentar»: pantalla completa, una escena por pulsación (flechas,
//     Av Pág / Re Pág, espacio o el mando de presentaciones).
//   · Inglés: cada texto lleva su traducción en data-en (también data-en-alt,
//     data-en-aria y data-en-titulo). El idioma es el mismo de toda la web.
//   · Escena 5: capturas del prototipo y datos en directo (instalaciones de
//     js/data.js y subastas abiertas de Supabase).
//   · Escena 6: simulador de puja (todo en el navegador, no toca la base de
//     datos).

(() => {
    const $ = (id) => document.getElementById(id);
    const EN = typeof I18n !== "undefined" && I18n.idioma() === "en";
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = (es, en) => (EN ? en : es);
    const PCT = EN ? "%" : "\u00a0%";
    const numero = (n, dec = 0) => new Intl.NumberFormat(EN ? "en-GB" : "es-ES",
        { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" }).format(n);
    const escenas = [...document.querySelectorAll(".escena")];

    // ---------- idioma ----------

    function traducir() {
        if (!EN) return;
        document.documentElement.lang = "en";
        document.title = "Pitch | CeutaPlay";
        document.querySelector('meta[name="description"]')?.setAttribute("content",
            "CeutaPlay's business pitch: the platform that connects athletes and sports facilities in Ceuta.");
        document.querySelectorAll("[data-en]").forEach((el) => { el.innerHTML = el.dataset.en; });
        document.querySelectorAll("[data-en-alt]").forEach((el) => { el.alt = el.dataset.enAlt; });
        document.querySelectorAll("[data-en-aria]").forEach((el) => { el.setAttribute("aria-label", el.dataset.enAria); });
    }

    function botonIdioma() {
        const b = $("pt-idioma");
        if (!b) return;
        if (EN) {
            b.textContent = "ES";
            b.lang = "es";
            b.title = "Ver en español";
            b.setAttribute("aria-label", "Ver en español");
        }
        b.addEventListener("click", () => {
            try { localStorage.setItem("cp_idioma", EN ? "es" : "en"); } catch { /* modo privado */ }
            location.reload();
        });
    }

    // ---------- altura del menú (para que cada escena ocupe la pantalla justa) ----------

    function medirMenu() {
        const header = $("site-header");
        if (!header) return;
        const fijar = () => document.body.style.setProperty("--nav-h", `${header.offsetHeight || 0}px`);
        fijar();
        if ("ResizeObserver" in window) new ResizeObserver(fijar).observe(header);
    }

    // ---------- índice y escena actual ----------

    let actual = 0;

    function crearIndice() {
        const nav = $("pt-indice");
        nav.innerHTML = escenas.map((s, i) => {
            const titulo = EN ? s.dataset.enTitulo : s.dataset.titulo;
            return `<a href="#${s.id}" data-i="${i}" aria-label="${i + 1}. ${titulo}"><span aria-hidden="true">${i + 1} · ${titulo}</span></a>`;
        }).join("");
        nav.addEventListener("click", (e) => {
            const a = e.target.closest("a");
            if (!a) return;
            e.preventDefault();
            ir(Number(a.dataset.i));
        });

        // Índice completo: cada apartado lleva al principio de su escena
        const menu = $("pt-menu");
        const lista = $("pt-menu-lista");
        lista.innerHTML = escenas.map((s, i) => {
            const titulo = EN ? s.dataset.enTitulo : s.dataset.titulo;
            const h2 = s.querySelector(".esc-titulos h2");
            const sub = h2 && h2.textContent.trim() !== titulo ? `<small>${h2.textContent.trim()}</small>` : "";
            return `<li><a href="#${s.id}" data-i="${i}"><b>${i + 1}</b><span>${titulo}${sub}</span></a></li>`;
        }).join("");
        lista.addEventListener("click", (e) => {
            const a = e.target.closest("a");
            if (!a) return;
            e.preventDefault();
            menu.close();
            ir(Number(a.dataset.i));
        });
        menu.addEventListener("click", (e) => { if (e.target === menu) menu.close(); });

        // Escena «Índice»: los apartados que vienen después, como tarjetas
        const tarjetas = $("indice-escena");
        if (tarjetas) {
            const desde = escenas.findIndex((s) => s.id === "indice") + 1;
            tarjetas.innerHTML = escenas.slice(desde).map((s, k) => {
                const i = desde + k;
                const titulo = EN ? s.dataset.enTitulo : s.dataset.titulo;
                const h2 = s.querySelector(".esc-titulos h2");
                const sub = h2 && h2.textContent.trim() !== titulo ? `<small>${h2.textContent.trim()}</small>` : "";
                return `<li data-anim="pop" style="--d:${2 + k * 0.5}"><a href="#${s.id}" data-i="${i}"><b>${i + 1}</b><span>${titulo}${sub}</span></a></li>`;
            }).join("");
            tarjetas.addEventListener("click", (e) => {
                const a = e.target.closest("a");
                if (!a) return;
                e.preventDefault();
                ir(Number(a.dataset.i));
            });
        }
        $("pt-abrir-indice").addEventListener("click", abrirIndice);
    }

    function abrirIndice() {
        const menu = $("pt-menu");
        if (menu.open) return;
        const enlaces = [...document.querySelectorAll("#pt-menu-lista a")];
        enlaces.forEach((a, n) => a.setAttribute("aria-current", n === actual ? "true" : "false"));
        menu.showModal();
        enlaces[actual]?.focus();
    }

    function ir(i) {
        const destino = escenas[Math.max(0, Math.min(escenas.length - 1, i))];
        destino.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
    }

    function alDesplazar() {
        const alto = document.documentElement.scrollHeight - innerHeight;
        $("pt-barra").style.transform = `scaleX(${alto > 0 ? Math.min(1, scrollY / alto) : 0})`;

        const mitad = innerHeight / 2;
        const i = escenas.findIndex((s) => {
            const r = s.getBoundingClientRect();
            return r.top <= mitad && r.bottom > mitad;
        });
        if (i >= 0) actual = i;
        document.querySelectorAll("#pt-indice a").forEach((a, n) => a.setAttribute("aria-current", n === actual ? "true" : "false"));
        $("pt-contador").textContent = `${actual + 1} / ${escenas.length}`;

        if (!reducido) {
            document.querySelectorAll("[data-paralaje]").forEach((img) => {
                const r = img.parentElement.getBoundingClientRect();
                if (r.bottom < 0 || r.top > innerHeight) return;
                img.style.transform = `translate3d(0, ${(-r.top * Number(img.dataset.paralaje)).toFixed(1)}px, 0)`;
            });
        }
    }

    // ---------- animaciones al entrar ----------

    const alEntrar = {
        jueves: chat,
        subastas: recorrerFlujo,
        competencia: porter,
        cierre: escribirFrase,
    };

    function observar() {
        if (!("IntersectionObserver" in window)) {
            escenas.forEach(activar);
            return;
        }
        const io = new IntersectionObserver((entradas) => {
            entradas.forEach((e) => {
                if (e.isIntersecting) {
                    activar(e.target);
                    io.unobserve(e.target);
                }
            });
        }, { rootMargin: "0px 0px -30% 0px", threshold: 0 });
        escenas.forEach((s) => io.observe(s));

        // El carrusel de capturas solo corre con la escena 5 en pantalla
        const ioCapturas = new IntersectionObserver(([e]) => (e.isIntersecting ? capturas.iniciar() : capturas.parar()), { threshold: 0.3 });
        ioCapturas.observe($("prototipo"));
    }

    function activar(escena) {
        escena.classList.add("visible");
        contar(escena);
        const fn = alEntrar[escena.id];
        if (fn) fn(escena);
    }

    // Contadores: de 0 al valor final
    function contar(escena) {
        escena.querySelectorAll("[data-contar]").forEach((el) => {
            if (el.dataset.contado) return;
            el.dataset.contado = "1";
            const fin = Number(el.dataset.contar);
            const dec = Number(el.dataset.dec || 0);
            let suf = (el.dataset.suf || "").replace(" ", "\u00a0");
            let pre = "";
            if (EN && suf.includes("€")) { pre = "€"; suf = ""; }
            if (EN && suf.trim() === "%") suf = "%";
            const pintar = (v) => { el.textContent = `${pre}${numero(v, dec)}${suf}`; };
            if (reducido) { pintar(fin); return; }
            const anim = el.closest("[data-anim]");
            const retraso = (anim ? Number(anim.style.getPropertyValue("--d")) || 0 : 0) * 95 + 150;
            const dura = 1400;
            pintar(0);
            setTimeout(() => {
                const t0 = performance.now();
                const paso = (ahora) => {
                    const p = Math.min(1, (ahora - t0) / dura);
                    pintar(fin * (1 - (1 - p) ** 3));
                    if (p < 1) requestAnimationFrame(paso);
                };
                requestAnimationFrame(paso);
            }, retraso);
        });
    }

    // Escena 2: el chat se escribe solo
    function chat() {
        const cuerpo = $("chat-cuerpo");
        const mensajes = [...cuerpo.querySelectorAll(".msj:not(.msj--escribe)")];
        const escribe = cuerpo.querySelector(".msj--escribe");
        const tarde = document.querySelectorAll(".jueves-foto, .jueves-pie");
        let parado = false;
        const terminar = () => {
            parado = true;
            mensajes.forEach((m) => m.classList.add("ver"));
            escribe.classList.remove("ver");
            tarde.forEach((el) => el.classList.add("ver"));
        };
        if (reducido) { terminar(); return; }
        let i = 0;
        const siguiente = () => {
            if (parado) return;
            if (i >= mensajes.length) {
                escribe.classList.remove("ver");
                setTimeout(() => tarde.forEach((el) => el.classList.add("ver")), 350);
                return;
            }
            const m = mensajes[i];
            cuerpo.insertBefore(escribe, m);
            escribe.classList.toggle("msj--yo", m.classList.contains("msj--yo"));
            escribe.classList.add("ver");
            setTimeout(() => {
                if (parado) return;
                escribe.classList.remove("ver");
                m.classList.add("ver");
                i += 1;
                setTimeout(siguiente, 420);
            }, i === 0 ? 900 : 750);
        };
        setTimeout(siguiente, 500);
        // Un clic en el chat lo muestra entero
        cuerpo.closest(".chat").addEventListener("click", terminar, { once: true });
    }

    // Escena 5: capturas del prototipo
    const capturas = (() => {
        const imgs = [...document.querySelectorAll("#capturas img")];
        const pestanas = [...document.querySelectorAll(".navegador-pestanas button")];
        const barra = document.querySelector(".navegador-tiempo span");
        let i = 0;
        let reloj = null;
        function mostrar(n) {
            i = (n + imgs.length) % imgs.length;
            imgs.forEach((img, k) => img.classList.toggle("activa", k === i));
            pestanas.forEach((b, k) => b.setAttribute("aria-selected", k === i ? "true" : "false"));
            barra.classList.remove("corre");
            void barra.offsetWidth;
            if (reloj) barra.classList.add("corre");
        }
        function iniciar() {
            if (reloj || reducido) return;
            reloj = setInterval(() => mostrar(i + 1), 5000);
            mostrar(i);
        }
        function parar() {
            clearInterval(reloj);
            reloj = null;
            barra.classList.remove("corre");
        }
        pestanas.forEach((b, k) => b.addEventListener("click", () => {
            const corria = Boolean(reloj);
            parar();
            mostrar(k);
            if (corria) iniciar();
        }));
        return { iniciar, parar };
    })();

    // Escena 5: datos en directo
    function datosEnVivo() {
        const n = typeof INSTALACIONES !== "undefined" ? INSTALACIONES.length : null;
        if (n) document.querySelectorAll('[data-vivo="instalaciones"]').forEach((el) => { el.textContent = n; });
        if (typeof Store === "undefined") return;
        Store.inicializar().then(() => {
            const abiertas = Store.listarSubastas().filter((s) => s.estado === "activa").length;
            const partes = [];
            if (n) partes.push(t(`${n} instalaciones`, `${n} facilities`));
            partes.push(t(`${abiertas} ${abiertas === 1 ? "subasta abierta" : "subastas abiertas"} ahora`,
                `${abiertas} ${abiertas === 1 ? "auction" : "auctions"} open now`));
            $("vivo-texto").textContent = `${t("En directo", "Live")}: ${partes.join(" · ")}`;
            $("vivo").hidden = false;
        }).catch(() => { /* sin conexión: se queda la captura */ });
    }

    // Escena 6: los seis pasos se encienden uno detrás de otro
    function recorrerFlujo() {
        if (reducido) return;
        const pasos = [...document.querySelectorAll(".flujo li")];
        pasos.forEach((li, k) => {
            setTimeout(() => li.classList.add("activo"), 1700 + k * 550);
            setTimeout(() => li.classList.remove("activo"), 1700 + k * 550 + 650);
        });
    }

    // Escena 10: barras de Porter
    function porter() {
        document.querySelectorAll(".porter li").forEach((li, fila) => {
            const n = Number(li.style.getPropertyValue("--n")) || 0;
            [...li.querySelectorAll(".porter-barra i")].forEach((i, k) => {
                if (k >= n) return;
                i.style.transitionDelay = reducido ? "0s" : `${0.7 + fila * 0.12 + k * 0.12}s`;
                i.classList.add("lleno");
            });
        });
    }

    // Escena 14: gráfico de barras (cifras del pitch, en miles de euros)
    const ANIOS = [
        { anio: 2027, vol: 184, res: 17.3 },
        { anio: 2028, vol: 211, res: 20.6 },
        { anio: 2029, vol: 243, res: 23.6 },
        { anio: 2030, vol: 279, res: 27.1 },
    ];

    function grafico() {
        const max = 279 / 0.86;
        const k = (v) => `${numero(v, v % 1 ? 1 : 0)}k`;
        const eur = (v) => (EN ? `€${k(v)}` : `${k(v)}\u00a0€`);
        const cont = $("barras");
        cont.innerHTML = ANIOS.map((a, i) => `
            <button type="button" class="barra" data-i="${i}"
                aria-label="${a.anio}: ${t("volumen", "volume")} ${eur(a.vol)}, ${t("resultado neto", "net profit")} ${eur(a.res)}">
                <span class="barra-col barra-col--vol" style="--h:${(a.vol / max * 100).toFixed(1)}; transition-delay:${0.5 + i * 0.15}s"><b>${k(a.vol)}</b></span>
                <span class="barra-col barra-col--res" style="--h:${(a.res / max * 100).toFixed(1)}; transition-delay:${0.6 + i * 0.15}s"><b>${k(a.res)}</b></span>
                <span class="barra-anio">${a.anio}</span>
            </button>`).join("");
        const pie = $("grafico-pie");
        const original = pie.innerHTML;
        const detalle = (i) => {
            const a = ANIOS[i];
            const prev = ANIOS[i - 1];
            const crece = prev ? ` · ${t("volumen", "volume")} +${numero((a.vol / prev.vol - 1) * 100, 1)}${PCT} ${t("frente a", "vs")} ${prev.anio}` : "";
            pie.innerHTML = `<strong>${a.anio}</strong> · ${t("Volumen", "Volume")} <strong>${eur(a.vol)}</strong> · ${t("Resultado neto", "Net profit")} <strong>${eur(a.res)}</strong> · ${t("margen", "margin")} ${numero(a.res / a.vol * 100, 1)}${PCT}${crece}`;
            cont.querySelectorAll(".barra").forEach((b, n) => b.classList.toggle("activa", n === i));
        };
        const elegir = (e) => { const b = e.target.closest(".barra"); if (b) detalle(Number(b.dataset.i)); };
        cont.addEventListener("mouseover", elegir);
        cont.addEventListener("focusin", elegir);
        cont.addEventListener("click", elegir);
        cont.addEventListener("mouseleave", () => {
            if (cont.contains(document.activeElement)) return;
            pie.innerHTML = original;
            cont.querySelectorAll(".barra").forEach((b) => b.classList.remove("activa"));
        });
    }

    // Escena 17: la frase final se escribe letra a letra
    function escribirFrase() {
        const el = $("cierre-frase");
        const texto = el.textContent;
        if (reducido) return;
        el.setAttribute("aria-label", texto);
        el.textContent = "";
        const cursor = document.createElement("span");
        cursor.className = "cursor";
        cursor.setAttribute("aria-hidden", "true");
        el.append(cursor);
        let i = 0;
        setTimeout(function letra() {
            cursor.before(texto[i]);
            i += 1;
            if (i < texto.length) setTimeout(letra, texto[i - 1] === " " ? 30 : 42);
            else setTimeout(() => cursor.remove(), 1500);
        }, 900);
    }

    // ---------- modo presentación ----------

    let ocultarCursor = null;

    function presentar(activo) {
        const volver = actual;
        document.body.classList.toggle("presentando", activo);
        $("pt-presentar").setAttribute("aria-pressed", String(activo));
        $("pt-presentar").querySelector("span").textContent = activo ? t("Salir", "Exit") : t("Presentar", "Present");
        requestAnimationFrame(() => requestAnimationFrame(() => escenas[volver].scrollIntoView({ block: "start" })));
        if (activo) { moverRaton(); $("pt-presentar").blur(); }
        else { document.body.classList.remove("cursor-oculto"); clearTimeout(ocultarCursor); }
    }

    function moverRaton() {
        document.body.classList.remove("cursor-oculto");
        clearTimeout(ocultarCursor);
        if (document.body.classList.contains("presentando")) {
            ocultarCursor = setTimeout(() => document.body.classList.add("cursor-oculto"), 2500);
        }
    }

    function iniciarPresentacion() {
        $("pt-presentar").addEventListener("click", async () => {
            if (document.body.classList.contains("presentando")) {
                if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
                presentar(false);
                return;
            }
            try { await document.documentElement.requestFullscreen({ navigationUI: "hide" }); } catch { /* sin pantalla completa */ }
            presentar(true);
        });
        document.addEventListener("fullscreenchange", () => {
            if (!document.fullscreenElement && document.body.classList.contains("presentando")) presentar(false);
        });
        document.addEventListener("mousemove", moverRaton, { passive: true });

        document.addEventListener("keydown", (e) => {
            if (!document.body.classList.contains("presentando")) return;
            if ($("simulador").open || $("pt-menu").open || e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.target.closest("input, textarea, select")) return;
            if ((e.key === "Enter" || e.key === " ") && e.target.closest("button, a")) return;
            const sig = ["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"];
            const ant = ["ArrowLeft", "ArrowUp", "PageUp", "Backspace"];
            if (sig.includes(e.key)) { e.preventDefault(); ir(actual + 1); }
            else if (ant.includes(e.key)) { e.preventDefault(); ir(actual - 1); }
            else if (e.key === "Home") { e.preventDefault(); ir(0); }
            else if (e.key === "End") { e.preventDefault(); ir(escenas.length - 1); }
            else if (e.key === "i" || e.key === "I") { e.preventDefault(); abrirIndice(); }
        });
    }

    // ---------- simulador de puja ----------

    const simulador = (() => {
        const dlg = $("simulador");
        const TARIFA = 40;
        const SALIDA = TARIFA / 2;
        const INCREMENTO = 2;
        const DURACION = 45; // minutos simulados (1 s = 1 min)
        const comision = typeof FACTURACION_DEFECTO !== "undefined" ? FACTURACION_DEFECTO.comisionSubastas : 15;
        const ipsi = typeof FACTURACION_DEFECTO !== "undefined" ? FACTURACION_DEFECTO.ipsi : 4;
        const NOMBRES = ["Youssef M.", "Lucía R.", "Iván R.", "Sara B."];
        let st = null;

        const cc = (n) => `${numero(n)} CC`;
        const minimo = () => (st.precio === null ? SALIDA : st.precio + INCREMENTO);

        function nuevo() {
            clearInterval(st?.reloj);
            const rivales = NOMBRES.slice().sort(() => Math.random() - 0.5).slice(0, 3)
                .map((nombre, k) => ({ nombre, max: [31, 28, 25][k] + Math.floor(Math.random() * 4) }));
            st = { precio: null, lider: null, restante: DURACION, rivales, reloj: null, fin: false };
            $("sim-historial").innerHTML = "";
            dlg.classList.remove("terminada");
            $("sim-final").hidden = true;
            $("sim-pujar-zona").hidden = false;
            $("sim-tarifa").textContent = cc(TARIFA);
            fases(3);
            pintar();
            st.reloj = setInterval(tic, 1000);
            setTimeout(() => $("sim-pujar").focus(), 50);
        }

        function fases(n, final = false) {
            [...$("sim-fases").children].forEach((li, k) => {
                li.classList.toggle("hecha", k < n || (final && k <= n));
                li.classList.toggle("ahora", !final && k === n);
            });
        }

        function pintar() {
            $("sim-precio").textContent = cc(st.precio ?? SALIDA);
            $("sim-precio-etq").textContent = st.precio === null ? t("Precio de salida", "Starting price") : t("Puja actual", "Current bid");
            const ahorro = TARIFA - (st.precio ?? SALIDA);
            $("sim-ahorro").textContent = ahorro > 0 ? t(`${cc(ahorro)} menos que la tarifa habitual`, `${cc(ahorro)} below the usual rate`) : "";
            $("sim-reloj").textContent = `${st.restante} min`;
            $("sim-reloj").classList.toggle("urgente", st.restante <= 10);
            $("sim-reloj-barra").style.width = `${(st.restante / DURACION) * 100}%`;
            const tuyo = st.lider === "tu";
            $("sim-pujar").disabled = tuyo || st.fin;
            $("sim-pujar-mas").disabled = tuyo || st.fin;
            $("sim-pujar").firstElementChild.textContent = tuyo ? t("Vas ganando con", "You're winning at") : t("Pujar", "Bid");
            $("sim-siguiente").textContent = tuyo ? cc(st.precio) : cc(minimo());
        }

        function pujar(quien, importe) {
            st.precio = importe;
            st.lider = quien;
            const li = document.createElement("li");
            if (quien === "tu") li.className = "tuya";
            li.innerHTML = `<span>${quien === "tu" ? t("Tú", "You") : quien}</span><b>${cc(importe)}</b><small>${t(`quedan ${st.restante} min`, `${st.restante} min left`)}</small>`;
            $("sim-historial").prepend(li);
            const p = $("sim-precio");
            p.classList.remove("salta");
            void p.offsetWidth;
            p.classList.add("salta");
            pintar();
        }

        function tic() {
            st.restante -= 1;
            // Los rivales pujan mientras el precio aún les compensa
            const libres = st.rivales.filter((r) => r.nombre !== st.lider && minimo() <= r.max);
            if (libres.length && st.restante > 0) {
                const prisa = st.lider === "tu" ? 0.4 : 0.12;
                const primera = st.precio === null && st.restante <= DURACION - 3;
                if (primera || Math.random() < prisa) {
                    const r = libres[Math.floor(Math.random() * libres.length)];
                    const salto = Math.random() < 0.15 ? INCREMENTO : 0;
                    pujar(r.nombre, Math.min(r.max, minimo() + salto));
                }
            }
            if (st.restante <= 0) terminar();
            else pintar();
        }

        function terminar() {
            clearInterval(st.reloj);
            st.fin = true;
            st.restante = 0;
            pintar();
            if (st.lider) $("sim-precio-etq").textContent = t("Precio final", "Final price");
            $("sim-pujar-zona").hidden = true;
            dlg.classList.add("terminada");
            const precio = st.precio ?? 0;
            const gana = st.lider === "tu";
            const ganador = gana ? t("Tú", "You") : st.lider;
            const pct = numero((1 - precio / TARIFA) * 100);
            $("sim-final-titulo").textContent = !st.lider
                ? t("Nadie ha pujado: la subasta queda desierta.", "Nobody bid: the auction is void.")
                : gana
                    ? t(`🏆 ¡La pista es tuya por ${cc(precio)}! Ahorras ${cc(TARIFA - precio)} (${pct}\u00a0%).`,
                        `🏆 The court is yours for ${cc(precio)}! You save ${cc(TARIFA - precio)} (${pct}%).`)
                    : t(`${ganador} se queda la pista por ${cc(precio)}. ¡Prueba otra vez!`, `${ganador} wins the court for ${cc(precio)}. Try again!`);
            const com = precio * comision / 100;
            const imp = com * ipsi / 100;
            $("sim-liquidacion").innerHTML = st.lider ? `
                <dt>${t("Sin subasta, la pista vacía ingresaba", "Without the auction, the empty court earned")}</dt><dd>0 CC</dd>
                <dt>${t("Precio adjudicado", "Winning price")} (${ganador})</dt><dd>${cc(precio)}</dd>
                <dt>${t(`Comisión CeutaPlay (${comision} %)`, `CeutaPlay commission (${comision}%)`)}</dt><dd>− ${numero(com, 2)} CC</dd>
                <dt>${t(`IPSI sobre la comisión (${ipsi} %)`, `IPSI on the commission (${ipsi}%)`)}</dt><dd>− ${numero(imp, 2)} CC</dd>
                <dt class="total">${t("El club cobra", "The club receives")}</dt><dd class="total">${numero(precio - com - imp, 2)} CC</dd>` : "";
            $("sim-final").hidden = false;
            fases(4, true);
            setTimeout(() => fases(5, true), 700);
            $("sim-otra").focus();
            if (gana && !reducido) confeti();
        }

        function confeti() {
            const colores = ["#123d2a", "#78a94b", "#c8772e", "#dbe7c7", "#c9a227"];
            for (let i = 0; i < 70; i += 1) {
                const c = document.createElement("i");
                c.className = "confeti";
                c.style.left = `${Math.random() * 100}vw`;
                c.style.background = colores[i % colores.length];
                c.style.animationDuration = `${1.8 + Math.random() * 1.6}s`;
                c.style.animationDelay = `${Math.random() * 0.4}s`;
                dlg.append(c);
                setTimeout(() => c.remove(), 4000);
            }
        }

        $("sim-pujar").addEventListener("click", () => { if (!st.fin && st.lider !== "tu") pujar("tu", minimo()); });
        $("sim-pujar-mas").addEventListener("click", () => { if (!st.fin && st.lider !== "tu") pujar("tu", minimo() + 3); });
        $("sim-otra").addEventListener("click", nuevo);
        dlg.addEventListener("close", () => clearInterval(st?.reloj));
        dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

        return {
            abrir() {
                if (typeof dlg.showModal === "function") dlg.showModal();
                else dlg.setAttribute("open", "");
                nuevo();
            },
        };
    })();

    // ---------- arranque ----------

    document.body.classList.add("pt-js");
    traducir();
    botonIdioma();
    medirMenu();
    crearIndice();
    grafico();
    observar();
    datosEnVivo();
    iniciarPresentacion();
    $("abrir-simulador").addEventListener("click", () => simulador.abrir());
    addEventListener("scroll", () => requestAnimationFrame(alDesplazar), { passive: true });
    addEventListener("resize", alDesplazar);
    alDesplazar();
})();
