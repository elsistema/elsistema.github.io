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
  { nombre: "Soldado Ryan", armadura: 0 },        // Hierro → Bronce
  { nombre: "Cabo Miller", armadura: 5 },         // Bronce → Plata
  { nombre: "Sargento Walker", armadura: 10 },    // Plata → Oro
  { nombre: "Teniente Jackson", armadura: 15 },   // Oro → Platino
  { nombre: "Capitán Hayes", armadura: 20 },      // Platino → Esmeralda
  { nombre: "Comandante Brooks", armadura: 25 },  // Esmeralda → Diamante
  { nombre: "Coronel Graves", armadura: 35 }      // Diamante → Maestro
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
const PANTALLAS = ["pantallaRegistro", "pantallaPrueba", "pantallaCombate", "pantallaEstado", "pantallaExpediente"];

function mostrar(idPantalla) {
  for (const id of PANTALLAS) {
    document.getElementById(id).classList.add("oculto");
  }
  document.getElementById(idPantalla).classList.remove("oculto");
  window.scrollTo(0, 0);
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

  const titulos = {
    despertar: "PRUEBA DE DESPERTAR",
    record: "🏆 NUEVO RÉCORD",
    examen: "⚔ COMBATE: " + (statExamen ? JEFES[datos.techo[statExamen]].nombre.toUpperCase() : ""),
    reevaluacion: "🔄 REEVALUACIÓN"
  };
  document.getElementById("pruebaModo").textContent = titulos[modo];
  document.getElementById("pruebaContador").textContent = modo === "record"
    ? "Marca actual: " + textoMarca(prueba)
    : "Prueba " + (p + 1) + " de " + lista.length;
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

  // Qué botones se ven en cada modo
  const atras = document.getElementById("botonAtras");
  const saltar = document.getElementById("botonSaltar");
  const masTarde = document.getElementById("botonMasTarde");
  atras.disabled = (p === 0);
  atras.classList.toggle("oculto", modo === "record");
  saltar.classList.toggle("oculto", modo !== "despertar");
  document.getElementById("botonSiguiente").textContent = modo === "record" ? "GUARDAR RÉCORD" : "SIGUIENTE";
  masTarde.textContent = {
    despertar: "Hacer pruebas más tarde",
    record: "Cancelar",
    examen: "Huir del combate (no cuenta como derrota)",
    reevaluacion: "Seguir más tarde"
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
  return Number(document.getElementById("campoValor").value);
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
    sumarPL(PL_RECORD);
    datos.premio[prueba.id] = nueva;
    mensaje += " +" + PL_RECORD + " PL.";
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
    html += '<p class="texto-suave">' + jefe.nombre + " ha caído. " + STATS[stat] + " asciende a " + RANGOS[techo + 1].toUpperCase() + ". +" + PL_VICTORIA + " PL.</p>";
    avisos.push("⚔ ¡ASCENSO! Has vencido al " + jefe.nombre + ". " + STATS[stat] + ": " + nombreRango(puntosStat(stat)) + ".");
  } else {
    datos.derrotas[stat] = hoy();
    html += '<div class="barra vida"><div style="width: ' + porcentaje + '%"></div></div>';
    html += '<p class="derrota">💀 DERROTA</p>';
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
  document.getElementById("botonExpediente").classList.toggle("oculto", !despertado);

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
  mostrarDisciplina();

  // Lista de pruebas (con récord y "lo que te falta")
  let htmlPruebas = "";
  for (const prueba of PRUEBAS) {
    let resultado = "Pendiente";
    if (datos.marcas[prueba.id] !== undefined) {
      resultado = textoMarca(prueba) + " · " + nombreRango(puntosPrueba(prueba));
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

// Botones de jefe (⚔) en los stats
document.getElementById("estadoStats").addEventListener("click", function (evento) {
  const stat = evento.target.dataset.jefe;
  if (stat !== undefined) abrirCombate(stat);
});

// Botones de récord (🏆) en las pruebas
document.getElementById("estadoPruebas").addEventListener("click", function (evento) {
  const id = evento.target.dataset.record;
  if (id === undefined) return;
  const posicion = PRUEBAS.findIndex(p => p.id === id);
  empezarPruebas("record", [posicion], posicion);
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

// CONTINUAR PRUEBAS (despertar): va a la primera pendiente
document.getElementById("botonContinuar").addEventListener("click", function () {
  empezarPruebas("despertar", PRUEBAS.map((p, i) => i), primeraPendiente(0));
});

// REINICIAR: borra todo (pide confirmación)
document.getElementById("botonReiniciar").addEventListener("click", function () {
  if (confirm("¿Seguro? Se borrarán tu perfil, tus marcas, tu historial y tus PL.")) {
    localStorage.removeItem(CLAVE);
    location.reload();
  }
});

// ----- Pantalla 5: Expediente -----
document.getElementById("botonExpediente").addEventListener("click", function () {
  mostrarExpediente();
});

document.getElementById("botonVolverExpediente").addEventListener("click", function () {
  mostrarEstado();
});

function mostrarExpediente() {
  const uno = datos.diaUno;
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
  document.getElementById("nuevoPeso").value = "";
  mostrar("pantallaExpediente");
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
  avisos.push("⚖ Peso actualizado: " + datos.perfil.peso + " kg. Tus rangos de fuerza se han recalculado.");
  apuntarEvolucion();
  guardar();
  mostrarEstado();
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
