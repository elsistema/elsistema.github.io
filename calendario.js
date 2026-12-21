// =====================================================
// CALENDARIO DE LA RACHA (pestaña Progreso)
// =====================================================
const ICONOS_DIA = { cumplido: "🔥", parcial: "🟠", fallado: "💀", descanso: "😴", pausa: "⏸", ausente: "⚫" };
const NOMBRES_MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
  "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
let mesCalendario = null; // "2026-12"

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
  for (const letra of ["L", "M", "X", "J", "V", "S", "D"]) html += '<div class="cal-letra">' + letra + "</div>";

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
    else if (estado !== null) icono = ICONOS_DIA[estado];
    if (fecha > hoy()) clase += " cal-futuro";
    if (descanso) {
      clase += " cal-descanso";
      if (fecha > hoy()) icono = "😴"; // tus próximos descansos, para organizarte
    }
    if (cuenta[estado] !== undefined) cuenta[estado]++;
    html += '<div class="' + clase + '"><span>' + d + "</span>" + icono + "</div>";
  }
  document.getElementById("calendario").innerHTML = html;
  document.getElementById("calendarioResumen").textContent =
    "Este mes: " + cuenta.cumplido + " 🔥 · " + cuenta.parcial + " 🟠 · " + cuenta.fallado + " 💀 · " + cuenta.descanso + " 😴";
}

function cambiarMes(salto) {
  const [anio, mes] = mesCalendario.split("-").map(Number);
  const fecha = new Date(anio, mes - 1 + salto, 1);
  mesCalendario = fecha.getFullYear() + "-" + String(fecha.getMonth() + 1).padStart(2, "0");
  mostrarCalendario();
}

document.getElementById("calendarioAnterior").addEventListener("click", () => cambiarMes(-1));
document.getElementById("calendarioSiguiente").addEventListener("click", () => cambiarMes(1));
