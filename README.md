# TrabajoGabi – CeutaPlay

Web de reserva de pistas deportivas en Ceuta (trabajo de CEGE). Es una web **estática** (HTML + CSS + JavaScript) que se publica automáticamente en **GitHub Pages** mediante **GitHub Actions**.

🌐 **Web publicada:** <https://jossseluuu.github.io/TrabajoCEGE/>

---

## ⚠️ Por qué ya no se usa Django

El proyecto empezó con Django, pero **GitHub Pages solo puede servir archivos estáticos** (HTML, CSS, JS, imágenes). No ejecuta Python, así que una app de Django no puede funcionar ahí.

Como la web no usaba base de datos ni formularios que se envíen a un servidor (todos los datos estaban escritos a mano en `views.py`), se ha pasado a HTML/CSS/JS puro:

| Antes (Django)                          | Ahora (estático)                      |
|-----------------------------------------|---------------------------------------|
| `core/templates/core/home.html`         | `public/index.html`                   |
| `core/static/core/css/styles.css`       | `public/css/styles.css`               |
| `core/static/core/js/main.js`           | `public/js/main.js`                   |
| Datos en `core/views.py`                | `public/js/data.js`                   |
| `{% for %}`, `{{ variable }}`           | Las tarjetas se generan con JavaScript |
| `{% now "Y" %}`, fechas mín./máx.        | Se calculan con JavaScript            |

El código de Django sigue en el historial de git (commit `fb97ffb`) por si en el futuro hace falta un backend real (usuarios, reservas guardadas, pagos…). En ese caso habría que alojarlo en un servicio que ejecute Python (Render, Railway, PythonAnywhere…), no en GitHub Pages.

---

## 📁 Estructura

```text
TrabajoGabi/
├── .github/
│   └── workflows/
│       └── deploy.yml        ← publica la rama main en GitHub Pages
├── herramientas/
│   ├── generar-modo-oscuro.py← genera el modo oscuro al final de styles.css
│   ├── generar-catalogo.js   ← catálogo de precios del servidor (catalogo.sql) desde data.js
│   └── generar-finanzas.py   ← public/js/finanzas.js desde la plantilla financiera (.xls)
├── supabase/
│   ├── schema.sql            ← base de datos del servidor (pegar en Supabase)
│   ├── admin.sql             ← permisos de administrador y panel admin
│   ├── catalogo.sql          ← precios y horarios de las pistas (generado)
│   ├── datos-pitch.sql       ← datos de demostración para el pitch (se puede repetir)
│   ├── plataforma.sql        ← reservas por tramos, CeutaCoins, privacidad, subastas, comunidad, gestores y RSC
│   ├── seed.sql              ← datos ficticios para el servidor de pruebas (opcional)
│   ├── generar-seed.js       ← genera seed.sql a partir de public/js/data.js
│   ├── opiniones.sql         ← actualización: opiniones compartidas
│   └── reservas-sociales.sql ← actualización: mostrar nombre en la agenda
├── public/                   ← TODO lo que hay aquí es lo que se publica
│   ├── index.html            ← página principal (instalaciones + subastas)
│   ├── login.html            ← iniciar sesión
│   ├── registro.html         ← crear cuenta
│   ├── perfil.html           ← mi nivel, perfil público, monedero, reservas y subastas
│   ├── comunidad.html        ← partidos abiertos, jugadores y ranking
│   ├── gestor.html           ← panel del gestor de una instalación
│   ├── como-funciona.html    ← guía de uso y preguntas frecuentes
│   ├── plan-financiero.html  ← plan económico-financiero 2027-2030 (solo administradores)
│   ├── pitch.html            ← el pitch como web animada (visible para todos)
│   ├── legal.html            ← aviso legal, privacidad, cookies y condiciones
│   ├── manifest.webmanifest  ← datos de la app instalable
│   ├── sw.js                 ← service worker (app instalable y sin conexión)
│   ├── reservas.html         ← reservar pistas (con opiniones y agenda)
│   ├── mapa.html             ← mapa de instalaciones
│   ├── admin.html            ← panel de administración (solo admins)
│   ├── img/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── config.js         ← URL y clave del servidor (Supabase)
│       ├── data.js           ← deportes, instalaciones y datos de ejemplo (editar aquí)
│       ├── store.js          ← capa de datos: cuentas, subastas, pujas y reservas
│       ├── main.js           ← pinta las instalaciones y gestiona el buscador
│       ├── nav.js            ← cabecera común de todas las páginas (menú y sesión)
│       ├── auth.js           ← ventana de login/registro de la portada
│       ├── subastas.js       ← subastas: listado, crear, pujar, cuenta atrás
│       ├── login.js          ← páginas login.html y registro.html
│       ├── booking-storage.js← utilidades de reservas
│       ├── reservas.js       ← página de reservas
│       ├── perfil.js         ← página de perfil
│       ├── comunidad.js      ← página de comunidad
│       ├── comunidad-comun.js← avatares, niveles e insignias (comunidad y perfil)
│       ├── gestor.js         ← panel del gestor
│       ├── avisos.js         ← campana de avisos del menú
│       ├── viento.js         ← parte de viento (Open-Meteo) para los deportes náuticos
│       ├── tema.js           ← modo claro / oscuro
│       ├── i18n.js           ← traducción al inglés
│       ├── admin.js          ← panel de administración
│       ├── mapa.js, opiniones.js, portada.js
└── README.md
```

---

## 🆕 Fase 6: pestaña «Pitch»

- **🎤 `pitch.html`** (en el menú para todo el mundo): el pitch de `CeutaPlay_Pitch.pdf` convertido en una web que se recorre deslizando. Son 18 escenas (las 17 del PDF más un índice tras la portada), cada una del alto de la pantalla, que se animan al entrar. El texto es el del PDF; se han actualizado las capturas del prototipo (`public/img/pitch/web-*.webp`), el número de instalaciones (se lee en directo de `data.js`) y la lista de funciones visibles.
- **📑 Índice:** la escena 2 es un índice con todos los apartados, y el botón «Índice» (o la tecla `I` mientras presentas) abre la misma lista desde cualquier escena; al pulsar uno vas al principio de ese apartado.
- **▶️ Presentar:** pantalla completa y una escena por pulsación (flechas, Av Pág / Re Pág, espacio, Inicio / Fin o un mando de presentaciones). Con `Esc` se sale.
- **🔨 Simulador de puja** en la escena 6: una subasta de última hora con rivales simulados (1 s = 1 min) y la liquidación final con la comisión y el IPSI. Todo ocurre en el navegador; no toca la base de datos.
- **📈 Datos en directo** en la escena 5 (instalaciones y subastas abiertas en Supabase), gráfico interactivo en la escena 14 y **QR** a la web en el cierre (`img/pitch/qr-web.svg`).
- **🇬🇧 Inglés:** el botón EN (o el idioma de la web) traduce todo el pitch. La página no tiene modo oscuro: siempre usa los colores de la presentación.
- Código: `public/css/pitch.css` y `public/js/pitch.js`.

---

## 🆕 Fase 5: identidad de marca, plan financiero y datos para el pitch

- **🎨 Identidad CeutaPlay** (la de la presentación y el trabajo escrito): verde oscuro `#123D2A`, verde claro `#78A94B` y beige `#F4F1E7`; tipografía Montserrat y Caveat para las frases de acento («Tu deporte, en Ceuta»). Logo, favicon e iconos de la app en `public/img/marca/` y `public/img/app/`. El verde claro no tiene contraste suficiente para texto: se usa solo en rellenos e iconos.
- **💶 Tarifas del plan financiero:** cada deporte cuesta lo que fija la hoja INGRESOS de la plantilla (en CeutaCoins, 1 CC = 1 €): pádel y tenis 40, fútbol 80, paddle surf 45, piragüismo 15, kayak 12 y natación 5. Están en `TARIFAS_CC` de `public/js/data.js`.
- **🏊 Piscina del ICD:** nueva instalación municipal (natación) que se reserva por calle, como el resto de instalaciones del ICD.
- **📊 Página «Plan financiero»** (`plan-financiero.html`, solo para administradores: aparece en el menú y en el panel admin al entrar con una cuenta con `es_admin`): resumen, tarifas por instalación, volumen y resultado 2027-2030, gastos, punto muerto, simulador, cuenta de resultados, inversión y préstamo, ratios, VAN y TIR. Los datos salen del `.xls` con `python herramientas/generar-finanzas.py` (necesita `pip install xlrd`).
- **🗄️ Datos de demostración:** `supabase/datos-pitch.sql` rellena el servidor con reservas de los últimos 7 días y las 2 próximas semanas, partidos abiertos, subastas de reventa variadas, subastas de última hora con pujas y subastas ya adjudicadas. Se puede ejecutar varias veces: borra lo que creó la vez anterior.

### ✅ Antes del pitch (21-12-2026, 15:30)

1. En el SQL Editor de Supabase ejecuta [`supabase/catalogo.sql`](supabase/catalogo.sql): el servidor pasa a cobrar las tarifas nuevas e incluye la piscina. Si no, la web mostraría un precio y el servidor cobraría el antiguo.
2. Si el servidor aún no tiene los usuarios de ejemplo, ejecuta [`supabase/seed.sql`](supabase/seed.sql).
3. **El 21, entre las 15:00 y las 15:10**, ejecuta [`supabase/datos-pitch.sql`](supabase/datos-pitch.sql). Las fechas se calculan desde ese momento y las subastas más cortas cierran a los 40-75 minutos, así que durante la demo habrá subastas a punto de cerrar y subastas de última hora vivas. Se puede repetir sin duplicar nada: úsalo para ensayar los días antes y relánzalo justo antes del pitch. El SQL Editor pedirá confirmar una «destructive operation» por los borrados: es lo esperado.
4. Si cambias tarifas o instalaciones en `data.js`: `node herramientas/generar-catalogo.js` y vuelve a ejecutar `catalogo.sql`.

---

## 🆕 Fase 4: experiencia de uso

- **⚡ Última hora agrupada:** el filtro «Última hora» de las subastas se ve como una tabla de instalaciones × horas, con un selector «¿A qué hora quieres jugar?». Cada casilla muestra el precio y las pistas libres, o si vas ganando o te han superado. Se puede volver a la vista de tarjetas.
- **🌙 Modo claro/oscuro:** botón en el menú. Si no se elige, sigue el ajuste del sistema. Los estilos oscuros se generan con `python herramientas/generar-modo-oscuro.py` (vuelve a ejecutarlo si añades colores fijos en `styles.css`).
- **🌐 Español e inglés:** selector en el pie de todas las páginas. Se traducen el menú, la portada, las reservas, la comunidad, el perfil, los avisos y «Cómo funciona» (`public/js/i18n.js`). El panel de administración, el del gestor y los textos legales siguen en español.
- **📲 App instalable (PWA):** `manifest.webmanifest`, iconos y `sw.js`. Botón «Instalar app» en el pie (Chrome, Edge, Android; en iPhone, «Añadir a pantalla de inicio»). Sin conexión se abre la última versión vista; los datos siempre vienen del servidor.
- **📘 Cómo funciona** (`como-funciona.html`): guía para jugadores, clubes y RSC, con preguntas frecuentes.
- **⚖️ Textos legales** (`legal.html`): aviso legal (LSSI-CE), privacidad (RGPD y LOPDGDD), cookies, condiciones de uso y política de cancelaciones y reventa. Son un **borrador** del proyecto: antes de un lanzamiento real hay que revisarlos con una asesoría y completar los datos de la sociedad. Al registrarse se enlazan las condiciones y la privacidad.

## Fase 3: avisos, viento, panel del gestor y pista solidaria

- **🔔 Avisos** (campana del menú, con contador): te han superado en una subasta, has ganado, tu reventa se ha vendido, alguien quiere unirse a tu partido, te han aceptado o rechazado, tu partido es hoy o mañana, pista solidaria cedida, turnos de tu deporte favorito a mitad de precio y mejora del viento. Se pueden recibir también como notificaciones del navegador mientras la web está abierta.
- **🌬️ Parte de viento** para kayak, paddle surf y piragüismo: viento por horas del día elegido (🟢 menos de 15 km/h, 🟡 hasta 25, 🔴 más), si es levante o poniente, qué bahía conviene y la próxima hora buena. Datos de [Open-Meteo](https://open-meteo.com) (gratis, sin clave; solo se envían las coordenadas de Ceuta).
- **🏟️ Panel del gestor** (`gestor.html`, aparece en el menú de las cuentas gestoras): agenda del día con el nombre de quien reserva, bloqueo de pistas de 30 min a 12 h (mantenimiento, torneos), próximas reservas, ocupación, ingresos y liquidación estimada del mes. Prueba con `gestor@ceutaplay.es`.
- **🤝 Pista solidaria** desde *Mi perfil*: una entidad social solicita la acreditación y, una vez acreditada, pide pista para un día y una franja. Si una pista de última hora se queda sin pujas, se le cede gratis. Prueba con `entidad@ceutaplay.es`.
- **Panel admin → 🤝 RSC y gestores:** acreditar o retirar entidades, ver las peticiones y las pistas cedidas, asignar gestores a cada instalación y recompensar con CeutaCoins a los voluntarios de las jornadas de limpieza de playas.
- **🏛️ Instalaciones del ICD:** ya no se redirige a la web del ICD. Se reservan y pagan en CeutaPlay como el resto: CeutaPlay hace de intermediario y tramita la reserva con el ICD (en esta versión, simulado). No salen a subasta ni se revenden.
- **En Supabase:** vuelve a ejecutar `supabase/plataforma.sql` (bloqueos de hasta 12 h e instalaciones del ICD reservables) y, en un proyecto de pruebas, `supabase/seed.sql`.

## Fase 2: comunidad, perfil editable y niveles

- **Comunidad** (`comunidad.html`, en el menú): tres pestañas.
  - **Partidos abiertos:** reservas de otros jugadores que buscan gente. Se pide unirse con un mensaje; el organizador acepta o rechaza en *Mis reservas*. También se puede retirar la solicitud o salir del partido.
  - **Jugadores:** perfiles públicos con nombre, deporte favorito, biografía, nivel e insignias. Buscador y filtro por deporte.
  - **Ranking** por puntos.
- **Ficha de jugador:** al pulsar en cualquier nombre se abre su ficha (nivel, partidos jugados, insignias, sus partidos abiertos y sus opiniones). Enlace directo: `comunidad.html?jugador=<id>`.
- **Perfil editable** (*Mi perfil → Mi perfil público*): nombre visible, deporte favorito y «Sobre mí». El nombre pasa por la lista de nombres prohibidos. El correo nunca se muestra.
- **Niveles e insignias:** puntos por partidos jugados (+10), unirse a partidos de otros (+6), subastas ganadas (+8), reventas (+4), opiniones (+3) y pujas (+1). Niveles: 🌱 Novato, 🎾 Habitual, 🔥 Competidor, 🏅 Veterano y 🏆 Leyenda de Ceuta. En *Mi perfil → Mi nivel* se ve el progreso y cómo se gana cada punto.
- **Privacidad:** de los demás solo se ven sus reservas abiertas. Los puntos se calculan en el servidor con `estadisticas_comunidad()`, que devuelve solo recuentos.
- **Datos ficticios:** historial de partidos antiguos para que cada jugador tenga un nivel distinto (Karim es Veterano, Ana Competidora…).
- **En Supabase:** vuelve a ejecutar `supabase/plataforma.sql` y, en un proyecto de pruebas, `supabase/seed.sql` (regenerado).

## Fase 1: reservas por tramos, CeutaCoins y privacidad

- **Reservas de 30 min a 3 h**, que empiezan cada 30 min. La disponibilidad tiene en cuenta los solapes y la tabla de horarios del día va por tramos de 30 min.
- **Precio por franja:** el precio de cada instalación es el de hora punta; en hora valle (lunes a viernes antes de las 17:00) es un 20 % más barato.
- **Simulacro de pago con CeutaCoins (CC)**, 1 CC = 1 €. Cada cuenta empieza con **1.000.000 CC**. Las reservas y las subastas se pagan con CC; quien revende su reserva cobra en CC; cancelar con más de 24 h devuelve todo. En *Mi perfil → Mi monedero* están el saldo, los movimientos y la recarga simulada.
- **El administrador controla el saldo:** en *Panel admin → Usuarios → 🪙 Saldo* puede fijar el saldo de cualquier cuenta (también la suya) o sumar y restar (`+500`, `-200`). Cada cambio queda en el historial del usuario.
- **Privacidad:** cada usuario solo ve sus reservas y las abiertas; las del resto aparecen como «Ocupada».
- **Reservas abiertas:** al reservar se puede abrir la reserva para que otros pidan unirse (el dueño acepta o rechaza en *Mis reservas*).
- **Instalaciones públicas (ICD):** en la Fase 1 redirigían al ICD; desde la Fase 3 se reservan en CeutaPlay, que hace de intermediario (ver arriba).
- **Reventa hasta el inicio:** al subastar una reserva, la subasta puede durar como máximo hasta la hora en que empieza.
- **Contraseñas más seguras:** mínimo 8 caracteres, con letras y números. (En Supabase conviene poner también la longitud mínima en *Authentication → Providers → Email*).
- **Datos ficticios:** usuarios con biografía, reservas pasadas y futuras, reseñas, jugadores unidos a reservas, subastas, un gestor de instalación y una entidad solidaria.

### 🧪 Cuentas de prueba (contraseña `demo1234`)

| Cuenta | Para probar |
|---|---|
| `ana@ceutaplay.es`, `karim@`, `lucia@`, `paula@`, `sara@`, `youssef@`, `luis@`, `marta@`, `hamza@`, `ivan@`, `nora@` (todas `@ceutaplay.es`) | Jugadores con reservas, reseñas y reservas abiertas |
| `gestor@ceutaplay.es` | Gestor de Pádel y Tenis La Marina |
| `entidad@ceutaplay.es` | Entidad solidaria acreditada (pista solidaria) |
| `admin@ceutaplay.es` | Administrador (solo en modo local; en el servidor es la cuenta real con su contraseña privada) |

## 🔐 Cuentas, 🔥 subastas y 🎾 reservas

- **Registro e inicio de sesión** desde la ventana de la página principal o desde `login.html` / `registro.html` (son las mismas cuentas).
- **Subastas entre usuarios:** cualquier usuario puede subastar una reserva (instalación, fecha, hora, precio de salida, incremento mínimo y duración; hay una opción de *2 minutos* para la demostración en clase). Los demás pujan; cada puja debe superar la anterior en el incremento mínimo. No se puede pujar en tu propia subasta ni superarte a ti mismo.
- Cuenta atrás en directo, aviso de *"Te han superado"*, ganador al terminar, filtros (**En curso**, **Finalizadas**, **Mis subastas**, **Mis pujas**) y cancelación mientras no haya pujas.
- **Reservas** (`reservas.html`): una pista solo puede tenerla un usuario por turno. La agenda muestra la ocupación semanal y la actividad por día. Al reservar se puede elegir mostrar el nombre en la agenda.
- **Perfil** (`perfil.html`): reservas activas y anteriores, subastas creadas, pujas en curso y subastas ganadas.
- **Dos formatos de subasta:**
  - **⚡ Última hora (automática):** en las instalaciones con reserva directa (pádel y tenis, configurable en `SUBASTA_AUTOMATICA` de `data.js`), toda pista que sigue libre cuando faltan 12 h o menos sale sola a subasta con un precio de salida de la **mitad de su precio normal**. Se cierra 15 min antes del partido y el ganador recibe la reserva. Mientras no hay pujas la subasta se calcula en la web; con la primera puja se crea en el servidor.
  - **🔁 Reventa:** quien no puede ir subasta **su reserva** («Subastar mi reserva»). Al cerrar, la reserva pasa al ganador y el vendedor recibe el precio final **menos la comisión de CeutaPlay y el IPSI de esa comisión** (el formulario le enseña cuánto recibirá). Sin pujas, la reserva sigue siendo suya. Mientras está en subasta no se puede cancelar.
  - La comisión y el IPSI salen del panel de facturación y se guardan en cada subasta al crearla. El panel separa lo que se liquida a las instalaciones (reservas y última hora) de lo que se paga a los usuarios (reventas).
- **Subastas mejoradas:** resumen (en curso, terminan pronto, pujas, ahorro medio), filtro por deporte y orden, ahorro frente al precio normal de la pista, barra de tiempo, avisos en directo cuando te superan o ganas, y crear la subasta a partir de una de tus reservas. El formulario ya no deja elegir horas pasadas ni duraciones que terminen después del partido.
- **Administración** (`admin.html`, en el menú aparece **Panel admin**). Secciones:
  - **Resumen:** cifras clave, avisos pendientes (nombres a revisar, opiniones ofensivas, subastas sin pujas a punto de terminar) y actividad reciente.
  - **Facturación:** modelo de comisión por transacción. Comisión de reservas y de subastas, IPSI sobre la comisión y comisiones bonificadas por instalación (RSC: escuelas base, deporte femenino). Ingresos por mes, liquidación por instalación (imprimible / PDF) y exportación de movimientos a CSV.
  - **Subastas:** tasa de éxito, precio medio, candidatas a *pista solidaria*, filtros, ver las pujas, anular una puja y cancelar subastas.
  - **Reservas:** listado con precio y borrado.
  - **Usuarios:** suspender / reactivar cuentas (una cuenta suspendida no puede reservar, pujar, subastar ni opinar) y renombrar.
  - **Interacción:** usuarios activos, opiniones (con aviso de lenguaje no permitido y borrado) y registro de toda la actividad.
  - **Nombres prohibidos:** lista editable de términos que no se permiten en el nombre de usuario (insultos, odio, contenido sexual, suplantar al equipo…). Se comprueba al registrarse, tanto en la web como en el servidor, sin tildes y deshaciendo trucos como `1d10t4` o `i.d.i.o.t.a`. Cada término puede ser «en cualquier parte» o «solo palabra completa» (para no bloquear nombres reales como *Zorrilla* o *Diputado*).

### 🛡️ Cuenta de administrador

1. En el SQL Editor de Supabase ejecuta, en este orden: [`supabase/admin.sql`](supabase/admin.sql) y [`supabase/plataforma.sql`](supabase/plataforma.sql) (y **vuelve a ejecutarlos** cada vez que cambien). Para tener datos de prueba en el servidor, ejecuta también [`supabase/seed.sql`](supabase/seed.sql) (crea cuentas ficticias con la contraseña `demo1234`; úsalo solo en un proyecto de pruebas). Marca como administrador a `admin@ceutaplay.es`; para añadir otro, cambia el correo de la última línea y vuelve a ejecutarla.
2. La contraseña **no está en el repositorio**: se guarda en `privado/credenciales-admin.md`, que está en el `.gitignore`. Pídesela a quien gestione el proyecto.

### Dos modos de funcionamiento

| Modo | Cuándo | Qué pasa |
|------|--------|----------|
| 🟢 **Servidor** | `public/js/config.js` tiene la URL y la clave de Supabase | Todos los dispositivos ven las mismas cuentas, subastas, pujas y reservas, **en tiempo real**. Las reglas se comprueban en el servidor. |
| 🟡 **Local** | `config.js` vacío | Todo se guarda en el navegador. Útil para probar sin servidor; trae todas las cuentas de prueba de la tabla de arriba (contraseña `demo1234`) con sus reservas, reseñas y subastas de ejemplo. |

El pie de la página principal indica en qué modo está funcionando.

---

## 🗄️ Conectar el servidor (Supabase) — solo la primera vez

En proyectos que ya tienen las tablas, ejecuta [la actualización de reservas sociales](supabase/reservas-sociales.sql) en el SQL Editor para activar la opción de mostrar el nombre. Las reservas previas aparecen en la agenda sin nombre.

En proyectos ya configurados, ejecuta [la actualización de opiniones](supabase/opiniones.sql) para compartir las valoraciones entre usuarios. En modo local se guardan en el navegador.

GitHub Pages solo sirve archivos; los datos compartidos viven en [Supabase](https://supabase.com) (gratis), al que la web se conecta directamente desde el navegador.

1. **Crear el proyecto:** entra en <https://supabase.com>, crea una cuenta y pulsa **New project**. Elige un nombre (p. ej. `ceutaplay`), una contraseña para la base de datos (guárdala) y la región **West EU** o **Central EU**. Espera a que termine de crearse (1–2 minutos).
2. **Crear las tablas:** en el menú de la izquierda, **SQL Editor** → **New query**. Copia todo el contenido de [`supabase/schema.sql`](supabase/schema.sql), pégalo y pulsa **Run**. Debe terminar con *"Success. No rows returned"*.
3. **Quitar la confirmación por correo** (recomendado para el trabajo): **Authentication** → **Sign In / Providers** → **Email** → desactiva **Confirm email** → **Save**. Si se deja activado, cada usuario tendrá que confirmar su correo antes de entrar (y el plan gratuito solo envía unos pocos correos por hora).
4. **Copiar las claves:** **Project Settings** → **API Keys** (o el botón **Connect**). Copia:
   - **Project URL** → `https://xxxxxxxx.supabase.co`
   - La clave **publishable** (o **anon**, en proyectos antiguos)
5. **Pegarlas en la web:** abre `public/js/config.js` y rellena `url` y `anonKey`. Haz commit y push. En uno o dos minutos la web publicada mostrará en el pie *"🟢 Conectado al servidor"*.

> La clave publishable/anon es **pública por diseño** (va en la web); la seguridad la ponen las reglas de `schema.sql`. **Nunca** pongas en `config.js` la clave *secret* / *service_role*.

**Qué protege el servidor** (aunque alguien manipule la web desde su navegador):

- Solo se puede pujar con sesión iniciada, por encima del mínimo, en subastas activas y que no sean tuyas. Si dos personas pujan a la vez, se procesan una detrás de otra.
- Nadie puede modificar ni alargar subastas, ni borrar o inventarse pujas, ni cancelar subastas ajenas.
- Las reservas solo las puede crear o cancelar su dueño, y una pista no se puede reservar dos veces en el mismo turno.

**A tener en cuenta:** en el plan gratuito, Supabase **pausa el proyecto tras 7 días sin uso**. Si la web deja de cargar datos, entra en el panel de Supabase y pulsa **Restore project**. Para ver o borrar datos: **Table Editor** (tablas `perfiles`, `subastas`, `pujas`, `reservas`) y **Authentication → Users**.

### Cómo enseñar una puja entre dos usuarios

- **Con servidor:** abre la web en el móvil y en el ordenador (o en dos navegadores), entra con una cuenta distinta en cada uno y puja: el otro dispositivo lo ve al momento.
- **Sin servidor (modo local):** usa dos pestañas del mismo navegador, cada una con un usuario (sin marcar *Recordarme*, la sesión es por pestaña). El enlace *"Restablecer datos de ejemplo"* del pie vuelve a crear los datos de prueba.

---

## 🚀 Activar GitHub Pages (solo la primera vez)

Esto lo tiene que hacer alguien con permisos de administración en el repositorio:

1. En GitHub, ve al repositorio → **Settings** → **Pages**.
2. En **Build and deployment → Source**, elige **GitHub Actions**.
3. Listo. A partir de ahora, cada `push` a `main` publica la web.

Para ver si el despliegue ha ido bien: pestaña **Actions** del repositorio. Cuando termine en verde ✅, la web estará actualizada en la URL de arriba (puede tardar uno o dos minutos).

También se puede lanzar a mano: **Actions → Desplegar en GitHub Pages → Run workflow**.

---

## 🌿 Publicación

Solo se publica la rama `main` en <https://jossseluuu.github.io/TrabajoCEGE/>. Las demás ramas no se despliegan.

---

## 💻 Verla en local

No hace falta instalar nada. Cualquiera de estas opciones vale:

- **Lo más fácil:** abrir `public/index.html` con doble clic en el navegador.
- **VS Code:** instalar la extensión *Live Server*, clic derecho en `public/index.html` → *Open with Live Server*.
- **Con Python** (si lo tienes instalado):

  ```bash
  python -m http.server 8000 --directory public
  ```

  y abrir <http://localhost:8000>

---

## ✏️ Cómo hacer cambios

- **Añadir/editar instalaciones o deportes:** `public/js/data.js`. Los usuarios y subastas de ejemplo de ese archivo solo se usan en modo local.
- **Cambiar reglas de subastas o reservas:** en el servidor, `supabase/schema.sql` (y volver a ejecutarlo en el SQL Editor); en modo local, `public/js/store.js`.
- **Cambiar textos o secciones:** `public/index.html`.
- **Cambiar estilos:** `public/css/styles.css`.

Después:

```bash
git add .
git commit -m "Describe el cambio"
git push
```

y GitHub Actions publica la nueva versión automáticamente.

> **Importante:** usa siempre **rutas relativas** (`css/styles.css`, `js/main.js`, `img/foto.png`) y no rutas que empiecen por `/`. La web se sirve en `/TrabajoCEGE/`, así que una ruta como `/css/styles.css` no funcionaría en GitHub Pages.
