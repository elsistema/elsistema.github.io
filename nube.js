// =====================================================
// NUBE: cuenta, copia en la nube, escuadra (amigos), clasificación y muro
// Servidor: Supabase. La clave de abajo es PÚBLICA (va en la app a propósito):
// las tablas están protegidas para que cada uno solo vea lo suyo y lo de sus amigos.
// =====================================================
const NUBE_URL = "https://zggwlvnofohsrsjoqnaw.supabase.co";
const NUBE_CLAVE = "sb_publishable_QGCSwoRBJwWVPt0MkMgOlw_VuNbe2Va";
const CLAVE_SESION = "eliteSesion"; // separada de los datos: la copia de seguridad no lleva tu sesión
const CLAVE_NUBE = "eliteNube";
const EDAD_MINIMA_CUENTA = 14;  // en España, edad mínima para dar tu propio consentimiento
const VERSION_CONSENTIMIENTO = 1;
const TEXTO_CONSENTIMIENTO = "Tengo " + EDAD_MINIMA_CUENTA + " años o más. Acepto que mis datos de Vencex (también mi peso, edad y rendimiento físico) " +
  "se guarden en la nube, y que mi escuadra vea mi Placa con mis marcas. Mi peso, mi email y mis notas no se comparten. Puedo borrarlo todo cuando quiera.";

let sesion = JSON.parse(localStorage.getItem(CLAVE_SESION) || "null");
let nube = Object.assign({ version: null, pendiente: false, muro: [], ultimaSubida: null },
  JSON.parse(localStorage.getItem(CLAVE_NUBE) || "{}"));
const pendienteAlAbrir = nube.pendiente; // antes de que la app toque nada al abrirse
let nubeLista = false;      // hasta comprobar la nube al abrir, no se sube nada
let temporizadorSubida = null;
let escuadra = null;        // { yo, perfiles, muro } la última vez que se cargó
let ordenClasificacion = "semana";

function guardarSesion() {
  if (sesion) localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  else localStorage.removeItem(CLAVE_SESION);
}

function guardarNube() {
  localStorage.setItem(CLAVE_NUBE, JSON.stringify(nube));
}

// Para escribir en pantalla textos de otras personas sin peligro
// ¿Tiene esto forma de copia de Vencex? (así un archivo o una nube trucados no rompen la app)
function copiaValida(c) {
  const objeto = v => v === undefined || v === null || (typeof v === "object" && !Array.isArray(v));
  const numero = v => typeof v === "number" && Number.isFinite(v);
  if (!c || typeof c !== "object" || !c.perfil || typeof c.perfil !== "object") return false;
  const p = c.perfil;
  if (typeof p.nombre !== "string" || p.nombre.length > 40) return false;
  if (!numero(Number(p.edad)) || !numero(Number(p.peso))) return false;
  if (![c.dias, c.entrenos, c.plDias, c.plMes, c.marcas].every(objeto)) return false;
  if (c.plDias && !Object.values(c.plDias).every(numero)) return false;
  if (c.plMes && !Object.values(c.plMes).every(numero)) return false;
  if (c.misEjercicios !== undefined && !(Array.isArray(c.misEjercicios) && c.misEjercicios.every(n => typeof n === "string" && n.length <= 80))) return false;
  return JSON.stringify(c).length < 3000000;
}

function esc(texto) {
  return String(texto === undefined || texto === null ? "" : texto)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// ----- Peticiones al servidor -----
async function peticion(ruta, opciones) {
  opciones = opciones || {};
  const cabeceras = Object.assign({ apikey: NUBE_CLAVE, "Content-Type": "application/json" }, opciones.cabeceras || {});
  if (opciones.conSesion !== false && sesion) {
    await renovarSesion();
    if (!sesion) throw new Error("Tu sesión ha caducado. Vuelve a entrar.");
    cabeceras.Authorization = "Bearer " + sesion.access_token;
  }
  let respuesta;
  try {
    respuesta = await fetch(NUBE_URL + ruta, {
      method: opciones.metodo || "GET",
      headers: cabeceras,
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo)
    });
  } catch (e) {
    const error = new Error("Sin conexión. Inténtalo cuando tengas internet.");
    error.sinConexion = true;
    throw error;
  }
  const texto = await respuesta.text();
  let json = null;
  try { json = texto ? JSON.parse(texto) : null; } catch (e) { json = null; }
  if (!respuesta.ok) {
    const error = new Error(traducirError(json, respuesta.status));
    error.estado = respuesta.status;
    throw error;
  }
  return json;
}

function traducirError(json, estado) {
  const original = json ? (json.msg || json.message || json.error_description || json.error || "") : "";
  const codigo = json ? (json.error_code || json.code || "") : "";
  if (/invalid login credentials/i.test(original) || codigo === "invalid_credentials") return "Email o contraseña incorrectos.";
  if (/already registered|already exists/i.test(original) || codigo === "user_already_exists") return "No se ha podido crear la cuenta. Si ya tienes una, pulsa ENTRAR.";
  if (/password/i.test(original) && /(6|short|weak)/i.test(original)) return "La contraseña debe tener al menos 6 caracteres.";
  if (/email.*invalid|invalid.*email|validate email/i.test(original) || codigo === "email_address_invalid") return "Ese email no es válido.";
  if (estado === 429 || /rate limit/i.test(original)) return "Demasiados intentos seguidos. Espera unos minutos.";
  if (/email not confirmed/i.test(original)) return "Tienes que confirmar tu email (mira tu correo).";
  return "Error del servidor (" + estado + "). " + original;
}

function aceptarSesion(json) {
  sesion = {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_at: Number(json.expires_at) || Math.floor(Date.now() / 1000) + Number(json.expires_in || 3600),
    usuario: { id: json.user ? json.user.id : sesion.usuario.id, email: json.user ? json.user.email : sesion.usuario.email }
  };
  guardarSesion();
}

// La sesión dura 1 hora: antes de que caduque, se renueva sola
async function renovarSesion() {
  if (!sesion || sesion.expires_at * 1000 - 60000 > Date.now()) return;
  try {
    const json = await peticion("/auth/v1/token?grant_type=refresh_token",
      { metodo: "POST", cuerpo: { refresh_token: sesion.refresh_token }, conSesion: false });
    aceptarSesion(json);
  } catch (e) {
    if (e.sinConexion) throw e;
    cerrarSesionLocal(); // la sesión ya no vale: hay que volver a entrar
  }
}

function cerrarSesionLocal() {
  sesion = null;
  guardarSesion();
  nube = { version: null, pendiente: false, muro: [], ultimaSubida: null };
  guardarNube();
  escuadra = null;
}

// ----- Cuenta -----
async function crearCuenta(email, contrasena) {
  const json = await peticion("/auth/v1/signup", { metodo: "POST", cuerpo: { email: email, password: contrasena }, conSesion: false });
  if (!json || !json.access_token) {
    esperarEnlace(); // el enlace del correo solo vale en este móvil y durante 1 hora
    throw new Error("Cuenta creada. Mira tu correo para confirmarla y luego pulsa ENTRAR.");
  }
  aceptarSesion(json);
  return alEntrar();
}

async function entrar(email, contrasena) {
  const json = await peticion("/auth/v1/token?grant_type=password",
    { metodo: "POST", cuerpo: { email: email, password: contrasena }, conSesion: false });
  aceptarSesion(json);
  return alEntrar();
}

// Seguridad: un enlace con «#access_token=…» solo se acepta si ESTE móvil pidió un correo
// en la última hora. Así nadie puede mandarte un enlace que te meta en SU cuenta.
const CLAVE_ESPERA_ENLACE = "vencexEsperaEnlace";
function esperarEnlace() { localStorage.setItem(CLAVE_ESPERA_ENLACE, String(Date.now())); }
function enlaceEsperado() {
  const desde = Number(localStorage.getItem(CLAVE_ESPERA_ENLACE));
  localStorage.removeItem(CLAVE_ESPERA_ENLACE);
  return desde > 0 && Date.now() - desde < 60 * 60 * 1000;
}

async function recordarContrasena(email) {
  esperarEnlace();
  await peticion("/auth/v1/recover", { metodo: "POST", cuerpo: { email: email }, conSesion: false });
}

async function cambiarContrasena(nueva) {
  await peticion("/auth/v1/user", { metodo: "PUT", cuerpo: { password: nueva } });
}

async function cerrarSesion() {
  if (nube.pendiente) await subir().catch(() => {});
  try { await peticion("/auth/v1/logout", { metodo: "POST" }); } catch (e) { /* da igual */ }
  cerrarSesionLocal();
}

async function borrarCuenta() {
  await peticion("/rest/v1/rpc/borrar_cuenta", { metodo: "POST", cuerpo: {} });
  cerrarSesionLocal();
}

// Al entrar: crea tu perfil público si no existe y decide qué datos valen (los del móvil o los de la nube)
// Devuelve "subidos", "cargados", "sinDatos" (cuenta nueva sin datos en ningún sitio) o "elegido"
async function alEntrar() {
  const id = sesion.usuario.id;
  await peticion("/rest/v1/perfiles", {
    metodo: "POST",
    cuerpo: { id: id, nombre: datos.perfil ? datos.perfil.nombre : "" },
    cabeceras: { Prefer: "resolution=ignore-duplicates,return=minimal" }
  });
  const filas = await peticion("/rest/v1/copias?select=datos,actualizado&id=eq." + id);
  const copia = filas && filas[0];
  nubeLista = true;
  if (!copia) {
    if (datos.perfil === null) return "sinDatos";
    await subir();
    return "subidos";
  }
  if (datos.perfil === null) {
    cargarCopiaNube(copia);
    return "cargados";
  }
  const nombre = copia.datos.perfil ? copia.datos.perfil.nombre : "?";
  const fecha = new Date(copia.actualizado).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
  const usarNube = confirm("En la nube ya hay datos de «" + nombre + "» (guardados el " + fecha + ").\n\n" +
    "ACEPTAR: usar los de la nube (se cambian los de este móvil).\n" +
    "CANCELAR: quedarte con los de este móvil (se sustituyen los de la nube).");
  if (usarNube) {
    cargarCopiaNube(copia);
    return "cargados";
  }
  await subir();
  return "elegido";
}

function cargarCopiaNube(copia) {
  if (!copiaValida(copia.datos)) { nubeLista = true; return; } // copia rara: no se carga
  localStorage.setItem(CLAVE, JSON.stringify(copia.datos));
  nube.version = copia.actualizado;
  nube.pendiente = false;
  guardarNube();
  location.reload();
}

// ----- Subir tus datos (se hace solo, unos segundos después de cada cambio) -----
const guardarEnMovil = guardar;
guardar = function () {
  guardarEnMovil();
  if (!sesion || datos.perfil === null) return;
  nube.pendiente = true;
  guardarNube();
  if (!nubeLista) return;
  clearTimeout(temporizadorSubida);
  temporizadorSubida = setTimeout(() => subir().catch(() => {}), 4000);
};

async function subir() {
  if (!sesion || datos.perfil === null || !datos.consentimiento) return; // sin tu permiso no sube nada
  clearTimeout(temporizadorSubida);
  const id = sesion.usuario.id;
  const ahora = new Date().toISOString();
  await peticion("/rest/v1/copias", {
    metodo: "POST",
    cuerpo: { id: id, datos: datos, actualizado: ahora },
    cabeceras: { Prefer: "resolution=merge-duplicates,return=minimal" }
  });
  const placa = resumenPlaca();
  await peticion("/rest/v1/perfiles?id=eq." + id, {
    metodo: "PATCH",
    cuerpo: { nombre: String(datos.perfil.nombre).slice(0, 24), placa: placa, pl_semana: plDeSemana(placa), pl_mes: plDeMes(placa), actualizado: ahora },
    cabeceras: { Prefer: "return=minimal" }
  });
  if (nube.muro.length > 0) {
    const enviar = nube.muro.slice();
    await peticion("/rest/v1/actividad", {
      metodo: "POST",
      cuerpo: enviar.map(a => ({ usuario: id, tipo: a.tipo, texto: String(a.texto).slice(0, 200) })), // la hora la pone el servidor
      cabeceras: { Prefer: "return=minimal" }
    });
    nube.muro = nube.muro.slice(enviar.length);
  }
  nube.version = ahora;
  nube.pendiente = false;
  nube.ultimaSubida = ahora;
  guardarNube();
  actualizarEstadoAvisos();
  if (pestanaActual === "pantallaAjustes") mostrarCuenta();
}

// Al abrir la app: si otro móvil ha guardado algo más nuevo, se carga
async function comprobarNube() {
  if (!sesion) return;
  try {
    const filas = await peticion("/rest/v1/copias?select=actualizado&id=eq." + sesion.usuario.id);
    const copia = filas && filas[0];
    const masNueva = copia && (!nube.version || Date.parse(copia.actualizado) > Date.parse(nube.version));
    if (masNueva) {
      const usarNube = !pendienteAlAbrir || confirm("Hay datos más nuevos en la nube (de otro móvil), pero este también tiene cambios sin subir.\n\n" +
        "ACEPTAR: usar los de la nube.\nCANCELAR: quedarte con los de este móvil.");
      if (usarNube) {
        const completa = await peticion("/rest/v1/copias?select=datos,actualizado&id=eq." + sesion.usuario.id);
        cargarCopiaNube(completa[0]);
        return;
      }
    }
    nubeLista = true;
    if (nube.pendiente || !copia) await subir();
    await anadirAmigoPendiente();
  } catch (e) {
    nubeLista = true; // sin conexión: seguimos y se subirá más tarde
  }
}

// ----- Invitaciones: el enlace lleva el código (vencexfit.com/?amigo=ELT-XXXXX) -----
const CLAVE_INVITACION = "eliteInvitacion";
(function () {
  const codigo = new URLSearchParams(location.search).get("amigo");
  if (!codigo) return;
  history.replaceState(null, "", location.pathname + location.hash);
  const limpio = codigo.trim().toUpperCase();
  if (!/^ELT-[A-Z0-9]{3,12}$/.test(limpio)) return; // un código raro no se guarda
  localStorage.setItem(CLAVE_INVITACION, limpio);
})();

function invitacionPendiente() {
  return localStorage.getItem(CLAVE_INVITACION);
}

// Si te han invitado y ya tienes cuenta (con permiso dado), se añade sola
async function anadirAmigoPendiente() {
  const codigo = invitacionPendiente();
  if (!codigo || !sesion || !datos.consentimiento) return;
  if (!/^ELT-[A-Z0-9]{3,12}$/.test(codigo)) { localStorage.removeItem(CLAVE_INVITACION); return; }
  // Nunca se añade a nadie sin preguntar (un enlace no debe meter a un desconocido en tu escuadra)
  if (!confirm("Te han invitado a una escuadra con el código " + codigo + ".\n\n¿Añadirlo a tu escuadra? Verá tu rango y tus PL.")) {
    localStorage.removeItem(CLAVE_INVITACION);
    return;
  }
  try {
    const resultado = await peticion("/rest/v1/rpc/anadir_amigo", { metodo: "POST", cuerpo: { codigo_amigo: codigo } });
    localStorage.removeItem(CLAVE_INVITACION);
    if (resultado === "ok") {
      avisos.push("👥 Invitación aceptada: el código " + codigo + " ya está en tu escuadra.");
      sonar("mision");
      escuadra = null;
    } else if (resultado === "no_existe") {
      avisos.push("✖ La invitación (" + codigo + ") no es válida: ese código no existe.");
    }
    if (datos.perfil) mostrarEstado();
  } catch (e) { /* sin conexión: se intenta la próxima vez */ }
}

window.addEventListener("online", function () {
  if (sesion && nube.pendiente && nubeLista) subir().catch(() => {});
});

// ----- Lo que ven tus amigos -----
function resumenPlaca() {
  const despertado = estaDespertado();
  const indice = despertado ? Math.min(7, Math.floor(puntosGlobal() / 100)) : null;
  const plDias = {};
  const desde = sumarDias(hoy(), -40);
  for (const dia of Object.keys(datos.plDias || {})) {
    if (dia >= desde) plDias[dia] = datos.plDias[dia];
  }
  return {
    tratamiento: tratamiento(),
    indice: indice,
    rango: despertado ? nombreRango(puntosGlobal()) : "Iniciado",
    racha: datos.racha,
    titulo: datos.titulo ? datos.titulo : (tituloVisible() || ""),
    plDias: plDias,
    plMes: datos.plMes || {},
    svg: despertado ? tarjetaSVG() : null
  };
}

function lunesDeEstaSemana() {
  const dia = leerFecha(hoy()).getDay(); // 0 domingo
  return sumarDias(hoy(), -((dia + 6) % 7));
}

// Lo que llega de otros usuarios se trata como dato, nunca como HTML: los PL solo pueden ser números
function numeroSeguro(valor) {
  const n = Number(valor);
  return Number.isFinite(n) ? Math.max(0, Math.min(100000, Math.round(n))) : 0;
}

function plDeSemana(placa) {
  const lunes = lunesDeEstaSemana();
  let total = 0;
  for (const dia of Object.keys(placa.plDias || {})) {
    if (dia >= lunes && dia <= hoy()) total += numeroSeguro(placa.plDias[dia]);
  }
  return total;
}

function plSemanaPasada(placa) {
  const lunes = sumarDias(lunesDeEstaSemana(), -7);
  const domingo = sumarDias(lunesDeEstaSemana(), -1);
  let total = 0;
  for (const dia of Object.keys(placa.plDias || {})) {
    if (dia >= lunes && dia <= domingo) total += numeroSeguro(placa.plDias[dia]);
  }
  return total;
}

function plDeMes(placa) {
  return numeroSeguro((placa.plMes || {})[hoy().slice(0, 7)]);
}

// Lo que pasa en tu escalada sale en el muro de tus amigos
function anunciar(tipo, texto) {
  if (!sesion) return;
  nube.muro.push({ tipo: tipo, texto: texto, creado: new Date().toISOString() });
  guardarNube();
}

// Así se verá tu escuadra (ejemplo inventado, difuminado, para que se entienda de un vistazo)
function escuadraDeEjemplo() {
  const tu = datos.perfil ? datos.perfil.nombre : "Tú";
  const filas = [["🥇", "Lucía", 5, 86], ["🥈", tu, estaDespertado() ? Math.min(7, Math.floor(puntosGlobal() / 100)) : 0, 64], ["🥉", "Marcos", 2, 51], ["4.", "Papá", 1, 38]];
  return '<div class="escuadra-ejemplo" aria-hidden="true"><div class="clasificacion">' + filas.map(([pos, nombre, i, pl]) =>
    '<div class="fila-liga' + (nombre === tu ? " yo" : "") + '"><span class="pos">' + pos + "</span>" + galon(i, "galon-mini") +
    '<span class="quien"><b>' + esc(nombre) + "</b><small>esta semana</small></span>" + '<span class="pl">' + pl + " PL</span></div>").join("") +
    '</div><p class="escuadra-ejemplo-sello">👥 Tu escuadra</p></div>';
}

// ----- Pantalla ESCUADRA -----
async function mostrarEscuadra() {
  const caja = document.getElementById("escuadraContenido");
  if (!sesion) {
    const invitacion = invitacionPendiente();
    caja.innerHTML = (invitacion ? '<p class="aviso-mision">👥 Te han invitado a una escuadra (' + esc(invitacion) + "). Crea tu cuenta y te añadirá solo.</p>" : "") +
      '<p class="texto-suave">Nadie llega solo a la cima.</p>' +
      escuadraDeEjemplo() +
      '<p>Crea una cuenta y compite con tus amigos: clasificación de PL de la semana, sus placas y un muro con sus hazañas. Además, tus datos quedan guardados en la nube.</p>' +
      '<button type="button" id="irACuenta">CREAR CUENTA O ENTRAR</button>';
    document.getElementById("irACuenta").addEventListener("click", function () {
      pestanaActual = "pantallaAjustes";
      mostrarEstado();
      const cuenta = document.getElementById("cuentaNube");
      if (cuenta.closest("details")) cuenta.closest("details").open = true;
      cuenta.scrollIntoView({ behavior: "smooth" });
    });
    return;
  }
  if (escuadra === null) caja.innerHTML = '<p class="texto-suave">Cargando tu escuadra…</p>';
  else pintarEscuadra();
  try {
    if (nube.pendiente) await subir();
    const perfiles = await peticion("/rest/v1/perfiles?select=id,codigo,nombre,placa,actualizado");
    const muro = await peticion("/rest/v1/actividad?select=id,usuario,tipo,texto,creado&order=creado.desc&limit=40");
    escuadra = { yo: sesion.usuario.id, perfiles: perfiles, muro: muro };
    if (pestanaActual === "pantallaEscuadra") pintarEscuadra();
  } catch (e) {
    if (escuadra === null) caja.innerHTML = '<p class="aviso">' + esc(e.message) + "</p>";
  }
}

function pintarEscuadra() {
  const caja = document.getElementById("escuadraContenido");
  const yo = escuadra.perfiles.find(p => p.id === escuadra.yo);
  const amigos = escuadra.perfiles.filter(p => p.id !== escuadra.yo);
  let html = "";

  // Tu código
  html += '<div class="caja-codigo"><p class="texto-suave">Tu código de escuadra</p>' +
    '<p class="codigo-escuadra">' + esc(yo ? yo.codigo : "…") + "</p>" +
    '<button type="button" id="botonCompartirCodigo" class="secundario">📨 INVITAR A UN AMIGO</button></div>';
  html += '<form id="formAmigo"><input id="codigoAmigo" type="text" placeholder="Código de tu amigo (ELT-…)" autocomplete="off" required>' +
    '<button type="submit" class="secundario">AÑADIR A MI ESCUADRA</button></form><p id="avisoAmigo" class="texto-suave"></p>';

  // Clasificación
  const lista = escuadra.perfiles.map(p => {
    const placa = p.placa || {};
    return { p: p, placa: placa, pl: ordenClasificacion === "semana" ? plDeSemana(placa) : plDeMes(placa) };
  }).sort((a, b) => b.pl - a.pl);
  html += '<p class="prueba" data-icono="logro">Clasificación</p>';
  html += '<div class="selector-liga"><button type="button" data-orden="semana" class="' + (ordenClasificacion === "semana" ? "activo" : "") +
    '">ESTA SEMANA</button><button type="button" data-orden="mes" class="' + (ordenClasificacion === "mes" ? "activo" : "") + '">ESTE MES</button></div>';
  if (amigos.length === 0) {
    html += '<p class="texto-suave">Todavía estás solo. Pásale tu código a alguien y añadid el suyo.</p>';
  }
  if (ordenClasificacion === "semana") {
    const pasada = escuadra.perfiles.map(p => ({ p: p, pl: plSemanaPasada(p.placa || {}) })).sort((a, b) => b.pl - a.pl);
    if (amigos.length > 0 && pasada[0] && pasada[0].pl > 0) {
      html += '<p class="semana-pasada">🏆 La semana pasada ganó <b>' + esc(pasada[0].p.nombre || "Sin nombre") + "</b> con " + esc(pasada[0].pl) + " PL.</p>";
    }
    if (leerFecha(hoy()).getDay() === 1) {
      html += '<p class="texto-suave">Hoy empieza una semana nueva: todos a 0. Lo que hiciste el domingo cuenta para la semana pasada.</p>';
    }
  }
  html += '<div class="clasificacion">';
  lista.forEach((fila, i) => {
    const placa = fila.placa;
    const medalla = ["🥇", "🥈", "🥉"][i] || (i + 1) + ".";
    html += '<button type="button" class="fila-liga' + (fila.p.id === escuadra.yo ? " yo" : "") + '" data-amigo="' + esc(fila.p.id) + '">' +
      '<span class="pos">' + medalla + "</span>" +
      (Number.isInteger(placa.indice) && placa.indice >= 0 && placa.indice <= 7 ? galon(placa.indice, "galon-mini") : "") +
      '<span class="quien"><b>' + esc(fila.p.nombre || "Sin nombre") + "</b><small>" + esc(placa.tratamiento || "Iniciado") + " · " + esc(placa.rango || "Iniciado") +
      (placa.racha ? " · 🔥" + esc(placa.racha) : "") + "</small></span>" +
      '<span class="pl">' + esc(fila.pl) + " PL</span></button>";
  });
  html += "</div>";
  html += '<p class="texto-suave">Cuentan los PL ganados (no los perdidos). La semana empieza el lunes. Toca a alguien para ver su Placa.</p>';

  // Muro
  html += '<p class="prueba" data-icono="mision">Muro</p>';
  if (escuadra.muro.length === 0) {
    html += '<p class="texto-suave">Aquí saldrán las hazañas de tu escuadra: guardianes vencidos, récords, logros y ascensos.</p>';
  } else {
    const nombres = {};
    for (const p of escuadra.perfiles) nombres[p.id] = p.nombre || "Alguien";
    html += '<div class="muro">';
    for (const a of escuadra.muro) {
      html += '<p class="entrada-muro">' + iconoMuro(a.tipo) + " <b>" + esc(nombres[a.usuario] || "Alguien") + "</b> " + esc(a.texto) +
        ' <small>' + haceCuanto(a.creado) + "</small></p>";
    }
    html += "</div>";
  }
  caja.innerHTML = html;
  for (const el of caja.querySelectorAll("[data-icono]")) el.insertAdjacentHTML("afterbegin", icono(el.dataset.icono));
}

function iconoMuro(tipo) {
  return { victoria: "⚔", record: "🏆", logro: "🏅", division: "▲", tratamiento: "🎖", despertar: "👁", llama: "🔥" }[tipo] || "•";
}

function haceCuanto(fecha) {
  const minutos = Math.max(0, Math.round((Date.now() - Date.parse(fecha)) / 60000));
  if (minutos < 1) return "ahora";
  if (minutos < 60) return "hace " + minutos + " min";
  const horas = Math.round(minutos / 60);
  if (horas < 24) return "hace " + horas + " h";
  const dias = Math.round(horas / 24);
  return dias === 1 ? "ayer" : "hace " + dias + " días";
}

document.getElementById("escuadraContenido").addEventListener("click", async function (evento) {
  const orden = evento.target.closest("[data-orden]");
  if (orden) {
    ordenClasificacion = orden.dataset.orden;
    sonar("click");
    pintarEscuadra();
    return;
  }
  const fila = evento.target.closest("[data-amigo]");
  if (fila) {
    abrirFichaAmigo(fila.dataset.amigo);
    return;
  }
  if (evento.target.id === "botonCompartirCodigo") {
    const yo = escuadra.perfiles.find(p => p.id === escuadra.yo);
    const texto = "Únete a mi escuadra en " + NOMBRE_APP + ". Abre este enlace y, cuando tengas tu cuenta, te añadirá solo: https://vencexfit.com/?amigo=" + yo.codigo;
    if (navigator.share) {
      navigator.share({ title: NOMBRE_APP, text: texto }).catch(() => {});
    } else {
      navigator.clipboard.writeText(texto).then(() => {
        document.getElementById("avisoAmigo").textContent = "📋 Invitación copiada. Pégala en WhatsApp.";
      }).catch(() => {});
    }
  }
});

document.getElementById("escuadraContenido").addEventListener("submit", async function (evento) {
  if (evento.target.id !== "formAmigo") return;
  evento.preventDefault();
  const aviso = document.getElementById("avisoAmigo");
  const codigo = document.getElementById("codigoAmigo").value;
  aviso.textContent = "Buscando…";
  try {
    const resultado = await peticion("/rest/v1/rpc/anadir_amigo", { metodo: "POST", cuerpo: { codigo_amigo: codigo } });
    if (resultado === "ok") {
      sonar("mision");
      await mostrarEscuadra();
      document.getElementById("avisoAmigo").textContent = "✔ Añadido a tu escuadra.";
    } else {
      aviso.textContent = resultado === "eres_tu" ? "Ese es tu propio código."
        : resultado === "espera" ? "Demasiados intentos. Prueba dentro de un rato."
        : resultado === "lleno" ? "Tu escuadra ya está llena (máximo 50)."
        : "No existe ningún código así. Revísalo.";
    }
  } catch (e) {
    aviso.textContent = e.message;
  }
});

// Ficha de un amigo: su Placa (como imagen, para que nada de fuera se pueda ejecutar)
async function abrirFichaAmigo(id) {
  const perfil = escuadra.perfiles.find(p => p.id === id);
  if (!perfil) return;
  const ficha = document.getElementById("fichaAmigo");
  const placa = perfil.placa || {};
  let html = '<div class="ficha-caja">';
  if (placa.svg && String(placa.svg).startsWith("<svg")) {
    html += '<img id="imagenPlacaAmigo" class="placa-amigo" alt="Placa de ' + esc(perfil.nombre) + '">';
  } else {
    html += '<p class="prueba">' + esc(perfil.nombre) + '</p><p class="texto-suave">Todavía es Iniciado: su Placa aparecerá cuando termine las 9 pruebas.</p>';
  }
  html += '<p class="texto-suave">Actualizada ' + haceCuanto(perfil.actualizado) + ".</p>";
  if (id !== escuadra.yo) {
    html += '<button type="button" id="botonQuitarAmigo" class="enlace">Quitar de mi escuadra</button>';
  }
  html += '<button type="button" id="botonCerrarFicha" class="secundario">CERRAR</button></div>';
  ficha.innerHTML = html;
  ficha.classList.remove("oculto");
  sonar("click");

  const imagen = document.getElementById("imagenPlacaAmigo");
  if (imagen) {
    let fuentes = "";
    try { fuentes = await cargarFuentesTarjeta(); } catch (e) { fuentes = ""; }
    const svg = String(placa.svg).replace("<defs>", "<defs>" + (fuentes ? "<style>" + fuentes + "</style>" : ""));
    imagen.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  document.getElementById("botonCerrarFicha").addEventListener("click", () => ficha.classList.add("oculto"));
  const quitar = document.getElementById("botonQuitarAmigo");
  if (quitar) {
    quitar.addEventListener("click", async function () {
      if (!confirm("¿Quitar a " + perfil.nombre + " de tu escuadra? Dejaréis de veros los dos.")) return;
      try {
        await peticion("/rest/v1/rpc/quitar_amigo", { metodo: "POST", cuerpo: { otro: id } });
        ficha.classList.add("oculto");
        mostrarEscuadra();
      } catch (e) {
        alert(e.message);
      }
    });
  }
}

// ----- Cuenta en Ajustes -----
function mostrarCuenta() {
  const caja = document.getElementById("cuentaNube");
  if (!caja) return;
  if (!sesion) {
    caja.innerHTML = '<p class="texto-suave">Sin cuenta, tus datos solo están en este móvil. Con cuenta se guardan en la nube (si pierdes el móvil, no pierdes nada) y puedes tener escuadra.</p>' +
      formularioCuenta(false);
    return;
  }
  if (!datos.consentimiento) {
    caja.innerHTML = '<p>☁ Conectado como <b>' + esc(sesion.usuario.email) + "</b></p>" +
      '<div class="caja-consentimiento"><p class="texto-suave">⚠ Para guardar tus datos en la nube y usar la escuadra necesitamos tu permiso. Mientras tanto no se sube nada.</p>' +
      '<label class="consentimiento"><input type="checkbox" id="casillaConsentimiento"> ' + esc(TEXTO_CONSENTIMIENTO) + "</label>" + '<p class="texto-suave enlace-politica"><a href="privacidad.html" target="_blank" rel="noopener">📜 Leer la política de privacidad</a></p>' +
      '<button type="button" id="botonDarConsentimiento">ACEPTAR</button></div>' +
      '<button type="button" id="botonCerrarSesion" class="secundario">CERRAR SESIÓN</button>' +
      '<button type="button" id="botonBorrarCuenta" class="enlace">Borrar mi cuenta y mis datos de la nube</button>' +
      '<p id="avisoCuenta" class="texto-suave"></p>';
    return;
  }
  let estado;
  if (nube.pendiente) estado = "⏳ Hay cambios esperando para subir.";
  else if (nube.ultimaSubida) estado = "✔ Todo guardado en la nube (" + haceCuanto(nube.ultimaSubida) + ").";
  else estado = "✔ Conectado.";
  caja.innerHTML = '<p>☁ Conectado como <b>' + esc(sesion.usuario.email) + "</b></p>" +
    '<p class="texto-suave">' + estado + " Se guarda solo cada vez que cambias algo.</p>" +
    '<button type="button" id="botonSubirAhora" class="secundario">GUARDAR AHORA EN LA NUBE</button>' +
    '<button type="button" id="botonCambiarContrasena" class="secundario">CAMBIAR CONTRASEÑA</button>' +
    '<button type="button" id="botonCerrarSesion" class="secundario">CERRAR SESIÓN</button>' +
    '<button type="button" id="botonBorrarCuenta" class="enlace">Borrar mi cuenta y mis datos de la nube</button>' +
    '<p id="avisoCuenta" class="texto-suave"></p>';
}

// soloEntrar: en el Registro solo se entra (para crear cuenta hay que registrarse antes y saber tu edad)
function formularioCuenta(soloEntrar) {
  return '<form class="form-cuenta">' +
    '<input type="email" name="email" placeholder="Tu email" autocomplete="email" required>' +
    '<input type="password" name="contrasena" placeholder="Contraseña (mínimo 6)" autocomplete="current-password" minlength="6" required>' +
    '<button type="submit" name="accion" value="entrar">ENTRAR</button>' +
    (soloEntrar ? "" :
      '<label class="consentimiento"><input type="checkbox" name="acepto"> ' + esc(TEXTO_CONSENTIMIENTO) + "</label>" + '<p class="texto-suave enlace-politica"><a href="privacidad.html" target="_blank" rel="noopener">📜 Leer la política de privacidad</a></p>' +
      '<button type="submit" name="accion" value="crear" class="secundario">CREAR CUENTA</button>') +
    '<button type="button" class="enlace olvido">He olvidado mi contraseña</button>' +
    '<p class="texto-suave aviso-cuenta"></p></form>';
}

function darConsentimiento() {
  datos.consentimiento = { fecha: new Date().toISOString(), version: VERSION_CONSENTIMIENTO };
  guardarEnMovil();
}

// Los formularios de cuenta (en Ajustes y en el Registro) funcionan igual
document.addEventListener("submit", async function (evento) {
  const form = evento.target;
  if (!form.classList.contains("form-cuenta")) return;
  evento.preventDefault();
  const aviso = form.querySelector(".aviso-cuenta");
  const accion = evento.submitter ? evento.submitter.value : "entrar";
  const email = form.email.value.trim();
  const contrasena = form.contrasena.value;
  if (accion === "crear") {
    if (datos.perfil && datos.perfil.edad < EDAD_MINIMA_CUENTA) {
      aviso.textContent = "✖ Para crear una cuenta tienes que tener al menos " + EDAD_MINIMA_CUENTA + " años. Puedes seguir usando la app sin cuenta.";
      return;
    }
    if (!form.acepto.checked) {
      aviso.textContent = "✖ Para crear la cuenta tienes que marcar la casilla de arriba.";
      return;
    }
    darConsentimiento();
  }
  for (const b of form.querySelectorAll("button")) b.disabled = true;
  aviso.textContent = accion === "crear" ? "Creando tu cuenta…" : "Entrando…";
  try {
    const resultado = accion === "crear" ? await crearCuenta(email, contrasena) : await entrar(email, contrasena);
    if (resultado === "cargados") return; // la app se recarga con tus datos
    sonar("mision");
    if (resultado === "sinDatos") {
      aviso.textContent = "✔ Cuenta lista. Esta cuenta aún no tiene datos: regístrate abajo y se guardarán en la nube.";
      for (const b of form.querySelectorAll("button")) b.disabled = false;
      return;
    }
    avisos.push("☁ Cuenta conectada: tus datos ya se guardan en la nube.");
    await anadirAmigoPendiente();
    mostrarEstado();
  } catch (e) {
    aviso.textContent = "✖ " + e.message;
    for (const b of form.querySelectorAll("button")) b.disabled = false;
  }
});

document.addEventListener("click", async function (evento) {
  const objetivo = evento.target;
  if (objetivo.classList.contains("olvido")) {
    const form = objetivo.closest("form");
    const aviso = form.querySelector(".aviso-cuenta");
    const email = form.email.value.trim();
    if (!email) { aviso.textContent = "Escribe tu email arriba y vuelve a pulsar."; return; }
    try {
      await recordarContrasena(email);
      aviso.textContent = "📧 Si existe una cuenta con ese email, te llegará un correo para poner una contraseña nueva. Mira también en spam.";
    } catch (e) {
      aviso.textContent = "✖ " + e.message;
    }
    return;
  }
  const aviso = document.getElementById("avisoCuenta");
  try {
    if (objetivo.id === "botonDarConsentimiento") {
      if (datos.perfil.edad < EDAD_MINIMA_CUENTA) {
        aviso.textContent = "✖ Para usar la cuenta tienes que tener al menos " + EDAD_MINIMA_CUENTA + " años.";
        return;
      }
      if (!document.getElementById("casillaConsentimiento").checked) {
        aviso.textContent = "✖ Marca la casilla para aceptar.";
        return;
      }
      darConsentimiento();
      await subir();
      sonar("mision");
      await anadirAmigoPendiente();
      mostrarAjustes();
    } else if (objetivo.id === "botonSubirAhora") {
      aviso.textContent = "Subiendo…";
      await subir();
      sonar("click");
    } else if (objetivo.id === "botonCambiarContrasena") {
      const nueva = prompt("Escribe tu contraseña nueva (mínimo 6 caracteres):");
      if (!nueva) return;
      await cambiarContrasena(nueva);
      aviso.textContent = "✔ Contraseña cambiada.";
    } else if (objetivo.id === "botonCerrarSesion") {
      if (!confirm("¿Cerrar sesión? Tus datos se quedan en este móvil y en la nube.")) return;
      if (configAvisos.activo) await desactivarAvisos(true);
      await cerrarSesion();
      mostrarAjustes();
    } else if (objetivo.id === "botonBorrarCuenta") {
      if (!confirm("¿BORRAR TU CUENTA?\n\nSe borran de la nube tus datos, tu placa, tu escuadra y tu muro. No se puede deshacer.")) return;
      if (prompt("Para confirmar, escribe BORRAR") !== "BORRAR") return;
      if (configAvisos.activo) await desactivarAvisos(true);
      await borrarCuenta();
      if (confirm("Cuenta borrada de la nube.\n\n¿Borrar también los datos de este móvil?\n(ACEPTAR: borrar todo · CANCELAR: seguir usando la app sin cuenta)")) {
        localStorage.removeItem(CLAVE);
        location.reload();
        return;
      }
      mostrarAjustes();
    }
  } catch (e) {
    if (aviso) aviso.textContent = "✖ " + e.message;
  }
});

// Enlace del correo "He olvidado mi contraseña": llega con la sesión en la dirección
(function () {
  if (!location.hash.includes("access_token") && !location.hash.includes("error")) return;
  const p = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, "", location.pathname + location.search);
  if (p.get("error")) {
    setTimeout(() => alert("El enlace del correo ha caducado o ya se usó. Pide otro desde Ajustes → Cuenta."), 500);
    return;
  }
  if (!enlaceEsperado()) {
    setTimeout(() => alert("Ese enlace no se ha pedido desde este móvil, así que no se usa.\n\nSi eres tú, pide uno nuevo desde Ajustes → Cuenta y ábrelo en este mismo móvil."), 500);
    return;
  }
  const sesionAnterior = sesion;
  sesion = { usuario: { id: null, email: "" } };
  aceptarSesion({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token"),
    expires_at: p.get("expires_at"), expires_in: p.get("expires_in") });
  peticion("/auth/v1/user").then(function (usuario) {
    // Última comprobación: que veas con qué cuenta vas a entrar
    if (!confirm("¿Entrar con la cuenta " + usuario.email + "?")) {
      sesion = sesionAnterior;
      if (sesion) guardarSesion(); else localStorage.removeItem(CLAVE_SESION);
      return;
    }
    sesion.usuario = { id: usuario.id, email: usuario.email };
    guardarSesion();
    if (p.get("type") !== "recovery") return comprobarNube();
    let nueva = null;
    while (nueva === null || nueva.length < 6) {
      nueva = prompt("Escribe tu contraseña nueva (mínimo 6 caracteres):");
      if (nueva === null) return;
    }
    return cambiarContrasena(nueva).then(() => { alert("✔ Contraseña cambiada. Ya estás dentro."); return comprobarNube(); });
  }).catch(e => alert(e.message));
})();

// =====================================================
// AVISOS AL MÓVIL (notificaciones) · 10.28: vienen activados de fábrica
// El móvil siempre pregunta una vez «¿Permitir notificaciones?» (es su norma).
// Si ya lo permitiste, la app se apunta sola; si no, te lo ofrece con un toque.
// Cada hora, la función «avisos» de Supabase mira a quién le toca y le manda su aviso.
// Esta clave es PÚBLICA (la secreta solo está en Supabase).
// =====================================================
const VAPID_PUBLICA = "BAF91ZEjaH-M2X1r537DDet4qcTD12YDXulK7IKHK16mK5nEmxu4y3IP4EYQUzWhSdyW49e8xEGeqC4_Mues8cs";
const CLAVE_AVISOS = "vencexAvisos";
const HORA_AVISO = 20;
const DIAS_ENTRE_PREGUNTAS = 3; // si dices «Ahora no», vuelve a ofrecerlo a los 3 días

// quiere: tú quieres avisos (sí de fábrica) · activo: este móvil está apuntado de verdad
let configAvisos = Object.assign({ quiere: true, activo: false, hora: HORA_AVISO, endpoint: null, preguntado: null },
  JSON.parse(localStorage.getItem(CLAVE_AVISOS) || "{}"));

function guardarConfigAvisos() {
  localStorage.setItem(CLAVE_AVISOS, JSON.stringify(configAvisos));
}

function avisosPosibles() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function esIphone() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
}

function appInstalada() {
  return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

function puedeTenerAvisos() {
  return avisosPosibles() && !(esIphone() && !appInstalada()) && !!sesion && !!datos.consentimiento;
}

// La clave pública viene en "base64url": el navegador la quiere en bytes
function bytesDeClave(texto) {
  const relleno = "=".repeat((4 - texto.length % 4) % 4);
  const binario = atob((texto + relleno).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binario, c => c.charCodeAt(0));
}

// Resumen de hoy para que el servidor sepa si avisarte (no se manda nada más de tus datos)
function resumenAvisos() {
  const fecha = hoy();
  const registro = datos.dias[fecha];
  const cumplido = registro !== undefined && nivelMision(registro, fecha) === "completa";
  const cuentan = tareasQueCuentan(registro, fecha);
  const quedan = cumplido ? 0 : cuentan.filter(i => !(registro && registro.tareas && registro.tareas[i])).length;
  // Días de descanso de los próximos 7 días (ya con los cambios: «¿Hoy descansas?», moverlo…)
  const descanso = [];
  for (let i = 0; i < 7; i++) {
    const d = sumarDias(fecha, i);
    if (esDescanso(d)) descanso.push(leerFecha(d).getDay());
  }
  let combate = false;
  try { combate = puedeDesafiar().si; } catch (e) { combate = false; }
  return { fecha: fecha, total: cuentan.length, quedan: quedan, racha: datos.racha || 0, examen: combate,
    descanso: descanso, pausa: enPausa(fecha) };
}

function zonaHoraria() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Madrid"; } catch (e) { return "Europe/Madrid"; }
}

async function guardarSuscripcion(suscripcion) {
  const j = suscripcion.toJSON();
  await peticion("/rest/v1/notificaciones", {
    metodo: "POST",
    cuerpo: { usuario: sesion.usuario.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth,
      hora: configAvisos.hora, zona: zonaHoraria(), estado: resumenAvisos(), actualizado: new Date().toISOString() },
    cabeceras: { Prefer: "resolution=merge-duplicates,return=minimal" }
  });
  configAvisos.endpoint = j.endpoint;
  configAvisos.activo = true;
  configAvisos.quiere = true;
  guardarConfigAvisos();
}

async function apuntarEsteMovil() {
  const registro = await navigator.serviceWorker.ready;
  let suscripcion = await registro.pushManager.getSubscription();
  if (!suscripcion) {
    suscripcion = await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytesDeClave(VAPID_PUBLICA) });
  }
  if (suscripcion.endpoint !== configAvisos.endpoint || !configAvisos.activo) await guardarSuscripcion(suscripcion);
  else await actualizarEstadoAvisos();
}

async function activarAvisos() {
  if (!sesion || !datos.consentimiento) throw new Error("Para recibir avisos necesitas tu cuenta (Ajustes → Cuenta).");
  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") {
    throw new Error("El móvil no ha dado permiso. Para activarlo: en los ajustes del navegador o del móvil, permite las notificaciones de vencexfit.com.");
  }
  await apuntarEsteMovil();
}

// soloEsteMovil = true (al cerrar sesión): se quita de este móvil, pero sigues queriendo avisos
async function desactivarAvisos(soloEsteMovil) {
  if (sesion && sesion.usuario.id) {
    try {
      await peticion("/rest/v1/notificaciones?usuario=eq." + sesion.usuario.id, { metodo: "DELETE", cabeceras: { Prefer: "return=minimal" } });
    } catch (e) { /* si no hay conexión, el servidor la borrará solo cuando el móvil la rechace */ }
  }
  try {
    const registro = await navigator.serviceWorker.getRegistration();
    const suscripcion = registro && await registro.pushManager.getSubscription();
    if (suscripcion) await suscripcion.unsubscribe();
  } catch (e) { /* nada */ }
  configAvisos.activo = false;
  configAvisos.endpoint = null;
  if (!soloEsteMovil) configAvisos.quiere = false;
  guardarConfigAvisos();
}

async function cambiarHoraAvisos(hora) {
  configAvisos.hora = hora;
  guardarConfigAvisos();
  if (configAvisos.activo && sesion) {
    await peticion("/rest/v1/notificaciones?usuario=eq." + sesion.usuario.id, {
      metodo: "PATCH", cuerpo: { hora: hora, zona: zonaHoraria(), actualizado: new Date().toISOString() }, cabeceras: { Prefer: "return=minimal" }
    });
  }
}

// Se llama cada vez que se sube la copia: así el servidor sabe si ya has cumplido hoy
async function actualizarEstadoAvisos() {
  if (!configAvisos.activo || !sesion) return;
  try {
    await peticion("/rest/v1/notificaciones?usuario=eq." + sesion.usuario.id, {
      metodo: "PATCH", cuerpo: { estado: resumenAvisos(), zona: zonaHoraria(), actualizado: new Date().toISOString() }, cabeceras: { Prefer: "return=minimal" }
    });
  } catch (e) { /* se intentará en la próxima subida */ }
}

function ventanaAbierta() {
  return document.querySelector(".fondo-ventana:not(.oculto)") !== null;
}

// Al abrir la app: se apunta sola si ya diste permiso; si no, te lo ofrece (cada 3 días como mucho)
async function revisarAvisos() {
  if (!configAvisos.quiere || !puedeTenerAvisos()) return;
  if (Notification.permission === "granted") {
    try { await apuntarEsteMovil(); } catch (e) { /* sin conexión: otra vez será */ }
    return;
  }
  if (configAvisos.activo) { configAvisos.activo = false; configAvisos.endpoint = null; guardarConfigAvisos(); }
  if (Notification.permission !== "default") return; // bloqueado: se explica en Ajustes
  if (configAvisos.preguntado && configAvisos.preguntado > sumarDias(hoy(), -DIAS_ENTRE_PREGUNTAS)) return;
  if (!estaDespertado() || ventanaAbierta()) return;
  document.getElementById("ventanaAvisos").classList.remove("oculto");
}

function selectorHora() {
  let html = '<label class="hora-avisos">Hora del aviso: <select id="horaAvisos">';
  for (let h = 7; h <= 23; h++) {
    html += '<option value="' + h + '"' + (h === configAvisos.hora ? " selected" : "") + ">" + String(h).padStart(2, "0") + ":00</option>";
  }
  return html + "</select></label>";
}

function pintarAvisos() {
  const caja = document.getElementById("cajaAvisos");
  if (!caja) return;
  const resumen = document.getElementById("resumenAvisos");
  const queRecibes = '<p class="texto-suave">Solo te avisamos si a tu hora <b>aún no has cumplido el día</b>, si alguien de tu escuadra <b>te adelanta</b> (máx. 1 al día) o si <b>ya puedes retar a un guardián</b>. Ni en tu descanso ni en pausa.</p>';
  const ponResumen = t => { if (resumen) resumen.textContent = t; };
  if (!avisosPosibles() || (esIphone() && !appInstalada())) {
    ponResumen("");
    caja.innerHTML = esIphone()
      ? '<p class="texto-suave">📱 En iPhone, los avisos solo funcionan con la app instalada: abre vencexfit.com en <b>Safari</b> → botón <b>Compartir</b> → «Añadir a pantalla de inicio», y ábrela desde el icono (iOS 16.4 o más nuevo).</p>'
      : '<p class="texto-suave">Este navegador no permite avisos. Prueba con Chrome y la app añadida a la pantalla de inicio.</p>';
    return;
  }
  if (!sesion || !datos.consentimiento) {
    ponResumen("");
    caja.innerHTML = '<p class="texto-suave">Para recibir avisos necesitas tu cuenta (en ☁ Cuenta).</p>';
    return;
  }
  if (Notification.permission === "denied") {
    ponResumen("bloqueados");
    caja.innerHTML = '<p class="texto-suave">🔕 El móvil tiene bloqueados los avisos de Vencex. Para activarlos: en los ajustes del navegador o del móvil, permite las notificaciones de vencexfit.com y vuelve aquí.</p>';
    return;
  }
  if (configAvisos.activo) {
    ponResumen("activados · " + String(configAvisos.hora).padStart(2, "0") + ":00");
    caja.innerHTML = '<p>🔔 <b>Avisos activados</b> en este móvil.</p>' + selectorHora() + queRecibes +
      '<button type="button" id="botonDesactivarAvisos" class="secundario">QUITAR AVISOS</button><p id="mensajeAvisos" class="texto-suave"></p>';
  } else {
    ponResumen(configAvisos.quiere ? "falta permiso" : "quitados");
    caja.innerHTML = (configAvisos.quiere ? '<p class="texto-suave">Falta que el móvil dé permiso (un toque):</p>' : "") + queRecibes + selectorHora() +
      '<button type="button" id="botonActivarAvisos">🔔 ACTIVAR AVISOS</button><p id="mensajeAvisos" class="texto-suave"></p>';
  }
}

document.addEventListener("click", async function (evento) {
  const id = evento.target.id;
  if (id === "botonAvisosSi" || id === "botonAvisosNo") {
    document.getElementById("ventanaAvisos").classList.add("oculto");
    configAvisos.preguntado = hoy();
    guardarConfigAvisos();
    if (id === "botonAvisosSi") {
      try { await activarAvisos(); sonar("mision"); avisos.push("🔔 Avisos activados. Te avisaremos a las " + String(configAvisos.hora).padStart(2, "0") + ":00 si se te olvida."); }
      catch (e) { avisos.push("🔕 " + e.message); }
      mostrarEstado();
    }
    return;
  }
  if (id !== "botonActivarAvisos" && id !== "botonDesactivarAvisos") return;
  const mensaje = document.getElementById("mensajeAvisos");
  evento.target.disabled = true;
  try {
    if (id === "botonActivarAvisos") {
      if (mensaje) mensaje.textContent = "Activando…";
      await activarAvisos();
      sonar("mision");
    } else {
      await desactivarAvisos();
      sonar("click");
    }
    pintarAvisos();
  } catch (e) {
    evento.target.disabled = false;
    if (mensaje) mensaje.textContent = "✖ " + e.message;
  }
});

document.addEventListener("change", async function (evento) {
  if (evento.target.id !== "horaAvisos") return;
  const mensaje = document.getElementById("mensajeAvisos");
  try {
    await cambiarHoraAvisos(Number(evento.target.value));
    pintarAvisos();
    const m = document.getElementById("mensajeAvisos");
    if (m && configAvisos.activo) m.textContent = "✔ Te avisaremos a las " + String(configAvisos.hora).padStart(2, "0") + ":00.";
  } catch (e) {
    if (mensaje) mensaje.textContent = "✖ " + e.message;
  }
});
