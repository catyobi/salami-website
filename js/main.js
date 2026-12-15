/* SALAMI Pasión a la Parrilla — homepage interactions.
   Language architecture: every customer-facing string lives in
   the `translations` object below, keyed by a data-i18n id on the
   markup. Adding a language = adding a key here, not duplicating
   markup. This keeps Phase 1 ready for the "complete English
   version" called for in the site strategy. */

(function () {
  "use strict";

  /* Netlify Identity emails (invitation, password reset) link to the site
     root with a token in the URL hash; the login lives at /admin/. */
  if (/(invite|recovery|confirmation|email_change)_token=/.test(window.location.hash)) {
    window.location.replace("/admin/" + window.location.hash);
    return;
  }

  var translations = {
    es: {
      "nav.inicio": "Inicio",
      "nav.corporativas": "Experiencias corporativas",
      "nav.cursos": "Cursos y talleres",
      "nav.productos": "Productos",
      "nav.conoce": "Conoce a Salami",
      "nav.contacto": "Contacto",
      "hero.eyebrow": "— DESDE 1995 —",
      "hero.headline1": "MÁS QUE PARRILLA.",
      "hero.headline2": "EXPERIENCIAS QUE NOS REÚNEN.",
      "hero.body": "Salami transforma la pasión por el fuego en experiencias únicas de aprendizaje, conexión y buen sabor.",
      "hero.cta": "Experiencias corporativas →",
      "strip.corporativas": "Experiencias corporativas",
      "strip.cursos": "Cursos y talleres",
      "strip.productos": "Productos para la parrilla",
      "strip.desde": "Desde 1995 — experiencia real",
      "corp.eyebrow": "Para empresas —",
      "corp.headline": "Experiencias corporativas",
      "corp.tagline": "Un regalo extraordinario para clientes extraordinarios.",
      "corp.body": "Diseñamos experiencias gastronómicas para empresas que desean sorprender, agradecer y fidelizar a sus clientes más especiales — y actividades para equipos de trabajo que fortalecen la integración.",
      "corp.cta": "Solicita una propuesta →",
      "corp.stat.number": "200+",
      "corp.stat.label": "invitados en nuestro evento corporativo más grande — grupos desde 10 personas",
      "corp.note": "Grupos desde 10 participantes. Salami te acompaña en la elección del lugar y la coordinación de cada detalle.",
      "corp.chips.eyebrow": "Experiencias temáticas",
      "gallery.headline": "Nueve temas, un mismo fuego",
      "gallery.body": "De la Experiencia de la Res a los cortes internacionales — cada encuentro gira en torno a un tema distinto.",
      "photo.pending": "Foto pendiente",
      "modal.desc.pending": "Descripción detallada de esta experiencia: pendiente de confirmar.",
      "modal.details.1": "Grupos desde 10 participantes",
      "modal.details.2": "Salami te acompaña en la elección del lugar y la coordinación",
      "modal.details.3": "Cotización con fecha tentativa, número de participantes y la experiencia elegida",
      "modal.cta": "Solicitar esta experiencia →",
      "cursos.eyebrow": "Cursos y talleres —",
      "cursos.headline": "Aprende a su lado",
      "cursos.tagline": "Una experiencia para compartir con quienes más quieres.",
      "cursos.body": "Clases abiertas donde el fuego se convierte en escuela: técnica, producto y la energía inconfundible de Salami, en grupo y al aire libre. No se necesita experiencia previa — solo ganas de compartir y disfrutar.",
      "cursos.cta": "Ver cursos →",
      "productos.eyebrow": "Productos —",
      "productos.headline": "Productos SALAMI",
      "productos.body": "Briquetas de carbón para parrilla y para barril, pellets de madera para ahumado, equipos BBQ en aluminio y accesorios para equipos de pellet — todo pensado para llevar la técnica de Salami a tu propia casa.",
      "productos.cta": "Ver productos →",
      "conoce.eyebrow": "Conoce a Salami —",
      "conoce.headline": "El fuego es su oficio desde 1995",
      "conoce.tagline": "Maestro cárnico.",
      "conoce.badge.label": "Embajador en Colombia —",
      "conoce.badge.title": "U.S. Meat Export Federation (USMEF)",
      "conoce.body": "Zootecnista de la Universidad Nacional de Colombia y especialista en Mercadeo de EAFIT, Salami lleva treinta años frente al fuego — desde que ayudó a crear los primeros cursos de asados del país hasta hoy, formando a escuelas de gastronomía. Carismático, cercano y un poco bohemio, ha convertido cada encuentro en una clase memorable — para familias, empresas y equipos completos.",
      "conoce.pullquote": "“El fuego no se apura. Se respeta.”",
      "inquiry.eyebrow": "Experiencias corporativas —",
      "inquiry.headline": "Cuéntanos sobre tu evento",
      "inquiry.body": "Con la fecha tentativa, el número de participantes y la experiencia de tu interés podemos preparar una propuesta a tu medida. Al enviar, se abrirá WhatsApp con tu solicitud ya redactada.",
      "inquiry.field.name": "Nombre completo",
      "inquiry.field.company": "Empresa",
      "inquiry.field.email": "Correo electrónico",
      "inquiry.field.phone": "Teléfono / WhatsApp",
      "inquiry.field.city": "Ciudad",
      "inquiry.field.date": "Fecha tentativa",
      "inquiry.field.size": "Número de participantes",
      "inquiry.field.experience": "Experiencia de interés",
      "inquiry.field.experience.placeholder": "Aún no estoy seguro — quiero una recomendación",
      "inquiry.field.message": "Cuéntanos más (opcional)",
      "inquiry.consent": "Autorizo que mis datos personales sean utilizados únicamente para gestionar esta solicitud, de acuerdo con la Ley 1581 de 2012 de protección de datos personales de Colombia.",
      "inquiry.submit": "Enviar solicitud →",
      "inquiry.status.missing": "Por favor completa los campos obligatorios y acepta el uso de tus datos.",
      "inquiry.status.sent": "Te abrimos WhatsApp con tu solicitud. Si prefieres, también puedes escribirnos a comercial@salami.com.co.",
      "contact.headline": "Hagamos que tu próximo evento se encienda",
      "contact.body": "Cuéntanos sobre tu empresa, tu equipo o tu próxima parrillada — te respondemos con una propuesta hecha a tu medida.",
      "contact.whatsapp.label": "Escríbenos por WhatsApp",
      "contact.secondary": "¿Prefieres escribir? ",
      "contact.secondary.link": "Envíanos un correo",
      "contact.location": "Rionegro, Antioquia · Cobertura en todo el territorio colombiano",
      "footer.privacy": "Política de privacidad",
      "footer.rights": "Todos los derechos reservados.",

      /* Cursos y Talleres — public page */
      "cursospage.breadcrumb": "← Volver al inicio",
      "cursospage.eyebrow": "Cursos y talleres —",
      "cursospage.headline": "Aprende a su lado",
      "cursospage.intro": "Clases abiertas donde el fuego se convierte en escuela: técnica, producto y la energía inconfundible de Salami, en grupo y al aire libre. No se necesita experiencia previa — solo ganas de compartir y disfrutar.",
      "cursospage.list.headline": "Próximos cursos",
      "cursospage.empty.title": "No hay cursos programados en este momento",
      "cursospage.empty.body": "Salami y su equipo publican las próximas fechas por WhatsApp e Instagram apenas quedan confirmadas. Escríbenos para que te avisemos directamente cuando se abra un cupo.",
      "cursospage.empty.cta": "Avísame por WhatsApp →",
      "cursospage.template.eyebrow": "Formato de curso — ejemplo",
      "cursospage.template.title": "Así se verá cada curso",
      "cursospage.template.body": "Esta es una página de ejemplo que muestra el formato que tendrá cada curso individual una vez tengamos fechas, cupos y precios confirmados. No corresponde a un curso real ni a una fecha programada.",
      "cursospage.template.cta": "Ver página de ejemplo →",
      "cursospage.cta.headline": "¿Quieres que te avisemos del próximo curso?",
      "cursospage.cta.body": "Escríbenos por WhatsApp y te contactamos apenas se confirme una nueva fecha.",

      /* Example course template page */
      "curso_ej.flag": "Página de ejemplo — no es un curso real ni una fecha confirmada",
      "curso_ej.eyebrow": "Curso de ejemplo —",
      "curso_ej.headline": "Fundamentos de parrilla con Salami",
      "curso_ej.subtitle": "Nombre, fecha, cupos y precio de muestra — pendientes de reemplazar por información real.",
      "curso_ej.field.date": "Fecha",
      "curso_ej.field.date.value": "Por confirmar",
      "curso_ej.field.spots": "Cupos",
      "curso_ej.field.spots.value": "Por confirmar",
      "curso_ej.field.price": "Precio",
      "curso_ej.field.price.value": "Por confirmar",
      "curso_ej.field.level": "Nivel",
      "curso_ej.field.level.value": "Todos los niveles",
      "curso_ej.body": "Aquí iría la descripción real del curso: lo que se aprende, lo que se incluye, y a quién está dirigido. Se reemplaza por contenido confirmado antes de publicar cualquier curso real.",
      "curso_ej.cta": "Inscribirme (ejemplo) →",
      "curso_ej.back": "← Volver a cursos",

      /* Productos SALAMI — public catalog page */
      "productospage.breadcrumb": "← Volver al inicio",
      "productospage.eyebrow": "Productos —",
      "productospage.headline": "Productos SALAMI",
      "productospage.intro": "Todo pensado para llevar la técnica de Salami a tu propia casa. Precios y especificaciones de cada línea se completarán próximamente.",
      "productospage.flag": "Precios y especificaciones: pendientes de confirmar",
      "productospage.cta.headline": "¿Interesado en algún producto?",
      "productospage.cta.body": "Escríbenos por WhatsApp con la línea que te interesa y te confirmamos disponibilidad, precio y forma de envío.",
      "productospage.cta.cta": "Consultar por WhatsApp →",

      /* Data-driven content (content/*.json, edited in /admin) */
      "productospage.price": "Precio",
      "productospage.price.pending": "Precio: pendiente de confirmar",
      "productospage.specs.pending": "Especificaciones: pendientes de confirmar",
      "curso.pending": "Por confirmar",
      "curso.spots.left": "{n} de {total} disponibles",
      "curso.spots.full": "Cupos agotados",
      "curso.desc.pending": "Descripción del curso: pendiente de confirmar.",
      "curso.more": "Ver curso →",
      "curso.cta": "Inscribirme por WhatsApp →",
      "curso.payment": "La inscripción se confirma con transferencia bancaria, verificada por el equipo de Salami.",
      "curso.notfound.title": "Este curso no está disponible",
      "curso.notfound.body": "Puede que ya haya pasado o que todavía no esté publicado. Consulta los próximos cursos o escríbenos por WhatsApp."
    },
    en: {
      "nav.inicio": "Home",
      "nav.corporativas": "Corporate Experiences",
      "nav.cursos": "Classes & Workshops",
      "nav.productos": "Products",
      "nav.conoce": "Meet Salami",
      "nav.contacto": "Contact",
      "hero.eyebrow": "— SINCE 1995 —",
      "hero.headline1": "MORE THAN A GRILL.",
      "hero.headline2": "EXPERIENCES THAT BRING US TOGETHER.",
      "hero.body": "Salami turns a passion for fire into unforgettable experiences of learning, connection, and great flavor.",
      "hero.cta": "Corporate experiences →",
      "strip.corporativas": "Corporate experiences",
      "strip.cursos": "Classes & workshops",
      "strip.productos": "Grilling products",
      "strip.desde": "Since 1995 — real experience",
      "corp.eyebrow": "For companies —",
      "corp.headline": "Corporate experiences",
      "corp.tagline": "An extraordinary gift for extraordinary clients.",
      "corp.body": "We design gastronomic experiences for companies that want to surprise, thank, and build loyalty with their most special clients — plus activities for teams that strengthen how they work together.",
      "corp.cta": "Request a proposal →",
      "corp.stat.number": "200+",
      "corp.stat.label": "guests at our largest corporate event to date — groups starting at 10 people",
      "corp.note": "Groups starting at 10 participants. Salami helps with venue selection and coordinating every detail.",
      "corp.chips.eyebrow": "Thematic experiences",
      "gallery.headline": "Nine themes, one fire",
      "gallery.body": "From the Beef Experience to international cuts — every gathering is built around a different theme.",
      "photo.pending": "Photo pending",
      "modal.desc.pending": "A detailed description of this experience is pending confirmation.",
      "modal.details.1": "Groups starting at 10 participants",
      "modal.details.2": "Salami helps with venue selection and coordination",
      "modal.details.3": "Quoted from a tentative date, group size, and the chosen experience",
      "modal.cta": "Request this experience →",
      "cursos.eyebrow": "Classes & workshops —",
      "cursos.headline": "Learn at his side",
      "cursos.tagline": "An experience to share with the people you love most.",
      "cursos.body": "Open classes where fire becomes a classroom: technique, product, and Salami's unmistakable energy, as a group, outdoors. No experience needed — just the will to share and enjoy.",
      "cursos.cta": "View classes →",
      "productos.eyebrow": "Products —",
      "productos.headline": "SALAMI products",
      "productos.body": "Charcoal briquettes for grills and for barrels, wood pellets for smoking, aluminum BBQ equipment, and pellet-equipment accessories — all made to bring Salami's technique to your own backyard.",
      "productos.cta": "Shop products →",
      "conoce.eyebrow": "Meet Salami —",
      "conoce.headline": "Fire has been his craft since 1995",
      "conoce.tagline": "Maestro cárnico — master of meat.",
      "conoce.badge.label": "Ambassador in Colombia —",
      "conoce.badge.title": "U.S. Meat Export Federation (USMEF)",
      "conoce.body": "A livestock-science graduate from Universidad Nacional de Colombia and a marketing specialist from EAFIT, Salami has spent thirty years in front of the fire — from helping create Colombia's first grilling courses to today, training culinary schools. Charismatic, warm, and a little bohemian, he's turned every gathering into a class people remember — for families, companies, and whole teams.",
      "conoce.pullquote": "“Fire isn't rushed. It's respected.”",
      "inquiry.eyebrow": "Corporate experiences —",
      "inquiry.headline": "Tell us about your event",
      "inquiry.body": "With a tentative date, your group size, and the experience you're interested in, we can put together a proposal built around you. Submitting opens WhatsApp with your request already drafted.",
      "inquiry.field.name": "Full name",
      "inquiry.field.company": "Company",
      "inquiry.field.email": "Email address",
      "inquiry.field.phone": "Phone / WhatsApp",
      "inquiry.field.city": "City",
      "inquiry.field.date": "Tentative date",
      "inquiry.field.size": "Number of participants",
      "inquiry.field.experience": "Experience of interest",
      "inquiry.field.experience.placeholder": "Not sure yet — I'd like a recommendation",
      "inquiry.field.message": "Tell us more (optional)",
      "inquiry.consent": "I authorize my personal data to be used solely to manage this request, in accordance with Colombia's Law 1581 of 2012 on personal data protection.",
      "inquiry.submit": "Send request →",
      "inquiry.status.missing": "Please complete the required fields and accept the data-use consent.",
      "inquiry.status.sent": "We've opened WhatsApp with your request. You're also welcome to write to us at comercial@salami.com.co.",
      "contact.headline": "Let's light up your next event",
      "contact.body": "Tell us about your company, your team, or your next cookout — we'll get back to you with a proposal built around you.",
      "contact.whatsapp.label": "Message us on WhatsApp",
      "contact.secondary": "Prefer email? ",
      "contact.secondary.link": "Send us a note",
      "contact.location": "Rionegro, Antioquia, Colombia · Nationwide coverage across Colombia",
      "footer.privacy": "Privacy policy",
      "footer.rights": "All rights reserved.",

      /* Cursos y Talleres — public page */
      "cursospage.breadcrumb": "← Back to home",
      "cursospage.eyebrow": "Classes & workshops —",
      "cursospage.headline": "Learn alongside him",
      "cursospage.intro": "Open classes where fire becomes a classroom: technique, product, and Salami's unmistakable energy, in a group and outdoors. No prior experience needed — just a willingness to share and enjoy.",
      "cursospage.list.headline": "Upcoming classes",
      "cursospage.empty.title": "No classes are scheduled right now",
      "cursospage.empty.body": "Salami and his team post upcoming dates on WhatsApp and Instagram as soon as they're confirmed. Write to us and we'll let you know directly when a spot opens up.",
      "cursospage.empty.cta": "Notify me on WhatsApp →",
      "cursospage.template.eyebrow": "Course format — example",
      "cursospage.template.title": "This is what each class page will look like",
      "cursospage.template.body": "This is an example page showing the format each individual class will follow once dates, spots, and prices are confirmed. It does not represent a real class or a scheduled date.",
      "cursospage.template.cta": "View example page →",
      "cursospage.cta.headline": "Want us to notify you about the next class?",
      "cursospage.cta.body": "Write to us on WhatsApp and we'll reach out as soon as a new date is confirmed.",

      /* Example course template page */
      "curso_ej.flag": "Example page — not a real class or a confirmed date",
      "curso_ej.eyebrow": "Example class —",
      "curso_ej.headline": "Grilling Fundamentals with Salami",
      "curso_ej.subtitle": "Sample name, date, spots, and price — placeholders pending real information.",
      "curso_ej.field.date": "Date",
      "curso_ej.field.date.value": "To be confirmed",
      "curso_ej.field.spots": "Spots",
      "curso_ej.field.spots.value": "To be confirmed",
      "curso_ej.field.price": "Price",
      "curso_ej.field.price.value": "To be confirmed",
      "curso_ej.field.level": "Level",
      "curso_ej.field.level.value": "All levels",
      "curso_ej.body": "The real class description would go here: what you'll learn, what's included, and who it's for. This is replaced with confirmed content before any real class is published.",
      "curso_ej.cta": "Enroll (example) →",
      "curso_ej.back": "← Back to classes",

      /* Productos SALAMI — public catalog page */
      "productospage.breadcrumb": "← Back to home",
      "productospage.eyebrow": "Products —",
      "productospage.headline": "SALAMI Products",
      "productospage.intro": "Everything designed to bring Salami's technique home. Pricing and specifications for each line will be added soon.",
      "productospage.flag": "Pricing and specifications: pending confirmation",
      "productospage.cta.headline": "Interested in a product?",
      "productospage.cta.body": "Write to us on WhatsApp with the line you're interested in and we'll confirm availability, price, and shipping.",
      "productospage.cta.cta": "Ask on WhatsApp →",

      /* Data-driven content (content/*.json, edited in /admin) */
      "productospage.price": "Price",
      "productospage.price.pending": "Price: pending confirmation",
      "productospage.specs.pending": "Specifications: pending confirmation",
      "curso.pending": "To be confirmed",
      "curso.spots.left": "{n} of {total} available",
      "curso.spots.full": "Fully booked",
      "curso.desc.pending": "Class description: pending confirmation.",
      "curso.more": "View class →",
      "curso.cta": "Enroll on WhatsApp →",
      "curso.payment": "Enrollment is confirmed by bank transfer, verified by Salami's team.",
      "curso.notfound.title": "This class isn't available",
      "curso.notfound.body": "It may have already taken place or not be published yet. See upcoming classes or write to us on WhatsApp."
    }
  };

  /* CONTENT — experiences, courses and products are no longer hard-coded.
     They live in content/*.json, which Salami's team edits through the
     admin at /admin (Netlify Identity login + netlify/functions/admin.js). Empty fields stay empty: the renderers
     below show the same honest "Foto pendiente" / "pendiente de confirmar"
     placeholders the site has always used, never invented copy.
     EXPERIENCES keeps its original shape (id, image, hasPhoto, es/en
     name + desc) so the grid/modal code below is unchanged. */
  var EXPERIENCES = [];
  var COURSES = [];
  var PRODUCTS = [];

  /* Relative prefix to the site root ("" or "../"), taken from how this
     page loaded main.js, so pages in subfolders resolve content paths. */
  var BASE = (function () {
    var s = document.querySelector('script[src$="js/main.js"]');
    return s ? s.getAttribute("src").replace(/js\/main\.js$/, "") : "";
  })();

  function asset(path) {
    if (!path) return "";
    if (/^(https?:)?\/\//.test(path) || path.charAt(0) === "/") return path;
    return BASE + path;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function escMultiline(str) {
    return esc(str).replace(/\n/g, "<br>");
  }

  function clean(v) {
    return typeof v === "string" ? v.trim() : v;
  }

  function loadJSON(path) {
    return fetch(BASE + path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.json();
    }).then(function (d) {
      return (d && Array.isArray(d.items)) ? d.items : [];
    }).catch(function (err) {
      if (window.console) console.warn("SALAMI content not loaded:", err);
      return [];
    });
  }

  function toExperience(item) {
    var image = clean(item.image) || null;
    return {
      id: item.id,
      image: image ? asset(image) : null,
      hasPhoto: !!image,
      es: { name: clean(item.name_es) || "", desc: clean(item.desc_es) || null },
      en: { name: clean(item.name_en) || clean(item.name_es) || "", desc: clean(item.desc_en) || null }
    };
  }

  /* "YYYY-MM-DD" parsed as a local date (not UTC) so it never shifts a day. */
  function parseDate(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }

  function formatDate(str, lang) {
    var d = parseDate(str);
    if (!d) return null;
    return d.toLocaleDateString(lang === "es" ? "es-CO" : "en-US",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  /* Public courses: status "publicado", and not already past. */
  function visibleCourses() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    return COURSES.filter(function (c) {
      if (c.status !== "publicado") return false;
      var d = parseDate(c.date);
      return !d || d >= today;
    }).sort(function (a, b) {
      var da = parseDate(a.date), db = parseDate(b.date);
      if (!da) return 1;
      if (!db) return -1;
      return da - db;
    });
  }

  /* Titles fall back to Spanish so a card is never blank; descriptive
     fields don't, so the English page shows "pending" instead of Spanish. */
  function courseText(c, field, fallback) {
    return clean(c[field + "_" + currentLang]) || (fallback ? clean(c[field + "_es"]) : "") || "";
  }

  var CAMERA_ICON = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.2"/></svg>';

  var currentLang = "es";
  var currentModalId = null;

  function applyLang(lang) {
    currentLang = lang;
    document.documentElement.setAttribute("lang", lang);
    var dict = translations[lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      var pressed = btn.getAttribute("data-lang-btn") === lang;
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    });
    renderContent();
    if (currentModalId) fillModal(currentModalId);
  }

  /* Renders the nine experience cards from EXPERIENCES. Re-run on every
     language switch instead of translating in place, since it's the
     same amount of work and keeps one code path. */
  function renderExperiences() {
    var grid = document.getElementById("exgrid-grid");
    if (!grid) return;
    var dict = translations[currentLang];
    grid.innerHTML = EXPERIENCES.map(function (exp) {
      var name = esc(exp[currentLang].name);
      var media = exp.hasPhoto
        ? '<img src="' + esc(exp.image) + '" alt="' + name + '" loading="lazy">'
        : '<div class="excard__placeholder">' + CAMERA_ICON + '<span>' + dict["photo.pending"] + '</span></div>';
      return (
        '<button type="button" class="excard" role="listitem" data-exp-id="' + esc(exp.id) + '" aria-haspopup="dialog">' +
          '<div class="excard__media">' + media + '</div>' +
          '<div class="excard__caption">' +
            '<span class="excard__name">' + name + '</span>' +
            '<span class="excard__arrow" aria-hidden="true">→</span>' +
          '</div>' +
        '</button>'
      );
    }).join("");
    grid.querySelectorAll(".excard").forEach(function (card) {
      card.addEventListener("click", function () {
        openModal(card.getAttribute("data-exp-id"));
      });
    });
  }

  function fillModal(id) {
    var exp = EXPERIENCES.filter(function (e) { return e.id === id; })[0];
    if (!exp) return;
    var dict = translations[currentLang];
    var name = exp[currentLang].name;

    document.getElementById("exp-modal-title").textContent = name;
    document.getElementById("exp-modal-media").innerHTML = exp.hasPhoto
      ? '<img src="' + esc(exp.image) + '" alt="' + esc(name) + '">'
      : '<div class="excard__placeholder">' + CAMERA_ICON + '<span>' + dict["photo.pending"] + '</span></div>';
    document.getElementById("exp-modal-desc").textContent = exp[currentLang].desc || dict["modal.desc.pending"];
    document.getElementById("exp-modal-details").innerHTML = [
      dict["modal.details.1"], dict["modal.details.2"], dict["modal.details.3"]
    ].map(function (t) { return "<li>" + t + "</li>"; }).join("");

    var cta = document.getElementById("exp-modal-cta");
    cta.onclick = function () {
      closeModal();
      var select = document.getElementById("f-experience");
      if (select) select.value = exp.id;
      var target = document.getElementById("solicitud");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    };
  }

  /* Corporate form <select>: one option per experience, from the data. */
  function renderExperienceOptions() {
    var select = document.getElementById("f-experience");
    if (!select) return;
    var keep = select.value;
    var placeholder = select.querySelector('option[value=""]');
    select.innerHTML = "";
    if (placeholder) select.appendChild(placeholder);
    EXPERIENCES.forEach(function (exp) {
      var opt = document.createElement("option");
      opt.value = exp.id;
      opt.textContent = exp[currentLang].name;
      select.appendChild(opt);
    });
    select.value = keep;
  }

  function placeholderMedia(dict) {
    return '<div class="excard__placeholder">' + CAMERA_ICON + '<span>' + dict["photo.pending"] + '</span></div>';
  }

  function mediaFor(image, alt, dict) {
    return image
      ? '<img src="' + esc(asset(image)) + '" alt="' + esc(alt) + '" loading="lazy">'
      : placeholderMedia(dict);
  }

  /* Productos: the six confirmed categories. Price/specs show only when
     someone has entered them in the admin; otherwise the original
     "pendientes de confirmar" flag. */
  function renderProducts() {
    var grid = document.getElementById("productos-grid");
    if (!grid) return;
    var dict = translations[currentLang];
    grid.innerHTML = PRODUCTS.map(function (p) {
      var name = clean(p["name_" + currentLang]) || clean(p.name_es) || "";
      var price = clean(p.price);
      var specs = clean(p["specs_" + currentLang]);
      var body;
      if (!price && !specs) {
        body = '<span class="pcard__flag">' + dict["productospage.flag"] + '</span>';
      } else {
        body =
          (price
            ? '<div><span class="course-detail__field-label">' + dict["productospage.price"] + '</span>' +
              '<span class="course-detail__field-value">' + esc(price) + '</span></div>'
            : '<span class="pcard__flag">' + dict["productospage.price.pending"] + '</span>') +
          (specs
            ? '<p class="template-card__body">' + escMultiline(specs) + '</p>'
            : '<span class="pcard__flag" style="display:block">' + dict["productospage.specs.pending"] + '</span>');
      }
      return (
        '<article class="pcard">' +
          '<div class="pcard__media">' + mediaFor(clean(p.image), name, dict) + '</div>' +
          '<div class="pcard__body">' +
            '<span class="pcard__name">' + esc(name) + '</span>' + body +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  /* Cursos page: published, upcoming courses. With none, the honest
     empty state (already in the markup) stays exactly as it was. */
  function renderCourseList() {
    var grid = document.getElementById("cursos-grid");
    if (!grid) return;
    var dict = translations[currentLang];
    var list = visibleCourses();
    var empty = document.getElementById("cursos-empty");
    var example = document.getElementById("cursos-template");
    grid.hidden = list.length === 0;
    if (empty) empty.hidden = list.length > 0;
    if (example) example.hidden = list.length > 0;
    grid.innerHTML = list.map(function (c) {
      var title = courseText(c, "title", true);
      var date = formatDate(c.date, currentLang) || dict["curso.pending"];
      return (
        '<article class="pcard">' +
          '<div class="pcard__media">' + mediaFor(clean(c.image), title, dict) + '</div>' +
          '<div class="pcard__body">' +
            '<span class="pcard__name">' + esc(title) + '</span>' +
            '<span class="course-detail__field-label">' + esc(date) + '</span>' +
            '<a class="btn btn--outline-dark" style="margin-top:var(--space-3)" href="' + BASE + 'curso.html?id=' + encodeURIComponent(c.id) + '">' + dict["curso.more"] + '</a>' +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  /* curso.html?id=… — one course, same layout as the example page. */
  function renderCourseDetail() {
    var root = document.getElementById("curso-detail");
    if (!root) return;
    var dict = translations[currentLang];
    var id = new URLSearchParams(window.location.search).get("id");
    var c = visibleCourses().filter(function (x) { return x.id === id; })[0];
    if (!c) {
      root.innerHTML =
        '<div class="empty-state">' +
          '<p class="empty-state__title">' + dict["curso.notfound.title"] + '</p>' +
          '<p class="empty-state__body">' + dict["curso.notfound.body"] + '</p>' +
          '<a class="btn btn--primary" href="' + BASE + 'cursos.html">' + dict["curso_ej.back"] + '</a>' +
        '</div>';
      return;
    }
    var title = courseText(c, "title", true);
    var pending = dict["curso.pending"];
    var spots = parseInt(c.spots, 10);
    var confirmed = parseInt(c.confirmed, 10) || 0;
    var full = spots > 0 && confirmed >= spots;
    var spotsText = !(spots > 0) ? pending
      : full ? dict["curso.spots.full"]
      : dict["curso.spots.left"].replace("{n}", spots - confirmed).replace("{total}", spots);
    var fields = [
      [dict["curso_ej.field.date"], formatDate(c.date, currentLang) || pending],
      [dict["curso_ej.field.spots"], spotsText],
      [dict["curso_ej.field.price"], clean(c.price) || pending],
      [dict["curso_ej.field.level"], courseText(c, "level") || pending]
    ];
    var desc = courseText(c, "desc");
    var wa = "https://wa.me/573137294845?text=" + encodeURIComponent(
      "Hola SALAMI, quiero inscribirme en el curso: " + (clean(c.title_es) || title) +
      (c.date ? " (" + c.date + ")" : ""));
    document.title = title + " | SALAMI Pasión a la Parrilla";
    root.innerHTML =
      (clean(c.image)
        ? '<div class="pcard__media" style="border-radius:var(--radius-md);margin-bottom:var(--space-5)">' + mediaFor(clean(c.image), title, dict) + '</div>'
        : '') +
      '<h1 class="page-section__headline" style="font-size:clamp(26px,4vw,38px);margin-bottom:8px">' + esc(title) + '</h1>' +
      '<div class="course-detail__fields">' + fields.map(function (f) {
        return '<div><span class="course-detail__field-label">' + f[0] + '</span>' +
               '<span class="course-detail__field-value">' + esc(f[1]) + '</span></div>';
      }).join("") + '</div>' +
      '<p class="section__body">' + (desc ? escMultiline(desc) : dict["curso.desc.pending"]) + '</p>' +
      '<p class="template-card__body">' + dict["curso.payment"] + '</p>' +
      '<div class="section__cta">' +
        (full
          ? '<a class="btn btn--whatsapp" href="https://wa.me/573137294845" target="_blank" rel="noopener">' + dict["contact.whatsapp.label"] + '</a>'
          : '<a class="btn btn--primary" href="' + wa + '" target="_blank" rel="noopener">' + dict["curso.cta"] + '</a>') +
      '</div>';
  }

  function renderContent() {
    renderExperiences();
    renderExperienceOptions();
    renderProducts();
    renderCourseList();
    renderCourseDetail();
  }

  var modalLastFocus = null;

  function openModal(id) {
    currentModalId = id;
    fillModal(id);
    var modal = document.getElementById("exp-modal");
    modalLastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var modal = document.getElementById("exp-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    currentModalId = null;
    document.body.style.overflow = "";
    if (modalLastFocus && typeof modalLastFocus.focus === "function") modalLastFocus.focus();
  }

  document.addEventListener("DOMContentLoaded", function () {
    Promise.all([
      document.getElementById("exgrid-grid") || document.getElementById("f-experience")
        ? loadJSON("content/experiencias.json") : Promise.resolve([]),
      document.getElementById("cursos-grid") || document.getElementById("curso-detail")
        ? loadJSON("content/cursos.json") : Promise.resolve([]),
      document.getElementById("productos-grid")
        ? loadJSON("content/productos.json") : Promise.resolve([])
    ]).then(function (data) {
      EXPERIENCES = data[0].filter(function (e) { return e && e.id; }).map(toExperience);
      COURSES = data[1].filter(function (c) { return c && c.id; });
      PRODUCTS = data[2];
      renderContent();
    });

    document.querySelectorAll("[data-modal-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", function (e) {
      var modal = document.getElementById("exp-modal");
      if (!modal || modal.hidden) return;
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        var focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-lang-btn"));
      });
    });

    /* Corporate inquiry form — no backend yet (Phase 2 proposes one; see
       the architecture doc). For now this routes the request through
       SALAMI's real, existing intake channel: a pre-filled WhatsApp
       message to the commercial line, exactly like a human-typed one. */
    var inquiryForm = document.getElementById("inquiry-form");
    if (inquiryForm) {
      inquiryForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var dict = translations[currentLang];
        var get = function (id) { return document.getElementById(id); };
        var name = get("f-name").value.trim();
        var company = get("f-company").value.trim();
        var email = get("f-email").value.trim();
        var phone = get("f-phone").value.trim();
        var city = get("f-city").value.trim();
        var date = get("f-date").value;
        var size = get("f-size").value;
        var experienceEl = get("f-experience");
        var experience = experienceEl.selectedIndex > -1 ? experienceEl.options[experienceEl.selectedIndex].text : "";
        var message = get("f-message").value.trim();
        var consent = get("f-consent").checked;
        var statusEl = get("inquiry-status");

        if (!name || !email || !phone || !consent) {
          statusEl.textContent = dict["inquiry.status.missing"];
          statusEl.classList.add("inquiry__status--error");
          return;
        }

        var lines = [
          "Hola SALAMI, quiero información sobre una experiencia corporativa:",
          "Nombre: " + name,
          company ? "Empresa: " + company : null,
          "Correo: " + email,
          "Teléfono: " + phone,
          city ? "Ciudad: " + city : null,
          date ? "Fecha tentativa: " + date : null,
          size ? "Participantes: " + size : null,
          experienceEl.value ? "Experiencia de interés: " + experience : null,
          message ? "Mensaje: " + message : null
        ].filter(Boolean);

        var waText = encodeURIComponent(lines.join("\n"));
        window.open("https://wa.me/573137294845?text=" + waText, "_blank", "noopener");

        statusEl.textContent = dict["inquiry.status.sent"];
        statusEl.classList.remove("inquiry__status--error");
      });
    }

    var navToggle = document.querySelector(".nav__toggle");
    var navInner = document.querySelector(".nav__inner");
    if (navToggle && navInner) {
      navToggle.addEventListener("click", function () {
        var isOpen = navInner.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    }

    applyLang(currentLang);
  });
})();
