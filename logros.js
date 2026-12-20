// =====================================================
// LOGROS, TÍTULOS Y TARJETA DEL CAZADOR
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

// ----- Tarjeta del cazador (SVG: se ve en la app y se comparte como imagen) -----
function esc(texto) {
  return String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function marcaCorta(prueba) {
  const marca = datos.marcas[prueba.id];
  if (marca === undefined) return "—";
  if (prueba.tipo === "peso") return marca.kg + " kg × " + marca.reps;
  return marca + " " + prueba.unidad;
}

function tarjetaSVG() {
  const puntos = puntosGlobal();
  const indice = Math.min(7, Math.floor(puntos / 100));
  const c = ASPECTO_RANGOS[indice].c;
  const ancho = 360, alto = 640;
  const letra = 'font-family="Sora, Segoe UI, Arial, sans-serif"';
  const maquina = 'font-family="Special Elite, Courier New, monospace"';
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + ancho + " " + alto + '" width="' + ancho + '" height="' + alto + '">';
  s += '<defs><radialGradient id="tjBrillo" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="' + c + '" stop-opacity=".28"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>';
  s += '<rect width="' + ancho + '" height="' + alto + '" rx="18" fill="#0d0c12"/>';
  s += '<rect width="' + ancho + '" height="' + alto + '" rx="18" fill="url(#tjBrillo)"/>';
  s += '<rect x="6" y="6" width="' + (ancho - 12) + '" height="' + (alto - 12) + '" rx="14" fill="none" stroke="' + c + '" stroke-opacity=".9"/>';
  s += '<rect x="11" y="11" width="' + (ancho - 22) + '" height="' + (alto - 22) + '" rx="10" fill="none" stroke="' + c + '" stroke-opacity=".25"/>';
  // esquinas
  const e = 22;
  s += '<path d="M6 ' + (6 + e) + "V6H" + (6 + e) + "M" + (ancho - 6 - e) + " 6H" + (ancho - 6) + "V" + (6 + e) + "M" + (ancho - 6) + " " + (alto - 6 - e) + "V" + (alto - 6) + "H" + (ancho - 6 - e) +
    "M" + (6 + e) + " " + (alto - 6) + "H6V" + (alto - 6 - e) + '" fill="none" stroke="' + c + '" stroke-width="3"/>';
  s += "<text x=\"180\" y=\"38\" text-anchor=\"middle\" " + maquina + ' font-size="11" letter-spacing="1.2" fill="#b9b29a">EL SISTEMA · EXPEDIENTE DE CAZADOR</text>';

  // galón y datos
  s += galon(indice).replace("<svg ", '<svg x="22" y="54" width="76" height="92" ');
  const perfil = datos.perfil;
  s += "<text x=\"112\" y=\"78\" " + letra + ' font-size="20" font-weight="700" fill="#ecebf2">' + esc(perfil.nombre.toUpperCase()) + "</text>";
  s += "<text x=\"112\" y=\"98\" " + letra + ' font-size="12" fill="#b9b7c6">' + perfil.edad + " años · " + (perfil.material === "casa" ? "En casa" : "Gimnasio") + "</text>";
  s += "<text x=\"112\" y=\"124\" " + letra + ' font-size="19" font-weight="700" fill="' + c + '">' + esc(nombreRango(puntos)) + " · " + datos.pl + " PL</text>";
  const titulo = tituloVisible();
  if (titulo) s += "<text x=\"112\" y=\"144\" " + letra + ' font-size="12" font-style="italic" fill="#ecebf2">«' + esc(titulo) + "»</text>";

  // pentágono de stats
  const cx = 180, cy = 262, R = 72, claves = Object.keys(STATS);
  const punto = (k, f) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; return [(cx + Math.cos(a) * R * f).toFixed(1), (cy + Math.sin(a) * R * f).toFixed(1)]; };
  for (const f of [0.25, 0.5, 0.75, 1]) {
    s += '<polygon points="' + claves.map((_, k) => punto(k, f).join(",")).join(" ") + '" fill="none" stroke="#ffffff" stroke-opacity=".12"/>';
  }
  s += '<polygon points="' + claves.map((st, k) => punto(k, Math.max(0.04, Math.min(1, puntosStat(st) / 700))).join(",")).join(" ") +
    '" fill="' + c + '" fill-opacity=".25" stroke="' + c + '" stroke-width="1.8"/>';
  claves.forEach((st, k) => {
    const [x, y] = punto(k, 1.32);
    s += '<text x="' + x + '" y="' + (Number(y) - 2) + '" text-anchor="middle" ' + letra + ' font-size="10.5" fill="#cfcbe0">' + esc(nombreStat(st)) + "</text>";
    s += '<text x="' + x + '" y="' + (Number(y) + 11) + '" text-anchor="middle" ' + letra + ' font-size="9.5" font-weight="700" fill="' + c + '">' + esc(nombreRango(puntosStat(st))) + "</text>";
  });

  // marcas y rangos
  let y = 384;
  s += "<text x=\"24\" y=\"" + (y - 12) + "\" " + maquina + ' font-size="10.5" letter-spacing="2" fill="#b9b29a">MARCAS</text>';
  for (const prueba of PRUEBAS) {
    const pts = puntosPrueba(prueba);
    s += "<text x=\"24\" y=\"" + y + "\" " + letra + ' font-size="11.5" fill="#ecebf2">' + esc(prueba.nombre) +
      ' <tspan fill="#9a97a8">· ' + esc(marcaCorta(prueba)) + "</tspan></text>";
    s += "<text x=\"336\" y=\"" + y + "\" text-anchor=\"end\" " + letra + ' font-size="11.5" font-weight="700" fill="' + c + '">' + (pts === null ? "—" : esc(nombreRango(pts))) + "</text>";
    s += '<line x1="24" x2="336" y1="' + (y + 6) + '" y2="' + (y + 6) + '" stroke="#ffffff" stroke-opacity=".07"/>';
    y += 21;
  }

  // llama, guardianes y logros
  const dias = datos.moribunda ? datos.rachaGuardada : datos.racha;
  const vencidos = JEFES.filter((_, i) => jefeDesclasificado(i)).length;
  const logros = Object.keys(datos.logros || {}).length;
  y += 10;
  s += "<text x=\"24\" y=\"" + y + "\" " + letra + ' font-size="12" fill="#ecebf2">Llama: <tspan fill="#fb923c" font-weight="700">' + esc(nivelLlama(dias).nombre) + "</tspan> · " + dias + " días</text>";
  s += "<text x=\"336\" y=\"" + y + "\" text-anchor=\"end\" " + letra + ' font-size="12" fill="#ecebf2">Guardianes superados: <tspan font-weight="700">' + vencidos + "/" + JEFES.length + "</tspan></text>";
  s += "<text x=\"24\" y=\"" + (y + 20) + "\" " + letra + ' font-size="12" fill="#ecebf2">Logros: <tspan font-weight="700">' + logros + "/" + LOGROS.length + "</tspan></text>";
  s += "<text x=\"336\" y=\"" + (y + 20) + "\" text-anchor=\"end\" " + letra + ' font-size="12" fill="#9a97a8">' + fechaCorta(hoy()) + "</text>";
  s += "<text x=\"180\" y=\"" + (alto - 22) + "\" text-anchor=\"middle\" " + letra + ' font-size="10" letter-spacing="3" fill="#ffffff" fill-opacity=".45">ELSISTEMA.GITHUB.IO</text>';
  return s + "</svg>";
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
    imagen.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(tarjetaSVG());
    await imagen.decode();
    const lienzo = document.createElement("canvas");
    lienzo.width = 1080;
    lienzo.height = 1920;
    const ctx = lienzo.getContext("2d");
    ctx.drawImage(imagen, 0, 0, 1080, 1920);
    const blob = await new Promise(r => lienzo.toBlob(r, "image/png"));
    const archivo = new File([blob], "tarjeta-cazador.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      await navigator.share({ files: [archivo], title: "EL SISTEMA", text: "Mi tarjeta de cazador · elsistema.github.io" });
    } else {
      const enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(blob);
      enlace.download = "tarjeta-cazador.png";
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
    }
  } catch (error) {
    // Si cancelas el menú de compartir no pasa nada
  }
  boton.disabled = false;
});
