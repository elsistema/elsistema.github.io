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
    instrucciones: "Sentado, piernas estiradas y pies contra el cajón. Estírate hacia delante. 0 = punta de los pies. Elige «No llego» o «Paso» y escribe los centímetros.",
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

// =====================================================
// MISIÓN DIARIA
// =====================================================
// Cantidades base según el rango: [empuje (reps), pierna (reps), core (min), movilidad (min)]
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

// Ejercicios que van rotando cada día.
// base: qué cantidad usa (0 empuje, 1 pierna, 2 core, 3 movilidad) · f: multiplicador
const EJERCICIOS = {
  empuje: [
    { nombre: "flexiones", base: 0, f: 1 },
    { nombre: "flexiones de tríceps (manos juntas)", base: 0, f: 0.6 },
    { nombre: "flexiones en pica", base: 0, f: 0.5 },
    { nombre: "flexiones abiertas", base: 0, f: 0.9 },
    { nombre: "flexiones de bíceps (manos hacia atrás)", base: 0, f: 0.4 }
  ],
  pierna: [
    { nombre: "sentadillas", base: 1, f: 1 },
    { nombre: "zancadas (total de las dos piernas)", base: 1, f: 0.8 },
    { nombre: "hip thrust en el suelo", base: 1, f: 1 },
    { nombre: "sentadillas sumo", base: 1, f: 1 },
    { nombre: "sentadillas búlgaras por pierna (pie atrás en una silla)", base: 1, f: 0.25 }
  ],
  core: [
    { nombre: "de plancha", base: 2, f: 1 },
    { nombre: "de hollow hold (barquito)", base: 2, f: 0.5 },
    { nombre: "de plancha lateral por lado", base: 2, f: 0.5 },
    { nombre: "de superman (tumbado boca abajo)", base: 2, f: 0.75 }
  ],
  movilidad: [
    { nombre: "de movilidad de cadera e isquios", base: 3, f: 1 },
    { nombre: "de movilidad de hombros y espalda", base: 3, f: 1 },
    { nombre: "de movilidad de tobillos y cadera", base: 3, f: 1 },
    { nombre: "de estiramientos de cuerpo completo", base: 3, f: 1 }
  ]
};

// Tarea extra según tu punto débil (el stat más bajo)
const EXTRAS = {
  fuerza: [
    { nombre: "zancadas por pierna", base: 1, f: 0.35 },
    { nombre: "sentadillas búlgaras por pierna", base: 1, f: 0.25 },
    { nombre: "hip thrust a una pierna, por pierna", base: 1, f: 0.25 }
  ],
  control: [
    { nombre: "de hollow hold (barquito)", base: 2, f: 0.5 },
    { nombre: "flexiones en pica", base: 0, f: 0.4 },
    { nombre: "toques de hombro en plancha", base: 0, f: 0.8 }
  ],
  resistencia: [
    { nombre: "burpees", base: 0, f: 0.75 },
    { nombre: "mountain climbers", base: 1, f: 1 },
    { nombre: "jumping jacks", base: 1, f: 1.5 }
  ],
  potencia: [
    { nombre: "sentadillas con salto", base: 1, f: 0.35 },
    { nombre: "saltos de rana", base: 1, f: 0.2 },
    { nombre: "zancadas con salto (total)", base: 1, f: 0.3 }
  ],
  movilidad: [
    { nombre: "extra de estiramientos de isquios", base: 3, f: 1 },
    { nombre: "extra de movilidad de hombros", base: 3, f: 1 }
  ]
};

// =====================================================
// JEFES (exámenes de ascenso): uno por cada salto de rango
// armadura: puntos extra que hay que superar (más alto = más difícil)
// =====================================================
const JEFES = [
  { // Hierro → Bronce
    nombre: "Soldado Ryan", armadura: 0,
    victoria: "«Pasa. Te lo has ganado.»",
    derrota: "«Todavía no. Vuelve cuando seas otro.»"
  },
  { // Bronce → Plata
    nombre: "Cabo Miller", armadura: 5,
    victoria: "«…48, 49, 50. Ni una menos. Adelante.»",
    derrota: "«Has fallado una. Ya sabes lo que toca: volver a empezar.»"
  },
  { // Plata → Oro
    nombre: "Sargento Walker", armadura: 10,
    victoria: "«Bien.»",
    derrota: "«No.»"
  },
  { // Oro → Platino
    nombre: "Teniente Jackson", armadura: 15,
    victoria: "«¿Ves? La edad no tenía nada que decir.»",
    derrota: "«No es la edad. Es que aún no estás listo.»"
  },
  { // Platino → Esmeralda
    nombre: "Capitán Hayes", armadura: 20,
    victoria: "«Técnica limpia. He leído todo lo que necesitaba.»",
    derrota: "«Tu técnica te delata. Corrígela y vuelve.»"
  },
  { // Esmeralda → Diamante
    nombre: "Comandante Brooks", armadura: 25,
    victoria: "«Por fin alguien me hace sudar.»",
    derrota: "«¿Cansado? Yo no.»"
  },
  { // Diamante → Maestro
    nombre: "Coronel Graves", armadura: 35,
    victoria: "«Treinta años esperando… Lo has conseguido. Bienvenido a la cima, Cazador.»",
    derrota: "«Por un punto o por cien, la Escala no perdona. Lo sé mejor que nadie.»"
  }
];

// =====================================================
// PUNTOS DE LIGA (PL) Y REGLAS
// =====================================================
const PL_MISION = 5;
const PL_ENTRENO = 20;
const PL_RECORD = 10;
const PL_VICTORIA = 30;
const PL_REEVALUACION = 30;
const PL_PENALIZACION = 10;
const PL_CASTIGO_DURO = 100;
const PL_DECAIMIENTO = 5;
const PL_PARA_EXAMEN = 100;     // PL ganados en el mes para poder hacer un examen
const MEJORA_RECORD = 0.10;     // 10 % de mejora para dar PL
const MEJORA_CAJON = 3;         // en el cajón: 3 cm
const DIAS_TRAS_DERROTA = 14;
const DIAS_REEVALUACION = 56;   // 8 semanas
const MAX_PENALIZACIONES = 7;
const DIAS_SIN_ENTRENO = 10;
const RACHA_PERDON = 14;
const DIAS_COPIA = 14;          // recordatorio de copia de seguridad

// =====================================================
// RACHA: niveles de llama (desde: días mínimos · x: multiplicador de PL)
// color1: exterior · color2: interior
// =====================================================
const LLAMAS = [
  { desde: 0,  nombre: "Ceniza",        x: 1.0,  color1: "#4b5563", color2: "#6b7280", tamano: 0.6 },
  { desde: 1,  nombre: "Chispa",        x: 1.0,  color1: "#f97316", color2: "#fdba74", tamano: 0.65 },
  { desde: 3,  nombre: "Brasa",         x: 1.1,  color1: "#ea580c", color2: "#fb923c", tamano: 0.72 },
  { desde: 7,  nombre: "Llama",         x: 1.2,  color1: "#f97316", color2: "#fde047", tamano: 0.8 },
  { desde: 14, nombre: "Fuego",         x: 1.35, color1: "#dc2626", color2: "#fb923c", tamano: 0.86 },
  { desde: 21, nombre: "Hoguera",       x: 1.5,  color1: "#b91c1c", color2: "#facc15", tamano: 0.92 },
  { desde: 30, nombre: "Llama azul",    x: 1.65, color1: "#2563eb", color2: "#93c5fd", tamano: 0.95 },
  { desde: 45, nombre: "Fuego violeta", x: 1.8,  color1: "#7c3aed", color2: "#c4b5fd", tamano: 1.0 },
  { desde: 60, nombre: "Fuego blanco",  x: 1.9,  color1: "#cbd5e1", color2: "#ffffff", tamano: 1.0 },
  { desde: 90, nombre: "Llama eterna",  x: 2.0,  color1: "#d97706", color2: "#fde68a", tamano: 1.0 }
];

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

// Añade los datos nuevos si todavía no existen (así no se pierde nada al actualizar)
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
  // Paso 7
  if (datos.historial === undefined) datos.historial = {};
  if (datos.premio === undefined) datos.premio = {};
  if (datos.techo === undefined) datos.techo = {};
  if (datos.derrotas === undefined) datos.derrotas = {};
  if (datos.plMes === undefined) datos.plMes = {};
  if (datos.evolucion === undefined) datos.evolucion = [];
  if (datos.reevaluacion === undefined) datos.reevaluacion = null;
  if (datos.diaUno === undefined) datos.diaUno = null;
  // Paso 8
  if (datos.moribunda === undefined) datos.moribunda = false;
  if (datos.rachaGuardada === undefined) datos.rachaGuardada = 0;
  if (datos.ultimaCopia === undefined) datos.ultimaCopia = null;
  if (datos.inicio === undefined) datos.inicio = hoy();

  // Las marcas antiguas (de antes del Paso 7) pasan al historial con la fecha de hoy
  for (const prueba of PRUEBAS) {
    const marca = datos.marcas[prueba.id];
    if (marca !== undefined && datos.historial[prueba.id] === undefined) {
      datos.historial[prueba.id] = [{ fecha: hoy(), marca: marca, origen: "despertar" }];
      datos.premio[prueba.id] = valorComparable(prueba, marca);
    }
  }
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

function fechaCorta(texto) {
  return leerFecha(texto).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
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

// Un número para comparar marcas: el máximo estimado en las de peso, la marca en las demás
function valorComparable(prueba, marca) {
  if (prueba.tipo === "peso") return maximoEstimado(marca.kg, marca.reps);
  return marca;
}

// ¿La marca nueva es mejor que la vieja?
function esMejor(prueba, nueva, vieja) {
  if (prueba.tipo === "menos") return nueva < vieja;
  return nueva > vieja;
}

// Puntos de una marca concreta (sin techo)
function puntosDeMarca(prueba, marca, peso) {
  let valor = marca;
  if (prueba.tipo === "peso") {
    valor = maximoEstimado(marca.kg, marca.reps) / peso;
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

// Puntos de una prueba con tu marca actual (o null si está pendiente)
function puntosPrueba(prueba) {
  const marca = datos.marcas[prueba.id];
  if (marca === undefined) return null;
  return puntosDeMarca(prueba, marca, datos.perfil.peso);
}

// Texto de una marca para enseñarla en pantalla
function textoDe(prueba, marca) {
  if (prueba.tipo === "peso") {
    const maximo = Math.round(maximoEstimado(marca.kg, marca.reps));
    return marca.kg + " kg × " + marca.reps + " (máx. ≈ " + maximo + " kg)";
  }
  return marca + " " + prueba.unidad;
}

function textoMarca(prueba) {
  return textoDe(prueba, datos.marcas[prueba.id]);
}

// ¿Qué marca necesitas para la siguiente división?
function textoObjetivo(prueba) {
  const puntos = puntosPrueba(prueba);
  if (puntos >= 700) return "Has llegado a Maestro";
  const objetivo = puntos + 25;
  const rango = Math.floor(objetivo / 100);
  const division = Math.floor((objetivo % 100) / 25);
  const m = prueba.marcas;
  let necesario = rango >= 7 ? m[7] : m[rango] + (m[rango + 1] - m[rango]) * division / 4;

  if (prueba.edad) {
    necesario = necesario / factorEdad(datos.perfil.edad);
  }

  let texto;
  if (prueba.tipo === "peso") {
    texto = "máx. ≈ " + Math.ceil(necesario * datos.perfil.peso) + " kg";
  } else if (prueba.tipo === "menos") {
    texto = Math.floor(necesario) + " " + prueba.unidad;
  } else if (prueba.unidad === "reps" || prueba.unidad === "m") {
    texto = Math.ceil(necesario) + " " + prueba.unidad;
  } else {
    texto = Math.ceil(necesario) + " " + prueba.unidad;
  }
  return "Siguiente: " + texto + " → " + nombreRango(objetivo);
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

// Media REAL de las pruebas de un stat (sin techo)
function puntosStatReales(stat, marcas, peso) {
  let suma = 0;
  let cantidad = 0;
  for (const prueba of PRUEBAS) {
    if (prueba.stat === stat) {
      suma += puntosDeMarca(prueba, marcas[prueba.id], peso);
      cantidad++;
    }
  }
  return suma / cantidad;
}

// Puntos de un stat CON techo: sin vencer al jefe no pasas de la división I
function puntosStat(stat) {
  const reales = puntosStatReales(stat, datos.marcas, datos.perfil.peso);
  const techo = datos.techo[stat];
  if (techo === undefined) return reales;
  return Math.min(reales, techo * 100 + 75);
}

// ¿Este stat ha chocado contra el techo?
function estaBloqueado(stat) {
  const techo = datos.techo[stat];
  if (techo === undefined || techo >= 7) return false;
  return puntosStatReales(stat, datos.marcas, datos.perfil.peso) >= (techo + 1) * 100;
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

// Stat más bajo (tu punto débil)
function puntoDebil() {
  let peor = null;
  for (const stat of Object.keys(STATS)) {
    if (peor === null || puntosStat(stat) < puntosStat(peor)) {
      peor = stat;
    }
  }
  return peor;
}

// Apunta el rango global de hoy para la gráfica
function apuntarEvolucion() {
  if (!estaDespertado()) return;
  const puntos = puntosGlobal();
  const ultimo = datos.evolucion[datos.evolucion.length - 1];
  if (ultimo !== undefined && ultimo.fecha === hoy()) {
    ultimo.puntos = puntos;
  } else if (ultimo === undefined || ultimo.puntos !== puntos) {
    // Solo se apunta un punto nuevo si el rango ha cambiado
    datos.evolucion.push({ fecha: hoy(), puntos: puntos });
  }
}

// Guarda una marca en el historial
function apuntarMarca(prueba, marca, origen) {
  datos.marcas[prueba.id] = marca;
  if (datos.historial[prueba.id] === undefined) datos.historial[prueba.id] = [];
  datos.historial[prueba.id].push({ fecha: hoy(), marca: marca, origen: origen });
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
  if (cantidad > 0) {
    const mes = hoy().slice(0, 7);
    datos.plMes[mes] = (datos.plMes[mes] || 0) + cantidad;
  }
}

// Nivel de llama según los días de racha
function nivelLlama(dias) {
  let nivel = LLAMAS[0];
  for (const llama of LLAMAS) {
    if (dias >= llama.desde) nivel = llama;
  }
  return nivel;
}

// PL multiplicados por la racha (misión, entreno y récords)
function plConRacha(base) {
  return Math.round(base * nivelLlama(datos.racha).x);
}

function plEsteMes() {
  return datos.plMes[hoy().slice(0, 7)] || 0;
}

// Las tareas de la misión de hoy (dobles si estás en Zona de Castigo)
function misionDeHoy() {
  let nivel = 0;
  if (estaDespertado()) {
    nivel = Math.min(7, Math.floor(puntosGlobal() / 100));
  }
  const base = MISIONES[nivel];
  const multiplicador = datos.castigo ? 2 : 1;
  const numeroDia = diasEntre("2026-01-01", hoy()); // cambia cada día

  // Punto débil (si aún no tienes rango, va rotando)
  const nombresStats = Object.keys(STATS);
  const debil = estaDespertado() ? puntoDebil() : nombresStats[numeroDia % nombresStats.length];

  const elegidos = [
    EJERCICIOS.empuje[numeroDia % EJERCICIOS.empuje.length],
    EJERCICIOS.pierna[(numeroDia + 1) % EJERCICIOS.pierna.length],
    EJERCICIOS.core[(numeroDia + 2) % EJERCICIOS.core.length],
    EJERCICIOS.movilidad[(numeroDia + 3) % EJERCICIOS.movilidad.length]
  ];

  // La tarea extra no puede repetir un ejercicio que ya está en la misión
  const dosPalabras = texto => texto.split(" ").slice(0, 2).join(" ");
  let extra = numeroDia;
  while (elegidos.some(e => dosPalabras(e.nombre) === dosPalabras(EXTRAS[debil][extra % EXTRAS[debil].length].nombre))) {
    extra++;
  }
  elegidos.push(EXTRAS[debil][extra % EXTRAS[debil].length]);

  const tareas = [];
  for (let i = 0; i < elegidos.length; i++) {
    const ejercicio = elegidos[i];
    const cantidad = base[ejercicio.base] * ejercicio.f * multiplicador;
    let texto;
    if (ejercicio.base === 2) {
      texto = textoTiempo(cantidad) + " " + ejercicio.nombre;
    } else if (ejercicio.base === 3) {
      texto = Math.round(cantidad) + " min " + ejercicio.nombre;
    } else {
      texto = Math.max(1, Math.round(cantidad)) + " " + ejercicio.nombre;
    }
    if (i === 4) {
      texto = "⭐ " + texto + " (punto débil: " + STATS[debil] + ")";
    }
    tareas.push(texto);
  }
  return tareas;
}

// Minutos → "1 min 30 s"
function textoTiempo(minutos) {
  const segundos = Math.round(minutos * 60 / 5) * 5;
  const min = Math.floor(segundos / 60);
  const seg = segundos % 60;
  if (min === 0) return seg + " s";
  if (seg === 0) return min + " min";
  return min + " min " + seg + " s";
}

// El registro de hoy (lo crea si no existe)
function registroDeHoy() {
  const fecha = hoy();
  const numeroTareas = misionDeHoy().length;
  if (datos.dias[fecha] === undefined) {
    datos.dias[fecha] = { tareas: [], completada: false, entreno: false };
  }
  const registro = datos.dias[fecha];
  while (registro.tareas.length < numeroTareas) {
    registro.tareas.push(registro.completada);
  }
  return registro;
}

// Cuando la misión se completa (con las casillas o entrenando)
function completarMision(registro) {
  registro.completada = true;
  registro.tareas = registro.tareas.map(() => true);
  if (datos.moribunda) {
    // Has superado la Zona de Castigo: la llama se reaviva
    datos.racha = datos.rachaGuardada;
    datos.moribunda = false;
    datos.rachaGuardada = 0;
    avisos.push("🔥 ¡LLAMA REAVIVADA! Has superado la Zona de Castigo y conservas tu racha.");
  }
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
        if (datos.moribunda) {
          // Segunda oportunidad perdida: la llama se apaga
          avisos.push("🌑 Tu llama se ha apagado. La racha vuelve a cero.");
          datos.moribunda = false;
          datos.rachaGuardada = 0;
        } else if (datos.racha > 0) {
          datos.moribunda = true;
          datos.rachaGuardada = datos.racha;
          avisos.push("💀 Tu llama está moribunda. Completa la Zona de Castigo para reavivarla.");
        }
        datos.racha = 0;
        datos.castigo = true;
        const mes = dia.slice(0, 7);
        datos.penalizaciones[mes] = (datos.penalizaciones[mes] || 0) + 1;
        avisos.push("⚠ " + fechaBonita(dia) + ": misión no completada. −" + PL_PENALIZACION + " PL. Zona de Castigo activada.");

        // Castigo duro
        if (datos.penalizaciones[mes] === MAX_PENALIZACIONES) {
          sumarPL(-PL_CASTIGO_DURO);
          datos.titulo = "Cazador caído";
          datos.moribunda = false;
          datos.rachaGuardada = 0;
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

// Al completar la Prueba de Despertar: se fija el Día 1, los techos y se activa la reserva ❄️
function comprobarDespertar() {
  if (!estaDespertado()) return;

  if (datos.diaUno === null) {
    datos.diaUno = { fecha: hoy(), marcas: JSON.parse(JSON.stringify(datos.marcas)), peso: datos.perfil.peso };
    datos.ultimaEvaluacion = hoy();
  }
  for (const stat of Object.keys(STATS)) {
    if (datos.techo[stat] === undefined) {
      datos.techo[stat] = Math.min(7, Math.floor(puntosStatReales(stat, datos.marcas, datos.perfil.peso) / 100));
    }
  }
  if (datos.reserva > 0) {
    datos.pl += datos.reserva;
    avisos.push("❄️→🔥 ¡Despertar completado! Se activan " + datos.reserva + " PL de reserva.");
    datos.reserva = 0;
  }
  apuntarEvolucion();
  guardar();
}

// ¿Toca reevaluación? (cada 8 semanas)
function tocaReevaluacion() {
  return estaDespertado() && datos.ultimaEvaluacion !== undefined &&
    diasEntre(datos.ultimaEvaluacion, hoy()) >= DIAS_REEVALUACION;
}

// =====================================================
// 4. PANTALLAS
// =====================================================
const PANTALLAS = ["pantallaPrologo", "pantallaRegistro", "pantallaPrueba", "pantallaCombate",
  "pantallaHoy", "pantallaStats", "pantallaPruebas", "pantallaExpediente", "pantallaCodice", "pantallaAjustes"];
const PESTANAS = ["pantallaHoy", "pantallaStats", "pantallaPruebas", "pantallaExpediente", "pantallaCodice", "pantallaAjustes"];
let pestanaActual = "pantallaHoy";
let avisoReciente = ""; // mensaje de un récord o combate, para enseñarlo en su pestaña

function mostrar(idPantalla) {
  for (const id of PANTALLAS) {
    document.getElementById(id).classList.add("oculto");
  }
  document.getElementById(idPantalla).classList.remove("oculto");

  // La barra de pestañas solo se ve en las pestañas (no en pruebas ni combates)
  const esPestana = PESTANAS.includes(idPantalla);
  document.getElementById("barraPestanas").classList.toggle("oculto", !esPestana);
  if (esPestana) {
    pestanaActual = idPantalla;
    for (const boton of document.querySelectorAll("#barraPestanas button")) {
      boton.classList.toggle("activa", boton.dataset.pestana === idPantalla);
    }
  }
  window.scrollTo(0, 0);
}

// Cambiar de pestaña
document.getElementById("barraPestanas").addEventListener("click", function (evento) {
  const boton = evento.target.closest("button");
  if (boton === null) return;
  avisoReciente = "";
  pestanaActual = boton.dataset.pestana;
  mostrarEstado();
});

function fila(izquierda, derecha) {
  return '<div class="fila-stat"><span>' + izquierda + "</span><span>" + derecha + "</span></div>";
}

// ----- Prólogo (5 pantallas con efecto de máquina de escribir) -----
const PROLOGO = [
  "Analizando…\nSe ha detectado una decisión.\nUn humano ha decidido cambiar.",
  "No te he elegido por lo que eres.\nTe he elegido porque hoy has decidido dejar de serlo.",
  "Llevo siglos observando. Millones de promesas cada enero.\nCasi ninguna llega a febrero.\nYo no escucho promesas. Mido hechos.",
  "Ante ti se alza la Escala: ocho peldaños.\nHierro. Bronce. Plata. Oro. Platino. Esmeralda. Diamante. Maestro.\nCada peldaño tiene un guardián. Ninguno te dejará pasar por pedirlo.",
  "Antes de subir, debo saber quién eres.\nTe mediré. Sin piedad y sin trampas.\n¿Aceptas?"
];
let pantallaPrologo = 0;
let temporizadorPrologo = null;
let letrasEscritas = 0;

function empezarPrologo() {
  pantallaPrologo = 0;
  mostrar("pantallaPrologo");
  escribirPrologo();
}

function escribirPrologo() {
  const texto = PROLOGO[pantallaPrologo];
  const caja = document.getElementById("prologoTexto");
  const ultima = pantallaPrologo === PROLOGO.length - 1;
  document.getElementById("botonPrologo").textContent = ultima ? "ACEPTO" : "SIGUIENTE";
  document.getElementById("botonSaltarPrologo").classList.toggle("oculto", ultima);
  clearInterval(temporizadorPrologo);
  letrasEscritas = 0;
  caja.textContent = "";
  temporizadorPrologo = setInterval(function () {
    letrasEscritas++;
    caja.textContent = texto.slice(0, letrasEscritas);
    if (letrasEscritas >= texto.length) clearInterval(temporizadorPrologo);
  }, 35);
}

function terminarPrologo() {
  clearInterval(temporizadorPrologo);
  if (datos.perfil === null) {
    mostrar("pantallaRegistro");
  } else {
    mostrarEstado();
  }
}

// SIGUIENTE: si aún está escribiendo, enseña el texto entero; si no, pasa a la siguiente
document.getElementById("botonPrologo").addEventListener("click", function () {
  const texto = PROLOGO[pantallaPrologo];
  if (letrasEscritas < texto.length) {
    clearInterval(temporizadorPrologo);
    letrasEscritas = texto.length;
    document.getElementById("prologoTexto").textContent = texto;
    return;
  }
  if (pantallaPrologo === PROLOGO.length - 1) {
    terminarPrologo();
    return;
  }
  pantallaPrologo++;
  escribirPrologo();
});

document.getElementById("botonSaltarPrologo").addEventListener("click", terminarPrologo);
document.getElementById("botonVerPrologo").addEventListener("click", empezarPrologo);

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
  empezarPruebas("despertar", PRUEBAS.map((p, i) => i), primeraPendiente(0));
});

// ----- Pantalla 2: Pruebas -----
// modo: "despertar", "record", "examen" o "reevaluacion"
let modo = "despertar";
let lista = [];     // posiciones (en PRUEBAS) de las pruebas de esta tanda
let paso = 0;       // en qué prueba de la lista estamos
let statExamen = null;
let marcasExamen = {};

function empezarPruebas(nuevoModo, nuevaLista, empezarEn) {
  modo = nuevoModo;
  lista = nuevaLista;
  document.getElementById("ultimoResultado").textContent = "";
  abrirPaso(Math.max(0, lista.indexOf(empezarEn)));
}

function abrirPaso(p) {
  if (p < 0 || p >= lista.length) {
    terminarPruebas();
    return;
  }
  paso = p;
  const prueba = PRUEBAS[lista[p]];
  let marca = datos.marcas[prueba.id];
  if (modo === "examen") marca = marcasExamen[prueba.id];
  if (modo === "record") marca = undefined;
  const esCajon = prueba.id === "cajon";

  const titulos = {
    despertar: "PRUEBA DE DESPERTAR",
    record: "🏆 NUEVO RÉCORD",
    examen: "⚔ COMBATE: " + (statExamen ? JEFES[datos.techo[statExamen]].nombre.toUpperCase() : ""),
    reevaluacion: "🔄 REEVALUACIÓN",
    corregir: "✏ CORREGIR MARCA"
  };
  document.getElementById("pruebaModo").textContent = titulos[modo];
  let contador = "Prueba " + (p + 1) + " de " + lista.length;
  if (modo === "record") contador = "Marca actual: " + textoMarca(prueba);
  if (modo === "corregir") contador = "Solo para errores al escribir. No da ni quita PL.";
  document.getElementById("pruebaContador").textContent = contador;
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
  } else if (esCajon) {
    // El teclado del móvil no tiene signo menos: se elige con dos botones
    campos.innerHTML =
      '<div class="signo">' +
      '<label><input type="radio" name="signo" value="-1" required> No llego</label>' +
      '<label><input type="radio" name="signo" value="1"> Paso</label>' +
      "</div>" +
      '<input id="campoValor" type="number" min="0" step="any" inputmode="decimal" placeholder="Centímetros (0 si llegas justo)" required>';
    if (marca !== undefined) {
      document.querySelector('input[name="signo"][value="' + (marca < 0 ? "-1" : "1") + '"]').checked = true;
      document.getElementById("campoValor").value = Math.abs(marca);
    }
  } else {
    campos.innerHTML =
      '<input id="campoValor" type="number" step="any" placeholder="Tu marca (' + prueba.unidad + ')" required>';
    if (marca !== undefined) {
      document.getElementById("campoValor").value = marca;
    }
  }

  // Qué botones se ven en cada modo
  const atras = document.getElementById("botonAtras");
  const saltar = document.getElementById("botonSaltar");
  const masTarde = document.getElementById("botonMasTarde");
  atras.disabled = (p === 0);
  atras.classList.toggle("oculto", modo === "record" || modo === "corregir");
  saltar.classList.toggle("oculto", modo !== "despertar");
  document.getElementById("botonSiguiente").textContent =
    { record: "GUARDAR RÉCORD", corregir: "GUARDAR CORRECCIÓN" }[modo] || "SIGUIENTE";
  masTarde.textContent = {
    despertar: "Hacer pruebas más tarde",
    record: "Cancelar",
    examen: "Huir del combate (no cuenta como derrota)",
    reevaluacion: "Seguir más tarde",
    corregir: "Cancelar"
  }[modo];

  mostrar("pantallaPrueba");
}

// Lee lo que has escrito en la pantalla de la prueba
function leerCampos(prueba) {
  if (prueba.tipo === "peso") {
    return {
      kg: Number(document.getElementById("campoKg").value),
      reps: Number(document.getElementById("campoReps").value)
    };
  }
  const valor = Number(document.getElementById("campoValor").value);
  if (prueba.id === "cajon") {
    const signo = Number(document.querySelector('input[name="signo"]:checked').value);
    return valor === 0 ? 0 : signo * valor;
  }
  return valor;
}

// SIGUIENTE / GUARDAR RÉCORD
document.getElementById("formPrueba").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const prueba = PRUEBAS[lista[paso]];
  const marca = leerCampos(prueba);
  const resultado = document.getElementById("ultimoResultado");

  if (modo === "despertar") {
    datos.marcas[prueba.id] = marca;
    datos.historial[prueba.id] = [{ fecha: hoy(), marca: marca, origen: "despertar" }];
    datos.premio[prueba.id] = valorComparable(prueba, marca);
    guardar();
    resultado.textContent = "✔ " + prueba.nombre + ": " + nombreRango(puntosPrueba(prueba));
    // Siguiente prueba pendiente
    const siguiente = primeraPendiente(lista[paso] + 1);
    abrirPaso(siguiente === -1 ? -1 : lista.indexOf(siguiente));
    return;
  }

  if (modo === "record") {
    guardarRecord(prueba, marca);
    return;
  }

  if (modo === "corregir") {
    corregirMarca(prueba, marca);
    return;
  }

  if (modo === "examen") {
    marcasExamen[prueba.id] = marca;
    resultado.textContent = "⚔ " + prueba.nombre + ": golpe registrado";
    abrirPaso(paso + 1);
    return;
  }

  if (modo === "reevaluacion") {
    apuntarMarca(prueba, marca, "reevaluacion");
    datos.reevaluacion.hechas.push(prueba.id);
    guardar();
    resultado.textContent = "✔ " + prueba.nombre + ": " + nombreRango(puntosPrueba(prueba));
    abrirPaso(paso + 1);
  }
});

// Guarda un récord (solo si es mejor) y da PL si mejora un 10 %
function guardarRecord(prueba, marca) {
  const actual = valorComparable(prueba, datos.marcas[prueba.id]);
  const nueva = valorComparable(prueba, marca);

  if (!esMejor(prueba, nueva, actual)) {
    document.getElementById("ultimoResultado").textContent =
      "✖ No supera tu marca actual (" + textoMarca(prueba) + ").";
    return;
  }

  const antes = puntosPrueba(prueba);
  apuntarMarca(prueba, marca, "record");
  const despues = puntosPrueba(prueba);

  // ¿Mejora suficiente para dar PL?
  const premiado = datos.premio[prueba.id];
  let suficiente;
  if (prueba.id === "cajon") {
    suficiente = nueva - premiado >= MEJORA_CAJON;
  } else if (prueba.tipo === "menos") {
    suficiente = nueva <= premiado * (1 - MEJORA_RECORD);
  } else {
    suficiente = nueva >= premiado * (1 + MEJORA_RECORD);
  }

  let mensaje = "🏆 ¡NUEVO RÉCORD! " + prueba.nombre + ": " + textoMarca(prueba) + ".";
  if (suficiente) {
    const ganados = plConRacha(PL_RECORD);
    sumarPL(ganados);
    datos.premio[prueba.id] = nueva;
    mensaje += " +" + ganados + " PL.";
  } else {
    const requisito = prueba.id === "cajon" ? MEJORA_CAJON + " cm" : "un 10 %";
    mensaje += " (Sin PL: hace falta mejorar " + requisito + " respecto a tu último récord premiado.)";
  }
  if (despues > antes) {
    mensaje += " Sube a " + nombreRango(despues) + ".";
  }
  if (estaBloqueado(prueba.stat)) {
    mensaje += " 🔒 " + STATS[prueba.stat] + " ha llegado a su límite: vence a " + JEFES[datos.techo[prueba.stat]].nombre + " para subir de rango.";
  }
  avisos.push(mensaje);
  avisoReciente = mensaje;
  apuntarEvolucion();
  guardar();
  mostrarEstado();
}

// Corrige una marca mal escrita: cambia la última anotada, sin dar ni quitar PL
function corregirMarca(prueba, marca) {
  const historial = datos.historial[prueba.id] || [];
  const ultima = historial[historial.length - 1];
  const viejo = valorComparable(prueba, datos.marcas[prueba.id]);
  const nuevo = valorComparable(prueba, marca);

  datos.marcas[prueba.id] = marca;
  if (ultima !== undefined) ultima.marca = marca;
  // Si el récord premiado era la marca mal escrita, también se corrige
  if (datos.premio[prueba.id] === viejo) datos.premio[prueba.id] = nuevo;

  // Si era la marca del Despertar, se corrige también el Día 1 y el límite del atributo
  if (ultima !== undefined && ultima.origen === "despertar" && historial.length === 1) {
    datos.premio[prueba.id] = nuevo;
    if (datos.diaUno !== null) datos.diaUno.marcas[prueba.id] = marca;
    const soloDespertar = PRUEBAS.filter(p => p.stat === prueba.stat)
      .every(p => (datos.historial[p.id] || []).length <= 1);
    if (soloDespertar && datos.techo[prueba.stat] !== undefined) {
      datos.techo[prueba.stat] = Math.min(7, Math.floor(puntosStatReales(prueba.stat, datos.marcas, datos.perfil.peso) / 100));
    }
  }

  const mensaje = "✏ Marca corregida. " + prueba.nombre + ": " + textoMarca(prueba) + " · " + nombreRango(puntosPrueba(prueba)) + ".";
  avisos.push(mensaje);
  avisoReciente = mensaje;
  apuntarEvolucion();
  guardar();
  mostrarEstado();
}

// SALTAR (solo en el despertar)
document.getElementById("botonSaltar").addEventListener("click", function () {
  const prueba = PRUEBAS[lista[paso]];
  document.getElementById("ultimoResultado").textContent = "⏭ " + prueba.nombre + ": pendiente";
  const siguiente = primeraPendiente(lista[paso] + 1);
  abrirPaso(siguiente === -1 ? -1 : lista.indexOf(siguiente));
});

// ATRÁS
document.getElementById("botonAtras").addEventListener("click", function () {
  document.getElementById("ultimoResultado").textContent = "";
  abrirPaso(paso - 1);
});

// MÁS TARDE / CANCELAR / HUIR
document.getElementById("botonMasTarde").addEventListener("click", function () {
  mostrarEstado();
});

// Al terminar una tanda de pruebas
function terminarPruebas() {
  if (modo === "despertar") pestanaActual = "pantallaHoy";
  if (modo === "examen") {
    resolverCombate();
    return;
  }
  if (modo === "reevaluacion" && datos.reevaluacion !== null &&
      datos.reevaluacion.hechas.length >= PRUEBAS.length) {
    datos.reevaluacion = null;
    datos.ultimaEvaluacion = hoy();
    sumarPL(PL_REEVALUACION);
    avisos.push("🔄 Reevaluación completada: +" + PL_REEVALUACION + " PL. Mira tu progreso en el Expediente.");
    apuntarEvolucion();
    guardar();
  }
  mostrarEstado();
}

// ----- Pantalla 3: Combate contra un jefe -----
function puedeExaminarse(stat) {
  if (!estaDespertado() || datos.techo[stat] >= 7) return { si: false, motivo: "" };
  if (plEsteMes() < PL_PARA_EXAMEN) {
    return { si: false, motivo: "Necesitas " + PL_PARA_EXAMEN + " PL ganados este mes (llevas " + plEsteMes() + ")." };
  }
  const derrota = datos.derrotas[stat];
  if (derrota !== undefined && diasEntre(derrota, hoy()) < DIAS_TRAS_DERROTA) {
    const faltan = DIAS_TRAS_DERROTA - diasEntre(derrota, hoy());
    return { si: false, motivo: "Te recuperas de la última derrota: podrás volver a intentarlo en " + faltan + " días." };
  }
  return { si: true, motivo: "" };
}

function vidaJefe(stat) {
  const techo = datos.techo[stat];
  return (techo + 1) * 100 + JEFES[techo].armadura;
}

function abrirCombate(stat) {
  statExamen = stat;
  const techo = datos.techo[stat];
  const jefe = JEFES[techo];
  const permiso = puedeExaminarse(stat);
  const pruebasStat = PRUEBAS.filter(p => p.stat === stat).map(p => p.nombre).join(", ");

  let html = '<p class="modo">EXAMEN DE ASCENSO · ' + STATS[stat].toUpperCase() + "</p>";
  html += '<p class="jefe">⚔ Enfréntate al ' + jefe.nombre + "</p>";
  html += '<p class="texto-suave">' + RANGOS[techo] + " → " + RANGOS[techo + 1] + "</p>";
  html += fila("Vida del jefe", vidaJefe(stat) + " (armadura +" + jefe.armadura + ")");
  html += fila("Tu ataque con tus récords", Math.round(puntosStatReales(stat, datos.marcas, datos.perfil.peso)));
  html += '<p class="texto-suave" style="margin-top:12px">Pruebas del combate: ' + pruebasStat +
    ".<br>Tu ataque será la media de lo que hagas HOY. Si supera su vida, ganas y subes a " + RANGOS[techo + 1] + " IV.</p>";
  if (!permiso.si) {
    html += '<p class="castigo">🔒 ' + permiso.motivo + "</p>";
  }
  document.getElementById("combateContenido").innerHTML = html;
  document.getElementById("botonEmpezarCombate").classList.toggle("oculto", !permiso.si);
  document.getElementById("botonVolverCombate").textContent = "VOLVER";
  mostrar("pantallaCombate");
}

document.getElementById("botonEmpezarCombate").addEventListener("click", function () {
  marcasExamen = {};
  const posiciones = [];
  PRUEBAS.forEach((p, i) => { if (p.stat === statExamen) posiciones.push(i); });
  empezarPruebas("examen", posiciones, posiciones[0]);
});

document.getElementById("botonVolverCombate").addEventListener("click", function () {
  mostrarEstado();
});

// Al terminar las pruebas del combate
function resolverCombate() {
  const stat = statExamen;
  const techo = datos.techo[stat];
  const jefe = JEFES[techo];

  // Las marcas del examen se guardan en el historial (son tus marcas reales de hoy)
  for (const prueba of PRUEBAS) {
    if (prueba.stat === stat && marcasExamen[prueba.id] !== undefined) {
      apuntarMarca(prueba, marcasExamen[prueba.id], "examen");
    }
  }
  const ataque = puntosStatReales(stat, marcasExamen, datos.perfil.peso);
  const vida = vidaJefe(stat);
  const porcentaje = Math.max(0, Math.round((1 - ataque / vida) * 100));

  let html = '<p class="modo">EXAMEN DE ASCENSO · ' + STATS[stat].toUpperCase() + "</p>";
  html += '<p class="jefe">' + jefe.nombre + "</p>";
  html += fila("Vida del jefe", vida);
  html += fila("Tu ataque", Math.round(ataque));

  if (ataque >= vida) {
    datos.techo[stat] = techo + 1;
    sumarPL(PL_VICTORIA);
    delete datos.derrotas[stat];
    html += '<div class="barra vida"><div style="width: 0%"></div></div>';
    html += '<p class="victoria">🏆 ¡VICTORIA!</p>';
    html += '<p class="frase-jefe">' + jefe.victoria + "</p>";
    html += '<p class="texto-suave">' + jefe.nombre + " ha caído. " + STATS[stat] + " asciende a " + RANGOS[techo + 1].toUpperCase() + ". +" + PL_VICTORIA + " PL.</p>";
    avisos.push("⚔ ¡ASCENSO! Has vencido al " + jefe.nombre + ". " + STATS[stat] + ": " + nombreRango(puntosStat(stat)) + ".");
  } else {
    datos.derrotas[stat] = hoy();
    html += '<div class="barra vida"><div style="width: ' + porcentaje + '%"></div></div>';
    html += '<p class="derrota">💀 DERROTA</p>';
    html += '<p class="frase-jefe">' + jefe.derrota + "</p>";
    html += '<p class="texto-suave">Al ' + jefe.nombre + " le queda un " + porcentaje + " % de vida. Entrena y vuelve en " + DIAS_TRAS_DERROTA + " días.</p>";
    avisos.push("💀 Derrota contra el " + jefe.nombre + ". Podrás volver a intentarlo en " + DIAS_TRAS_DERROTA + " días.");
  }
  apuntarEvolucion();
  guardar();

  document.getElementById("combateContenido").innerHTML = html;
  document.getElementById("botonEmpezarCombate").classList.add("oculto");
  document.getElementById("botonVolverCombate").textContent = "CONTINUAR";
  mostrar("pantallaCombate");
}

// ----- Pantalla 4: Estado del cazador -----
function mostrarEstado() {
  comprobarDespertar();
  diaMostrado = hoy();
  const perfil = datos.perfil;
  const hechas = pruebasCompletadas();
  const despertado = estaDespertado();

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

  if (!despertado) {
    rango.textContent = "ESTADO: INICIADO";
    stats.innerHTML =
      '<p class="texto-suave">Pruebas completadas: ' + hechas + " / " + PRUEBAS.length +
      "<br>Completa todas las pruebas para recibir tu rango.</p>";
  } else {
    let html = "";
    for (const stat of Object.keys(STATS)) {
      let derecha = nombreRango(puntosStat(stat));
      if (datos.techo[stat] < 7) {
        const candado = estaBloqueado(stat) ? "🔒 " : "";
        derecha += '<button type="button" class="boton-mini" data-jefe="' + stat + '">' + candado + "⚔</button>";
      }
      html += fila(STATS[stat], derecha);
    }
    html += '<p class="texto-suave" style="margin-top:8px">⚔ = Examen de ascenso. PL ganados este mes: ' + plEsteMes() + " / " + PL_PARA_EXAMEN + "</p>";
    rango.textContent = "RANGO: " + nombreRango(puntosGlobal()).toUpperCase();
    stats.innerHTML = html;
  }

  // Aviso de reevaluación
  const caja = document.getElementById("estadoReevaluacion");
  if (datos.reevaluacion !== null) {
    caja.innerHTML = '<button type="button" id="botonReevaluar">🔄 CONTINUAR REEVALUACIÓN (' +
      datos.reevaluacion.hechas.length + "/" + PRUEBAS.length + ")</button>";
  } else if (tocaReevaluacion()) {
    caja.innerHTML = '<p class="castigo">📢 El Sistema solicita una reevaluación</p>' +
      '<button type="button" id="botonReevaluar">🔄 EMPEZAR REEVALUACIÓN (+' + PL_REEVALUACION + " PL)</button>";
  } else {
    caja.innerHTML = "";
  }

  mostrarMision();

  // Lista de pruebas (con récord y "lo que te falta")
  let htmlPruebas = "";
  for (const prueba of PRUEBAS) {
    let resultado = "Pendiente";
    if (datos.marcas[prueba.id] !== undefined) {
      resultado = textoMarca(prueba) + " · " + nombreRango(puntosPrueba(prueba));
      resultado += '<button type="button" class="boton-mini" data-corregir="' + prueba.id + '">✏</button>';
      if (despertado) {
        resultado += '<button type="button" class="boton-mini" data-record="' + prueba.id + '">🏆</button>';
        resultado += '<span class="falta">' + textoObjetivo(prueba) + "</span>";
      }
    }
    htmlPruebas += fila(prueba.nombre, resultado);
  }
  document.getElementById("estadoPruebas").innerHTML = htmlPruebas;
  document.getElementById("botonContinuar").classList.toggle("oculto", despertado);

  // Días de descanso
  let botonesDias = "";
  for (const numero of ORDEN_DIAS) {
    const activo = datos.descanso.includes(numero) ? "activo" : "";
    botonesDias += '<button type="button" class="' + activo + '" data-dia="' + numero + '">' + NOMBRES_DIAS[numero] + "</button>";
  }
  document.getElementById("estadoDescanso").innerHTML = botonesDias;

  document.getElementById("botonPausa").textContent = datos.pausa ? "▶ QUITAR PAUSA" : "⏸ ACTIVAR PAUSA (lesión o viaje)";

  // Mensaje reciente (récord o combate) en Stats y Pruebas
  for (const elemento of document.querySelectorAll(".aviso-reciente")) {
    elemento.textContent = avisoReciente;
  }

  mostrarRacha();
  mostrarCopia();
  mostrarExpediente();
  mostrar(pestanaActual);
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
    botonEntreno.textContent = "HE ENTRENADO HOY (+" + plConRacha(PL_ENTRENO) + " PL)";
    botonEntreno.disabled = false;
  }
}

// La llama de la racha (dibujada con SVG)
function dibujarLlama(llama, apagada) {
  const c1 = apagada ? "#4b5563" : llama.color1;
  const c2 = apagada ? "#9ca3af" : llama.color2;
  const clases = "llama" + (llama.desde > 0 && !apagada ? " viva" : "") + (llama.x >= 2 && !apagada ? " aura" : "");
  const t = llama.tamano;
  return '<svg class="' + clases + '" viewBox="0 0 100 120" style="transform: scale(' + t + ')">' +
    '<path d="M50 5 C60 30 85 45 85 75 C85 100 68 115 50 115 C32 115 15 100 15 75 C15 55 30 45 35 30 C40 45 45 50 48 52 C46 35 48 20 50 5 Z" fill="' + c1 + '"/>' +
    '<path d="M50 50 C56 65 70 72 70 88 C70 103 61 110 50 110 C39 110 30 103 30 88 C30 76 40 70 44 60 C46 68 49 72 51 73 C50 65 49 58 50 50 Z" fill="' + c2 + '"/>' +
    "</svg>";
}

function mostrarRacha() {
  const caja = document.getElementById("estadoRacha");
  const dias = datos.moribunda ? datos.rachaGuardada : datos.racha;
  const llama = nivelLlama(dias);
  const siguiente = LLAMAS.find(l => l.desde > dias);
  const mes = hoy().slice(0, 7);

  let html = '<div class="racha">' + dibujarLlama(llama, datos.moribunda);
  html += '<div class="racha-dias">' + dias + (dias === 1 ? " día" : " días") + "</div>";
  html += '<div class="racha-nombre">' + llama.nombre + "</div>";
  html += '<div class="multiplicador">PL ×' + nivelLlama(datos.racha).x.toLocaleString("es-ES") + "</div>";
  if (datos.moribunda) {
    html += '<p class="moribunda">💀 Llama moribunda: completa la Zona de Castigo para salvar tus ' + dias + " días.</p>";
  } else if (siguiente !== undefined) {
    const anterior = llama.desde;
    const progreso = Math.round((dias - anterior) / (siguiente.desde - anterior) * 100);
    html += '<div class="barra"><div style="width: ' + progreso + '%"></div></div>';
    html += '<p class="texto-suave">Faltan ' + (siguiente.desde - dias) + (siguiente.desde - dias === 1 ? " día" : " días") + " para " + siguiente.nombre + " (×" + siguiente.x.toLocaleString("es-ES") + ")</p>";
  }
  html += "</div>";
  html += fila("Puntos de Liga", datos.pl + " PL");
  if (!estaDespertado()) {
    html += '<p class="texto-suave">PL en reserva: ' + datos.reserva + " ❄️<br>Se activarán al completar la Prueba de Despertar.</p>";
  }
  html += fila("Penalizaciones este mes", (datos.penalizaciones[mes] || 0) + " / " + MAX_PENALIZACIONES);
  caja.innerHTML = html;
}

// Botones de jefe (⚔) en los stats
document.getElementById("estadoStats").addEventListener("click", function (evento) {
  const stat = evento.target.dataset.jefe;
  if (stat !== undefined) abrirCombate(stat);
});

// Botones de récord (🏆) en las pruebas
document.getElementById("estadoPruebas").addEventListener("click", function (evento) {
  const boton = evento.target;
  const id = boton.dataset.record || boton.dataset.corregir;
  if (id === undefined) return;
  const posicion = PRUEBAS.findIndex(p => p.id === id);
  empezarPruebas(boton.dataset.record ? "record" : "corregir", [posicion], posicion);
});

// Reevaluación
document.getElementById("estadoReevaluacion").addEventListener("click", function (evento) {
  if (evento.target.id !== "botonReevaluar") return;
  if (datos.reevaluacion === null) {
    datos.reevaluacion = { hechas: [] };
    guardar();
  }
  const pendientes = [];
  PRUEBAS.forEach((p, i) => { if (!datos.reevaluacion.hechas.includes(p.id)) pendientes.push(i); });
  empezarPruebas("reevaluacion", pendientes, pendientes[0]);
});

// =====================================================
// RELOJ: cuenta atrás y cambio de día a medianoche
// =====================================================
let diaMostrado = hoy();

function actualizarReloj() {
  // ¿Ha pasado la medianoche con la app abierta?
  if (hoy() !== diaMostrado) {
    diaMostrado = hoy();
    revisarDias();
    if (!document.getElementById("barraPestanas").classList.contains("oculto")) {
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
    const ganados = plConRacha(PL_MISION);
    sumarPL(ganados);
    avisos.push("✔ Misión diaria completada: +" + ganados + " PL.");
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
  const ganados = plConRacha(PL_ENTRENO);
  sumarPL(ganados);
  if (datos.castigo && !registro.completada) {
    // En Zona de Castigo el entreno NO sustituye a la misión doble
    avisos.push("💪 Entreno registrado: +" + ganados + " PL. Estás en Zona de Castigo: aún debes completar la misión doble.");
  } else {
    avisos.push("💪 Entreno registrado: +" + ganados + " PL. Cuenta como misión de hoy.");
    if (!registro.completada) {
      completarMision(registro);
    }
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

// CONTINUAR PRUEBAS (despertar): va a la primera pendiente
document.getElementById("botonContinuar").addEventListener("click", function () {
  empezarPruebas("despertar", PRUEBAS.map((p, i) => i), primeraPendiente(0));
});

// REINICIAR: borra todo (pide confirmación)
document.getElementById("botonReiniciar").addEventListener("click", function () {
  if (!confirm("¿Seguro? Se borrarán tu perfil, tus marcas, tu historial y tus PL.")) return;
  const respuesta = prompt("Esto no se puede deshacer. Escribe BORRAR para confirmar:");
  if (respuesta === "BORRAR") {
    localStorage.removeItem(CLAVE);
    location.reload();
  }
});

// ----- Copia de seguridad -----
function mostrarCopia() {
  const texto = datos.ultimaCopia === null
    ? "Todavía no has hecho ninguna copia."
    : "Última copia: " + fechaCorta(datos.ultimaCopia) + ".";
  document.getElementById("textoCopia").textContent = texto;

  // Recordatorio cada 2 semanas
  const desde = datos.ultimaCopia === null ? datos.inicio : datos.ultimaCopia;
  const toca = diasEntre(desde, hoy()) >= DIAS_COPIA;
  document.getElementById("avisoCopia").innerHTML = toca
    ? '<p>💾 Han pasado más de 2 semanas sin copia de seguridad. Hazla en ⚙ Ajustes.</p>'
    : "";
}

// DESCARGAR COPIA: guarda todos tus datos en un archivo
document.getElementById("botonDescargarCopia").addEventListener("click", function () {
  datos.ultimaCopia = hoy();
  guardar();
  const archivo = new Blob([JSON.stringify(datos)], { type: "application/json" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = "el-sistema-copia-" + hoy() + ".json";
  enlace.click();
  mostrarEstado();
});

// RESTAURAR COPIA: abre el selector de archivos
document.getElementById("botonRestaurarCopia").addEventListener("click", function () {
  document.getElementById("archivoCopia").click();
});

document.getElementById("archivoCopia").addEventListener("change", function (evento) {
  const archivo = evento.target.files[0];
  if (archivo === undefined) return;
  const lector = new FileReader();
  lector.onload = function () {
    try {
      const copia = JSON.parse(lector.result);
      if (!copia.perfil) throw new Error("no es una copia");
      if (confirm("¿Restaurar la copia de " + copia.perfil.nombre + "? Se sustituirán los datos actuales.")) {
        localStorage.setItem(CLAVE, JSON.stringify(copia));
        location.reload();
      }
    } catch (error) {
      alert("Ese archivo no es una copia válida de EL SISTEMA.");
    }
  };
  lector.readAsText(archivo);
  evento.target.value = "";
});

// ----- Pestaña: Expediente -----
function mostrarExpediente() {
  const uno = datos.diaUno;
  document.getElementById("expedienteContenido").classList.toggle("oculto", uno === null);
  document.getElementById("expedienteVacio").classList.toggle("oculto", uno !== null);
  if (uno === null) return;

  document.getElementById("expedienteFechas").textContent =
    "Día 1: " + fechaCorta(uno.fecha) + " · Hoy: " + fechaCorta(hoy()) +
    " (" + diasEntre(uno.fecha, hoy()) + " días)";

  // Stats: día 1 → ahora
  let htmlStats = "";
  for (const stat of Object.keys(STATS)) {
    const antes = Math.min(puntosStatReales(stat, uno.marcas, uno.peso), 700);
    const ahora = puntosStat(stat);
    htmlStats += fila(STATS[stat], nombreRango(antes) + " → " + nombreRango(ahora) + " " + flecha(ahora - antes));
  }
  document.getElementById("expedienteStats").innerHTML = htmlStats;

  // Pruebas: día 1 → ahora, con % de mejora
  let htmlPruebas = "";
  for (const prueba of PRUEBAS) {
    const inicial = uno.marcas[prueba.id];
    const actual = datos.marcas[prueba.id];
    const a = valorComparable(prueba, inicial);
    const b = valorComparable(prueba, actual);
    let cambio;
    if (prueba.id === "cajon") {
      const diferencia = b - a;
      cambio = (diferencia >= 0 ? "+" : "") + diferencia + " cm";
    } else {
      let porcentaje = a === 0 ? 0 : Math.round((b - a) / Math.abs(a) * 100);
      if (prueba.tipo === "menos") porcentaje = -porcentaje;
      cambio = (porcentaje >= 0 ? "+" : "") + porcentaje + " %";
    }
    const mejor = esMejor(prueba, b, a);
    const igual = a === b;
    const clase = igual ? "" : (mejor ? "mejora" : "empeora");
    htmlPruebas += fila(prueba.nombre,
      textoDe(prueba, inicial) + " → " + textoDe(prueba, actual) + ' <span class="' + clase + '">(' + cambio + ")</span>");
  }
  document.getElementById("expedientePruebas").innerHTML = htmlPruebas;

  document.getElementById("expedienteGrafica").innerHTML = graficaEvolucion();
}

function flecha(diferencia) {
  if (diferencia > 0) return '<span class="mejora">▲</span>';
  if (diferencia < 0) return '<span class="empeora">▼</span>';
  return "=";
}

// Gráfica de línea del rango global (dibujada con SVG)
function graficaEvolucion() {
  const puntos = datos.evolucion;
  if (puntos.length < 2) {
    return '<p class="texto-suave">La gráfica aparecerá cuando tengas al menos 2 días con cambios (récords, exámenes o reevaluaciones).</p>';
  }
  const ancho = 340, alto = 200, margenIzq = 60, margenAbajo = 24, margenArriba = 10;
  const valores = puntos.map(p => p.puntos);
  const minimo = Math.max(0, Math.floor(Math.min(...valores) / 100) * 100);
  const maximo = Math.min(800, Math.ceil((Math.max(...valores) + 1) / 100) * 100);
  const inicio = leerFecha(puntos[0].fecha);
  const totalDias = Math.max(1, diasEntre(puntos[0].fecha, puntos[puntos.length - 1].fecha));

  const x = fecha => margenIzq + (diasEntre(puntos[0].fecha, fecha) / totalDias) * (ancho - margenIzq - 10);
  const y = valor => margenArriba + (1 - (valor - minimo) / (maximo - minimo)) * (alto - margenArriba - margenAbajo);

  let svg = '<svg viewBox="0 0 ' + ancho + " " + alto + '" role="img" aria-label="Evolución del rango global">';
  // Líneas de cada rango (el fondo)
  for (let v = minimo; v <= maximo; v += 100) {
    svg += '<line x1="' + margenIzq + '" x2="' + (ancho - 10) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#2a2347" stroke-width="1"/>';
    if (v < 800) {
      svg += '<text x="' + (margenIzq - 6) + '" y="' + (y(v) + 4) + '" fill="#b9b2d9" font-size="11" text-anchor="end">' + RANGOS[v / 100] + "</text>";
    }
  }
  // La línea
  const camino = puntos.map(p => x(p.fecha) + "," + y(p.puntos)).join(" ");
  svg += '<polyline points="' + camino + '" fill="none" stroke="#a78bfa" stroke-width="2"/>';
  // Los puntos (pasa el dedo o el ratón por encima para ver el detalle)
  for (const p of puntos) {
    svg += '<circle cx="' + x(p.fecha) + '" cy="' + y(p.puntos) + '" r="5" fill="#a78bfa" stroke="#140e28" stroke-width="2">' +
      "<title>" + fechaCorta(p.fecha) + ": " + nombreRango(p.puntos) + "</title></circle>";
  }
  // Fechas de inicio y fin
  svg += '<text x="' + margenIzq + '" y="' + (alto - 6) + '" fill="#b9b2d9" font-size="11">' + fechaCorta(puntos[0].fecha) + "</text>";
  svg += '<text x="' + (ancho - 10) + '" y="' + (alto - 6) + '" fill="#b9b2d9" font-size="11" text-anchor="end">' + fechaCorta(puntos[puntos.length - 1].fecha) + "</text>";
  svg += "</svg>";
  return svg;
}

// Actualizar el peso corporal
document.getElementById("formPeso").addEventListener("submit", function (evento) {
  evento.preventDefault();
  datos.perfil.peso = Number(document.getElementById("nuevoPeso").value);
  document.getElementById("nuevoPeso").value = "";
  pestanaActual = "pantallaHoy";
  avisos.push("⚖ Peso actualizado: " + datos.perfil.peso + " kg. Tus rangos de fuerza se han recalculado.");
  apuntarEvolucion();
  guardar();
  mostrarEstado();
});

// =====================================================
// 5. AL ABRIR LA APP
// =====================================================
if (datos.perfil === null) {
  empezarPrologo();
} else {
  completarDatos();
  revisarDias();
  mostrarEstado();
}
