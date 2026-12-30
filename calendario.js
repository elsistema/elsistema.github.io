// =====================================================
// CALENDARIO DE LA RACHA (pestaña Progreso)
// =====================================================
const ICONOS_DIA = { cumplido: "🔥", parcial: "🟠", fallado: "💀", descanso: "😴", pausa: "⏸", ausente: "⚫" };
const NOMBRES_MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
  "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
let mesCalendario = null; // "2026-12"
let diaElegido = null;    // el día que estás mirando en el calendario
const TEXTOS_DIA = { cumplido: "🔥 Cumplido", parcial: "🟠 A medias", fallado: "💀 No cumplido", descanso: "😴 Descanso",
  pausa: "⏸ En pausa", ausente: "⚫ Sin abrir la app" };

// Cómo acabó un día (o null si no hay datos)
function estadoDia(fecha) {
  const registro = datos.dias[fecha];
  if (fecha === hoy()) {
    const nivel = nivelMision(registro);
    if (sumaRacha(nivel)) return "hoyCumplido";
    return nivel === "nada" ? "hoy" : "hoyParcial";
  }
  if (registro === undefined) return null;
  if (registro.resultado) return registro.resultado;
  return registro.completada ? "cumplido" : null; // días de antes de la versión 9.8
}

// ¿Se pinta en azul de descanso? (los días viejos, de antes de la 10.15, por cómo acabaron)
function pintaDescanso(fecha) {
  const registro = datos.dias[fecha];
  if (fecha < hoy()) {
    if (registro === undefined) return false;
    if (registro.eraDescanso === undefined) return registro.resultado === "descanso";
  }
  return esDescanso(fecha);
}

function mostrarCalendario() {
  if (mesCalendario === null) mesCalendario = hoy().slice(0, 7);
  const [anio, mes] = mesCalendario.split("-").map(Number);
  document.getElementById("calendarioMes").textContent = NOMBRES_MESES[mes - 1] + " " + anio;
  document.getElementById("calendarioSiguiente").disabled = mesCalendario >= hoy().slice(0, 7);

  let html = "";
  for (const letra of ({ en: ["M", "T", "W", "T", "F", "S", "S"], fr: ["L", "M", "M", "J", "V", "S", "D"] }[typeof IDIOMA === "string" ? IDIOMA : ""] || ["L", "M", "X", "J", "V", "S", "D"])) html += '<div class="cal-letra">' + letra + "</div>";

  // Huecos antes del día 1 (la semana empieza en lunes)
  const primero = new Date(anio, mes - 1, 1).getDay();
  for (let i = 0; i < (primero + 6) % 7; i++) html += "<div></div>";

  const diasMes = new Date(anio, mes, 0).getDate();
  const cuenta = { cumplido: 0, parcial: 0, fallado: 0, descanso: 0 };
  for (let d = 1; d <= diasMes; d++) {
    const fecha = mesCalendario + "-" + String(d).padStart(2, "0");
    const estado = estadoDia(fecha);
    let icono = "";
    let clase = "cal-dia";
    const descanso = pintaDescanso(fecha);
    if (estado === "hoy") { icono = descanso ? "😴" : "⏳"; clase += " cal-hoy"; }
    else if (estado === "hoyCumplido") { icono = "🔥"; clase += " cal-hoy cal-pendiente"; }
    else if (estado === "hoyParcial") { icono = "🟠"; clase += " cal-hoy cal-pendiente"; }
    else if (estado !== null) { icono = ICONOS_DIA[estado]; clase += " cal-" + estado; }
    if (estado === "hoyCumplido") clase += " cal-cumplido";
    if (fecha > hoy()) clase += " cal-futuro";
    if (descanso) {
      clase += " cal-descanso";
      if (fecha > hoy()) icono = "😴"; // tus próximos descansos, para organizarte
    }
    if (cuenta[estado] !== undefined) cuenta[estado]++;
    const conDatos = fecha <= hoy() && (datos.dias[fecha] !== undefined || datos.entrenos[fecha] !== undefined);
    if (conDatos) clase += " cal-tocable";
    if (fecha === diaElegido) clase += " cal-elegido";
    html += '<div class="' + clase + '"' + (conDatos ? ' data-fecha="' + fecha + '" role="button" tabindex="0"' : "") +
      "><span>" + d + "</span>" + icono + "</div>";
  }
  document.getElementById("calendario").innerHTML = html;
  pintarDetalleDia();
  document.getElementById("calendarioResumen").textContent =
    "Este mes: " + cuenta.cumplido + " 🔥 · " + cuenta.parcial + " 🟠 · " + cuenta.fallado + " 💀 · " + cuenta.descanso + " 😴";
}

// Lo que hiciste un día: cómo acabó, las tareas, si entrenaste y el entreno apuntado
function pintarDetalleDia() {
  const caja = document.getElementById("calendarioDetalle");
  if (diaElegido === null || diaElegido.slice(0, 7) !== mesCalendario) { caja.classList.add("oculto"); return; }
  const fecha = diaElegido;
  const registro = datos.dias[fecha];
  const entreno = datos.entrenos[fecha];
  const estado = estadoDia(fecha);
  let html = '<p class="cal-detalle-titulo">' + fechaBonita(fecha) + '<button type="button" class="boton-mini" id="cerrarDetalleDia" aria-label="Cerrar">✕</button></p>';
  if (estado === "hoy" || estado === "hoyParcial") html += '<p class="texto-suave">⏳ Hoy (aún en juego)</p>';
  else if (estado === "hoyCumplido") html += '<p class="texto-suave">🔥 Hoy: ya cuenta</p>';
  else if (TEXTOS_DIA[estado]) html += '<p class="texto-suave">' + TEXTOS_DIA[estado] + "</p>";
  if (registro !== undefined) {
    if (registro.entreno) html += "<p>💪 Entrenaste</p>";
    const marcadas = (registro.tareas || []).filter(Boolean).length;
    if (Array.isArray(registro.textos) && registro.textos.length > 0) {
      html += '<p class="cal-detalle-sub">Misión (' + marcadas + " de " + registro.textos.length + ")</p>";
      registro.textos.forEach(function (texto, i) {
        html += '<p class="' + (registro.tareas[i] ? "cal-hecha" : "cal-no-hecha") + '">' + (registro.tareas[i] ? "✔ " : "✗ ") + esc(texto) + "</p>";
      });
    } else if (marcadas > 0) {
      html += "<p>✔ Misión: " + marcadas + (marcadas === 1 ? " tarea hecha" : " tareas hechas") + "</p>";
    } else if (!registro.entreno) {
      html += '<p class="texto-suave">No marcaste nada.</p>';
    }
  }
  if (entreno !== undefined) {
    const tipos = nombresTipos(entreno);
    html += '<p class="cal-detalle-sub">📝 Entreno apuntado' + (tipos ? ": " + esc(tipos) : "") + "</p>";
    for (const ej of entreno.ejercicios) html += "<p>• " + esc(textoEjercicio(ej)) + "</p>";
    if (entreno.wod && entreno.wod.nombre) {
      html += "<p>⏱ WOD " + esc(entreno.wod.nombre) + (entreno.wod.resultado ? ": " + esc(entreno.wod.resultado) : "") +
        " (" + (entreno.wod.rx === "rx" ? "Rx" : "escalado") + ")</p>";
    }
    if (entreno.nota) html += '<p class="texto-suave">🗒 ' + esc(entreno.nota) + "</p>";
  }
  caja.innerHTML = html;
  caja.classList.remove("oculto");
}

document.getElementById("calendario").addEventListener("click", function (evento) {
  const dia = evento.target.closest("[data-fecha]");
  if (dia === null) return;
  diaElegido = diaElegido === dia.dataset.fecha ? null : dia.dataset.fecha;
  mostrarCalendario();
  if (diaElegido !== null) document.getElementById("calendarioDetalle").scrollIntoView({ block: "nearest", behavior: "smooth" });
});

document.getElementById("calendarioDetalle").addEventListener("click", function (evento) {
  if (evento.target.id !== "cerrarDetalleDia") return;
  diaElegido = null;
  mostrarCalendario();
});

function cambiarMes(salto) {
  const [anio, mes] = mesCalendario.split("-").map(Number);
  const fecha = new Date(anio, mes - 1 + salto, 1);
  mesCalendario = fecha.getFullYear() + "-" + String(fecha.getMonth() + 1).padStart(2, "0");
  mostrarCalendario();
}

document.getElementById("calendarioAnterior").addEventListener("click", () => cambiarMes(-1));
document.getElementById("calendarioSiguiente").addEventListener("click", () => cambiarMes(1));
