/* SALAMI admin API — the only code that can change the website's content.
 *
 * Who can call it: a user logged in with Netlify Identity (invite-only),
 * whose email is in ADMIN_EMAILS or who has the "admin" role in Identity.
 * Netlify verifies the login token before this code runs and passes the
 * user in context.clientContext.user; no user => 401.
 *
 * What it does: reads/writes content/*.json and photos in the GitHub repo
 * with a token that never leaves the server (env GITHUB_TOKEN).
 *   - Every "Guardar" commits to the draft branch (DRAFT_BRANCH). Netlify
 *     only builds BASE_BRANCH, so drafts cost no deploys/credits.
 *   - "Publicar" merges the draft branch into BASE_BRANCH: one commit,
 *     one Netlify deploy, however many things were edited.
 *   - "Descartar" deletes the draft branch.
 *
 * Environment variables (Netlify > Project configuration > Environment):
 *   GITHUB_TOKEN   fine-grained token, this repo only, Contents: read/write (secret)
 *   GITHUB_REPO    owner/name            (default catyobi/salami-website)
 *   BASE_BRANCH    published branch      (default main)
 *   DRAFT_BRANCH   draft branch          (default borrador)
 *   ADMIN_EMAILS   comma-separated emails allowed to edit
 */
"use strict";

const REPO = process.env.GITHUB_REPO || "catyobi/salami-website";
const BASE = process.env.BASE_BRANCH || "main";
const DRAFT = process.env.DRAFT_BRANCH || "borrador";
const TOKEN = process.env.GITHUB_TOKEN || "";
const ADMINS = (process.env.ADMIN_EMAILS || "")
  .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

/* Commits show this identity in the public repo, never an editor's email. */
const AUTHOR = { name: "SALAMI Admin", email: "admin@salami-pasion-parrilla.invalid" };

const FILES = {
  experiencias: "content/experiencias.json",
  cursos: "content/cursos.json",
  productos: "content/productos.json"
};

/* The 9 experiences and 6 product lines are fixed; only their content changes. */
const EXP_IDS = ["res", "cerdo", "mariscos", "paella", "cordero", "res2", "norteamericanos", "pizza", "mexicana"];
const PROD_IDS = ["briq-parrilla", "briq-barril", "pellets", "equipos-bbq", "resistencias", "chimeneas"];

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/* ───────────────────────── helpers ───────────────────────── */

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function reply(status, body, extraHeaders) {
  return {
    statusCode: status,
    headers: Object.assign({
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }, extraHeaders || {}),
    body: JSON.stringify(body)
  };
}

async function gh(path, opts) {
  opts = opts || {};
  const headers = {
    Authorization: "Bearer " + TOKEN,
    Accept: opts.accept || "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "salami-admin"
  };
  if (opts.body) headers["Content-Type"] = "application/json";
  const res = await fetch("https://api.github.com/repos/" + REPO + path, {
    method: opts.method || "GET",
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  if (opts.raw) return { status: res.status, ok: res.ok, buffer: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") };
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = { message: text }; }
  return { status: res.status, ok: res.ok, data };
}

function ghFail(what, r) {
  console.error("GitHub error:", what, r.status, r.data && r.data.message);
  if (r.status === 401 || r.status === 403) {
    return new HttpError(502, "El sitio no tiene permiso para guardar en GitHub. Avise a su desarrolladora (token de GitHub vencido o sin permisos).");
  }
  return new HttpError(502, "No se pudo completar la operación (" + what + "). Intente de nuevo en un momento.");
}

async function branchExists(name) {
  const r = await gh("/branches/" + encodeURIComponent(name));
  if (r.status === 404) return false;
  if (!r.ok) throw ghFail("leer rama", r);
  return true;
}

async function ensureDraft() {
  if (await branchExists(DRAFT)) return;
  const base = await gh("/git/ref/heads/" + encodeURIComponent(BASE));
  if (!base.ok) throw ghFail("leer rama publicada", base);
  const r = await gh("/git/refs", { method: "POST", body: { ref: "refs/heads/" + DRAFT, sha: base.data.object.sha } });
  if (!r.ok && r.status !== 422) throw ghFail("crear borrador", r); // 422 = created meanwhile
}

async function readJSONFile(path, ref) {
  const r = await gh("/contents/" + path + "?ref=" + encodeURIComponent(ref));
  if (!r.ok) throw ghFail("leer " + path, r);
  const text = Buffer.from(r.data.content, "base64").toString("utf8");
  return { data: JSON.parse(text), sha: r.data.sha };
}

async function putFile(path, buffer, message, sha) {
  const body = { message, content: buffer.toString("base64"), branch: DRAFT, author: AUTHOR, committer: AUTHOR };
  if (sha) body.sha = sha;
  const r = await gh("/contents/" + path, { method: "PUT", body });
  if (r.status === 409 || r.status === 422) {
    throw new HttpError(409, "Otra persona guardó cambios mientras usted editaba. Recargue la página para ver la versión más reciente.");
  }
  if (!r.ok) throw ghFail("guardar " + path, r);
  return r.data.content.sha;
}

function editorName(user) {
  const meta = user.user_metadata || {};
  return (meta.full_name || "administrador").toString().slice(0, 60);
}

/* ───────────────────────── validation ───────────────────────── */

function str(v, max, field, required) {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string") throw new HttpError(400, "Campo inválido: " + field);
  v = v.replace(/\r\n/g, "\n").trim();
  if (v.length > max) throw new HttpError(400, "El campo «" + field + "» es demasiado largo (máximo " + max + " caracteres).");
  if (required && !v) throw new HttpError(400, "Falta completar: " + field);
  return v;
}

function image(v, field) {
  v = str(v, 300, field);
  if (!v) return "";
  if (!/^\/images\/[A-Za-z0-9._\/-]+\.(jpe?g|png|webp)$/i.test(v) || v.indexOf("..") !== -1) {
    throw new HttpError(400, "Foto inválida en «" + field + "».");
  }
  return v;
}

function count(v, field) {
  if (v === "" || v === null || v === undefined) return "";
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > 100000) throw new HttpError(400, "«" + field + "» debe ser un número entero.");
  return n;
}

function date(v) {
  v = str(v, 10, "Fecha");
  if (!v) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.getUTCMonth() !== +m[2] - 1) throw new HttpError(400, "Fecha inválida.");
  return v;
}

function itemsOf(data) {
  if (!data || !Array.isArray(data.items)) throw new HttpError(400, "Contenido inválido.");
  return data.items;
}

function fixedIds(items, ids, label) {
  if (items.length !== ids.length || items.some((it, i) => !it || it.id !== ids[i])) {
    throw new HttpError(400, "La lista de " + label + " no se puede cambiar desde aquí.");
  }
}

const VALIDATE = {
  experiencias(data) {
    const items = itemsOf(data);
    fixedIds(items, EXP_IDS, "experiencias");
    return { items: items.map((it) => ({
      id: it.id,
      image: image(it.image, "Foto"),
      name_es: str(it.name_es, 150, "Nombre (español)", true),
      name_en: str(it.name_en, 150, "Nombre (inglés)", true),
      desc_es: str(it.desc_es, 5000, "Descripción (español)"),
      desc_en: str(it.desc_en, 5000, "Descripción (inglés)")
    })) };
  },
  productos(data) {
    const items = itemsOf(data);
    fixedIds(items, PROD_IDS, "productos");
    return { items: items.map((it) => ({
      id: it.id,
      name_es: str(it.name_es, 150, "Nombre (español)", true),
      name_en: str(it.name_en, 150, "Nombre (inglés)", true),
      price: str(it.price, 80, "Precio"),
      specs_es: str(it.specs_es, 3000, "Especificaciones (español)"),
      specs_en: str(it.specs_en, 3000, "Especificaciones (inglés)"),
      image: image(it.image, "Foto")
    })) };
  },
  cursos(data) {
    const items = itemsOf(data);
    if (items.length > 200) throw new HttpError(400, "Demasiados cursos.");
    const seen = new Set();
    return { items: items.map((it) => {
      const id = str(it && it.id, 80, "Dirección del curso", true);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new HttpError(400, "La dirección del curso solo puede tener minúsculas, números y guiones.");
      if (seen.has(id)) throw new HttpError(400, "Hay dos cursos con la misma dirección: " + id);
      seen.add(id);
      const status = it.status === "publicado" ? "publicado" : "borrador";
      const visible = status === "publicado";
      return {
        id,
        status,
        title_es: str(it.title_es, 150, "Título (español)", true),
        title_en: str(it.title_en, 150, "Título (inglés)", visible),
        date: date(it.date),
        price: str(it.price, 80, "Precio"),
        spots: count(it.spots, "Cupos totales"),
        confirmed: count(it.confirmed, "Inscripciones confirmadas") || 0,
        level_es: str(it.level_es, 80, "Nivel (español)"),
        level_en: str(it.level_en, 80, "Nivel (inglés)"),
        desc_es: str(it.desc_es, 5000, "Descripción (español)"),
        desc_en: str(it.desc_en, 5000, "Descripción (inglés)"),
        image: image(it.image, "Foto")
      };
    }) };
  }
};

function sniffImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP") return "webp";
  return null;
}

function slugify(name) {
  return (name || "foto").toString().toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 40) || "foto";
}

/* ───────────────────────── actions ───────────────────────── */

async function getState(user) {
  const hasDraft = await branchExists(DRAFT);
  const ref = hasDraft ? DRAFT : BASE;
  const content = {};
  for (const key of Object.keys(FILES)) content[key] = await readJSONFile(FILES[key], ref);
  let changes = [];
  if (hasDraft) {
    const cmp = await gh("/compare/" + encodeURIComponent(BASE) + "..." + encodeURIComponent(DRAFT));
    if (!cmp.ok) throw ghFail("comparar borrador", cmp);
    changes = (cmp.data.files || []).map((f) => f.filename);
  }
  return {
    user: { name: editorName(user), email: user.email },
    draft: { exists: hasDraft && changes.length > 0, changes },
    content
  };
}

async function save(body, user) {
  const key = body.file;
  if (!FILES[key]) throw new HttpError(400, "Sección desconocida.");
  const clean = VALIDATE[key](body.data);
  await ensureDraft();
  const current = await readJSONFile(FILES[key], DRAFT);
  if (body.sha && body.sha !== current.sha) {
    throw new HttpError(409, "Otra persona guardó cambios en esta sección mientras usted editaba. Recargue la página para ver la versión más reciente.");
  }
  const buf = Buffer.from(JSON.stringify(clean, null, 2) + "\n", "utf8");
  const sha = await putFile(FILES[key], buf, "Borrador: actualiza " + key + " (" + editorName(user) + ")", current.sha);
  return { ok: true, sha, data: clean };
}

async function upload(body, user) {
  if (typeof body.data !== "string") throw new HttpError(400, "No llegó ninguna foto.");
  const buf = Buffer.from(body.data, "base64");
  if (!buf.length) throw new HttpError(400, "La foto está vacía.");
  if (buf.length > MAX_UPLOAD_BYTES) throw new HttpError(413, "La foto es demasiado pesada (máximo 5 MB).");
  const ext = sniffImage(buf);
  if (!ext) throw new HttpError(400, "Ese archivo no es una foto (JPG, PNG o WebP).");
  const stamp = new Date().toISOString().slice(0, 10);
  const rand = Math.random().toString(36).slice(2, 7);
  const path = "images/uploads/" + stamp + "-" + slugify(body.name) + "-" + rand + "." + ext;
  await ensureDraft();
  await putFile(path, buf, "Borrador: sube foto " + path.split("/").pop() + " (" + editorName(user) + ")");
  return { ok: true, path: "/" + path };
}

async function listPhotos() {
  const ref = (await branchExists(DRAFT)) ? DRAFT : BASE;
  const out = [];
  for (const dir of ["images", "images/uploads"]) {
    const r = await gh("/contents/" + dir + "?ref=" + encodeURIComponent(ref));
    if (r.status === 404) continue;
    if (!r.ok) throw ghFail("listar fotos", r);
    r.data.filter((f) => f.type === "file" && /\.(jpe?g|png|webp)$/i.test(f.name))
      .forEach((f) => out.push({ path: "/" + f.path, name: f.name, size: f.size }));
  }
  out.sort((a, b) => b.path.localeCompare(a.path));
  return { photos: out };
}

/* Unpublished photos aren't on the live site yet; the admin previews them here. */
async function photo(query) {
  const p = (query.path || "").replace(/^\//, "");
  if (!/^images\/[A-Za-z0-9._\/-]+\.(jpe?g|png|webp)$/i.test(p) || p.indexOf("..") !== -1) throw new HttpError(400, "Foto inválida.");
  const ref = (await branchExists(DRAFT)) ? DRAFT : BASE;
  const r = await gh("/contents/" + p + "?ref=" + encodeURIComponent(ref), { accept: "application/vnd.github.raw", raw: true });
  if (r.status === 404) throw new HttpError(404, "Foto no encontrada.");
  if (!r.ok) throw ghFail("leer foto", r);
  const ext = sniffImage(r.buffer);
  return {
    statusCode: 200,
    headers: { "Content-Type": ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg", "Cache-Control": "private, max-age=300" },
    body: r.buffer.toString("base64"),
    isBase64Encoded: true
  };
}

/* Publishing builds the merge commit itself (Git Data API) instead of
   using GitHub's /merges shortcut: that shortcut signs the commit with the
   token owner's personal email, which would be public in the repo.
   The draft's version of every file it changed wins; the admin is the
   only writer of content/* and images/uploads/*. One commit on BASE =
   one Netlify deploy. */
async function publishOnce(user) {
  const draftRef = await gh("/git/ref/heads/" + encodeURIComponent(DRAFT));
  if (draftRef.status === 404) return false;
  if (!draftRef.ok) throw ghFail("leer borrador", draftRef);
  const draftSha = draftRef.data.object.sha;

  const cmp = await gh("/compare/" + encodeURIComponent(BASE) + "..." + encodeURIComponent(draftSha));
  if (!cmp.ok) throw ghFail("comparar borrador", cmp);
  const files = cmp.data.files || [];
  if (!cmp.data.ahead_by || !files.length) return false;
  if (files.length >= 300) throw new HttpError(409, "Hay demasiados cambios para publicar de una vez. Avise a su desarrolladora.");

  const baseRef = await gh("/git/ref/heads/" + encodeURIComponent(BASE));
  if (!baseRef.ok) throw ghFail("leer rama publicada", baseRef);
  const baseSha = baseRef.data.object.sha;
  const baseCommit = await gh("/git/commits/" + baseSha);
  if (!baseCommit.ok) throw ghFail("leer rama publicada", baseCommit);

  const entries = [];
  files.forEach((f) => {
    if (f.status === "renamed" && f.previous_filename) {
      entries.push({ path: f.previous_filename, mode: "100644", type: "blob", sha: null });
    }
    entries.push({ path: f.filename, mode: "100644", type: "blob", sha: f.status === "removed" ? null : f.sha });
  });

  const tree = await gh("/git/trees", { method: "POST", body: { base_tree: baseCommit.data.tree.sha, tree: entries } });
  if (!tree.ok) throw ghFail("preparar publicación", tree);
  const commit = await gh("/git/commits", { method: "POST", body: {
    message: "Publica cambios del administrador (" + editorName(user) + ")",
    tree: tree.data.sha,
    parents: [baseSha, draftSha],
    author: AUTHOR,
    committer: AUTHOR
  } });
  if (!commit.ok) throw ghFail("preparar publicación", commit);
  const upd = await gh("/git/refs/heads/" + encodeURIComponent(BASE), { method: "PATCH", body: { sha: commit.data.sha, force: false } });
  if (upd.status === 422) return "retry"; // BASE moved in the meantime
  if (!upd.ok) throw ghFail("publicar", upd);
  return true;
}

async function publish(user) {
  let result = await publishOnce(user);
  if (result === "retry") result = await publishOnce(user);
  if (result === "retry") throw new HttpError(409, "El sitio cambió mientras publicaba. Intente «Publicar cambios» de nuevo en un minuto; sus cambios siguen guardados.");
  const del = await gh("/git/refs/heads/" + encodeURIComponent(DRAFT), { method: "DELETE" });
  if (!del.ok && del.status !== 422 && del.status !== 404) throw ghFail("cerrar borrador", del);
  return { ok: true, published: result === true };
}

async function discard() {
  const r = await gh("/git/refs/heads/" + encodeURIComponent(DRAFT), { method: "DELETE" });
  if (!r.ok && r.status !== 422 && r.status !== 404) throw ghFail("descartar borrador", r);
  return { ok: true };
}

/* ───────────────────────── entry point ───────────────────────── */

exports.handler = async function (event, context) {
  try {
    const user = context.clientContext && context.clientContext.user;
    if (!user || !user.email) throw new HttpError(401, "Su sesión terminó. Inicie sesión de nuevo.");
    const roles = (user.app_metadata && user.app_metadata.roles) || [];
    const allowed = ADMINS.indexOf(user.email.toLowerCase()) !== -1 || roles.indexOf("admin") !== -1;
    if (!allowed) throw new HttpError(403, "Esta cuenta no tiene permiso para editar el sitio.");
    if (!TOKEN) throw new HttpError(500, "Falta configurar el acceso a GitHub (GITHUB_TOKEN). Avise a su desarrolladora.");

    const q = event.queryStringParameters || {};
    if (event.httpMethod === "GET") {
      if (q.action === "photos") return reply(200, await listPhotos());
      if (q.action === "photo") return await photo(q);
      return reply(200, await getState(user));
    }
    if (event.httpMethod !== "POST") throw new HttpError(405, "Método no permitido.");

    let body;
    try { body = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : (event.body || "{}")); }
    catch (e) { throw new HttpError(400, "Solicitud inválida."); }

    switch (body.action) {
      case "save": return reply(200, await save(body, user));
      case "upload": return reply(200, await upload(body, user));
      case "publish": return reply(200, await publish(user));
      case "discard": return reply(200, await discard());
      default: throw new HttpError(400, "Acción desconocida.");
    }
  } catch (err) {
    if (err instanceof HttpError) return reply(err.status, { error: err.message });
    console.error(err);
    return reply(500, { error: "Ocurrió un error inesperado. Intente de nuevo." });
  }
};
