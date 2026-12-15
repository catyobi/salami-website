/* SALAMI admin dashboard (Spanish).
   Login: Netlify Identity (invite-only). Data: /.netlify/functions/admin,
   which holds the GitHub credentials server-side. Every "Guardar" is a
   draft; "Publicar cambios" puts all drafts on the live site at once. */
(function () {
  "use strict";

  var API = "/.netlify/functions/admin";
  var SECTION_NAMES = {
    "content/cursos.json": "Cursos",
    "content/productos.json": "Productos",
    "content/experiencias.json": "Experiencias"
  };

  var S = { user: null, content: null, draft: { exists: false, changes: [] }, tab: "cursos", editing: null, dirty: false, photos: null };

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function toast(msg, isError) {
    var t = $("adm-toast");
    t.textContent = msg;
    t.className = "adm-toast" + (isError ? " adm-toast--error" : "");
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, isError ? 8000 : 4500);
  }

  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn._label = btn.textContent; btn.textContent = label || "Guardando…"; btn.disabled = true; }
    else { btn.textContent = btn._label || btn.textContent; btn.disabled = false; }
  }

  /* ───────────── auth + API ───────────── */

  var identity = window.netlifyIdentity;

  /* Local testing only (netlify dev on localhost): a dev token in
     localStorage stands in for the Identity login. On the live site
     Netlify verifies every token server-side, so this changes nothing there. */
  function devToken() {
    return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? localStorage.getItem("adm-dev-token") : null;
  }

  function token() {
    var dev = devToken();
    if (dev) return Promise.resolve(dev);
    var u = identity && identity.currentUser();
    return u ? u.jwt() : Promise.reject(new Error("Su sesión terminó. Inicie sesión de nuevo."));
  }

  function api(method, query, body) {
    return token().then(function (jwt) {
      return fetch(API + (query ? "?" + query : ""), {
        method: method,
        headers: Object.assign({ Authorization: "Bearer " + jwt }, body ? { "Content-Type": "application/json" } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) {
          var err = new Error(data.error || "No se pudo completar la operación. Intente de nuevo.");
          err.status = r.status;
          throw err;
        }
        return data;
      });
    });
  }

  /* Photos already on the live site load directly; photos only in the
     draft are fetched through the API (with the login token). */
  var blobCache = {};
  function setImg(img, path) {
    if (!path) return;
    img.onerror = function () {
      img.onerror = null;
      if (blobCache[path]) { img.src = blobCache[path]; return; }
      token().then(function (jwt) {
        return fetch(API + "?action=photo&path=" + encodeURIComponent(path), { headers: { Authorization: "Bearer " + jwt } });
      }).then(function (r) { if (!r.ok) throw new Error(); return r.blob(); })
        .then(function (b) { blobCache[path] = URL.createObjectURL(b); img.src = blobCache[path]; })
        .catch(function () { img.alt = "Foto no disponible"; });
    };
    img.src = path;
  }

  function thumbHTML(path, cls) {
    return path
      ? '<div class="' + cls + '"><img data-src="' + esc(path) + '" alt=""></div>'
      : '<div class="' + cls + '">Foto pendiente</div>';
  }

  function hydrateImages(root) {
    root.querySelectorAll("img[data-src]").forEach(function (img) {
      setImg(img, img.getAttribute("data-src"));
      img.removeAttribute("data-src");
    });
  }

  /* ───────────── load ───────────── */

  function showLogin() {
    $("adm-loading").hidden = true;
    $("adm-app").hidden = true;
    $("adm-user").hidden = true;
    $("adm-login").hidden = false;
  }

  function load() {
    $("adm-login").hidden = true;
    $("adm-loading").hidden = false;
    $("adm-loading").textContent = "Cargando…";
    return api("GET").then(function (data) {
      S.user = data.user;
      S.content = data.content;
      S.draft = data.draft;
      S.photos = null;
      $("adm-hello").textContent = "Hola, " + data.user.name;
      $("adm-user").hidden = false;
      $("adm-loading").hidden = true;
      $("adm-app").hidden = false;
      render();
    }).catch(function (err) {
      if (err.status === 401) return showLogin();
      $("adm-loading").hidden = false;
      $("adm-loading").textContent = err.message;
      $("adm-user").hidden = false;
    });
  }

  /* ───────────── publish bar ───────────── */

  function renderPublishBar() {
    var bar = $("adm-publish");
    if (!S.draft.exists) {
      bar.className = "adm-publish adm-publish--clean";
      bar.innerHTML = "<span>✓ Todo está publicado. El sitio muestra exactamente lo que ve aquí.</span>";
      return;
    }
    var names = [];
    S.draft.changes.forEach(function (f) {
      var n = SECTION_NAMES[f] || (f.indexOf("images/") === 0 ? "Fotos" : null);
      if (n && names.indexOf(n) === -1) names.push(n);
    });
    bar.className = "adm-publish adm-publish--draft";
    bar.innerHTML =
      '<div><strong>Tiene cambios guardados que todavía no se ven en el sitio.</strong>' +
      (names.length ? "Secciones con cambios: " + esc(names.join(", ")) + "." : "") + "</div>" +
      '<div class="adm-publish__actions">' +
        '<button type="button" class="btn btn--primary" id="adm-do-publish">Publicar cambios</button>' +
        '<button type="button" class="btn btn--ghost btn--small" id="adm-do-discard">Descartar cambios</button>' +
      "</div>";
    $("adm-do-publish").onclick = publish;
    $("adm-do-discard").onclick = discard;
  }

  function publish() {
    if (!leaveOk()) return;
    if (!confirm("¿Publicar ahora todos los cambios guardados?\n\nAparecerán en el sitio en 1 a 2 minutos.")) return;
    var btn = $("adm-do-publish");
    busy(btn, true, "Publicando…");
    api("POST", null, { action: "publish" }).then(function () {
      toast("¡Publicado! El sitio se actualiza en 1 a 2 minutos.");
      S.editing = null;
      return load();
    }).catch(function (err) { busy(btn, false); toast(err.message, true); });
  }

  function discard() {
    if (!confirm("¿Descartar todos los cambios que aún no se han publicado?\n\nEl sitio no cambia. Esto no se puede deshacer.")) return;
    var btn = $("adm-do-discard");
    busy(btn, true, "Descartando…");
    api("POST", null, { action: "discard" }).then(function () {
      toast("Cambios descartados.");
      S.editing = null; S.dirty = false;
      return load();
    }).catch(function (err) { busy(btn, false); toast(err.message, true); });
  }

  /* ───────────── navigation ───────────── */

  function leaveOk() {
    return !S.dirty || confirm("Tiene cambios sin guardar en este formulario. ¿Salir sin guardarlos?");
  }

  window.addEventListener("beforeunload", function (e) {
    if (S.dirty) { e.preventDefault(); e.returnValue = ""; }
  });

  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!leaveOk()) return;
      S.dirty = false;
      S.tab = b.getAttribute("data-tab");
      S.editing = null;
      render();
    });
  });

  function render() {
    renderPublishBar();
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-tab") === S.tab ? "true" : "false");
    });
    var panel = $("adm-panel");
    if (S.editing) renderEditor(panel);
    else if (S.tab === "cursos") renderCourses(panel);
    else if (S.tab === "fotos") renderPhotos(panel);
    else renderFixedList(panel, S.tab);
    hydrateImages(panel);
    window.scrollTo(0, 0);
  }

  /* ───────────── list views ───────────── */

  function formatDate(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || "");
    if (!m) return "Fecha por confirmar";
    return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function isPast(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || "");
    if (!m) return false;
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return new Date(+m[1], +m[2] - 1, +m[3]) < t;
  }

  function renderCourses(panel) {
    var items = S.content.cursos.data.items.slice().sort(function (a, b) { return (a.date || "9") < (b.date || "9") ? -1 : 1; });
    panel.innerHTML =
      '<div class="adm-form__head"><h2 class="adm-h2" style="margin:0">Cursos y talleres</h2><span class="adm-spacer" style="flex:1"></span>' +
        '<button type="button" class="btn btn--primary btn--small" id="adm-new-course">+ Nuevo curso</button></div>' +
      '<p class="adm-intro">Solo los cursos marcados como <b>Visible en el sitio</b> y con fecha de hoy en adelante aparecen en la página. Mientras no haya ninguno, el sitio muestra «No hay cursos programados en este momento».</p>' +
      (items.length ? '<div class="adm-list">' + items.map(function (c) {
        var visible = c.status === "publicado";
        var spots = c.spots === "" || c.spots == null ? "Cupos por confirmar" : "Inscritos: " + (c.confirmed || 0) + " de " + c.spots;
        return '<div class="adm-row">' + thumbHTML(c.image, "adm-row__thumb") +
          '<div class="adm-row__text"><span class="adm-row__name">' + esc(c.title_es) + "</span>" +
          '<span class="adm-row__meta">' +
            (visible ? '<span class="adm-badge adm-badge--on">Visible</span>' : '<span class="adm-badge adm-badge--off">Oculto</span>') +
            (isPast(c.date) ? '<span class="adm-badge adm-badge--off">Ya pasó</span>' : "") +
            esc(formatDate(c.date)) + " · " + esc(spots) + "</span></div>" +
          '<button type="button" class="btn btn--ghost btn--small" data-edit="' + esc(c.id) + '">Editar</button></div>';
      }).join("") + "</div>"
      : '<div class="adm-upload-box">Todavía no hay cursos. Pulse <b>+ Nuevo curso</b> para crear el primero.</div>');
    $("adm-new-course").onclick = function () { S.editing = { file: "cursos", id: null }; render(); };
    panel.querySelectorAll("[data-edit]").forEach(function (b) {
      b.onclick = function () { S.editing = { file: "cursos", id: b.getAttribute("data-edit") }; render(); };
    });
  }

  function renderFixedList(panel, file) {
    var isProd = file === "productos";
    var items = S.content[file].data.items;
    panel.innerHTML =
      '<h2 class="adm-h2">' + (isProd ? "Productos SALAMI" : "Experiencias temáticas") + "</h2>" +
      '<p class="adm-intro">' + (isProd
        ? "Las seis líneas de producto. Lo que deje vacío se muestra en el sitio como «pendiente de confirmar» — nunca escriba precios o especificaciones sin confirmar."
        : "Las nueve experiencias de la sección corporativa. Si una no tiene foto o descripción confirmada, déjela vacía: el sitio muestra «Foto pendiente» y «pendiente de confirmar».") + "</p>" +
      '<div class="adm-list">' + items.map(function (it) {
        var flags = [];
        if (isProd) {
          if (!it.price) flags.push("Precio pendiente");
          if (!it.specs_es && !it.specs_en) flags.push("Especificaciones pendientes");
        } else if (!it.desc_es && !it.desc_en) flags.push("Descripción pendiente");
        if (!it.image) flags.push("Foto pendiente");
        return '<div class="adm-row">' + thumbHTML(it.image, "adm-row__thumb") +
          '<div class="adm-row__text"><span class="adm-row__name">' + esc(it.name_es) + "</span>" +
          '<span class="adm-row__meta">' + (flags.length
            ? flags.map(function (f) { return '<span class="adm-badge adm-badge--pending">' + f + "</span>"; }).join("")
            : (isProd ? "Precio: " + esc(it.price) : "Completa")) + "</span></div>" +
          '<button type="button" class="btn btn--ghost btn--small" data-edit="' + esc(it.id) + '">Editar</button></div>';
      }).join("") + "</div>";
    panel.querySelectorAll("[data-edit]").forEach(function (b) {
      b.onclick = function () { S.editing = { file: file, id: b.getAttribute("data-edit") }; render(); };
    });
  }

  /* ───────────── editors ───────────── */

  var FORMS = {
    cursos: [
      { name: "status", label: "¿Se ve en el sitio?", type: "visibility", full: true },
      { section: "Información del curso" },
      { name: "title_es", label: "Título", lang: "ES", required: true, full: false },
      { name: "title_en", label: "Título", lang: "EN", hint: "Obligatorio para que el curso pueda verse en el sitio." },
      { name: "date", label: "Fecha", type: "date", hint: "Vacía = «Por confirmar»." },
      { name: "price", label: "Precio", hint: "Tal como debe verse, ej.: $350.000 COP. Vacío = «Por confirmar»." },
      { name: "level_es", label: "Nivel", lang: "ES", hint: "Ej.: Todos los niveles" },
      { name: "level_en", label: "Nivel", lang: "EN", hint: "Ej.: All levels" },
      { section: "Cupos e inscripciones" },
      { name: "spots", label: "Cupos totales", type: "number", hint: "Vacío = «Por confirmar»." },
      { name: "confirmed", label: "Inscripciones confirmadas", type: "counter", hint: "Súmele 1 cuando el equipo verifique una transferencia. El sitio muestra los cupos disponibles y «Cupos agotados» al llenarse. No anote aquí nombres ni datos personales." },
      { section: "Descripción y foto" },
      { name: "desc_es", label: "Descripción", lang: "ES", type: "textarea", full: true },
      { name: "desc_en", label: "Descripción", lang: "EN", type: "textarea", full: true },
      { name: "image", label: "Foto", type: "photo", full: true }
    ],
    productos: [
      { name: "name_es", label: "Nombre", lang: "ES", required: true },
      { name: "name_en", label: "Nombre", lang: "EN", required: true },
      { name: "price", label: "Precio", full: true, hint: "Tal como debe verse, ej.: Desde $25.000 COP. Vacío = «pendiente de confirmar»." },
      { name: "specs_es", label: "Especificaciones", lang: "ES", type: "textarea", full: true, hint: "Vacío = «pendientes de confirmar». Una característica por línea." },
      { name: "specs_en", label: "Especificaciones", lang: "EN", type: "textarea", full: true },
      { name: "image", label: "Foto", type: "photo", full: true }
    ],
    experiencias: [
      { name: "name_es", label: "Nombre", lang: "ES", required: true },
      { name: "name_en", label: "Nombre", lang: "EN", required: true },
      { name: "desc_es", label: "Descripción", lang: "ES", type: "textarea", full: true, hint: "Vacía = «Descripción pendiente de confirmar»." },
      { name: "desc_en", label: "Descripción", lang: "EN", type: "textarea", full: true },
      { name: "image", label: "Foto", type: "photo", full: true, hint: "Vacía = «Foto pendiente». Use solo fotos reales." }
    ]
  };

  function fieldHTML(f, val) {
    if (f.section) return '<h3 class="adm-section-title">' + esc(f.section) + "</h3>";
    var id = "fld-" + f.name;
    var label = '<label for="' + id + '">' + esc(f.label) + (f.lang ? '<span class="adm-lang">' + f.lang + "</span>" : "") + (f.required ? " *" : "") + "</label>";
    var hint = f.hint ? '<span class="adm-hint">' + esc(f.hint) + "</span>" : "";
    var cls = "adm-field" + (f.full ? " adm-field--full" : "");
    var v = val == null ? "" : val;
    var input;
    switch (f.type) {
      case "textarea":
        input = '<textarea id="' + id + '" name="' + f.name + '">' + esc(v) + "</textarea>"; break;
      case "date":
        input = '<input type="date" id="' + id + '" name="' + f.name + '" value="' + esc(v) + '">'; break;
      case "number":
        input = '<input type="number" min="0" step="1" inputmode="numeric" id="' + id + '" name="' + f.name + '" value="' + esc(v) + '">'; break;
      case "counter":
        input = '<div class="adm-counter"><button type="button" data-step="-1" aria-label="Restar uno">−</button>' +
          '<input type="number" min="0" step="1" inputmode="numeric" id="' + id + '" name="' + f.name + '" value="' + esc(v === "" ? 0 : v) + '">' +
          '<button type="button" data-step="1" aria-label="Sumar uno">+</button></div>'; break;
      case "visibility":
        return '<div class="' + cls + '"><span class="adm-label">' + esc(f.label) + '</span><div class="adm-toggle">' +
          '<label><input type="radio" name="status" value="borrador"' + (v !== "publicado" ? " checked" : "") + "><span>No, oculto por ahora</span></label>" +
          '<label><input type="radio" name="status" value="publicado"' + (v === "publicado" ? " checked" : "") + "><span>Sí, visible en el sitio</span></label>" +
          '</div><span class="adm-hint">Aun visible, el curso solo aparece en el sitio después de pulsar «Publicar cambios».</span></div>';
      case "photo":
        return '<div class="' + cls + '"><span class="adm-label">' + esc(f.label) + "</span>" +
          '<div class="adm-photo"><div class="adm-photo__preview" id="photo-preview"></div>' +
          '<div class="adm-photo__buttons">' +
            '<label class="btn btn--ghost btn--small" style="cursor:pointer">Subir foto nueva<input type="file" accept="image/*" id="photo-file" hidden></label>' +
            '<button type="button" class="btn btn--ghost btn--small" id="photo-pick">Elegir de la galería</button>' +
            '<button type="button" class="adm-link" id="photo-clear">Quitar foto</button>' +
          '</div></div><input type="hidden" name="image" id="fld-image" value="' + esc(v) + '">' + hint + "</div>";
      default:
        input = '<input type="text" id="' + id + '" name="' + f.name + '" value="' + esc(v) + '">';
    }
    return '<div class="' + cls + '">' + label + input + hint + "</div>";
  }

  function currentItem() {
    var e = S.editing;
    var items = S.content[e.file].data.items;
    if (e.id === null) {
      return { id: "", status: "borrador", title_es: "", title_en: "", date: "", price: "", spots: "", confirmed: 0, level_es: "Todos los niveles", level_en: "All levels", desc_es: "", desc_en: "", image: "" };
    }
    return items.filter(function (it) { return it.id === e.id; })[0];
  }

  function renderEditor(panel) {
    var e = S.editing;
    var item = currentItem();
    if (!item) { S.editing = null; return render(); }
    var isNew = e.id === null;
    var title = e.file === "cursos" ? (isNew ? "Nuevo curso" : "Editar curso") : item.name_es;
    panel.innerHTML =
      '<form class="adm-form" id="adm-form" novalidate>' +
        '<div class="adm-form__head"><button type="button" class="adm-link" id="adm-back">← Volver a la lista</button></div>' +
        '<div class="adm-form__head"><h2>' + esc(title) + "</h2></div>" +
        '<div class="adm-grid">' + FORMS[e.file].map(function (f) { return fieldHTML(f, item[f.name]); }).join("") + "</div>" +
        '<div class="adm-actions">' +
          '<button type="submit" class="btn btn--primary" id="adm-save">Guardar borrador</button>' +
          '<span class="adm-dirty" id="adm-dirty-flag" hidden>Cambios sin guardar</span>' +
          '<span class="adm-spacer"></span>' +
          (e.file === "cursos" && !isNew ? '<button type="button" class="btn btn--danger btn--small" id="adm-delete">Eliminar curso</button>' : "") +
        "</div>" +
        '<p class="adm-hint" style="margin-top:12px">«Guardar borrador» guarda sin cambiar el sitio. Cuando termine, pulse «Publicar cambios» arriba para que todo aparezca en el sitio de una vez.</p>' +
      "</form>";

    var form = $("adm-form");
    S.dirty = false;
    var markDirty = function () { S.dirty = true; $("adm-dirty-flag").hidden = false; };
    form.addEventListener("input", markDirty);
    form.addEventListener("change", markDirty);

    $("adm-back").onclick = function () {
      if (!leaveOk()) return;
      S.dirty = false; S.editing = null; render();
    };

    form.querySelectorAll("[data-step]").forEach(function (b) {
      b.onclick = function () {
        var inp = b.parentNode.querySelector("input");
        inp.value = Math.max(0, (parseInt(inp.value, 10) || 0) + parseInt(b.getAttribute("data-step"), 10));
        markDirty();
      };
    });

    if ($("fld-image")) wirePhotoField(markDirty);

    form.onsubmit = function (ev) {
      ev.preventDefault();
      saveItem(form);
    };

    if ($("adm-delete")) $("adm-delete").onclick = function () {
      if (!confirm("¿Eliminar este curso?\n\nSe quitará del sitio cuando publique los cambios.")) return;
      var items = S.content.cursos.data.items.filter(function (c) { return c.id !== e.id; });
      send("cursos", items, $("adm-delete"), "Curso eliminado del borrador. Pulse «Publicar cambios» para quitarlo del sitio.");
    };
  }

  function readForm(form) {
    var out = {};
    var fd = new FormData(form);
    fd.forEach(function (v, k) { if (k !== "") out[k] = typeof v === "string" ? v.trim() : v; });
    return out;
  }

  function slug(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
  }

  function saveItem(form) {
    var e = S.editing;
    var vals = readForm(form);
    var items = S.content[e.file].data.items.slice();

    if (e.file === "cursos") {
      if (!vals.title_es) return toast("Escriba el título del curso en español.", true);
      if (vals.status === "publicado" && !vals.title_en) return toast("Para que el curso se vea en el sitio, escriba también el título en inglés.", true);
      vals.spots = vals.spots === "" ? "" : parseInt(vals.spots, 10);
      vals.confirmed = parseInt(vals.confirmed, 10) || 0;
      if (vals.spots !== "" && vals.confirmed > vals.spots) {
        if (!confirm("Hay más inscripciones confirmadas (" + vals.confirmed + ") que cupos (" + vals.spots + "). ¿Guardar de todas formas?")) return;
      }
    } else {
      var missing = FORMS[e.file].filter(function (f) { return f.required && !vals[f.name]; })[0];
      if (missing) return toast("Falta completar: " + missing.label + " (" + missing.lang + ").", true);
    }

    if (e.id === null) {
      var base = slug(vals.title_es + (vals.date ? "-" + vals.date : "")) || "curso";
      var id = base, n = 2;
      var taken = function (x) { return items.some(function (c) { return c.id === x; }); };
      while (taken(id)) id = base + "-" + n++;
      vals.id = id;
      items.unshift(vals);
      e.id = id;
    } else {
      items = items.map(function (it) { return it.id === e.id ? Object.assign({}, it, vals, { id: it.id }) : it; });
    }
    send(e.file, items, $("adm-save"), "Guardado como borrador. Pulse «Publicar cambios» cuando quiera que aparezca en el sitio.");
  }

  function send(file, items, btn, okMsg) {
    busy(btn, true);
    api("POST", null, { action: "save", file: file, sha: S.content[file].sha, data: { items: items } }).then(function (res) {
      S.content[file] = { data: res.data, sha: res.sha };
      S.draft.exists = true;
      if (S.draft.changes.indexOf("content/" + file + ".json") === -1) S.draft.changes.push("content/" + file + ".json");
      S.dirty = false;
      S.editing = null;
      render();
      toast(okMsg);
    }).catch(function (err) { busy(btn, false); toast(err.message, true); });
  }

  /* ───────────── photos ───────────── */

  function setPreview(path) {
    var box = $("photo-preview");
    if (!box) return;
    box.innerHTML = path ? "<img alt=\"\">" : "Foto pendiente";
    if (path) setImg(box.querySelector("img"), path);
    $("photo-clear").hidden = !path;
  }

  function wirePhotoField(markDirty) {
    var hidden = $("fld-image");
    setPreview(hidden.value);
    var setValue = function (p) { hidden.value = p; setPreview(p); markDirty(); };
    $("photo-clear").onclick = function () { setValue(""); };
    $("photo-pick").onclick = function () { openPicker(setValue); };
    $("photo-file").onchange = function () {
      var file = this.files && this.files[0];
      this.value = "";
      if (!file) return;
      var label = this.parentNode;
      uploadPhoto(file, label).then(function (p) {
        setValue(p);
        toast("Foto subida. Pulse «Guardar borrador» para usarla aquí.");
      });
    };
  }

  /* Resize in the browser (max 1600 px, JPEG) so uploads are small and
     fast even from a phone camera. */
  function resize(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 1600, w = img.naturalWidth, h = img.naturalHeight;
        var scale = Math.min(1, max / Math.max(w, h));
        var c = document.createElement("canvas");
        c.width = Math.round(w * scale); c.height = Math.round(h * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.85).split(",")[1]);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("No se pudo leer esa foto. Pruebe con una foto JPG o PNG.")); };
      img.src = url;
    });
  }

  function uploadPhoto(file, btn) {
    var label = btn && btn.firstChild;
    var old = label && label.textContent;
    if (label) label.textContent = "Subiendo foto…";
    return resize(file).then(function (b64) {
      return api("POST", null, { action: "upload", name: file.name, data: b64 });
    }).then(function (res) {
      if (label) label.textContent = old;
      S.photos = null;
      S.draft.exists = true;
      if (S.draft.changes.indexOf("images/uploads") === -1) S.draft.changes.push("images/uploads");
      renderPublishBar();
      return res.path;
    }).catch(function (err) {
      if (label) label.textContent = old;
      toast(err.message, true);
      throw err;
    });
  }

  function loadPhotos() {
    if (S.photos) return Promise.resolve(S.photos);
    return api("GET", "action=photos").then(function (d) { S.photos = d.photos; return d.photos; });
  }

  function galleryHTML(photos, clickable) {
    if (!photos.length) return '<p class="adm-intro">Todavía no hay fotos.</p>';
    return photos.map(function (p) {
      var inner = '<div class="adm-gallery__img"><img data-src="' + esc(p.path) + '" alt="" loading="lazy"></div><figcaption>' + esc(p.name) + "</figcaption>";
      return "<figure>" + (clickable ? '<button type="button" data-path="' + esc(p.path) + '">' + inner + "</button>" : inner) + "</figure>";
    }).join("");
  }

  function openPicker(onPick) {
    var modal = $("adm-picker"), grid = $("adm-picker-grid");
    grid.innerHTML = "<p>Cargando fotos…</p>";
    modal.hidden = false;
    loadPhotos().then(function (photos) {
      grid.innerHTML = galleryHTML(photos, true);
      hydrateImages(grid);
      grid.querySelectorAll("[data-path]").forEach(function (b) {
        b.onclick = function () { modal.hidden = true; onPick(b.getAttribute("data-path")); };
      });
    }).catch(function (err) { grid.innerHTML = "<p>" + esc(err.message) + "</p>"; });
  }
  document.querySelectorAll("[data-close-picker]").forEach(function (b) { b.onclick = function () { $("adm-picker").hidden = true; }; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $("adm-picker").hidden = true; });

  function renderPhotos(panel) {
    panel.innerHTML =
      '<h2 class="adm-h2">Fotos</h2>' +
      '<p class="adm-intro">Todas las fotos del sitio. Puede subir fotos aquí y luego elegirlas desde un curso, producto o experiencia con «Elegir de la galería».</p>' +
      '<div class="adm-upload-box"><label class="btn btn--primary" style="cursor:pointer">Subir fotos<input type="file" accept="image/*" multiple id="gal-file" hidden></label>' +
      '<p class="adm-hint" style="margin-top:10px">Las fotos se reducen automáticamente para que carguen rápido.</p></div>' +
      '<div class="adm-gallery" id="gal-grid"><p>Cargando fotos…</p></div>';
    $("gal-file").onchange = function () {
      var files = Array.prototype.slice.call(this.files || []);
      this.value = "";
      var label = this.parentNode;
      files.reduce(function (p, f) { return p.then(function () { return uploadPhoto(f, label); }); }, Promise.resolve())
        .then(function () { toast(files.length > 1 ? "Fotos subidas." : "Foto subida."); renderPhotos(panel); })
        .catch(function () {});
    };
    loadPhotos().then(function (photos) {
      $("gal-grid").innerHTML = galleryHTML(photos, false);
      hydrateImages($("gal-grid"));
    }).catch(function (err) { $("gal-grid").innerHTML = "<p>" + esc(err.message) + "</p>"; });
  }

  /* ───────────── start ───────────── */

  $("adm-login-btn").onclick = function () { identity && identity.open("login"); };
  $("adm-logout").onclick = function () {
    if (!leaveOk()) return;
    S.dirty = false;
    if (devToken()) { localStorage.removeItem("adm-dev-token"); return location.reload(); }
    identity && identity.logout();
  };

  if (devToken()) { load(); return; }

  if (!identity) {
    $("adm-loading").textContent = "No se pudo cargar el inicio de sesión. Revise su conexión a internet y recargue la página.";
    return;
  }
  identity.setLocale && identity.setLocale("es");
  var initDone = false;
  identity.on("init", function (user) { initDone = true; user ? load() : showLogin(); });
  /* If Identity can't answer (offline, or not enabled yet), don't leave
     the page stuck on "Cargando…": show the login button anyway. */
  setTimeout(function () { if (!initDone && !S.user) showLogin(); }, 6000);
  identity.on("login", function () { identity.close(); load(); });
  identity.on("logout", function () { S.user = null; showLogin(); });
})();
