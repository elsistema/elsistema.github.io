// =====================================================
// LOGROS, TÍTULOS Y LA PLACA
// =====================================================

// Cada logro da un título que puedes lucir (se elige en Progreso)
const LOGROS = [
  { id: "primeraSangre", nombre: "Primera sangre", texto: "Vence a tu primer guardián.",
    hecho: () => (datos.victorias || 0) >= 1 },
  { id: "llamaAzul", nombre: "Llama azul", texto: "Llega a 30 días de racha.",
    hecho: () => Math.max(datos.racha, datos.rachaGuardada || 0, datos.mejorRacha || 0) >= 30 },
  { id: "llamaEterna", nombre: "Llama eterna", texto: "Llega a 90 días de racha.",
    hecho: () => Math.max(datos.racha, datos.rachaGuardada || 0, datos.mejorRacha || 0) >= 90 },
  { id: "diario", nombre: "Diario de batalla", texto: "Apunta 25 entrenos.",
    hecho: () => Object.keys(datos.entrenos || {}).length >= 25 },
  { id: "rompeLimites", nombre: "Rompe-límites", texto: "Bate 10 récords.",
    hecho: () => contarRecords() >= 10 },
  { id: "sinExcusas", nombre: "Sin excusas", texto: "Un mes entero sin penalizaciones.",
    hecho: () => mesLimpio() },
  { id: "resurreccion", nombre: "Resurrección", texto: "Supera la Zona de Castigo y reaviva tu llama.",
    hecho: () => (datos.reavivadas || 0) >= 1 },
  { id: "leyenda", nombre: "Leyenda", texto: "Vence al Coronel Graves.",
    hecho: () => datos.leyenda === true },
  { id: "incansable", nombre: "Incansable", texto: "Apunta un entreno 7 días seguidos.", secreto: true,
    hecho: () => entrenosSeguidos() >= 7 }
];

function contarRecords() {
  let total = 0;
  for (const id of Object.keys(datos.historial || {})) {
    total += datos.historial[id].filter(h => h.origen === "record").length;
  }
  return total;
}

// ¿Hay algún mes ya terminado, empezado contigo dentro, sin ninguna penalización?
function mesLimpio() {
  if (!datos.inicio) return false;
  const actual = hoy().slice(0, 7);
  let [a, m] = datos.inicio.slice(0, 7).split("-").map(Number);
  if (datos.inicio.slice(8) !== "01") m++; // el mes del registro no cuenta si no empezaste el día 1
  while (true) {
    if (m > 12) { m = 1; a++; }
    const mes = a + "-" + String(m).padStart(2, "0");
    if (mes >= actual) return false;
    if (!(datos.penalizaciones[mes] > 0)) return true;
    m++;
  }
}

function entrenosSeguidos() {
  const fechas = Object.keys(datos.entrenos || {}).sort();
  let mejor = 0, seguidos = 0, anterior = null;
  for (const f of fechas) {
    seguidos = anterior !== null && diasEntre(anterior, f) === 1 ? seguidos + 1 : 1;
    mejor = Math.max(mejor, seguidos);
    anterior = f;
  }
  return mejor;
}

// Mira si hay logros nuevos; los nuevos se anuncian
function comprobarLogros() {
  if (datos.logros === undefined) datos.logros = {};
  datos.mejorRacha = Math.max(datos.mejorRacha || 0, datos.racha);
  const nuevos = [];
  for (const logro of LOGROS) {
    if (datos.logros[logro.id] === undefined && logro.hecho()) {
      datos.logros[logro.id] = hoy();
      nuevos.push(logro);
      anunciar("logro", "ha desbloqueado el logro «" + logro.nombre + "».");
      avisos.push("🏅 Logro desbloqueado: «" + logro.nombre + "». Ya puedes usarlo como título (en Progreso).");
    }
  }
  if (nuevos.length > 0) {
    guardar();
    const ultimo = nuevos[nuevos.length - 1];
    const aviso = document.getElementById("subidaDivision");
    aviso.style.removeProperty("--acento");
    aviso.innerHTML = '<span class="logro-icono">' + icono("logro") + '</span><div><p class="sub-titulo">LOGRO DESBLOQUEADO</p><p class="sub-rango">' +
      ultimo.nombre + "</p></div>";
    aviso.className = "";
    void aviso.offsetWidth;
    aviso.className = "visible";
    sonar("record");
    vibrar([60, 40, 60]);
    setTimeout(function () { aviso.className = "oculto"; }, 2600);
  }
}

function mostrarLogros() {
  const caja = document.getElementById("listaLogros");
  if (caja === null) return;
  let html = "";
  for (const logro of LOGROS) {
    const fecha = datos.logros && datos.logros[logro.id];
    const elegido = datos.tituloElegido === logro.id;
    if (fecha) {
      html += '<button type="button" class="logro hecho' + (elegido ? " elegido" : "") + '" data-logro="' + logro.id + '">' +
        icono("logro") + "<b>" + logro.nombre + "</b><small>" + logro.texto + "</small>" +
        '<small class="logro-pie">' + (elegido ? "✔ Es tu título" : "Toca para usarlo como título") + "</small></button>";
    } else if (logro.secreto) {
      html += '<div class="logro">' + icono("logro") + "<b>???</b><small>Logro secreto</small></div>";
    } else {
      html += '<div class="logro">' + icono("logro") + "<b>" + logro.nombre + "</b><small>" + logro.texto + "</small></div>";
    }
  }
  caja.innerHTML = html;
  const resumen = document.getElementById("resumenLogros");
  if (resumen) resumen.textContent = LOGROS.filter(l => datos.logros && datos.logros[l.id]).length + " / " + LOGROS.length;
}

document.getElementById("listaLogros").addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-logro]");
  if (boton === null) return;
  const id = boton.dataset.logro;
  datos.tituloElegido = datos.tituloElegido === id ? null : id;
  guardar();
  mostrarEstado();
});

// Nombre del título que se ve (el de castigo manda sobre el elegido)
function tituloVisible() {
  if (datos.titulo) return datos.titulo;
  const logro = LOGROS.find(l => l.id === datos.tituloElegido);
  return logro ? logro.nombre : "";
}

// ----- La Placa (SVG: se ve en la app y se comparte como imagen) -----
function esc(texto) {
  return String(texto === undefined || texto === null ? "" : texto)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function marcaCorta(prueba) {
  const marca = datos.marcas[prueba.id];
  if (marca === undefined) return "—";
  if (prueba.tipo === "peso") return marca.kg + " kg × " + marca.reps;
  return marca + " " + prueba.unidad;
}

// Tarjeta en formato historia (9:16): galón bajo un foco, placa militar y hoja de servicio.
// fuentes: reglas @font-face incrustadas (solo para la imagen que se comparte)
function tarjetaSVG(fuentes) {
  const puntos = puntosGlobal();
  const indice = Math.min(7, Math.floor(puntos / 100));
  const c = ASPECTO_RANGOS[indice].c;
  const ancho = 360, alto = 640, cx = 180;
  const letra = 'font-family="Sora, Segoe UI, Roboto, Arial, sans-serif"';
  const plantilla = 'font-family="Saira Stencil One, Impact, Arial Black, sans-serif"';
  const grabado = 'font-family="Courier New, Courier, monospace" font-weight="700"';
  const perfil = datos.perfil;

  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + ancho + " " + alto + '" width="' + ancho + '" height="' + alto + '">';
  s += "<defs>" + (fuentes ? "<style>" + fuentes + "</style>" : "") +
    '<linearGradient id="tjFoco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".55"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="tjSuelo"><stop offset="0" stop-color="' + c + '" stop-opacity=".45"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="tjMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8ebef"/><stop offset=".35" stop-color="#9aa0a9"/>' +
    '<stop offset=".55" stop-color="#d9dde2"/><stop offset=".8" stop-color="#7d838c"/><stop offset="1" stop-color="#c3c8cf"/></linearGradient>' +
    '<filter id="tjDifuso"><feGaussianBlur stdDeviation="7"/></filter>' +
    '<filter id="tjBrillo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    "</defs>";

  // Fondo negro y escudo del rango
  s += '<rect width="' + ancho + '" height="' + alto + '" fill="#050506"/>';
  s += '<ellipse cx="' + cx + '" cy="128" rx="120" ry="100" fill="url(#tjSuelo)" opacity=".5"/>';
  s += '<text x="' + cx + '" y="30" text-anchor="middle" ' + plantilla + ' font-size="13" letter-spacing="5" fill="#8f9467">' + NOMBRE_APP.toUpperCase() + '</text>';
  s += escudoRango(indice, c);
  s += '<text x="' + cx + '" y="236" text-anchor="middle" ' + plantilla + ' font-size="40" letter-spacing="2" fill="' + c + '">' + esc(nombreRango(puntos).toUpperCase()) + "</text>";

  // Placa militar (dog tag) con cadena de bolitas
  const px = 58, py = 254, pw = 244, ph = 124;
  for (let k = 0; k < 16; k++) {
    const t = k / 15, x = px + 22 - 40 * t, y = py + ph / 2 - 8 - (py + ph / 2 - 268) * 0 - 70 * t * t;
    s += '<circle cx="' + x.toFixed(1) + '" cy="' + (y - 4).toFixed(1) + '" r="2.3" fill="#9aa0a9" stroke="#55595f" stroke-width=".5"/>';
  }
  s += '<path d="M' + (px + 22) + " " + py + "H" + (px + pw - 22) + "Q" + (px + pw) + " " + py + " " + (px + pw) + " " + (py + 22) +
    "V" + (py + ph - 22) + "Q" + (px + pw) + " " + (py + ph) + " " + (px + pw - 22) + " " + (py + ph) + "H" + (px + 22) +
    "Q" + px + " " + (py + ph) + " " + px + " " + (py + ph - 22) + "V" + (py + 78) + "Q" + (px + 9) + " " + (py + 70) + " " + px + " " + (py + 62) +
    "V" + (py + 22) + "Q" + px + " " + py + " " + (px + 22) + " " + py + 'Z" fill="url(#tjMetal)" stroke="#5f646b" stroke-width="1.2"/>';
  s += '<path d="M' + (px + 26) + " " + (py + 6) + "H" + (px + pw - 26) + '" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>';
  s += '<circle cx="' + (px + 18) + '" cy="' + (py + ph / 2 - 8) + '" r="6" fill="#050506" stroke="#5f646b"/>';
  const lineas = [
    [esc(perfil.nombre.toUpperCase()), 17],
    [tratamiento().toUpperCase() + " · " + perfil.edad + " AÑOS · " + (perfil.material === "casa" ? "CASA" : "GYM"), 12],
    [esc(nombreRango(puntos).toUpperCase()) + " · " + datos.pl + " PL", 12],
    [tituloVisible() ? "«" + esc(tituloVisible().toUpperCase()) + "»" : "SIN TÍTULO", 12],
    ["EN LA ESCALA DESDE " + fechaCorta(datos.inicio || hoy()), 10]
  ];
  let ly = py + 28;
  for (const [texto, tam] of lineas) {
    // letras grabadas: sombra clara debajo y relleno oscuro encima
    s += '<text x="' + (px + 36) + '" y="' + (ly + 0.8) + '" ' + grabado + ' font-size="' + tam + '" fill="#ffffff" fill-opacity=".55">' + texto + "</text>";
    s += '<text x="' + (px + 36) + '" y="' + ly + '" ' + grabado + ' font-size="' + tam + '" fill="#2b2e33">' + texto + "</text>";
    ly += tam + 7;
  }

  // Hoja de servicio: cada atributo con su rango y sus marcas
  let y = 404;
  s += '<text x="28" y="' + (y - 4) + '" ' + plantilla + ' font-size="11" letter-spacing="3" fill="#8f9467">HOJA DE SERVICIO</text>';
  y += 18;
  for (const st of Object.keys(STATS)) {
    const pruebas = PRUEBAS.filter(p => p.stat === st);
    s += '<text x="28" y="' + y + '" ' + plantilla + ' font-size="14" letter-spacing="1.5" fill="#ecebf2">' + esc(nombreStat(st).toUpperCase()) + "</text>";
    s += '<text x="332" y="' + y + '" text-anchor="end" ' + plantilla + ' font-size="14" fill="' + c + '">' + esc(nombreRango(puntosStat(st)).toUpperCase()) + "</text>";
    s += '<text x="28" y="' + (y + 14) + '" ' + letra + ' font-size="9.5" fill="#9a97a8">' +
      esc(pruebas.map(p => nombreCorto(p) + " " + marcaCorta(p)).join("  ·  ")) + "</text>";
    y += 31;
  }

  // Tres cifras
  const dias = datos.moribunda ? datos.rachaGuardada : datos.racha;
  const vencidos = JEFES.filter((_, i) => jefeDesclasificado(i)).length;
  const cifras = [[dias, "DÍAS DE RACHA"], [vencidos + "/" + JEFES.length, "GUARDIANES"], [Object.keys(datos.logros || {}).length + "/" + LOGROS.length, "LOGROS"]];
  cifras.forEach(([valor, nombre], k) => {
    const x = 68 + k * 112;
    s += '<text x="' + x + '" y="' + (y + 8) + '" text-anchor="middle" ' + plantilla + ' font-size="24" fill="' + c + '">' + esc(valor) + "</text>";
    s += '<text x="' + x + '" y="' + (y + 21) + '" text-anchor="middle" ' + letra + ' font-size="8.5" letter-spacing="1.5" fill="#9a97a8">' + nombre + "</text>";
  });
  s += '<text x="' + cx + '" y="' + (alto - 14) + '" text-anchor="middle" ' + letra + ' font-size="9" letter-spacing="3" fill="#ffffff" fill-opacity=".4">VENCEXFIT.COM</text>';
  // En inglés o francés, los textos de la tarjeta también se traducen (la imagen no pasa por la pantalla)
  if (typeof T === "function") s = s.replace(/(<text[^>]*>)([^<]+)(<\/text>)/g, (m, a, b, c) => a + T(b) + c);
  return s + "</svg>";
}

// Escudo militar con galones planos, arco, estrellas y laurel según el rango
function escudoRango(i, c) {
  const cx = 180;
  const escudo = "M180 44 L246 66 V122 C246 162 216 188 180 202 C144 188 114 162 114 122 V66 Z";
  let s = '<defs><linearGradient id="tjEscudo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="#050506" stop-opacity="1"/></linearGradient>' +
    '<linearGradient id="tjGalon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>' +
    '<stop offset=".25" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '" stop-opacity=".75"/></linearGradient></defs>';
  // laurel (solo Maestro), por detrás del escudo
  if (i >= 7) {
    for (let k = 0; k < 8; k++) {
      const th = (112 + k * 13) * Math.PI / 180;
      const x = cx + Math.cos(th) * 80, y = 124 + Math.sin(th) * 90;
      const giro = (112 + k * 13) + 90 + 25;
      s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="11" ry="4.2" fill="' + c + '" fill-opacity=".85" transform="rotate(' + giro.toFixed(0) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')"/>';
      s += '<ellipse cx="' + (360 - x).toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="11" ry="4.2" fill="' + c + '" fill-opacity=".85" transform="rotate(' + (-giro).toFixed(0) + " " + (360 - x).toFixed(1) + " " + y.toFixed(1) + ')"/>';
    }
  }
  s += '<path d="' + escudo + '" fill="url(#tjEscudo)" stroke="' + c + '" stroke-width="2.4"/>';
  s += '<path d="' + escudo + '" fill="none" stroke="' + c + '" stroke-opacity=".35" stroke-width="1" transform="translate(180 123) scale(.88) translate(-180 -123)"/>';
  // galones
  const galones = [1, 2, 3, 3, 3, 3, 3, 3][i];
  const estrellas = [0, 0, 0, 0, 1, 2, 3, 3][i];
  const arco = i >= 3;
  const alturaTotal = 37 + (galones - 1) * 18 + (arco ? 22 : 0) + (estrellas ? 22 : 0);
  let y = 127 - alturaTotal / 2 + (estrellas ? 22 : 0);
  const yEstrella = y - 12;
  for (let k = 0; k < galones; k++) {
    s += '<path d="M140 ' + (y + 24) + " L180 " + y + " L220 " + (y + 24) + " L220 " + (y + 37) + " L180 " + (y + 13) + " L140 " + (y + 37) +
      'Z" fill="url(#tjGalon)" stroke="#050506" stroke-opacity=".6" stroke-width=".8"/>';
    y += 18;
  }
  if (arco) {
    const ya = y + 26;
    s += '<path d="M140 ' + ya + " Q180 " + (ya + 16) + " 220 " + ya + " L220 " + (ya + 10) + " Q180 " + (ya + 26) + " 140 " + (ya + 10) +
      'Z" fill="url(#tjGalon)" stroke="#050506" stroke-opacity=".6" stroke-width=".8"/>';
  }
  // estrellas encima de los galones
  for (let k = 0; k < estrellas; k++) {
    const x = cx + (k - (estrellas - 1) / 2) * 24;
    let d = "";
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + p * Math.PI / 5, r = p % 2 ? 3.6 : 9;
      d += (p ? "L" : "M") + (x + Math.cos(a) * r).toFixed(1) + " " + (yEstrella + Math.sin(a) * r).toFixed(1);
    }
    s += '<path d="' + d + 'Z" fill="' + c + '"/>';
  }
  return s;
}

// Nombre corto de cada prueba para la hoja de servicio
function nombreCorto(prueba) {
  const cortos = { cajon: "Cajón", hombros: "Hombros", salto: "Salto", sentadilla: "Sentadilla", bulgara: "Búlgara", banca: "Banca",
    fondos: "Fondos", muerto: "Muerto", puente: "Puente", dominadas: "Dominadas", plancha: "Plancha", flexiones: "Flexiones", cooper: "Cooper" };
  const nombre = cortos[prueba.id] || prueba.nombre;
  return typeof T === "function" ? T(nombre) : nombre;
}

// Incrusta la letra militar en la imagen (si no hay internet, se usa una letra del sistema)
let fuentesTarjeta = null;
async function cargarFuentesTarjeta() {
  if (fuentesTarjeta !== null) return fuentesTarjeta;
  try {
    const datosFuente = await (await fetch("fuentes/saira-stencil-one.woff2")).arrayBuffer();
    let binario = "";
    const bytes = new Uint8Array(datosFuente);
    for (let i = 0; i < bytes.length; i += 8192) binario += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    fuentesTarjeta = '@font-face{font-family:"Saira Stencil One";src:url(data:font/woff2;base64,' + btoa(binario) + ') format("woff2");}';
  } catch (e) {
    fuentesTarjeta = "";
  }
  return fuentesTarjeta;
}

function fechaCorta(fecha) {
  const [a, m, d] = fecha.split("-");
  return d + "." + m + "." + a;
}

function mostrarTarjeta() {
  const seccion = document.getElementById("seccionTarjeta");
  const despertado = estaDespertado();
  seccion.classList.toggle("oculto", !despertado);
  if (despertado) document.getElementById("tarjetaCazador").innerHTML = tarjetaSVG();
}

// Convierte la tarjeta en imagen PNG y la comparte (o la descarga si el móvil no deja compartir)
document.getElementById("botonCompartirTarjeta").addEventListener("click", async function () {
  const boton = this;
  boton.disabled = true;
  try {
    const imagen = new Image();
    imagen.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(tarjetaSVG(await cargarFuentesTarjeta()));
    await imagen.decode();
    const lienzo = document.createElement("canvas");
    lienzo.width = 1080;
    lienzo.height = 1920;
    const ctx = lienzo.getContext("2d");
    ctx.drawImage(imagen, 0, 0, 1080, 1920);
    const blob = await new Promise(r => lienzo.toBlob(r, "image/png"));
    const archivo = new File([blob], "placa-elite.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      await navigator.share({ files: [archivo], title: NOMBRE_APP, text: "Mi placa de Vencex · vencexfit.com" });
    } else {
      const enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(blob);
      enlace.download = "placa-elite.png";
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
    }
  } catch (error) {
    // Si cancelas el menú de compartir no pasa nada
  }
  boton.disabled = false;
});
