/* ============================================================
   CONFIGURACIÓN — edita estos datos antes de publicar
   ============================================================ */
const CONFIG = {
  // Número de WhatsApp con lada de país, solo dígitos (ej. México: 52 + 10 dígitos).
  whatsapp: "522284041575",
  mensajeBase: "Hola Oscar, vi la página de OG Fit Club y quiero empezar.",
  // Promoción de temporada: se oculta sola al pasar "hasta" (año-mes-día) o si "lugares" es 0.
  promo: { hasta: "2027-01-31", lugares: 4 },
  // ID de medición de Google Analytics (empieza con G-). Vacío = no se mide nada.
  analytics: "G-H7DDFMX6EZ",
};

(() => {
  // Año del footer
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Nav con fondo al hacer scroll
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menú móvil
  const menuBtn = document.getElementById("menuBtn");
  const menu = document.getElementById("mobileMenu");
  if (menuBtn && menu) {
    const setMenu = (open) => {
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.classList.toggle("menu-open", open);
      nav.classList.toggle("is-scrolled", open || window.scrollY > 12);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(() => menu.classList.add("is-open"));
      } else {
        menu.classList.remove("is-open");
        setTimeout(() => { if (menuBtn.getAttribute("aria-expanded") === "false") menu.hidden = true; }, 350);
      }
    };
    menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); } });
    window.matchMedia("(min-width: 901px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });
  }

  // Enlaces a WhatsApp (si no hay número configurado, llevan a la sección de contacto)
  const waLink = (interes) => {
    const text = interes ? `${CONFIG.mensajeBase} Me interesa ${interes}.` : CONFIG.mensajeBase;
    return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  };
  document.querySelectorAll("[data-wa]").forEach((a) => {
    if (!CONFIG.whatsapp) {
      if (a.getAttribute("href") === "#") a.setAttribute("href", "#agendar");
      return;
    }
    a.href = waLink(a.dataset.service);
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Promoción: visible solo mientras está vigente
  const promoActiva = CONFIG.promo.lugares > 0 && new Date() <= new Date(`${CONFIG.promo.hasta}T23:59:59`);
  const lugares = CONFIG.promo.lugares === 1 ? "1 lugar" : `${CONFIG.promo.lugares} lugares`;
  document.querySelectorAll("[data-promo]").forEach((x) => { x.hidden = !promoActiva; });
  document.querySelectorAll("[data-promo-lugares]").forEach((x) => { x.textContent = lugares; });

  // Valoración: preguntas y recomendación.
  // Nombre, precio y beneficios se leen de las tarjetas de #planes; si los cambias allá, aquí se actualizan solos.
  const quiz = document.getElementById("quiz");
  if (quiz) {
    const PREGUNTAS = {
      nombre: { q: "¿Cómo te llamas?" },
      objetivo: { q: "¿qué te gustaría lograr?", corto: "Objetivo", ops: {
        grasa: "Bajar grasa",
        musculo: "Ganar músculo o fuerza",
        habitos: "Comer mejor y crear hábitos",
        competir: "Prepararme para competir",
        masaje: "Soltar tensión o relajarme",
      } },
      apoyo: { q: "¿En qué te gustaría que te acompañe?", corto: "Apoyo", ops: {
        nutricion: "Solo en mi alimentación",
        entreno: "Solo en mi entrenamiento",
        ambos: "En las dos cosas",
      } },
      reto: { q: "¿Qué es lo que más se te ha complicado?", corto: "Lo que más me cuesta", ops: {
        constancia: "Ser constante",
        comida: "Saber qué y cuánto comer",
        rutina: "Saber cómo entrenar",
        tiempo: "La falta de tiempo",
      } },
      nivel: { q: "¿Cómo va tu entrenamiento hoy?", corto: "Entreno", ops: {
        nada: "Todavía no entreno",
        poco: "De 1 a 3 días por semana",
        mucho: "4 días o más por semana",
      } },
      lugar: { q: "¿Dónde te sientes más a gusto entrenando?", corto: "Lugar", ops: {
        gimnasio: "En gimnasio",
        casa: "En casa",
        aire: "Al aire libre",
        nose: "Aún no lo decido",
      } },
      cuerpo: { q: "¿Y cómo se ha sentido tu cuerpo últimamente?", corto: "Mi cuerpo", ops: {
        bien: "Bien, sin molestias",
        tension: "Con tensión o nudos musculares",
        estres: "Con estrés o mal descanso",
        dolor: "Con dolor fuerte o una lesión",
      } },
      zona: { q: "¿Dónde sientes que más lo necesitas?", corto: "Zona", ops: {
        cuello: "Cuello y hombros",
        espalda: "Espalda",
        piernas: "Piernas",
        todo: "Todo el cuerpo",
      } },
      inicio: { q: "¿Cuándo te gustaría empezar?", corto: "Quiero empezar", ops: {
        ya: "Esta semana",
        mes: "Este mes",
        info: "Por ahora solo quiero información",
      } },
    };
    const PLAN = { nutricion: "Esencial", entreno: "Force", ambos: "Pro" };
    const PORQUE = {
      Esencial: "Tu prioridad es la alimentación, y este plan se enfoca justo en eso.",
      Force: "Tu prioridad es entrenar con estructura, y este plan te da una rutina periodizada.",
      Pro: "Necesitas alimentación y entrenamiento, y aquí van juntos bajo una misma estrategia.",
      Elite: "Es el plan pensado para atletas en preparación competitiva.",
    };
    // Lo que respondo después de cada opción
    const RESPUESTA = {
      grasa: "Muy buena meta. Vamos paso a paso y a tu ritmo.",
      musculo: "¡Me gusta! Aquí la constancia lo es todo.",
      habitos: "Ese es un gran lugar para empezar.",
      competir: "¡Qué emoción! Cuéntame cómo vas.",
      masaje: "Te mereces un respiro.",
      nutricion: "Perfecto, empecemos por lo que comes.",
      entreno: "Va, vamos a darle orden a tus entrenamientos.",
      ambos: "Me encanta, las dos cosas se ayudan mucho.",
      constancia: "Es más común de lo que crees. Gracias por la confianza.",
      comida: "Te entiendo, hay demasiada información por ahí.",
      rutina: "Nadie nace sabiendo, para eso estoy.",
      tiempo: "Te entiendo, a veces el día no alcanza.",
      nada: "No pasa nada, todos empezamos por ahí.",
      poco: "¡Muy bien! Ya tienes una base.",
      mucho: "¡Se nota tu compromiso!",
      gimnasio: "Perfecto, lo tomo en cuenta.",
      casa: "Perfecto, en casa también se puede.",
      aire: "Qué rico entrenar al aire libre.",
      nose: "Sin problema, lo vemos juntos.",
      bien: "Qué gusto leer eso.",
      tension: "Uf, sé lo incómodo que es.",
      estres: "Gracias por contarme. Descansar también cuenta.",
      dolor: "Siento que estés pasando por eso.",
      cuello: "Anotado. Ya casi terminamos.",
      espalda: "Anotado. Ya casi terminamos.",
      piernas: "Anotado. Ya casi terminamos.",
      todo: "Anotado. Ya casi terminamos.",
    };
    let r = {};
    let paso = 0;

    // Orden de las preguntas según lo que va respondiendo la persona
    const camino = () => {
      const base = ["nombre", "objetivo"];
      if (r.objetivo === "masaje") return [...base, "cuerpo", ...(r.cuerpo === "dolor" ? [] : ["zona"]), "inicio"];
      if (r.objetivo === "competir") return [...base, "nivel", "lugar", "cuerpo", "inicio"];
      return [...base, "apoyo", "reto", "nivel", ...(r.apoyo === "nutricion" ? [] : ["lugar"]), "cuerpo", "inicio"];
    };
    const avanzar = () => {
      paso++;
      if (paso < camino().length) pregunta(true); else resultado();
    };
    const el = (tag, cls, txt) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (txt) n.textContent = txt;
      if (tag === "button") n.type = "button";
      return n;
    };
    const dice = (frase) => {
      const d = el("div", "quiz__say");
      const img = el("img");
      Object.assign(img, { src: "assets/img/og-mark.png", alt: "OG", width: 46, height: 46 });
      d.append(img, el("p", "", frase));
      return d;
    };
    const texto = (raiz, sel) => raiz.querySelector(sel).textContent.trim();
    const tarjeta = (servicio) => document.querySelector(`#planes [data-service="${servicio}"]`).closest("article");
    const mostrar = (titulo, enfocar) => {
      if (!enfocar) return;
      titulo.tabIndex = -1;
      titulo.focus({ preventScroll: true });
      const top = quiz.getBoundingClientRect().top;
      if (top < 80 || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - 88 });
    };

    const pregunta = (enfocar) => {
      const pasos = camino();
      const id = pasos[paso];
      const top = el("div", "quiz__top");
      top.append(el("span", "", paso > 1 ? `Pregunta ${paso + 1} de ${pasos.length}` : `Pregunta ${paso + 1}`));
      if (paso) {
        const b = el("button", "quiz__back", "Atrás");
        b.addEventListener("click", () => { paso--; pregunta(true); });
        top.append(b);
      }
      const bar = el("div", "quiz__bar");
      const fill = el("i");
      fill.style.width = `${((paso + 1) / (pasos.length + 1)) * 100}%`;
      bar.append(fill);
      const anterior = r[pasos[paso - 1]];
      const burbuja = dice(id === "nombre" ? "¡Hola! Soy Oscar. Me da gusto que estés aquí."
        : id === "objetivo" ? `Mucho gusto, ${r.nombre}. Vamos a conocernos.` : RESPUESTA[anterior]);
      const saludo = id === "objetivo" ? `${r.nombre}, ${PREGUNTAS.objetivo.q}` : PREGUNTAS[id].q;
      const q = el("h3", "quiz__q", saludo);
      if (id === "nombre") {
        const f = el("form", "quiz__form");
        const inp = el("input", "quiz__input");
        q.id = "quizPregunta";
        Object.assign(inp, { id: "quizNombre", type: "text", maxLength: 40, autocomplete: "given-name", placeholder: "Tu nombre", value: r.nombre || "" });
        inp.setAttribute("aria-labelledby", "quizPregunta");
        inp.setAttribute("aria-describedby", "quizError");
        const err = el("p", "quiz__error");
        err.id = "quizError";
        err.setAttribute("role", "alert");
        const ok = el("button", "btn btn--red btn--block", "Continuar");
        ok.type = "submit";
        inp.addEventListener("input", () => { r.nombre = inp.value; err.textContent = ""; });
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          r.nombre = inp.value.trim().replace(/\s+/g, " ");
          if (!r.nombre) { err.textContent = "Escribe tu nombre para continuar."; inp.focus(); return; }
          avanzar();
        });
        f.noValidate = true;
        f.append(inp, err, ok);
        f.classList.add("quiz__step");
        quiz.replaceChildren(top, bar, burbuja, q, f);
        mostrar(q, enfocar);
        return;
      }
      const ops = el("div", "quiz__opts");
      Object.entries(PREGUNTAS[id].ops).forEach(([k, t]) => {
        const b = el("button", "quiz__opt", t);
        b.setAttribute("aria-pressed", String(r[id] === k));
        b.addEventListener("click", () => {
          r[id] = k;
          avanzar();
        });
        ops.append(b);
      });
      ops.classList.add("quiz__step");
      quiz.replaceChildren(top, bar, burbuja, q, ops);
      mostrar(q, enfocar);
    };

    const resultado = () => {
      const soloMasaje = r.objetivo === "masaje";
      const dolor = r.cuerpo === "dolor";
      const plan = soloMasaje ? "" : r.objetivo === "competir" ? "Elite" : PLAN[r.apoyo];
      const masaje = dolor ? "" : r.cuerpo === "tension" ? "descontracturante"
        : r.cuerpo === "estres" || soloMasaje ? "relajante" : "";
      const partes = [dice(r.inicio === "info" ? `Gracias por contarme, ${r.nombre}. Tómate tu tiempo, aquí estoy para tus dudas.` : `Gracias por contarme, ${r.nombre}. Me dará gusto acompañarte.`)];
      let titulo;

      if (plan) {
        const t = tarjeta(`el Plan ${plan}`);
        titulo = el("h3", "quiz__name", `Plan ${plan}`);
        partes.push(el("p", "quiz__label", "Yo empezaría por aquí"), titulo,
          el("p", "quiz__price", `$${texto(t, ".price b")} MXN al mes`),
          el("p", "quiz__why", PORQUE[plan]), t.querySelector(".list").cloneNode(true));
      }
      // Si pidió un solo servicio pero le cuesta el otro, se le menciona el Pro
      const cruce = plan === "Esencial" && r.reto === "rutina" ? "entrenar"
        : plan === "Force" && r.reto === "comida" ? "comer" : "";
      if (cruce) {
        const pro = tarjeta("el Plan Pro");
        const d = el("div", "quiz__plus");
        d.append(el("h4", "", "También considera el Plan Pro"),
          el("p", "", `Mencionaste que te cuesta saber cómo ${cruce}. El Pro incluye alimentación y entrenamiento por $${texto(pro, ".price b")} MXN al mes.`));
        partes.push(d);
      }
      if (plan && promoActiva) {
        const d = el("div", "quiz__plus");
        const ver = el("a", "link", "Ver la promo de enero");
        ver.href = "#promo";
        d.append(el("h4", "", "Aprovecha la promo de enero"),
          el("p", "", `Con el Plan ${plan}: 3 meses con 10% de descuento, o 6 meses y te regalo 1 más. Solo hay ${lugares}.`), ver);
        partes.push(d);
      }
      if (masaje) {
        const m = tarjeta(`un masaje ${masaje}`);
        if (plan) {
          const d = el("div", "quiz__plus");
          d.append(el("p", "", "Y para tu recuperación"), el("h4", "", texto(m, "h4")), el("p", "", texto(m, "h4 + p")));
          partes.push(d);
        } else {
          titulo = el("h3", "quiz__name", texto(m, "h4"));
          partes.push(el("p", "quiz__label", "Yo empezaría por aquí"), titulo, el("p", "quiz__why", texto(m, "h4 + p")));
        }
      }
      if (dolor) {
        const aviso = "Con dolor fuerte o una lesión, acude primero con un médico o fisioterapeuta, antes de entrenar o recibir un masaje. Escríbeme y lo platicamos.";
        if (plan) {
          const d = el("div", "quiz__plus");
          d.append(el("h4", "", "Antes de empezar"), el("p", "", aviso));
          partes.push(d);
        } else {
          titulo = el("h3", "quiz__name", "Primero cuidemos esa molestia");
          partes.push(titulo, el("p", "quiz__why", aviso));
        }
      }

      const servicio = [plan && `el Plan ${plan}`, masaje && `un masaje ${masaje}`].filter(Boolean).join(" y ") || "una valoración";
      const lineas = camino().slice(1).map((id) => `• ${PREGUNTAS[id].corto}: ${PREGUNTAS[id].ops[r[id]]}`);
      const msg = `Hola Oscar, soy ${r.nombre}. Hice la valoración en la página de OG Fit Club. Me interesa ${servicio}.\n\nMis respuestas:\n${lineas.join("\n")}`;
      const acc = el("div", "quiz__actions");
      const wa = el("a", "btn btn--red btn--block", "Platicarlo con Oscar por WhatsApp");
      wa.dataset.wa = "";
      wa.dataset.service = servicio;
      wa.href = CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}` : "#agendar";
      if (CONFIG.whatsapp) { wa.target = "_blank"; wa.rel = "noopener"; }
      acc.append(wa);
      if (plan) {
        const ver = el("a", "link", "Comparar todos los planes");
        ver.href = "#planes";
        acc.append(ver);
      }
      const otra = el("button", "quiz__again", "Volver a empezar");
      otra.addEventListener("click", () => { r = {}; paso = 0; pregunta(true); });
      acc.append(otra);
      partes.push(acc, el("p", "quiz__note", "Es una orientación inicial, no un diagnóstico. Tus respuestas no se guardan: solo me llegan si envías el mensaje."));
      quiz.replaceChildren(...partes);
      mostrar(titulo, true);
    };

    // En la vista previa de Claude, conserva el avance si la página se actualiza
    const hot = window.claude?.hot;
    const iniciar = (d) => {
      if (d?.quiz) { r = d.quiz.r; paso = d.quiz.paso; }
      if (paso && paso >= camino().length) resultado(); else pregunta(false);
    };
    hot?.snapshot?.(() => ({ quiz: { r, paso } }));
    if (hot?.ready) hot.ready(iniciar); else iniciar(hot?.data);
  }

  // Animaciones de entrada
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    // Escalonar elementos hermanos
    const groups = new Map();
    items.forEach((el) => {
      const p = el.parentElement;
      const i = groups.get(p) || 0;
      el.style.setProperty("--d", `${Math.min(i, 5) * 0.08}s`);
      groups.set(p, i + 1);
    });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("is-in"));
  }

  // Cambios: mostrar el resto de las fotos
  const moreBtn = document.getElementById("moreChanges");
  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      const open = moreBtn.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".change[data-more]").forEach((el) => {
        el.hidden = open;
        if (!open) el.classList.add("is-in");
      });
      moreBtn.setAttribute("aria-expanded", String(!open));
      moreBtn.textContent = open ? "Ver más cambios" : "Ver menos";
      if (open) document.getElementById("cambios").scrollIntoView({ behavior: "smooth" });
    });
  }

  // Planes: foco de luz que sigue al cursor
  document.querySelectorAll(".tier").forEach((t) => {
    t.addEventListener("pointermove", (e) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", `${e.clientX - r.left}px`);
      t.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // Tarjetas de membresía en 3D: inclinación con el cursor y giro al tocar
  document.querySelectorAll(".card3d").forEach((card) => {
    const tilt = card.querySelector(".card3d__tilt");
    const glares = card.querySelectorAll(".card3d__glare");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (finePointer && !reduce) {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.classList.add("is-active");
        tilt.style.setProperty("--ry", `${(x - 0.5) * 26}deg`);
        tilt.style.setProperty("--rx", `${(0.5 - y) * 20}deg`);
        const flipped = card.getAttribute("aria-pressed") === "true";
        glares.forEach((g) => {
          g.style.setProperty("--gx", `${(flipped ? 1 - x : x) * 100}%`);
          g.style.setProperty("--gy", `${y * 100}%`);
        });
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-active");
        tilt.style.setProperty("--rx", "0deg");
        tilt.style.setProperty("--ry", "0deg");
      });
    }

    card.addEventListener("click", () => {
      const flipped = card.getAttribute("aria-pressed") === "true";
      card.setAttribute("aria-pressed", String(!flipped));
    });
  });

  // Video del hero: botón de sonido y pausa cuando no se ve
  const video = document.getElementById("heroVideo");
  const btn = document.getElementById("soundBtn");
  if (video && btn) {
    const label = btn.querySelector("span");
    btn.addEventListener("click", () => {
      video.muted = !video.muted;
      if (!video.muted) { video.currentTime = 0; video.play().catch(() => {}); }
      btn.setAttribute("aria-pressed", String(!video.muted));
      label.textContent = video.muted ? "Activar sonido" : "Silenciar";
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.removeAttribute("autoplay");
      video.pause();
      video.controls = true;
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) video.play().catch(() => {}); else video.pause();
      }, { threshold: 0.2 }).observe(video);
    }
  }
})();

/* ============================================================
   MEDICIÓN DE VISITAS (Google Analytics)
   Cuenta visitas, secciones vistas y clics en WhatsApp e Instagram.
   Para no contar tus propias visitas, abre la página una vez con ?yo=1
   en cada dispositivo tuyo (con ?yo=0 se vuelve a contar).
   ============================================================ */
(() => {
  const id = CONFIG.analytics;
  if (!/^G-[A-Z0-9]+$/.test(id)) return;

  let propia = false;
  try {
    const yo = new URLSearchParams(location.search).get("yo");
    if (yo === "1") localStorage.setItem("og-yo", "1");
    if (yo === "0") localStorage.removeItem("og-yo");
    propia = localStorage.getItem("og-yo") === "1";
  } catch (e) { /* sin almacenamiento: se cuenta normal */ }
  if (propia) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  // Solo estadísticas: sin señales ni personalización de anuncios
  gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(s);

  const nombre = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
  const evento = (n) => gtag("event", nombre(n), { transport_type: "beacon" });

  // Secciones: una vez por visita, cuando ocupan buena parte de la pantalla
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      evento(`ver_${e.target.id}`);
    }), { rootMargin: "-45% 0px -45% 0px" });
    document.querySelectorAll("main section[id]").forEach((x) => io.observe(x));
  }

  // Clics: "whatsapp_clic" es el total y "wa_…" dice qué les interesó
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    if (a.matches("[data-wa]")) {
      evento("whatsapp_clic");
      if (a.dataset.service) evento(`wa_${a.dataset.service.replace(/^(el|la|los|un) /, "")}`);
    } else if (a.hostname.endsWith("instagram.com")) evento("instagram_clic");
  });

  const pie = document.querySelector(".footer__inner p");
  if (pie) pie.append(" · Usamos Google Analytics para contar visitas.");
})();
