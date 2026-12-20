// =====================================================
// 2. GUARDADO (en la memoria del navegador)
// =====================================================
const CLAVE = "elSistema";
// (nube.js define anunciar(); esto evita errores si se usa antes de cargarse)
var anunciar = window.anunciar || function () {};
let datos = JSON.parse(localStorage.getItem(CLAVE)) || { perfil: null, marcas: {} };

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
}

// Añade los datos nuevos si todavía no existen (así no se pierde nada al actualizar)
function completarDatos() {
  if (datos.pl === undefined) datos.pl = 0;
  if (datos.titulo === "Cazador caído") datos.titulo = "Caído"; // 9.9.5: nombres nuevos
  if (datos.reserva === undefined) datos.reserva = 0;
  if (datos.racha === undefined) datos.racha = 0;
  if (datos.descanso === undefined) datos.descanso = [];
  if (datos.pausa === undefined) datos.pausa = false;
  if (datos.castigo === undefined) datos.castigo = false;
  if (datos.titulo === undefined) datos.titulo = "";
  if (datos.penalizaciones === undefined) datos.penalizaciones = {};
  if (datos.dias === undefined) datos.dias = {};
  if (datos.ultimoDiaRevisado === undefined) datos.ultimoDiaRevisado = sumarDias(hoy(), -1);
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

  // Paso 9.7: registro de entrenos
  if (datos.entrenos === undefined) datos.entrenos = {};
  // Desde la 9.9.6, entrenar ya no cumple la misión: la hace ligera. Los días anteriores siguen con la regla vieja.
  if (datos.desdeLigera === undefined) datos.desdeLigera = hoy();
  if (datos.descarga === undefined) datos.descarga = null;
  if (datos.plDias === undefined) datos.plDias = {};
  if (datos.misEjercicios === undefined) datos.misEjercicios = [];

  // Paso 9.6: sexo y modalidad (los antiguos: hombre y gimnasio)
  if (datos.perfil.sexo === undefined) datos.perfil.sexo = "h";
  if (datos.perfil.material === undefined) datos.perfil.material = "gimnasio";
  prepararPruebas();
  if (datos.version === undefined) {
    // Las marcas de fuerza guardan el peso corporal de ese día
    const ponerPeso = (marca, peso) => {
      if (marca !== undefined && marca !== null && typeof marca === "object" && marca.peso === undefined) marca.peso = peso;
    };
    for (const id of Object.keys(datos.marcas)) ponerPeso(datos.marcas[id], datos.perfil.peso);
    for (const id of Object.keys(datos.historial)) {
      for (const entrada of datos.historial[id]) ponerPeso(entrada.marca, datos.perfil.peso);
    }
    if (datos.diaUno !== null) {
      for (const id of Object.keys(datos.diaUno.marcas)) ponerPeso(datos.diaUno.marcas[id], datos.diaUno.peso);
    }
    // Lo que ya se pagó hoy con la versión antigua no se vuelve a pagar a medianoche
    const registro = datos.dias[hoy()];
    if (registro !== undefined) {
      registro.pagadoMision = registro.completada;
      registro.pagadoEntreno = registro.entreno;
    }
  }
  datos.version = VERSION;

  // Las marcas antiguas (de antes del Paso 7) pasan al historial con la fecha de hoy
  for (const prueba of PRUEBAS) {
    const marca = datos.marcas[prueba.id];
    if (marca !== undefined && datos.historial[prueba.id] === undefined) {
      datos.historial[prueba.id] = [{ fecha: hoy(), marca: marca, origen: "despertar" }];
      datos.premio[prueba.id] = valorComparable(prueba, marca);
    }
  }
}

// Elige las pruebas de tu modalidad (gimnasio o casa)
function prepararPruebas() {
  const material = datos.perfil ? datos.perfil.material : "gimnasio";
  PRUEBAS = TODAS_LAS_PRUEBAS.filter(p => p.lugar === "ambos" || p.lugar === material);
}

// Las marcas de cada rango según tu sexo
function baremo(prueba) {
  return prueba.marcas[datos.perfil.sexo === "m" ? "m" : "h"];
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
    // Por encima de Maestro se siguen sumando puntos (hasta 800)
    const paso = marcas[7] - marcas[6];
    const extra = Math.floor((marca - marcas[7]) / paso * 100);
    return 700 + Math.max(0, Math.min(100, extra));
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
// En las de peso se usa el peso corporal que tenías el día de la marca
function puntosDeMarca(prueba, marca, peso) {
  let valor = marca;
  if (prueba.tipo === "peso") {
    valor = maximoEstimado(marca.kg, marca.reps) / (marca.peso || peso);
  }
  if (prueba.edad) {
    valor = valor * factorEdad(datos.perfil.edad);
  }
  if (prueba.tipo === "menos") {
    // Truco: damos la vuelta a los números para que "menos" sea "más"
    return calcularPuntos(-valor, baremo(prueba).map(m => -m));
  }
  return calcularPuntos(valor, baremo(prueba));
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
// Devuelve { objetivo (puntos), necesario (en la unidad de la prueba; en las de peso, el máximo en kg) }
function marcaNecesaria(prueba) {
  const puntos = puntosPrueba(prueba);
  if (puntos === null || puntos >= 700) return null;
  const objetivo = puntos + 25;
  const rango = Math.floor(objetivo / 100);
  const division = Math.floor((objetivo % 100) / 25);
  const m = baremo(prueba);
  let necesario = rango >= 7 ? m[7] : m[rango] + (m[rango + 1] - m[rango]) * division / 4;
  if (prueba.edad) necesario = necesario / factorEdad(datos.perfil.edad);
  if (prueba.tipo === "peso") necesario = necesario * datos.perfil.peso;
  return { objetivo: objetivo, necesario: necesario };
}

// Kilos para hacer un máximo con cierto número de repeticiones (Epley al revés), redondeado a 2,5 kg
function kilosPara(maximo, reps) {
  return Math.ceil(maximo / (1 + reps / 30) / 2.5) * 2.5;
}

// Combinaciones de peso × repeticiones que dan ese máximo (ej.: "100 kg × 4 · 95 kg × 6")
function combinaciones(maximo, repsMin) {
  const lista = [];
  for (const reps of [3, 5, 8]) {
    if (reps >= (repsMin || REPS_MINIMAS)) lista.push(kilosPara(maximo, reps).toLocaleString("es-ES") + " kg × " + reps);
  }
  return lista.join(" · ");
}

function textoNecesario(prueba, necesario) {
  if (prueba.tipo === "peso") return combinaciones(necesario);
  if (prueba.tipo === "menos") return Math.floor(necesario) + " " + prueba.unidad;
  return Math.ceil(necesario) + " " + prueba.unidad;
}

function textoObjetivo(prueba) {
  const meta = marcaNecesaria(prueba);
  if (meta === null) return "Has llegado a Maestro";
  let texto = "Siguiente → " + nombreRango(meta.objetivo) + ": ";
  if (prueba.tipo === "peso") {
    texto += "máx. ≈ " + Math.ceil(meta.necesario) + " kg (" + combinaciones(meta.necesario) + ")";
  } else {
    texto += textoNecesario(prueba, meta.necesario);
  }
  return texto;
}

// Puntos "con decimales" de una prueba: cuánto te falta de verdad para la siguiente división
function puntosContinuos(prueba) {
  const marca = datos.marcas[prueba.id];
  let valor = marca;
  if (prueba.tipo === "peso") valor = maximoEstimado(marca.kg, marca.reps) / (marca.peso || datos.perfil.peso);
  if (prueba.edad) valor = valor * factorEdad(datos.perfil.edad);
  let m = baremo(prueba);
  if (prueba.tipo === "menos") { valor = -valor; m = m.map(x => -x); }
  let rango = 0;
  for (let i = 0; i < m.length; i++) if (valor >= m[i]) rango = i;
  if (rango >= 7) return 700;
  return rango * 100 + Math.max(0, (valor - m[rango]) / (m[rango + 1] - m[rango]) * 100);
}

// La "pieza" más fácil de encajar: la prueba que está más cerca de subir de división.
// Si todas necesitan vencer a un guardián, devuelve { guardian: stat }.
function piezaMasCercana() {
  let mejor = null;
  let bloqueado = null;
  for (const prueba of PRUEBAS) {
    const meta = marcaNecesaria(prueba);
    if (meta === null) continue;
    const techo = datos.techo[prueba.stat];
    if (techo !== undefined && meta.objetivo >= (techo + 1) * 100) {
      if (bloqueado === null) bloqueado = prueba.stat;
      continue;
    }
    const falta = meta.objetivo - puntosContinuos(prueba);
    if (mejor === null || falta < mejor.falta) mejor = { prueba: prueba, meta: meta, falta: falta };
  }
  if (mejor === null && bloqueado !== null) return { guardian: bloqueado };
  return mejor;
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
  datos.historial[prueba.id].push({ fecha: hoy(), hora: Date.now(), marca: marca, origen: origen });
}

// =====================================================
// MISIONES Y PUNTOS DE LIGA
// =====================================================
let avisos = []; // mensajes del Mando para enseñar arriba

// Suma (o resta) PL. Si estás INICIADO van a la reserva ❄️
function sumarPL(cantidad, fecha) {
  if (estaDespertado()) {
    datos.pl = Math.max(0, datos.pl + cantidad);
  } else {
    datos.reserva = Math.max(0, datos.reserva + cantidad);
  }
  if (cantidad > 0) {
    const mes = (fecha || hoy()).slice(0, 7);
    datos.plMes[mes] = (datos.plMes[mes] || 0) + cantidad;
    const dia = fecha || hoy();
    datos.plDias[dia] = (datos.plDias[dia] || 0) + cantidad;
    for (const viejo of Object.keys(datos.plDias)) {
      if (viejo < sumarDias(hoy(), -60)) delete datos.plDias[viejo];
    }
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

// Volumen según el rango global: sube un poco en cada división (IV, III, II, I)
function baseMision() {
  if (!estaDespertado()) return MISIONES[0].slice();
  const puntos = Math.min(799, puntosGlobal());
  const rango = Math.floor(puntos / 100);
  if (rango >= 7) return MISIONES[7].slice();
  const paso = Math.floor((puntos % 100) / 25) / 4; // 0, 0.25, 0.5, 0.75
  return MISIONES[rango].map((v, i) => v + (MISIONES[rango + 1][i] - v) * paso);
}

// Menos volumen a partir de los 45 años
function factorEdadMision() {
  const edad = datos.perfil ? datos.perfil.edad : 30;
  if (edad >= 55) return 0.75;
  if (edad >= 45) return 0.85;
  return 1;
}

function esMayor() {
  return datos.perfil && datos.perfil.edad >= 45;
}

// ¿Tu marca de flexiones es de 3 o menos? Entonces los ejercicios de brazos van con las rodillas apoyadas
function pocasFlexiones() {
  const marca = datos.marcas ? datos.marcas.flexiones : undefined;
  return typeof marca === "number" && marca <= 3;
}

// La versión que te toca de un ejercicio: primero la de rodillas y, si tienes 45 o más, la suave (manda)
function versionEjercicio(e) {
  let r = e;
  if (pocasFlexiones() && e.rodillas) r = Object.assign({}, r, e.rodillas);
  if (esMayor() && e.suave) r = Object.assign({}, r, e.suave);
  return r;
}

// Semana de descarga: ¿activa? ¿cuándo se puede pedir otra?
function descargaActiva() {
  return datos.descarga !== null && diasEntre(datos.descarga, hoy()) < DESCARGA_DIAS;
}

function diaDescarga() {
  return diasEntre(datos.descarga, hoy()) + 1;
}

function diasParaDescarga() {
  if (datos.descarga === null) return 0;
  return Math.max(0, DESCARGA_ESPERA - diasEntre(datos.descarga, hoy()));
}

// ¿Ese día la misión es ligera? (entrenaste, y el día es de la 9.9.6 en adelante)
function esLigera(registro, fecha) {
  return !!(registro && registro.entreno && fecha >= datos.desdeLigera);
}

// Qué casillas cuentan: en misión ligera solo core, movilidad y punto débil (las 3 últimas)
function tareasQueCuentan(registro, fecha) {
  return esLigera(registro, fecha) ? [2, 3, 4] : [0, 1, 2, 3, 4];
}

// Las tareas de la misión de hoy (dobles si estás en Zona de Castigo). Siempre 5: la ligera usa las 3 últimas.
function misionDeHoy() {
  const base = baseMision();
  let multiplicador = (datos.castigo ? 2 : 1) * factorEdadMision();
  if (descargaActiva() && !datos.castigo) multiplicador *= DESCARGA_FACTOR;
  const numeroDia = diasEntre("2026-01-01", hoy()); // cambia cada día
  const version = versionEjercicio;

  // Punto débil (si aún no tienes rango, va rotando)
  const nombresStats = Object.keys(STATS);
  const debil = estaDespertado() ? puntoDebil() : nombresStats[numeroDia % nombresStats.length];

  const elegidos = [
    EJERCICIOS.empuje[numeroDia % EJERCICIOS.empuje.length],
    EJERCICIOS.pierna[(numeroDia + 1) % EJERCICIOS.pierna.length],
    EJERCICIOS.core[(numeroDia + 2) % EJERCICIOS.core.length],
    EJERCICIOS.movilidad[(numeroDia + 3) % EJERCICIOS.movilidad.length]
  ].map(version);

  // La tarea extra no puede repetir un ejercicio que ya está en la misión (se compara la técnica)
  const lista = EXTRAS[debil].map(version);
  let extra = numeroDia;
  for (let intentos = 0; intentos < lista.length &&
       elegidos.some(e => e.tec === lista[extra % lista.length].tec); intentos++) {
    extra++;
  }
  elegidos.push(lista[extra % lista.length]);

  const tareas = [];
  for (let i = 0; i < elegidos.length; i++) {
    const ejercicio = elegidos[i];
    // La movilidad no baja con la edad ni con la descarga: siempre viene bien
    // Las chicas: 60 % en los ejercicios de brazos (base 0)
    const sexo = (ejercicio.base === 0 && datos.perfil && datos.perfil.sexo === "m") ? FACTOR_EMPUJE_MUJER : 1;
    const cantidad = ejercicio.base === 3
      ? base[3] * ejercicio.f * (datos.castigo ? 2 : 1)
      : base[ejercicio.base] * ejercicio.f * multiplicador * sexo;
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
    tareas.push({ texto: texto, tec: ejercicio.tec });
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
    registro.tareas.push(false);
  }
  return registro;
}

// ¿Están marcadas todas las casillas que cuentan ese día?
function casillasCompletas(registro, fecha) {
  const cuentan = tareasQueCuentan(registro, fecha).filter(i => i < registro.tareas.length);
  return cuentan.length > 0 && cuentan.every(i => registro.tareas[i]);
}

// ¿Está la misión de un día cumplida? (todas las casillas, o el entreno si no estás en castigo)
function misionCumplida(registro, fecha) {
  return nivelMision(registro, fecha) === "completa";
}

// Cuánto de la misión has hecho:
// "completa" (5 de 5, o el entreno fuera de castigo) · "suficiente" (3 o 4) · "parcial" (1 o 2) · "nada"
function nivelMision(registro, fecha) {
  if (registro === undefined) return "nada";
  if (fecha === undefined) fecha = hoy();
  const cuentan = tareasQueCuentan(registro, fecha).filter(i => i < registro.tareas.length);
  const hechas = cuentan.filter(i => registro.tareas[i]).length;
  if (cuentan.length > 0 && hechas === cuentan.length) return "completa";
  // Regla vieja (antes de la 9.9.6): entrenar cumplía la misión fuera de castigo
  if (registro.entreno && !datos.castigo && fecha < datos.desdeLigera) return "completa";
  if (hechas >= (esLigera(registro, fecha) ? 2 : TAREAS_SUFICIENTES)) return "suficiente";
  if (hechas >= 1) return "parcial";
  return "nada";
}

// ¿Este nivel de misión suma un día de racha?
function sumaRacha(nivel) {
  return nivel === "completa" || (nivel === "suficiente" && !datos.castigo);
}

// PL que se sumarán a medianoche por lo marcado hoy
function plPendientes() {
  const registro = registroDeHoy();
  const nivel = nivelMision(registro);
  let total = 0;
  const casillas = casillasCompletas(registro, hoy());
  if (!registro.pagadoMision) {
    if (casillas) total += plConRacha(PL_MISION);
    else if (nivel === "suficiente") total += PL_SUFICIENTE;
    else if (nivel === "parcial") total += PL_PARCIAL;
  }
  if (registro.entreno && !registro.pagadoEntreno) total += plConRacha(PL_ENTRENO);
  return total;
}

// Misión a medias: 3 o 4 tareas suman racha (fuera de castigo); 1 o 2 te salvan del castigo
function puntuarParcial(dia, nivel) {
  if (nivel === "suficiente") {
    sumarPL(PL_SUFICIENTE, dia);
    if (!datos.castigo) {
      datos.racha++;
      avisos.push("🔸 " + fechaBonita(dia) + ": misión casi completa, +" + PL_SUFICIENTE + " PL y +1 día de racha.");
    } else {
      avisos.push("🔸 " + fechaBonita(dia) + ": misión doble a medias, +" + PL_SUFICIENTE + " PL. Sin castigo extra, pero sigues en Zona de Castigo.");
    }
  } else {
    avisos.push("🟠 " + fechaBonita(dia) + ": misión parcial. Sin castigo y tu llama aguanta, pero no suma PL ni días.");
  }
}

// Cuando la misión se completa (con las casillas o entrenando)
function completarMision(registro) {
  registro.completada = true;
  if (datos.moribunda) {
    // Has superado la Zona de Castigo: la llama se reaviva
    datos.racha = datos.rachaGuardada;
    datos.reavivadas = (datos.reavivadas || 0) + 1;
    datos.moribunda = false;
    datos.rachaGuardada = 0;
    avisos.push("🔥 ¡LLAMA REAVIVADA! Has superado la Zona de Castigo y conservas tu racha.");
  }
  datos.racha++;
  datos.castigo = false;
  const llama = LLAMAS.find(l => l.desde === datos.racha && l.desde >= 7);
  if (llama) anunciar("llama", "ha alcanzado la llama «" + llama.nombre + "»: " + datos.racha + " días de racha.");
  if (datos.titulo !== "" && datos.racha >= RACHA_PERDON) {
    datos.titulo = "";
    avisos.push("✨ Has recuperado el honor. Se retira el título «Caído».");
  }
}

// Revisa los días que han pasado: cierra cada día a medianoche (PL, racha y penalizaciones)
function revisarDias() {
  const fechaHoy = hoy();
  let diasDecaimiento = 0;
  let fallos = 0;        // misiones falladas en esta revisión
  let perdonados = 0;    // días sin abrir la app que ya no se castigan
  let dia = sumarDias(datos.ultimoDiaRevisado, 1);

  while (diasEntre(dia, fechaHoy) > 0) {
    if (!datos.pausa) {
      // Decaimiento: demasiados días sin entrenar
      if (diasEntre(datos.ultimoEntreno, dia) > DIAS_SIN_ENTRENO) {
        sumarPL(-PL_DECAIMIENTO, dia);
        diasDecaimiento++;
      }

      const registro = datos.dias[dia];
      const nivel = nivelMision(registro, dia);
      const cumplido = nivel === "completa";
      const suma = sumaRacha(nivel); // antes de que cambie la Zona de Castigo

      if (registro !== undefined) {
        // El entreno se paga a medianoche
        if (registro.entreno && !registro.pagadoEntreno) {
          const ganados = plConRacha(PL_ENTRENO);
          sumarPL(ganados, dia);
          registro.pagadoEntreno = true;
          datos.ultimoEntreno = dia;
          avisos.push("💪 " + fechaBonita(dia) + ": entreno registrado, +" + ganados + " PL.");
        }
        if (cumplido && !registro.pagadoMision) {
          const casillas = casillasCompletas(registro, dia);
          completarMision(registro);
          registro.pagadoMision = true;
          if (casillas) {
            const ganados = plConRacha(PL_MISION);
            sumarPL(ganados, dia);
            avisos.push("✔ " + fechaBonita(dia) + ": misión completada, +" + ganados + " PL.");
          }
        } else if (!cumplido && nivel !== "nada" && !registro.pagadoMision) {
          puntuarParcial(dia, nivel);
          registro.pagadoMision = true;
        }
      }

      // El día del registro no se castiga
      if (suma) {
        resultadoDia(dia, "cumplido");
      } else if (nivel !== "nada") {
        resultadoDia(dia, "parcial");
      } else if (esDescanso(dia) || dia === datos.inicio) {
        resultadoDia(dia, "descanso");
      } else if (fallos >= MAX_FALLOS_AUSENCIA) {
        // Llevas días sin abrir la app: a partir del 3.º fallo ya no se castiga más
        perdonados++;
        resultadoDia(dia, "ausente");
      } else {
        fallos++;
        fallarMision(dia);
        resultadoDia(dia, "fallado");
      }
    } else {
      resultadoDia(dia, "pausa");
    }
    datos.ultimoDiaRevisado = dia;
    dia = sumarDias(dia, 1);
  }

  if (perdonados > 0) {
    datos.moribunda = false;
    datos.rachaGuardada = 0;
    datos.racha = 0;
    avisos.push("🌑 Has estado " + (fallos + perdonados) + " días sin cumplir. El Mando solo cuenta " + MAX_FALLOS_AUSENCIA +
      " penalizaciones, pero tu llama se ha apagado. Bienvenido de vuelta.");
  }
  if (diasDecaimiento > 0) {
    avisos.push("📉 Más de " + DIAS_SIN_ENTRENO + " días sin entrenar: −" + (diasDecaimiento * PL_DECAIMIENTO) + " PL por decaimiento.");
  }
  guardar();
}

// Apunta cómo acabó un día (para el calendario de la racha)
function resultadoDia(dia, resultado) {
  if (datos.dias[dia] === undefined) datos.dias[dia] = { tareas: [], completada: false, entreno: false };
  datos.dias[dia].resultado = resultado;
}

// Una misión no cumplida: penalización, castigo y llama
function fallarMision(dia) {
  sumarPL(-PL_PENALIZACION, dia);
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
    sumarPL(-PL_CASTIGO_DURO, dia);
    datos.titulo = "Caído";
    datos.moribunda = false;
    datos.rachaGuardada = 0;
    avisos.push("☠ HAS FALLADO AL MANDO. " + MAX_PENALIZACIONES + " penalizaciones este mes: −" + PL_CASTIGO_DURO + " PL y título «Caído».");
  }
}

// Al completar la Prueba de Despertar: se fija el Día 1, los techos y se activa la reserva ❄️
function comprobarDespertar() {
  if (!estaDespertado()) return;

  const despertandoAhora = datos.diaUno === null;
  if (datos.diaUno === null) {
    datos.diaUno = { fecha: hoy(), marcas: JSON.parse(JSON.stringify(datos.marcas)), peso: datos.perfil.peso };
    datos.ultimaEvaluacion = hoy();
  }
  for (const stat of Object.keys(STATS)) {
    if (datos.techo[stat] === undefined) {
      datos.techo[stat] = Math.min(7, Math.floor(puntosStatReales(stat, datos.marcas, datos.perfil.peso) / 100));
    }
  }
  if (despertandoAhora) anunciar("despertar", "ha completado el Despertar: rango " + nombreRango(puntosGlobal()) + ".");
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

