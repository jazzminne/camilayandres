(() => {
  "use strict";
  const E = window.EVENTO;
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
  const html = document.documentElement;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  // Animaciones solo si GSAP cargó y el teléfono no pide movimiento reducido
  const animar = html.classList.contains("anim") && !!window.gsap && !!window.ScrollTrigger;
  if (!animar) html.classList.remove("anim");
  if (animar) gsap.registerPlugin(ScrollTrigger);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  // ---------- ¿Quién abrió la invitación? ----------
  const codigo = new URLSearchParams(location.search).get("i");
  const invitado = E.invitados.find((g) => g.codigo === codigo) || null;
  const varios = invitado ? invitado.lugares > 1 : false;

  // ---------- Utilidades ----------
  const [n1, n2] = E.novios;
  const inicio = new Date(E.inicio);
  const fin = new Date(E.fin);
  const dd = (n) => String(n).padStart(2, "0");
  const zona = (() => {
    const m = /([+-])(\d{2}):00$/.exec(E.inicio);
    if (!m) return undefined;
    const h = Number(m[2]) * (m[1] === "-" ? 1 : -1);
    return `Etc/GMT${h >= 0 ? "+" : ""}${h}`;
  })();
  const partes = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: zona })
    .formatToParts(inicio).reduce((o, p) => ((o[p.type] = p.value), o), {});
  const fechaPuntos = `${partes.day} · ${partes.month} · ${partes.year}`;
  const fechaCorta = `${partes.day}.${partes.month}.${partes.year}`;
  const texto = (id, t) => { const el = $(id); if (el) el.textContent = t; return el; };
  const crear = (tag, clase, contenido) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (contenido != null) el.textContent = contenido;
    return el;
  };
  const conAmp = (el, a, b, separar = false) => {
    const amp = crear("i", null, "&");
    el.replaceChildren(a, amp, b);
    if (separar) el.setAttribute("aria-label", `${a} y ${b}`);
  };

  // ---------- Fotos ----------
  const esUnsplash = (id) => id.startsWith("photo-");
  const urlFoto = (id, w) => (esUnsplash(id) ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=72` : id);
  function ponerFoto(img, id, cargarYa = false) {
    if (!id) return;
    if (esUnsplash(id)) {
      img.srcset = [480, 800, 1200].map((w) => `${urlFoto(id, w)} ${w}w`).join(", ");
      img.sizes = img.dataset.ancho || "100vw";
    }
    img.src = urlFoto(id, 1200);
    img.decoding = "async";
    if (!cargarYa) img.loading = "lazy";
  }

  // =========================================================
  //  TEXTOS
  // =========================================================
  document.title = `${n1} & ${n2} · ${fechaCorta}`;
  texto("sobre-para", invitado ? `Para ${invitado.nombre}` : "Para ti");

  texto("portada-pre", E.portadaTitulo);
  conAmp($("portada-nombres"), crear("span", null, n1), crear("span", null, n2));
  $("portada-nombres").setAttribute("aria-label", `${n1} y ${n2}`);
  texto("portada-fecha", fechaPuntos);
  if (invitado) {
    texto("portada-para", `Para ${invitado.nombre}`).hidden = false;
    texto("portada-lugares", invitado.lugares === 1
      ? "Hemos reservado 1 lugar en tu honor."
      : `Hemos reservado ${invitado.lugares} lugares en su honor.`).hidden = false;
  }

  texto("carta-titulo", E.carta.titulo);
  texto("carta-texto", E.carta.texto);

  // Calendario: la semana de la boda, con una flor en el día de la boda
  (() => {
    const y = Number(partes.year), m = Number(partes.month), d = Number(partes.day);
    const base = new Date(Date.UTC(y, m - 1, d));
    const lunes = (base.getUTCDay() + 6) % 7;
    const mes = new Intl.DateTimeFormat("es-MX", { month: "long", timeZone: "UTC" }).format(base);
    texto("cal-mes", `${mes} · ${y}`);
    const nombres = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const cont = $("cal-dias");
    for (let i = 0; i < 7; i++) {
      const dia = new Date(Date.UTC(y, m - 1, d - lunes + i));
      const el = crear("div", "dia");
      el.append(crear("small", null, nombres[i]), crear("b", null, dia.getUTCDate()));
      if (i === lunes) {
        el.classList.add("dia-boda");
        const f = crear("img");
        f.src = "arte/peonia.webp"; f.alt = ""; f.id = "cal-flor";
        el.insertBefore(f, el.lastChild);
      }
      cont.append(el);
    }
  })();

  texto("lugar-nombre", E.lugar.nombre);
  texto("lugar-dir", E.lugar.direccion);
  texto("lugar-cuando", `${E.fechaTexto} · ${E.horaTexto}`);
  $("btn-mapa").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(E.lugar.mapa || `${E.lugar.nombre}, ${E.lugar.direccion}`)}`;
  const utc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  $("btn-cal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + `&text=${encodeURIComponent(`Boda de ${n1} y ${n2}`)}`
    + `&dates=${utc(inicio)}/${utc(fin)}`
    + `&location=${encodeURIComponent(`${E.lugar.nombre}, ${E.lugar.direccion}`)}`
    + `&details=${encodeURIComponent(location.href)}`;

  // Programa
  const lista = $("programa-lista");
  const FLORES_PROGRAMA = ["orquidea", "lirio", "peonia-clara", "lirio-rosa", "blanca", "peonia"];
  (E.programa || []).forEach((p, i) => {
    const li = crear("li", "sube");
    const f = crear("img");
    f.src = `arte/${FLORES_PROGRAMA[i % 6]}.webp`; f.alt = ""; f.loading = "lazy";
    li.append(f, crear("span", "hora", p.hora), crear("h3", null, p.titulo));
    if (p.texto) li.append(crear("p", null, p.texto));
    lista.append(li);
  });
  if (!lista.children.length) $("programa").hidden = true;

  // Vestimenta
  if (E.vestimenta) {
    texto("vest-tipo", E.vestimenta.tipo || "");
    texto("vest-texto", E.vestimenta.texto || "");
    (E.vestimenta.colores || []).forEach((c) => {
      const s = crear("span");
      s.style.background = c;
      $("vest-colores").append(s);
    });
  } else $("vestimenta").hidden = true;

  // Galería
  E.fotos.galeria.forEach((id, i) => {
    const f = crear("figure", "sube");
    const img = crear("img");
    img.alt = `Fotografía ${i + 1} de ${n1} y ${n2}`;
    img.dataset.ancho = "(min-width: 640px) 500px, 90vw";
    ponerFoto(img, id);
    f.append(img);
    $("galeria-grid").append(f);
  });

  // Mesa de regalos
  (() => {
    const R = E.regalos;
    const mesas = (R && R.mesas) || [];
    if (!R || (!mesas.length && !R.sobres)) { $("regalos").hidden = true; return; }
    texto("regalos-texto", R.texto || "");
    const grid = $("regalos-grid");
    mesas.forEach((m) => {
      const t = crear("article", "regalo sube");
      t.append(crear("p", "regalo-tipo", "Mesa de regalos"), crear("h3", "regalo-tienda", m.tienda));
      if (m.numero) {
        const num = crear("p", "regalo-num", "Número de evento");
        num.append(crear("b", null, m.numero));
        t.append(num);
      }
      if (m.url) {
        const a = crear("a", "btn btn-lleno", "Ver mesa de regalos");
        a.href = m.url; a.target = "_blank"; a.rel = "noopener";
        t.append(a);
      }
      if (m.numero) {
        const copiar = crear("button", "enlace", "Copiar número");
        copiar.type = "button";
        copiar.addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(m.numero); }
          catch {
            const ta = crear("textarea"); ta.value = m.numero; document.body.append(ta); ta.select();
            document.execCommand("copy"); ta.remove();
          }
          copiar.textContent = "Número copiado";
          setTimeout(() => { copiar.textContent = "Copiar número"; }, 2200);
        });
        t.append(crear("br"), copiar);
      }
      grid.append(t);
    });
    if (R.sobres) {
      const t = crear("article", "regalo sube");
      t.insertAdjacentHTML("beforeend", '<svg class="regalo-sobre-icono" viewBox="0 0 48 34" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x=".5" y=".5" width="47" height="33"/><path d="M.5.5 24 19 47.5.5"/></svg>');
      t.append(crear("p", "regalo-tipo", "El día de la boda"), crear("h3", "regalo-tienda", "Lluvia de sobres"), crear("p", "regalo-sobre-texto", R.sobres));
      grid.append(t);
    }
  })();

  texto("cierre-frase", E.despedida);
  conAmp($("cierre-nombres"), n1, n2, true);
  texto("cierre-fecha", fechaPuntos);

  // ---------- Cuenta regresiva ----------
  const reloj = { dias: $("c-dias"), horas: $("c-horas"), min: $("c-min"), seg: $("c-seg") };
  function tic() {
    let s = Math.max(0, Math.floor((inicio - Date.now()) / 1000));
    reloj.dias.textContent = Math.floor(s / 86400);
    reloj.horas.textContent = dd(Math.floor((s %= 86400) / 3600));
    reloj.min.textContent = dd(Math.floor((s %= 3600) / 60));
    reloj.seg.textContent = dd(s % 60);
  }
  tic();
  setInterval(tic, 1000);

  // =========================================================
  //  ORILLA RASGADA del papel (cada tarjeta sale distinta)
  // =========================================================
  function rasgar(el, amp = 3.2, paso = 2.5) {
    const j = () => (Math.random() * amp).toFixed(1);
    const pts = [];
    for (let x = 0; x < 100; x += paso) pts.push(`${x}% ${j()}px`);
    for (let y = 0; y < 100; y += paso) pts.push(`calc(100% - ${j()}px) ${y}%`);
    for (let x = 100; x > 0; x -= paso) pts.push(`${x}% calc(100% - ${j()}px)`);
    for (let y = 100; y > 0; y -= paso) pts.push(`${j()}px ${y}%`);
    el.style.setProperty("--rasgado", `polygon(${pts.join(",")})`);
  }
  $$(".papel").forEach((p) => rasgar(p, 4, 1.6));

  // =========================================================
  //  EL PAISAJE: cada flor es una pieza suelta que crece
  //  [pieza, x, altura, ancho, giro] · x se mide desde la orilla
  // =========================================================
  const TALLOS = { helecho: 1, rama: 1, espiga: 1, "espiga-lila": 1, hojas: 1, pasto: 1 };
  const JARDIN = {
    izq: [
      ["helecho", 3, 24, 36, -20], ["rama", 15, 22, 31, -4], ["helecho", 25, 8, 27, 12], ["espiga", 23, 24, 18, 5], ["espiga-lila", 9, 30, 18, -9],
      ["pasto", 24, 0, 72, 0], ["espiga", 35, 10, 15, 8], ["espiga-lila", 41, 3, 13, 10], ["hojas", 5, 22, 46, -10], ["hojas", 28, 0, 42, 6],
      ["orquidea", 8, 62, 23, -14], ["orquidea", 19, 49, 19, 10], ["lirio", 4, 43, 25, 18], ["blanca", 22, 37, 17, 0], ["lirio-rosa", 13, 28, 25, 40],
      ["blanca", 31, 23, 14, 30], ["peonia-clara", 1, 21, 27, 0], ["lirio", 25, 12, 24, 10], ["orquidea", 37, 8, 17, 12], ["peonia", 12, 7, 30, 0],
      ["peonia-clara", 35, -5, 24, 40], ["lirio-rosa", 22, -6, 25, 70], ["blanca", 2, -2, 21, 15],
    ],
    der: [
      ["rama", 3, 26, 35, -16], ["helecho", 15, 22, 33, -6], ["rama", 26, 9, 27, 10], ["espiga-lila", 22, 25, 18, 6], ["espiga", 8, 32, 18, -8],
      ["pasto", 24, 0, 72, 0], ["espiga-lila", 34, 9, 15, 9], ["espiga", 41, 2, 13, 12], ["hojas", 6, 20, 46, -8], ["hojas", 29, -1, 42, 8],
      ["lirio", 7, 60, 25, -10], ["orquidea", 20, 50, 20, 8], ["blanca", 5, 46, 19, 18], ["lirio-rosa", 20, 34, 23, 20], ["peonia", 5, 27, 28, 0],
      ["orquidea", 31, 22, 18, 14], ["blanca", 18, 24, 18, 40], ["peonia-clara", 24, 8, 27, 10], ["lirio", 8, 8, 27, 45], ["blanca", 38, 9, 14, 0],
      ["lirio", 36, -6, 23, 30], ["peonia", 20, -7, 26, 60], ["lirio-rosa", 1, -5, 25, 0],
    ],
    medio: [["pasto", 0, -3, 60, 0], ["helecho", -4, -14, 17, -10], ["espiga", 5, -10, 12, 6], ["blanca", -6, -3, 15, 0], ["peonia-clara", 5, -7, 20, 20], ["orquidea", -14, -5, 17, -8], ["blanca", 17, -4, 14, 30]],
  };
  Object.entries(JARDIN).forEach(([lado, piezas]) => piezas.forEach(([pieza, x, b, w, r], i) => {
    const clases = ["flor", lado, TALLOS[pieza] ? "tallo" : "cabeza"];
    if (/espiga|orquidea|rama/.test(pieza) && i < 13) clases.push("mece");
    const d = crear("div", clases.join(" "));
    d.style.cssText = `--x:${x};--b:${b};--w:${w};--r:${r}deg;--d:${(2.6 + (i % 5) * 0.5).toFixed(1)}s`;
    d.dataset.orden = (lado === "medio" ? 46 : x) * 0.5 + i * 2;   // primero atrás y a las orillas
    const img = crear("img");
    img.src = `arte/${pieza}.webp`; img.alt = "";
    d.append(img);
    $("flores").append(d);
  }));
  const flores = $$(".flor").sort((a, b) => a.dataset.orden - b.dataset.orden);

  // Mariposas y pétalos
  const aire = $("aire");
  if (animar) {
    for (let i = 0; i < 3; i++) {
      const m = crear("div", "mariposa");
      m.innerHTML = '<img src="arte/mariposa.webp" alt=""><img src="arte/mariposa.webp" alt="">';
      aire.append(m);
    }
    for (let i = 0; i < 9; i++) {
      const p = crear("span", "petalo");
      p.style.cssText = `left:${4 + i * 11}%;scale:${(0.6 + ((i * 37) % 50) / 100).toFixed(2)};--t:${9 + ((i * 5) % 7)}s;--e:${(4.5 + i * 1.3).toFixed(1)}s;--dx:${(i % 2 ? -1 : 1) * (30 + i * 9)}px`;
      aire.append(p);
    }
  }

  // =========================================================
  //  APERTURA: se abre el sobre y aparece el jardín
  // =========================================================
  const intro = $("intro");
  const solapa = $("solapa");
  const camara = $("camara");
  const desbloquear = () => document.body.classList.remove("bloqueado");

  if (animar) {
    // Punto de partida: por la abertura del sobre solo se ve el bosque cerrado
    gsap.set(".arbusto", { autoAlpha: 1 });
    gsap.set(camara, { scale: 1.45 });
    gsap.set("#portada-texto", { opacity: 0 });
    gsap.set(".a-izq", { xPercent: 44, yPercent: 26, scale: 1.6, rotation: 4 });
    gsap.set(".a-der", { xPercent: -40, yPercent: 8, scale: 1.6, rotation: -4 });
    gsap.set(".arbusto", { yPercent: -22 });
    gsap.set(".casa", { opacity: 0, y: 30 });
    gsap.set(flores, { scale: 0, rotation: (i) => (i % 2 ? 26 : -26) });
    gsap.set("#portada-nombres span", { clipPath: "inset(-30% 105% -30% -5%)" });
    gsap.set(["#portada-pre", "#portada-nombres i", "#portada-fecha"], { opacity: 0, y: 12 });
  }

  // Las ilustraciones se preparan mientras el sobre está cerrado, para que abra sin tirones
  const listas = Promise.all($$(".camara img").map((i) => i.decode().catch(() => {})));

  let abierto = false;
  async function abrir() {
    if (abierto) return;
    abierto = true;
    $("intro-pista").classList.add("oculta");
    await Promise.race([listas, espera(2500)]);
    scrollTo(0, 0);
    if (!animar) { intro.hidden = true; desbloquear(); return; }

    gsap.timeline({ onComplete: () => gsap.set(".arbusto", { display: "none" }) })
      // 1 · El sello cede y la solapa se levanta
      .to("#sello img", { scale: 0.93, duration: 0.14, ease: "power2.out" }, 0)
      .to("#sello img", { scale: 1, duration: 0.3, ease: "power2.out" }, 0.14)
      .to(solapa, { rotationX: 112, duration: 1.15, ease: "power2.in" }, 0.2)
      .set(solapa, { autoAlpha: 0 }, 1.36)
      // 2 · El sobre baja y quedamos frente al bosque
      .to("#bolsillo", { yPercent: 108, duration: 1.35, ease: "power3.inOut" }, 1.0)
      .set(intro, { display: "none" }, 2.4)
      // 3 · Avanzamos entre los árboles, que se abren hacia los lados
      .to(camara, { scale: 1, duration: 3.6, ease: "power2.inOut" }, 0.9)
      .to(".b-izq", { xPercent: -95, yPercent: 25, scale: 1.7, duration: 2, ease: "power2.in" }, 1.35)
      .to(".b-der", { xPercent: 95, yPercent: 25, scale: 1.7, duration: 2, ease: "power2.in" }, 1.5)
      .to([".a-izq", ".a-der"], { xPercent: 0, yPercent: 0, scale: 1, rotation: 0, duration: 2.5, ease: "power2.inOut" }, 1.8)
      // 4 · Aparece la hacienda y el jardín florece de las orillas al centro
      .to(".casa", { opacity: 1, y: 0, duration: 1.6, ease: "power2.out" }, 2.4)
      .to(flores, { scale: 1, rotation: 0, duration: 1.15, ease: "back.out(1.35)", stagger: 0.038 }, 2.7)
      // 5 · Se escriben los nombres
      .to("#portada-texto", { opacity: 1, duration: 1 }, 3.3)
      .to("#portada-pre", { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 3.5)
      .to("#portada-nombres span", { clipPath: "inset(-30% -5% -30% -5%)", duration: 1.3, ease: "power1.inOut", stagger: 0.6 }, 3.7)
      .to("#portada-nombres i", { opacity: 1, y: 0, duration: 0.7 }, 4.3)
      .to("#portada-fecha", { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, 5.2)
      .add(volar, 4.4)
      .add(desbloquear, 4.6);
    entradaPagina();
  }
  intro.addEventListener("click", abrir);

  // Cada mariposa recorre el jardín con un vuelo distinto
  function volar() {
    const W = aire.offsetWidth, H = aire.offsetHeight;
    const rutas = [
      [[0.1, 0.7], [0.35, 0.52], [0.2, 0.4], [0.42, 0.62], [0.16, 0.56]],
      [[0.9, 0.62], [0.68, 0.5], [0.82, 0.36], [0.6, 0.58], [0.84, 0.52]],
      [[0.5, 0.95], [0.6, 0.75], [0.45, 0.66], [0.7, 0.72], [0.52, 0.8]],
    ];
    rutas.forEach((ruta, i) => {
      const m = $$(".mariposa")[i];
      gsap.set(m, { x: ruta[0][0] * W, y: ruta[0][1] * H, scale: 0.7 + i * 0.12 });
      gsap.to(m, { opacity: 1, duration: 1, delay: i * 0.5 });
      const t = gsap.timeline({ repeat: -1, delay: i * 0.5 });
      [...ruta.slice(1), ruta[0]].forEach(([x, y], k) => t.to(m, { x: x * W, y: y * H, rotation: (k % 2 ? -1 : 1) * 16, duration: 3 + (k % 3) * 0.7, ease: "sine.inOut" }));
      ScrollTrigger.create({ trigger: ".portada", start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? t.play() : t.pause()) });
    });
  }

  // =========================================================
  //  SCROLL
  // =========================================================
  function entradaPagina() {
    ScrollTrigger.batch(".sube", {
      start: "top 88%",
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.1, overwrite: true }),
    });
    // Los ramos brotan desde su esquina
    $$(".con-ramos").forEach((s) => {
      [[".r-izq", -1], [".r-der", 1]].forEach(([sel, lado]) => gsap.from(s.querySelector(sel), {
        xPercent: 70 * lado, yPercent: -55, rotation: 35 * lado, duration: 1.7, ease: "power3.out",
        scrollTrigger: { trigger: s, start: "top 72%" },
      }));
    });
    $$(".guirnalda").forEach((g) => gsap.from(g, { yPercent: 75, duration: 1.5, ease: "power3.out", scrollTrigger: { trigger: g.parentElement, start: "bottom 115%" } }));
    $$(".programa img").forEach((f) => gsap.from(f, { scale: 0, rotation: -120, duration: 1.2, ease: "back.out(1.4)", scrollTrigger: { trigger: f.parentElement, start: "top 84%" } }));
    gsap.from("#cal-flor", { scale: 0, rotation: -160, duration: 1.3, ease: "back.out(1.5)", scrollTrigger: { trigger: "#calendario", start: "top 75%" } });
    // Profundidad al bajar
    const bajada = { trigger: ".portada", start: "top top", end: "bottom top", scrub: true };
    gsap.to(".fondo", { yPercent: 10, ease: "none", scrollTrigger: { ...bajada } });
    gsap.to("#portada-texto", { yPercent: 45, ease: "none", scrollTrigger: { ...bajada } });
    ScrollTrigger.refresh();
  }

  // =========================================================
  //  CONFIRMACIÓN
  // =========================================================
  const form = $("form");
  const nombre = $("f-nombre");
  const acomp = $("f-acomp");
  const gracias = $("gracias");
  const clave = (c) => `rsvp:${E.id}:${c}`;
  const miClave = () => (invitado ? clave(invitado.codigo) : localStorage.getItem(clave("yo")));
  const leer = () => { try { return JSON.parse(localStorage.getItem(miClave())); } catch { return null; } };

  (E.bebidas || []).forEach((b, i) => {
    const l = crear("label", "bebida");
    const c = crear("input");
    c.type = "checkbox"; c.name = "bebida"; c.value = b; c.id = `beb-${i}`;
    l.append(c, crear("span", null, b));
    $("bebidas").append(l);
  });

  async function guardar(r) {
    let k = miClave();
    if (!k) {
      const azar = crypto.getRandomValues(new Uint32Array(2)).join("").slice(0, 12);
      k = clave(`libre:${Date.now().toString(36)}${azar}`);
    }
    if (E.rsvpEndpoint) {
      const res = await fetch(E.rsvpEndpoint, {
        method: "POST",
        body: JSON.stringify({ evento: E.id, libreId: invitado ? "" : k.split(":libre:")[1], ...r, bebidas: r.bebidas.join(", ") }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j || !j.ok) throw new Error((j && j.error) || `HTTP ${res.status}`);
    }
    if (!invitado) localStorage.setItem(clave("yo"), k);
    localStorage.setItem(k, JSON.stringify(r));
  }

  const maxAcomp = invitado ? invitado.lugares - 1 : E.maxAcompanantesGeneral;
  for (let n = 0; n <= maxAcomp; n++) acomp.append(new Option(n === 0 ? "Sin acompañantes" : n === 1 ? "1 acompañante" : `${n} acompañantes`, n));
  if (invitado) {
    nombre.value = invitado.nombre;
    nombre.readOnly = true;
    texto("op-si", varios ? "Sí, ahí estaremos" : "Sí, con mucho gusto");
    texto("op-no", varios ? "Lo sentimos, no podremos asistir" : "Lo siento, no podré asistir");
    acomp.value = String(maxAcomp);
    texto("ayuda-acomp", varios ? `Tienen ${invitado.lugares} lugares reservados en total.` : "");
  }
  texto("rsvp-limite", `Te agradeceremos confirmar antes del ${E.confirmarAntesDe}.`);

  function actualizarCampos() {
    const va = form.va.value;
    $("campo-acomp").hidden = va !== "si" || maxAcomp === 0;
    $("campo-bebidas").hidden = va !== "si" || !(E.bebidas || []).length;
    $("campo-restr").hidden = va !== "si";
    if (animar) ScrollTrigger.refresh();
  }
  actualizarCampos();
  form.addEventListener("change", (e) => { if (e.target.name === "va") actualizarCampos(); });

  function marcarError(campo, idError, msg) {
    $(idError).textContent = msg;
    campo.classList.toggle("invalido", !!msg);
  }
  nombre.addEventListener("input", () => marcarError(nombre.closest(".campo"), "e-nombre", ""));
  form.addEventListener("change", (e) => { if (e.target.name === "va") marcarError(e.target.closest(".campo"), "e-va", ""); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const n = nombre.value.trim().replace(/\s+/g, " ");
    const va = form.va.value;
    let primero = null;
    if (n.length < 3) { marcarError(nombre.closest(".campo"), "e-nombre", "Escribe tu nombre, por favor."); primero ??= nombre; }
    if (!va) { marcarError(form.querySelector("fieldset"), "e-va", "Cuéntanos si podrás acompañarnos."); primero ??= form.querySelector('input[name="va"]'); }
    if (primero) { primero.focus(); return; }

    const a = va === "si" ? Number(acomp.value || 0) : 0;
    const r = {
      codigo: invitado ? invitado.codigo : null,
      nombre: n, va, acompanantes: a, cuantos: va === "si" ? 1 + a : 0,
      bebidas: va === "si" ? $$('input[name="bebida"]:checked', form).map((c) => c.value) : [],
      restricciones: va === "si" ? $("f-restr").value.trim() : "",
      fecha: new Date().toISOString(),
    };
    const boton = $("enviar");
    boton.disabled = true;
    boton.textContent = "Enviando…";
    $("e-envio").textContent = "";
    try {
      await Promise.all([guardar(r), espera(650)]);
      mostrarGracias(r, true);
    } catch {
      $("e-envio").textContent = "No pudimos enviar tu respuesta. Revisa tu conexión e inténtalo de nuevo.";
    } finally {
      boton.disabled = false;
      boton.textContent = "Enviar respuesta";
    }
  });

  function mostrarGracias(r, animado) {
    const nombreCorto = r.nombre.split(" ")[0];
    form.hidden = true;
    gracias.hidden = false;
    if (r.va === "si") {
      texto("gracias-titulo", invitado && /^familia/i.test(invitado.nombre) ? "¡Gracias, familia!" : `¡Gracias, ${nombreCorto}!`);
      texto("gracias-texto", r.cuantos === 1
        ? `Tu lugar está confirmado. Nos vemos en ${E.lugar.nombre}.`
        : `Confirmaste ${r.cuantos} lugares. Nos vemos en ${E.lugar.nombre}.`);
    } else {
      texto("gracias-titulo", "Te vamos a extrañar");
      texto("gracias-texto", "Gracias por avisarnos. Ese día también estarás en nuestros corazones.");
    }
    if (animado) {
      gracias.focus({ preventScroll: true });
      if (animar) gsap.from(gracias.children, { opacity: 0, y: 16, duration: 1, ease: "power3.out", stagger: .12 });
    }
    if (animar) ScrollTrigger.refresh();
  }

  $("cambiar").addEventListener("click", () => {
    const r = leer();
    gracias.hidden = true;
    form.hidden = false;
    if (r) {
      if (!invitado) nombre.value = r.nombre;
      const radio = form.querySelector(`input[name="va"][value="${r.va}"]`);
      if (radio) radio.checked = true;
      acomp.value = String(Math.min(r.acompanantes || 0, maxAcomp));
      $$('input[name="bebida"]', form).forEach((c) => { c.checked = (r.bebidas || []).includes(c.value); });
      $("f-restr").value = r.restricciones || "";
    }
    actualizarCampos();
  });

  const previa = leer();
  if (previa) mostrarGracias(previa, false);
})();
