// =====================================================
// 1. DATOS DEL JUEGO
// =====================================================
const RANGOS = ["Hierro", "Bronce", "Plata", "Oro", "Platino", "Esmeralda", "Diamante", "Maestro"];
const DIVISIONES = ["IV", "III", "II", "I"];

const STATS = {
  fuerza: "💪 Fuerza",
  control: "🤸 Control",
  resistencia: "🫁 Resistencia",
  potencia: "⚡ Potencia",
  movilidad: "🧘 Movilidad"
};

// tipo "normal": más es mejor · "menos": menos es mejor · "peso": kg + repeticiones
// edad: true si se aplica el coeficiente de edad
// marcas: mínimo para entrar en cada rango (de Hierro a Maestro)
const PRUEBAS = [
  {
    id: "cajon", stat: "movilidad", nombre: "Sit and reach (cajón)",
    tipo: "normal", unidad: "cm", edad: false,
    instrucciones: "Sentado, piernas estiradas y pies contra el cajón. Estírate hacia delante. 0 = punta de los pies. Si no llegas, escribe un número negativo (por ejemplo -5).",
    marcas: [-20, -10, -5, 0, 5, 10, 15, 20]
  },
  {
    id: "hombros", stat: "movilidad", nombre: "Pase de hombros con pica",
    tipo: "menos", unidad: "cm", edad: false,
    instrucciones: "Con una pica o palo de escoba, pasa los brazos rectos por encima de la cabeza hasta la espalda. Escribe los cm entre tus manos con el agarre más estrecho que consigas.",
    marcas: [150, 120, 105, 90, 80, 70, 60, 50]
  },
  {
    id: "salto", stat: "potencia", nombre: "Salto de longitud",
    tipo: "normal", unidad: "cm", edad: true,
    instrucciones: "Sin carrera y con los pies juntos. Haz 3 intentos y escribe el mejor, en cm.",
    marcas: [0, 150, 180, 200, 220, 240, 260, 280]
  },
  {
    id: "sentadilla", stat: "fuerza", nombre: "Sentadilla",
    tipo: "peso", unidad: "kg", edad: true,
    instrucciones: "Haz una serie pesada de 1 a 10 repeticiones. Escribe el peso total y las repeticiones.",
    marcas: [0, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.4]
  },
  {
    id: "banca", stat: "fuerza", nombre: "Press banca",
    tipo: "peso", unidad: "kg", edad: true,
    instrucciones: "Haz una serie pesada de 1 a 10 repeticiones. Escribe el peso total y las repeticiones.",
    marcas: [0, 0.5, 0.75, 1, 1.2, 1.4, 1.6, 1.85]
  },
  {
    id: "muerto", stat: "fuerza", nombre: "Peso muerto",
    tipo: "peso", unidad: "kg", edad: true,
    instrucciones: "Haz una serie pesada de 1 a 10 repeticiones. Escribe el peso total y las repeticiones.",
    marcas: [0, 1, 1.25, 1.5, 1.85, 2.15, 2.5, 2.9]
  },
  {
    id: "dominadas", stat: "control", nombre: "Dominadas estrictas",
    tipo: "normal", unidad: "reps", edad: true,
    instrucciones: "Sin balanceo, barbilla por encima de la barra. Escribe el máximo de repeticiones seguidas.",
    marcas: [0, 1, 5, 10, 15, 20, 25, 30]
  },
  {
    id: "flexiones", stat: "control", nombre: "Flexiones",
    tipo: "normal", unidad: "reps", edad: true,
    instrucciones: "Pecho hasta casi tocar el suelo y brazos estirados arriba. Escribe el máximo seguido.",
    marcas: [0, 10, 20, 30, 45, 60, 75, 90]
  },
  {
    id: "cooper", stat: "resistencia", nombre: "Test de Cooper",
    tipo: "normal", unidad: "m", edad: true,
    instrucciones: "Corre 12 minutos y escribe los metros recorridos (con el GPS del móvil o en una pista).",
    marcas: [0, 1800, 2100, 2400, 2650, 2850, 3050, 3300]
  }
];

function factorEdad(edad) {
  if (edad < 35) return 1;
  if (edad < 40) return 1.03;
  if (edad < 45) return 1.06;
  if (edad < 50) return 1.10;
  if (edad < 55) return 1.15;
  if (edad < 60) return 1.20;
  return 1.26;
}

// Misión diaria según el rango: [flexiones, sentadillas, plancha (min), movilidad (min)]
const MISIONES = [
  [20, 30, 1, 10],    // Iniciado / Hierro
  [25, 40, 1, 10],    // Bronce
  [30, 50, 1.5, 10],  // Plata
  [40, 60, 2, 10],    // Oro
  [50, 75, 2.5, 15],  // Platino
  [60, 90, 3, 15],    // Esmeralda
  [75, 100, 3.5, 15], // Diamante
  [100, 120, 4, 15]   // Maestro
];

// Puntos de Liga (PL)
const PL_MISION = 5;
const PL_ENTRENO = 20;
const PL_PENALIZACION = 10;
const PL_CASTIGO_DURO = 100;
const PL_DECAIMIENTO = 5;
const MAX_PENALIZACIONES = 7;
const DIAS_SIN_ENTRENO = 10;
const RACHA_PERDON = 14;

// Días de la semana (el 0 es domingo, así funciona JavaScript)
const NOMBRES_DIAS = ["D", "L", "M", "X", "J", "V", "S"];
const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0]; // para enseñarlos de lunes a domingo

// =====================================================
// 2. GUARDADO (en la memoria del navegador)
// =====================================================
const CLAVE = "elSistema";
let datos = JSON.parse(localStorage.getItem(CLAVE)) || { perfil: null, marcas: {} };

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
}

// Añade los datos nuevos del Paso 6 si todavía no existen
function completarDatos() {
  if (datos.pl === undefined) datos.pl = 0;
  if (datos.reserva === undefined) datos.reserva = 0;
  if (datos.racha === undefined) datos.racha = 0;
  if (datos.descanso === undefined) datos.descanso = [];
  if (datos.pausa === undefined) datos.pausa = false;
  if (datos.castigo === undefined) datos.castigo = false;
  if (datos.titulo === undefined) datos.titulo = "";
  if (datos.penalizaciones === undefined) datos.penalizaciones = {};
  if (datos.dias === undefined) datos.dias = {};
  if (datos.ultimoDiaRevisado === undefined) datos.ultimoDiaRevisado = hoy();
  if (datos.ultimoEntreno === undefined) datos.ultimoEntreno = hoy();
}

// =====================================================
// FECHAS (las guardamos como texto: "2026-12-19")
// =====================================================
function textoFecha(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return fecha.getFullYear() + "-" + mes + "-" + dia;
}

function hoy() {
  return textoFecha(new Date());
}

function leerFecha(texto) {
  const partes = texto.split("-").map(Number);
  return new Date(partes[0], partes[1] - 1, partes[2]);
}

function sumarDias(texto, cantidad) {
  const fecha = leerFecha(texto);
  fecha.setDate(fecha.getDate() + cantidad);
  return textoFecha(fecha);
}

function diasEntre(desde, hasta) {
  return Math.round((leerFecha(hasta) - leerFecha(desde)) / 86400000);
}

function fechaBonita(texto) {
  return leerFecha(texto).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
}

function esDescanso(texto) {
  return datos.descanso.includes(leerFecha(texto).getDay());
}

// =====================================================
// 3. CÁLCULOS
// =====================================================

// Convierte una marca en PUNTOS (de 0 a 700)
function calcularPuntos(marca, marcas) {
  let rango = 0;
  for (let i = 0; i < marcas.length; i++) {
    if (marca >= marcas[i]) {
      rango = i;
    }
  }

  if (rango === RANGOS.length - 1) {
    return 700;
  }

  const inicio = marcas[rango];
  const fin = marcas[rango + 1];
  const progreso = (marca - inicio) / (fin - inicio);
  let division = Math.floor(progreso * 4);
  division = Math.max(0, Math.min(3, division)); // siempre entre 0 y 3

  return rango * 100 + division * 25;
}

// Convierte PUNTOS en el nombre del rango (por ejemplo 250 → "Plata II")
function nombreRango(puntos) {
  const rango = Math.floor(puntos / 100);
  if (rango >= RANGOS.length - 1) {
    return "Maestro";
  }
  const division = Math.floor((puntos % 100) / 25);
  return RANGOS[rango] + " " + DIVISIONES[division];
}

// Calcula el máximo de una repetición (fórmula de Epley)
function maximoEstimado(kg, reps) {
  if (reps === 1) return kg;
  return kg * (1 + reps / 30);
}

// Puntos de una prueba (o null si está pendiente)
function puntosPrueba(prueba) {
  const marca = datos.marcas[prueba.id];
  if (marca === undefined) return null;

  let valor = marca;
  if (prueba.tipo === "peso") {
    valor = maximoEstimado(marca.kg, marca.reps) / datos.perfil.peso;
  }
  if (prueba.edad) {
    valor = valor * factorEdad(datos.perfil.edad);
  }
  if (prueba.tipo === "menos") {
    // Truco: damos la vuelta a los números para que "menos" sea "más"
    return calcularPuntos(-valor, prueba.marcas.map(m => -m));
  }
  return calcularPuntos(valor, prueba.marcas);
}

// Texto de la marca para enseñarla en pantalla
function textoMarca(prueba) {
  const marca = datos.marcas[prueba.id];
  if (prueba.tipo === "peso") {
    const maximo = Math.round(maximoEstimado(marca.kg, marca.reps));
    return marca.kg + " kg × " + marca.reps + " (máx. ≈ " + maximo + " kg)";
  }
  return marca + " " + prueba.unidad;
}

// Busca la primera prueba pendiente a partir de una posición (-1 si no hay)
function primeraPendiente(desde) {
  for (let i = desde; i < PRUEBAS.length; i++) {
    if (datos.marcas[PRUEBAS[i].id] === undefined) {
      return i;
    }
  }
  return -1;
}

function pruebasCompletadas() {
  let total = 0;
  for (const prueba of PRUEBAS) {
    if (datos.marcas[prueba.id] !== undefined) total++;
  }
  return total;
}

function estaDespertado() {
  return pruebasCompletadas() === PRUEBAS.length;
}

// Media de las pruebas de un stat
function puntosStat(stat) {
  let suma = 0;
  let cantidad = 0;
  for (const prueba of PRUEBAS) {
    if (prueba.stat === stat) {
      suma += puntosPrueba(prueba);
      cantidad++;
    }
  }
  return suma / cantidad;
}

// Rango global: media de los 5 stats
function puntosGlobal() {
  const nombresStats = Object.keys(STATS);
  let suma = 0;
  for (const stat of nombresStats) {
    suma += puntosStat(stat);
  }
  return suma / nombresStats.length;
}

// =====================================================
// MISIONES Y PUNTOS DE LIGA
// =====================================================
let avisos = []; // mensajes del Sistema para enseñar arriba

// Suma (o resta) PL. Si estás INICIADO van a la reserva ❄️
function sumarPL(cantidad) {
  if (estaDespertado()) {
    datos.pl = Math.max(0, datos.pl + cantidad);
  } else {
    datos.reserva = Math.max(0, datos.reserva + cantidad);
  }
}

// El registro de hoy (lo crea si no existe)
function registroDeHoy() {
  const fecha = hoy();
  if (datos.dias[fecha] === undefined) {
    datos.dias[fecha] = { tareas: [false, false, false, false], completada: false, entreno: false };
  }
  return datos.dias[fecha];
}

// Las 4 tareas de la misión de hoy (dobles si estás en Zona de Castigo)
function misionDeHoy() {
  let nivel = 0;
  if (estaDespertado()) {
    nivel = Math.min(7, Math.floor(puntosGlobal() / 100));
  }
  const base = MISIONES[nivel];
  const multiplicador = datos.castigo ? 2 : 1;
  return [
    base[0] * multiplicador + " flexiones",
    base[1] * multiplicador + " sentadillas sin peso",
    (base[2] * multiplicador).toLocaleString("es-ES") + " min de plancha",
    base[3] * multiplicador + " min de movilidad"
  ];
}

// Cuando la misión se completa (con las casillas o entrenando)
function completarMision(registro) {
  registro.completada = true;
  registro.tareas = [true, true, true, true];
  datos.racha++;
  datos.castigo = false;
  if (datos.titulo !== "" && datos.racha >= RACHA_PERDON) {
    datos.titulo = "";
    avisos.push("✨ Has recuperado el honor. Se retira el título «Cazador caído».");
  }
}

// Revisa los días que han pasado desde la última vez que abriste la app
function revisarDias() {
  const fechaHoy = hoy();
  let diasDecaimiento = 0;
  let dia = sumarDias(datos.ultimoDiaRevisado, 1);

  while (diasEntre(dia, fechaHoy) > 0) {
    if (!datos.pausa) {
      // Decaimiento: demasiados días sin entrenar
      if (diasEntre(datos.ultimoEntreno, dia) > DIAS_SIN_ENTRENO) {
        sumarPL(-PL_DECAIMIENTO);
        diasDecaimiento++;
      }

      const registro = datos.dias[dia];
      const cumplido = registro !== undefined && registro.completada;

      if (!cumplido && !esDescanso(dia)) {
        // Penalización suave
        sumarPL(-PL_PENALIZACION);
        datos.racha = 0;
        datos.castigo = true;
        const mes = dia.slice(0, 7);
        datos.penalizaciones[mes] = (datos.penalizaciones[mes] || 0) + 1;
        avisos.push("⚠ " + fechaBonita(dia) + ": misión no completada. −" + PL_PENALIZACION + " PL. Zona de Castigo activada.");

        // Castigo duro
        if (datos.penalizaciones[mes] === MAX_PENALIZACIONES) {
          sumarPL(-PL_CASTIGO_DURO);
          datos.titulo = "Cazador caído";
          avisos.push("☠ HAS FALLADO AL SISTEMA. " + MAX_PENALIZACIONES + " penalizaciones este mes: −" + PL_CASTIGO_DURO + " PL y título «Cazador caído».");
        }
      }
    }
    datos.ultimoDiaRevisado = dia;
    dia = sumarDias(dia, 1);
  }

  if (diasDecaimiento > 0) {
    avisos.push("📉 Más de " + DIAS_SIN_ENTRENO + " días sin entrenar: −" + (diasDecaimiento * PL_DECAIMIENTO) + " PL por decaimiento.");
  }
  guardar();
}

// Al completar la Prueba de Despertar, la reserva ❄️ se activa
function comprobarDespertar() {
  if (estaDespertado() && datos.reserva > 0) {
    datos.pl += datos.reserva;
    avisos.push("❄️→🔥 ¡Despertar completado! Se activan " + datos.reserva + " PL de reserva.");
    datos.reserva = 0;
    guardar();
  }
}

// =====================================================
// 4. PANTALLAS
// =====================================================
function mostrar(idPantalla) {
  document.getElementById("pantallaRegistro").classList.add("oculto");
  document.getElementById("pantallaPrueba").classList.add("oculto");
  document.getElementById("pantallaEstado").classList.add("oculto");
  document.getElementById(idPantalla).classList.remove("oculto");
}

function fila(izquierda, derecha) {
  return '<div class="fila-stat"><span>' + izquierda + "</span><span>" + derecha + "</span></div>";
}

// ----- Pantalla 1: Registro -----
document.getElementById("formRegistro").addEventListener("submit", function (evento) {
  evento.preventDefault();
  datos.perfil = {
    nombre: document.getElementById("nombre").value.trim(),
    edad: Number(document.getElementById("edad").value),
    peso: Number(document.getElementById("peso").value)
  };
  completarDatos();
  guardar();
  document.getElementById("ultimoResultado").textContent = "";
  abrirPrueba(0);
});

// ----- Pantalla 2: Pruebas -----
let indice = 0; // qué prueba estamos haciendo

function abrirPrueba(i) {
  if (i === -1 || i >= PRUEBAS.length) {
    mostrarEstado();
    return;
  }
  indice = i;
  const prueba = PRUEBAS[i];
  const marca = datos.marcas[prueba.id];

  document.getElementById("pruebaContador").textContent = "Prueba " + (i + 1) + " de " + PRUEBAS.length;
  document.getElementById("pruebaStat").textContent = STATS[prueba.stat];
  document.getElementById("pruebaNombre").textContent = prueba.nombre;
  document.getElementById("pruebaInstrucciones").textContent = prueba.instrucciones;

  const campos = document.getElementById("pruebaCampos");
  if (prueba.tipo === "peso") {
    campos.innerHTML =
      '<input id="campoKg" type="number" min="1" step="0.5" placeholder="Peso (kg)" required>' +
      '<input id="campoReps" type="number" min="1" max="10" placeholder="Repeticiones (1 a 10)" required>';
    if (marca !== undefined) {
      document.getElementById("campoKg").value = marca.kg;
      document.getElementById("campoReps").value = marca.reps;
    }
  } else {
    campos.innerHTML =
      '<input id="campoValor" type="number" step="any" placeholder="Tu marca (' + prueba.unidad + ')" required>';
    if (marca !== undefined) {
      document.getElementById("campoValor").value = marca;
    }
  }

  document.getElementById("botonAtras").disabled = (i === 0);
  mostrar("pantallaPrueba");
}

// SIGUIENTE: guarda la marca y pasa a la siguiente prueba pendiente
document.getElementById("formPrueba").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const prueba = PRUEBAS[indice];

  if (prueba.tipo === "peso") {
    datos.marcas[prueba.id] = {
      kg: Number(document.getElementById("campoKg").value),
      reps: Number(document.getElementById("campoReps").value)
    };
  } else {
    datos.marcas[prueba.id] = Number(document.getElementById("campoValor").value);
  }
  guardar();

  document.getElementById("ultimoResultado").textContent =
    "✔ " + prueba.nombre + ": " + nombreRango(puntosPrueba(prueba));
  abrirPrueba(primeraPendiente(indice + 1));
});

// SALTAR: la deja pendiente y sigue
document.getElementById("botonSaltar").addEventListener("click", function () {
  document.getElementById("ultimoResultado").textContent =
    "⏭ " + PRUEBAS[indice].nombre + ": pendiente";
  abrirPrueba(primeraPendiente(indice + 1));
});

// ATRÁS: vuelve a la prueba anterior
document.getElementById("botonAtras").addEventListener("click", function () {
  document.getElementById("ultimoResultado").textContent = "";
  abrirPrueba(indice - 1);
});

// HACER PRUEBAS MÁS TARDE: vuelve a la pantalla de estado
document.getElementById("botonMasTarde").addEventListener("click", function () {
  mostrarEstado();
});

// ----- Pantalla 3: Estado del cazador -----
function mostrarEstado() {
  comprobarDespertar();
  const perfil = datos.perfil;
  const hechas = pruebasCompletadas();

  // Avisos del Sistema (los 5 últimos)
  let htmlAvisos = "";
  for (const aviso of avisos.slice(-5)) {
    htmlAvisos += "<p>" + aviso + "</p>";
  }
  document.getElementById("estadoAvisos").innerHTML = htmlAvisos;

  document.getElementById("estadoNombre").textContent = "Cazador " + perfil.nombre;
  document.getElementById("estadoTitulo").textContent = datos.titulo ? "☠ " + datos.titulo : "";
  let textoDatos = perfil.edad + " años · " + perfil.peso + " kg";
  if (factorEdad(perfil.edad) > 1) {
    textoDatos += " · Coeficiente de edad ×" + factorEdad(perfil.edad);
  }
  document.getElementById("estadoDatos").textContent = textoDatos;

  // Rango y stats
  const rango = document.getElementById("estadoRango");
  const stats = document.getElementById("estadoStats");
  const botonContinuar = document.getElementById("botonContinuar");

  if (hechas < PRUEBAS.length) {
    rango.textContent = "ESTADO: INICIADO";
    stats.innerHTML =
      '<p class="texto-suave">Pruebas completadas: ' + hechas + " / " + PRUEBAS.length +
      "<br>Completa todas las pruebas para recibir tu rango.</p>";
    botonContinuar.classList.remove("oculto");
  } else {
    let html = "";
    for (const stat of Object.keys(STATS)) {
      html += fila(STATS[stat], nombreRango(puntosStat(stat)));
    }
    rango.textContent = "RANGO: " + nombreRango(puntosGlobal()).toUpperCase();
    stats.innerHTML = html;
    botonContinuar.classList.add("oculto");
  }

  mostrarMision();
  mostrarDisciplina();

  // Lista de pruebas
  let lista = "";
  for (const prueba of PRUEBAS) {
    let resultado = "Pendiente";
    if (datos.marcas[prueba.id] !== undefined) {
      resultado = textoMarca(prueba) + " · " + nombreRango(puntosPrueba(prueba));
    }
    lista += fila(prueba.nombre, resultado);
  }
  document.getElementById("estadoPruebas").innerHTML = lista;

  // Días de descanso
  let botonesDias = "";
  for (const numero of ORDEN_DIAS) {
    const activo = datos.descanso.includes(numero) ? "activo" : "";
    botonesDias += '<button type="button" class="' + activo + '" data-dia="' + numero + '">' + NOMBRES_DIAS[numero] + "</button>";
  }
  document.getElementById("estadoDescanso").innerHTML = botonesDias;

  document.getElementById("botonPausa").textContent = datos.pausa ? "▶ QUITAR PAUSA" : "⏸ ACTIVAR PAUSA (lesión o viaje)";

  mostrar("pantallaEstado");
}

function mostrarMision() {
  const caja = document.getElementById("estadoMision");
  const botonEntreno = document.getElementById("botonEntreno");

  if (datos.pausa) {
    caja.innerHTML = '<p class="texto-suave">⏸ Modo pausa activo. No hay misiones ni penalizaciones.</p>';
    botonEntreno.classList.add("oculto");
    return;
  }
  botonEntreno.classList.remove("oculto");

  const registro = registroDeHoy();
  const tareas = misionDeHoy();
  let html = "";

  // Fecha de hoy y cuenta atrás hasta medianoche
  const fecha = fechaBonita(hoy());
  html += '<p class="texto-suave">📅 ' + fecha.charAt(0).toUpperCase() + fecha.slice(1) +
    '<br>⏳ Nueva misión en <span id="cuentaAtras"></span></p>';

  if (datos.castigo && !registro.completada) {
    html += '<p class="castigo">🔴 ZONA DE CASTIGO: misión doble</p>';
  }
  if (esDescanso(hoy())) {
    html += '<p class="texto-suave">😴 Hoy es tu día de descanso. La misión es opcional.</p>';
  }

  for (let i = 0; i < tareas.length; i++) {
    const marcada = registro.tareas[i] ? "checked" : "";
    const bloqueada = registro.completada ? "disabled" : "";
    html += '<label class="tarea"><input type="checkbox" data-tarea="' + i + '" ' + marcada + " " + bloqueada + "> " + tareas[i] + "</label>";
  }

  if (registro.completada) {
    html += '<p class="hecho">✔ Misión de hoy completada</p>';
  }
  caja.innerHTML = html;
  actualizarReloj();

  if (registro.entreno) {
    botonEntreno.textContent = "✔ ENTRENO REGISTRADO";
    botonEntreno.disabled = true;
  } else {
    botonEntreno.textContent = "HE ENTRENADO HOY (+" + PL_ENTRENO + " PL)";
    botonEntreno.disabled = false;
  }
}

function mostrarDisciplina() {
  const puntosDisciplina = Math.min(700, Math.floor(datos.pl / 100) * 25);
  const progreso = datos.pl % 100;
  const mes = hoy().slice(0, 7);
  const penalizacionesMes = datos.penalizaciones[mes] || 0;

  let html = "";
  html += fila("Rango de Disciplina", nombreRango(puntosDisciplina));
  html += fila("Puntos de Liga", datos.pl + " PL");
  html += '<div class="barra"><div style="width: ' + progreso + '%"></div></div>';
  if (!estaDespertado()) {
    html += '<p class="texto-suave">PL en reserva: ' + datos.reserva + " ❄️<br>Se activarán al completar la Prueba de Despertar.</p>";
  }
  html += fila("Racha", datos.racha + (datos.racha === 1 ? " día" : " días") + " 🔥");
  html += fila("Penalizaciones este mes", penalizacionesMes + " / " + MAX_PENALIZACIONES);
  document.getElementById("estadoDisciplina").innerHTML = html;
}

// =====================================================
// RELOJ: cuenta atrás y cambio de día a medianoche
// =====================================================
let diaMostrado = hoy();

function actualizarReloj() {
  // ¿Ha pasado la medianoche con la app abierta?
  if (hoy() !== diaMostrado) {
    diaMostrado = hoy();
    revisarDias();
    if (!document.getElementById("pantallaEstado").classList.contains("oculto")) {
      mostrarEstado();
    }
    return;
  }

  const cuentaAtras = document.getElementById("cuentaAtras");
  if (cuentaAtras === null) return;

  const ahora = new Date();
  const medianoche = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
  const minutos = Math.ceil((medianoche - ahora) / 60000);
  const horas = Math.floor(minutos / 60);
  cuentaAtras.textContent = horas + " h " + (minutos % 60) + " min";
}

// Revisa el reloj cada 30 segundos
setInterval(actualizarReloj, 30000);

// Marcar una casilla de la misión
document.getElementById("estadoMision").addEventListener("change", function (evento) {
  const casilla = evento.target;
  const registro = registroDeHoy();
  registro.tareas[Number(casilla.dataset.tarea)] = casilla.checked;

  if (!registro.completada && registro.tareas.every(hecha => hecha)) {
    completarMision(registro);
    sumarPL(PL_MISION);
    avisos.push("✔ Misión diaria completada: +" + PL_MISION + " PL.");
  }
  guardar();
  mostrarEstado();
});

// HE ENTRENADO HOY
document.getElementById("botonEntreno").addEventListener("click", function () {
  const registro = registroDeHoy();
  if (registro.entreno) return;
  registro.entreno = true;
  datos.ultimoEntreno = hoy();
  sumarPL(PL_ENTRENO);
  avisos.push("💪 Entreno registrado: +" + PL_ENTRENO + " PL. Cuenta como misión de hoy.");
  if (!registro.completada) {
    completarMision(registro);
  }
  guardar();
  mostrarEstado();
});

// Elegir días de descanso
document.getElementById("estadoDescanso").addEventListener("click", function (evento) {
  const dia = evento.target.dataset.dia;
  if (dia === undefined) return;
  const numero = Number(dia);

  if (datos.descanso.includes(numero)) {
    datos.descanso = datos.descanso.filter(d => d !== numero);
  } else if (datos.descanso.length >= 2) {
    alert("Máximo 2 días de descanso por semana. Quita uno primero.");
    return;
  } else {
    datos.descanso.push(numero);
  }
  guardar();
  mostrarEstado();
});

// Activar o quitar la pausa
document.getElementById("botonPausa").addEventListener("click", function () {
  if (!datos.pausa) {
    if (confirm("La pausa es para lesión, enfermedad o viaje. No tendrás misiones, penalizaciones ni PL. ¿Activar?")) {
      datos.pausa = true;
    }
  } else {
    revisarDias(); // los días en pausa no cuentan
    datos.pausa = false;
    datos.ultimoEntreno = hoy();
  }
  guardar();
  mostrarEstado();
});

// CONTINUAR PRUEBAS: va a la primera pendiente
document.getElementById("botonContinuar").addEventListener("click", function () {
  document.getElementById("ultimoResultado").textContent = "";
  abrirPrueba(primeraPendiente(0));
});

// REINICIAR: borra todo (pide confirmación)
document.getElementById("botonReiniciar").addEventListener("click", function () {
  if (confirm("¿Seguro? Se borrarán tu perfil, tus marcas y tus PL.")) {
    localStorage.removeItem(CLAVE);
    location.reload();
  }
});

// =====================================================
// 5. AL ABRIR LA APP
// =====================================================
if (datos.perfil === null) {
  mostrar("pantallaRegistro");
} else {
  completarDatos();
  revisarDias();
  mostrarEstado();
}
