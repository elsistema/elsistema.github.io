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
  if (datos.descansoCambios === undefined) datos.descansoCambios = {}; // 10.15: descansos movidos o fijados, por fecha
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

// ¿Ese día es de descanso?
// 1.º un día ya cerrado no cambia nunca · 2.º un descanso movido o fijado · 3.º tus días de la semana (Ajustes)
function esDescanso(texto) {
  const registro = datos.dias ? datos.dias[texto] : undefined;
  if (registro && registro.eraDescanso !== undefined) return registro.eraDescanso;
  if (datos.descansoCambios && datos.descansoCambios[texto] !== undefined) return datos.descansoCambios[texto];
  return (datos.descanso || []).includes(leerFecha(texto).getDay());
}

// Lunes de la semana de esa fecha (la semana va de lunes a domingo)
function lunesDe(texto) {
  return sumarDias(texto, -((leerFecha(texto).getDay() + 6) % 7));
}

// Días que quedan de esta semana (después de hoy) a los que puedes mover el descanso de hoy
function diasParaMoverDescanso() {
  const lista = [];
  const lunes = lunesDe(hoy());
  for (let d = sumarDias(hoy(), 1); lunesDe(d) === lunes; d = sumarDias(d, 1)) {
    if (!esDescanso(d)) lista.push(d);
  }
  return lista;
}

// Mueve el descanso de HOY a otro día de esta semana (solo se puede el mismo día)
function moverDescanso(destino) {
  if (!esDescanso(hoy()) || !diasParaMoverDescanso().includes(destino)) return false;
  datos.descansoCambios[hoy()] = false;
  datos.descansoCambios[destino] = true;
  const registro = registroDeHoy();
  registro.tareas[4] = false; // la 5.ª tarea cambia (estiramiento → punto débil)
  guardar();
  return true;
}

// Cambiar tus días de descanso en Ajustes cuenta desde mañana, y nunca más de 2 en una semana
function cambiarDiasDescanso(nuevos) {
  const fechaHoy = hoy();
  if (datos.descansoCambios[fechaHoy] === undefined) datos.descansoCambios[fechaHoy] = esDescanso(fechaHoy);
  datos.descanso = nuevos;
  const lunes = lunesDe(fechaHoy);
  let cuenta = 0;
  for (let i = 0; i < 7; i++) if (esDescanso(sumarDias(lunes, i))) cuenta++;
  for (let d = sumarDias(lunes, 6); cuenta > 2 && d > fechaHoy; d = sumarDias(d, -1)) {
    if (esDescanso(d)) { datos.descansoCambios[d] = false; cuenta--; }
  }
  guardar();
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
// opciones: repeticiones que se enseñan (por defecto 3, 5 y 8)
function combinaciones(maximo, repsMin, opciones) {
  const lista = [];
  for (const reps of opciones || [3, 5, 8]) {
    if (reps >= (repsMin || REPS_MINIMAS)) lista.push(kilosPara(maximo, reps).toLocaleString("es-ES") + " kg × " + reps);
  }
  return lista.join(" · ");
}

function textoNecesario(prueba, necesario, repsMin) {
  if (prueba.tipo === "peso") return combinaciones(necesario, repsMin);
  if (prueba.tipo === "menos") return Math.floor(necesario) + " " + prueba.unidad;
  return Math.ceil(necesario) + " " + prueba.unidad;
}

function textoObjetivo(prueba) {
  const meta = marcaNecesaria(prueba);
  if (meta === null) return "Has llegado a Maestro";
  let texto = "Siguiente → " + nombreRango(meta.objetivo) + ": ";
  if (prueba.tipo === "peso") {
    texto += combinaciones(meta.necesario, 3, [3, 5, 8, 10]);
  } else {
    texto += textoNecesario(prueba, meta.necesario);
  }
  return texto;
}

// =====================================================
// GUARDIANES (10.17): un combate por cada división del rango global
// Entre divisiones: 4 pruebas al azar (de 4 atributos distintos), ganas con 3.
// Cambio de rango (por ejemplo Oro I → Platino IV): 5 pruebas (una por atributo), ganas con 4.
// =====================================================
const ESCALON_MAXIMO = 28; // Maestro (7 rangos × 4 divisiones)
const ORDEN_COMBATE = ["movilidad", "potencia", "fuerza", "control", "resistencia"]; // de lo suave a lo más cansado

function jefeDeEscalon(escalon) {
  return Math.min(JEFES.length - 1, Math.floor(escalon / 4));
}

function esCombateDeRango(escalon) {
  return escalon % 4 === 3;
}

// Parte de la armadura del guardián que lleva cada rival: sube en cada división y el guardián lleva la máxima
const ARMADURA_COMBATE = [0.15, 0.25, 0.35, 0.6];

// A quién te enfrentas en ese escalón: 3 rivales de división y, al final, el guardián del rango
function rivalDeEscalon(escalon) {
  const indice = jefeDeEscalon(escalon);
  const jefe = JEFES[indice];
  const base = esCombateDeRango(escalon) ? jefe : RIVALES[indice][escalon % 4];
  const exp = esCombateDeRango(escalon) ? EXPEDIENTES[indice] : base;
  return { nombre: base.nombre, la: !!base.la, reto: base.reto, victoria: base.victoria, derrota: base.derrota,
    num: exp.num, perfil: exp.perfil, guardian: esCombateDeRango(escalon), indice: indice,
    armadura: Math.round(jefe.armadura * ARMADURA_COMBATE[escalon % 4]) };
}

// «al Teniente Sato» / «a la Teniente Laurent»; «el …» / «la …»
function alRival(rival) {
  return (rival.la ? "a la " : "al ") + rival.nombre;
}
function elRival(rival) {
  return (rival.la ? "la " : "el ") + rival.nombre;
}

function valorDeMarca(prueba, marca, peso) {
  let valor = marca;
  if (prueba.tipo === "peso") valor = maximoEstimado(marca.kg, marca.reps) / (marca.peso || peso);
  if (prueba.edad) valor = valor * factorEdad(datos.perfil.edad);
  return valor;
}

// La marca (en la escala de la tabla) que pide el guardián para subir del escalón al siguiente, con su armadura
function umbralGuardian(prueba, escalon) {
  const puntos = (escalon + 1) * 25 + rivalDeEscalon(escalon).armadura;
  const m = baremo(prueba);
  const r = Math.min(7, Math.floor(puntos / 100));
  const fin = r >= 7 ? m[7] + (m[7] - m[6]) : m[r + 1];
  return m[r] + (fin - m[r]) * (puntos - r * 100) / 100;
}

// Lo que tienes que hacer tú, en la unidad de la prueba (en las de peso, el máximo en kg)
function marcaGuardian(prueba, escalon) {
  let necesario = umbralGuardian(prueba, escalon);
  if (prueba.edad) necesario = necesario / factorEdad(datos.perfil.edad);
  if (prueba.tipo === "peso") necesario = necesario * datos.perfil.peso;
  return necesario;
}

function textoMarcaGuardian(prueba, escalon) {
  const necesario = marcaGuardian(prueba, escalon);
  if (prueba.tipo === "peso") return combinaciones(necesario, REPS_COMBATE, [3, 5, 8, 10]); // de 3 a 10 repeticiones, sin «máximo»
  return textoNecesario(prueba, necesario);
}

function superaGuardian(prueba, marca, escalon, peso) {
  if (marca === undefined || marca === null) return false;
  const valor = valorDeMarca(prueba, marca, peso);
  const umbral = umbralGuardian(prueba, escalon);
  return prueba.tipo === "menos" ? valor <= umbral + 1e-9 : valor >= umbral - 1e-9;
}

// Golpes que necesitas: todas menos una (4 → 3, 5 → 4)
function golpesNecesarios(cuantas) {
  return Math.max(1, cuantas - 1);
}

// Las pruebas del próximo combate. Se sortean una vez y se guardan (huir no cambia el sorteo).
function combateActual() {
  const escalon = datos.escalon;
  let desafio = datos.desafio;
  const valido = desafio && desafio.escalon === escalon &&
    desafio.pruebas.every(id => PRUEBAS.some(p => p.id === id));
  if (!valido) {
    let stats = ORDEN_COMBATE.filter(st => PRUEBAS.some(p => p.stat === st));
    if (!esCombateDeRango(escalon) && stats.length > 4) {
      const fuera = stats[Math.floor(Math.random() * stats.length)];
      stats = stats.filter(st => st !== fuera);
    }
    const pruebas = stats.map(function (st) {
      const opciones = PRUEBAS.filter(p => p.stat === st);
      return opciones[Math.floor(Math.random() * opciones.length)].id;
    });
    desafio = { escalon: escalon, pruebas: pruebas };
    datos.desafio = desafio;
    guardar();
  }
  return { escalon: escalon, jefe: jefeDeEscalon(escalon), rival: rivalDeEscalon(escalon), deRango: esCombateDeRango(escalon),
    pruebas: desafio.pruebas.map(id => PRUEBAS.find(p => p.id === id)) };
}

// ¿Puedes desafiar al guardián?
function puedeDesafiar() {
  if (!estaDespertado() || datos.escalon === undefined) return { si: false, motivo: "" };
  if (datos.escalon >= ESCALON_MAXIMO) return { si: false, motivo: "Has llegado a la cima: Maestro." };
  const llevas = datos.plCombate || 0;
  if (llevas < PL_PARA_COMBATE) {
    return { si: false, motivo: "Necesitas " + PL_PARA_COMBATE + " PL ganados desde tu último combate (llevas " + llevas + ")." };
  }
  return { si: true, motivo: "" };
}

// Compatibilidad (avisos): antes había un examen por atributo
function puedeExaminarse() {
  return puedeDesafiar();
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
  for (const prueba of PRUEBAS) {
    const meta = marcaNecesaria(prueba);
    if (meta === null) continue;
    const falta = meta.objetivo - puntosContinuos(prueba);
    if (mejor === null || falta < mejor.falta) mejor = { prueba: prueba, meta: meta, falta: falta };
  }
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

// Puntos de un atributo: sale de tus récords, sin límites (10.17)
function puntosStat(stat) {
  return puntosStatReales(stat, datos.marcas, datos.perfil.peso);
}

// Lo que dan tus récords de media (los 5 atributos)
function puntosRecords() {
  const nombresStats = Object.keys(STATS);
  return nombresStats.reduce((suma, stat) => suma + puntosStat(stat), 0) / nombresStats.length;
}

// Rango global: media de los 5 stats
// Tu RANGO GLOBAL: el escalón que has conquistado venciendo guardianes (cada escalón es una división: 25 puntos)
function puntosGlobal() {
  if (estaDespertado() && datos.escalon !== undefined) return datos.escalon * 25;
  return puntosRecords();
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

// Suma (o resta) PL. Desde la 10.38 cuentan desde el primer día, también sin rango (la reserva ❄️ solo queda de antes)
function sumarPL(cantidad, fecha) {
  datos.pl = Math.max(0, datos.pl + cantidad);
  if (cantidad > 0) {
    if (estaDespertado()) datos.plCombate = (datos.plCombate || 0) + cantidad; // para poder desafiar al guardián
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

// ----- Dificultad (10.39): Fácil / Medio / Difícil. No cambia los PL ni el rango: solo qué versión de cada ejercicio te toca -----
const DIFICULTADES = ["facil", "medio", "dificil"];

// La dificultad de hoy. Si la cambiaste con la misión ya empezada, la nueva cuenta desde mañana
function dificultad() {
  const nueva = datos.dificultadNueva;
  if (nueva && hoy() >= nueva.desde) {
    datos.dificultad = nueva.valor;
    delete datos.dificultadNueva;
  }
  return DIFICULTADES.includes(datos.dificultad) ? datos.dificultad : "medio";
}

// Rango global para la escalera: 3 = Oro, 6 = Diamante (sin rango todavía: 0)
function rangoEscalera() {
  return estaDespertado() ? Math.floor(Math.min(799, puntosGlobal()) / 100) : 0;
}

// Peldaño de la escalera: Fácil 0, Medio 1, Difícil 2, y uno más en Oro y otro en Diamante
function peldanoEjercicio() {
  const rango = rangoEscalera();
  return DIFICULTADES.indexOf(dificultad()) + (rango >= 3 ? 1 : 0) + (rango >= 6 ? 1 : 0);
}

// La versión que te toca de un ejercicio según el peldaño (y, en el peldaño normal, la de rodillas y la suave de +45)
function versionEjercicio(e) {
  let peldano = peldanoEjercicio();
  if (pocasFlexiones() && e.rodillas) peldano = Math.min(peldano, 1); // si aún no haces flexiones, nada más difícil
  const con = v => Object.assign({}, e, v);
  let r = e;
  if (peldano <= 0 && esMayor() && e.suave) r = con(e.suave); // +45: la suave es más amable que la fácil (p. ej. fondos → mesa)
  else if (peldano <= 0 && e.facil) r = con(e.facil);
  else if (peldano <= 1) {
    if (pocasFlexiones() && e.rodillas) r = con(e.rodillas);
    if (esMayor() && e.suave) r = con(e.suave);
  } else if (peldano === 2 && e.dificil) r = con(e.dificil);
  else if (peldano >= 3) r = e.experto ? con(e.experto) : e.dificil ? con(e.dificil) : e;
  // En Fácil (y desde los 55 años, en cualquier dificultad) nunca hay saltos
  const edad = datos.perfil ? datos.perfil.edad : 30;
  if ((dificultad() === "facil" || edad >= 55) && TECNICAS_CON_SALTO.includes(r.tec)) {
    const sinSalto = [e.suave, e.facil, e.dificil, e].find(v => v && v.tec && !TECNICAS_CON_SALTO.includes(v.tec));
    r = con(sinSalto || {});
  }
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
// 10.26: has entrenado y además has hecho las 5 tareas → PL extra
function hizoLasCinco(registro, fecha) {
  return esLigera(registro, fecha) && !esDescanso(fecha) && [0, 1, 2, 3, 4].every(i => registro.tareas[i]);
}
function tareasQueCuentan(registro, fecha) {
  if (esDescanso(fecha)) return [3, 4]; // día de descanso: solo la recuperación (movilidad y estiramiento)
  return esLigera(registro, fecha) ? [2, 3, 4] : [0, 1, 2, 3, 4];
}

// 10.31: más variedad. Desde este día:
// - piernas avanza 1 puesto extra cada semana: nunca cae el mismo ejercicio el mismo día de la semana
// - brazos avanza 1 puesto extra cada 6 semanas
// - cada lista sale en un orden nuevo (ORDEN_VARIADO)
// Comprobado: ningún ejercicio se repite dos días seguidos y la misión completa
// (brazos, piernas, core y movilidad) no se repite igual en más de un año y medio.
const DESDE_VARIEDAD = "2026-12-29";
const ORDEN_VARIADO = {
  empuje: [0, 3, 5, 1, 4, 2],
  pierna: [0, 4, 1, 5, 2, 6, 3],
  core: [0, 3, 1, 4, 2],
  movilidad: [0, 2, 1, 3]
};
function indiceVariado(lista, posicion) {
  const orden = ORDEN_VARIADO[lista];
  return orden[((posicion % orden.length) + orden.length) % orden.length];
}

// Las tareas de la misión de hoy (dobles si estás en Zona de Castigo). Siempre 5: la ligera usa las 3 últimas.
function misionDeHoy() {
  const base = baseMision();
  let multiplicador = (datos.castigo ? 2 : 1) * factorEdadMision();
  if (descargaActiva() && !datos.castigo) multiplicador *= DESCARGA_FACTOR;
  const numeroDia = diasEntre("2026-01-01", hoy()); // cambia cada día
  const version = versionEjercicio;
  const descansoHoy = esDescanso(hoy()); // en descanso, la 5.ª tarea es un estiramiento suave

  // Punto débil (si aún no tienes rango, va rotando)
  const nombresStats = Object.keys(STATS);
  const debil = descansoHoy ? "movilidad" : estaDespertado() ? puntoDebil() : nombresStats[numeroDia % nombresStats.length];

  const elegidos = (hoy() >= DESDE_VARIEDAD ? [
    EJERCICIOS.empuje[indiceVariado("empuje", numeroDia + Math.floor(numeroDia / 42))],
    EJERCICIOS.pierna[indiceVariado("pierna", numeroDia + 1 + Math.floor(numeroDia / 7))],
    EJERCICIOS.core[indiceVariado("core", numeroDia + 2)],
    EJERCICIOS.movilidad[indiceVariado("movilidad", numeroDia + 3)]
  ] : [
    EJERCICIOS.empuje[numeroDia % EJERCICIOS.empuje.length],
    EJERCICIOS.pierna[(numeroDia + 1) % EJERCICIOS.pierna.length],
    EJERCICIOS.core[(numeroDia + 2) % EJERCICIOS.core.length],
    EJERCICIOS.movilidad[(numeroDia + 3) % EJERCICIOS.movilidad.length]
  ]).map(version);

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
    let cantidad = ejercicio.base === 3
      ? base[3] * ejercicio.f * (datos.castigo && !descansoHoy ? 2 : 1)
      : base[ejercicio.base] * ejercicio.f * multiplicador * sexo;
    // 10.39: desde Oro, tope de repeticiones y de tiempo (se progresa con versiones más difíciles, no con más cantidad)
    if (rangoEscalera() >= 3) {
      const castigo = datos.castigo ? 2 : 1;
      const porLado = /por (pierna|lado)/.test(ejercicio.nombre);
      if (ejercicio.base <= 1) cantidad = Math.min(cantidad, (porLado ? TOPE_POR_LADO : TOPE_REPETICIONES) * castigo);
      if (ejercicio.base === 2) cantidad = Math.min(cantidad, TOPE_MINUTOS * castigo);
    }
    // Topes de seguridad (revisión de fisioterapia): hombro con los pies en alto y barquito con los brazos arriba
    if (TOPES_SEGURIDAD[ejercicio.tec] !== undefined) cantidad = Math.min(cantidad, TOPES_SEGURIDAD[ejercicio.tec]);
    let texto;
    if (ejercicio.base === 2) {
      texto = textoTiempo(cantidad) + " " + ejercicio.nombre;
    } else if (ejercicio.base === 3) {
      texto = Math.round(cantidad) + " min " + ejercicio.nombre;
    } else {
      texto = Math.max(1, Math.round(cantidad)) + " " + ejercicio.nombre;
    }
    if (i === 4 && !descansoHoy) {
      texto = "⭐ " + texto + " (punto débil: " + STATS[debil] + ")";
    }
    // Tareas de tiempo: los segundos, para su cronómetro
    const segundos = ejercicio.base === 2 ? Math.round(cantidad * 60 / 5) * 5 : ejercicio.base === 3 ? Math.round(cantidad) * 60 : 0;
    // «por lado» (plancha lateral): el cronómetro se hace 2 veces, una por lado
    tareas.push({ texto: texto, tec: ejercicio.tec, segundos: segundos, lados: /por lado/.test(ejercicio.nombre) ? 2 : 1 });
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
  if (esDescanso(fecha)) return [3, 4].some(i => registro.tareas[i]); // en descanso basta con una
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
  // Día de descanso: si haces algo (una tarea de recuperación o un entreno), el día cuenta entero
  if (esDescanso(fecha)) {
    return registro.entreno || [3, 4].some(i => registro.tareas[i]) ? "completa" : "nada";
  }
  // 10.20: entrenar ya cuenta el día (racha y PL del entreno). Las 3 tareas ligeras son un extra.
  if (registro.entreno) return "completa";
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
    if (casillas) total += esDescanso(hoy()) ? PL_DESCANSO : plConRacha(PL_MISION);
    if (hizoLasCinco(registro, hoy())) total += plConRacha(PL_EXTRA_ENTRENO);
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
// En un día de descanso suma racha, pero no te saca de la Zona de Castigo (eso solo lo hace la misión doble)
function completarMision(registro, enDescanso) {
  registro.completada = true;
  if (datos.moribunda && !enDescanso) {
    // Has superado la Zona de Castigo: la llama se reaviva
    datos.racha = datos.rachaGuardada;
    datos.reavivadas = (datos.reavivadas || 0) + 1;
    datos.moribunda = false;
    datos.rachaGuardada = 0;
    avisos.push("🔥 ¡LLAMA REAVIVADA! Has superado la Zona de Castigo y conservas tu racha.");
  }
  datos.racha++;
  if (!enDescanso) datos.castigo = false;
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
    if (!enPausa(dia)) {
      // Decaimiento: demasiados días sin entrenar
      if (diasEntre(datos.ultimoEntreno, dia) > DIAS_SIN_ENTRENO) {
        sumarPL(-PL_DECAIMIENTO, dia);
        diasDecaimiento++;
      }

      const registro = datos.dias[dia];
      const descanso = esDescanso(dia);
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
          completarMision(registro, descanso);
          registro.pagadoMision = true;
          if (casillas) {
            const ganados = descanso ? PL_DESCANSO : plConRacha(PL_MISION);
            sumarPL(ganados, dia);
            avisos.push((descanso ? "😴🔥 " + fechaBonita(dia) + ": descanso activo, +" : "✔ " + fechaBonita(dia) + ": misión completada, +") + ganados + " PL.");
            if (hizoLasCinco(registro, dia)) {
              const extra = plConRacha(PL_EXTRA_ENTRENO);
              sumarPL(extra, dia);
              avisos.push("💥 " + fechaBonita(dia) + ": entreno + las 5 tareas, +" + extra + " PL extra.");
            }
          } else if (descanso) {
            avisos.push("😴🔥 " + fechaBonita(dia) + ": descanso activo, +1 día de racha.");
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
      } else if (descanso || dia === datos.inicio) {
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
    // El día queda cerrado: ya no se puede cambiar si fue de descanso o no
    datos.dias[dia].eraDescanso = esDescanso(dia);
    datos.ultimoDiaRevisado = dia;
    dia = sumarDias(dia, 1);
  }

  for (const fecha of Object.keys(datos.descansoCambios)) {
    if (fecha < sumarDias(fechaHoy, -60)) delete datos.descansoCambios[fecha];
  }

  // «Hoy no puedo»: la pausa con fecha se quita sola
  if (datos.pausa && datos.pausaHasta && fechaHoy >= datos.pausaHasta) {
    quitarPausa();
    avisos.push("▶ Se acabó tu pausa. ¡Bienvenido de vuelta!");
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

// ¿Estaba ese día en pausa? (la de «Hoy no puedo» tiene fecha de fin)
function enPausa(dia) {
  return datos.pausa && (!datos.pausaHasta || dia < datos.pausaHasta);
}

// Pausa desde hoy: dias = 1 (solo hoy), 3, 7… o null (hasta que la quites)
function ponerPausa(dias, motivo) {
  datos.pausa = true;
  datos.pausaHasta = dias ? sumarDias(hoy(), dias) : null;
  datos.pausaMotivo = motivo || "";
  guardar();
}

function quitarPausa() {
  datos.pausa = false;
  datos.pausaHasta = null;
  datos.pausaMotivo = "";
  datos.ultimoEntreno = hoy();
}

// =====================================================
// PERDÓN: si ayer fallaste por estar enfermo, lesionado o de viaje
// =====================================================
const MAX_PERDONES = 3; // al mes

function perdonesQuedan() {
  return MAX_PERDONES - ((datos.perdones || {})[hoy().slice(0, 7)] || 0);
}

const MAX_OLVIDOS = 3; // «entrené pero no lo apunté», al mes

function olvidosQuedan() {
  return MAX_OLVIDOS - ((datos.olvidos || {})[hoy().slice(0, 7)] || 0);
}

// ¿Hay que preguntar hoy por el fallo de ayer?
function hayQuePreguntarPerdon() {
  const f = datos.ultimoFallo;
  return f !== undefined && f !== null && f.dia === sumarDias(hoy(), -1) && (perdonesQuedan() > 0 || olvidosQuedan() > 0);
}

// Vuelve a como estabas antes del fallo de ayer
function deshacerFallo(f) {
  datos.pl = f.pl;
  datos.reserva = f.reserva;
  datos.racha = f.racha;
  datos.moribunda = f.moribunda;
  datos.rachaGuardada = f.rachaGuardada;
  datos.castigo = f.castigo;
  datos.titulo = f.titulo;
  datos.penalizaciones[f.dia.slice(0, 7)] = f.penal;
  datos.ultimoFallo = null;
}

// Perdón (enfermo, lesionado o de viaje): ayer cuenta como pausa
function perdonarAyer() {
  const f = datos.ultimoFallo;
  if (!hayQuePreguntarPerdon() || perdonesQuedan() <= 0) return false;
  deshacerFallo(f);
  resultadoDia(f.dia, "pausa");
  if (datos.perdones === undefined) datos.perdones = {};
  const mes = hoy().slice(0, 7);
  datos.perdones[mes] = (datos.perdones[mes] || 0) + 1;
  guardar();
  return true;
}

// «Entrené pero no lo apunté»: ayer cuenta como día de entreno (racha y PL)
function entreneAyer() {
  const f = datos.ultimoFallo;
  if (!hayQuePreguntarPerdon() || olvidosQuedan() <= 0) return 0;
  deshacerFallo(f);
  const registro = datos.dias[f.dia];
  registro.entreno = true;
  const ganados = plConRacha(PL_ENTRENO);
  sumarPL(ganados, f.dia);
  registro.pagadoEntreno = true;
  datos.ultimoEntreno = f.dia;
  completarMision(registro, esDescanso(f.dia));
  registro.pagadoMision = true;
  resultadoDia(f.dia, "cumplido");
  if (datos.olvidos === undefined) datos.olvidos = {};
  const mes = hoy().slice(0, 7);
  datos.olvidos[mes] = (datos.olvidos[mes] || 0) + 1;
  guardar();
  return ganados;
}

// ¿Puedes descansar HOY? (no era tu descanso y aún no has marcado nada)
// Cambia hoy por tu próximo descanso de esta semana o, si te quedan, añade uno (máx. 2 por semana)
function opcionDescansoHoy() {
  const fechaHoy = hoy();
  if (datos.pausa || esDescanso(fechaHoy)) return null;
  const registro = registroDeHoy();
  if (registro.entreno || registro.tareas.some(Boolean)) return null;
  const lunes = lunesDe(fechaHoy);
  let cuenta = 0;
  let siguiente = null;
  for (let i = 0; i < 7; i++) {
    const d = sumarDias(lunes, i);
    if (!esDescanso(d)) continue;
    cuenta++;
    if (d > fechaHoy && siguiente === null) siguiente = d;
  }
  if (siguiente !== null) return { cambia: siguiente };
  if (cuenta < 2) return { cambia: null };
  return null;
}

function descansarHoy() {
  const opcion = opcionDescansoHoy();
  if (opcion === null) return false;
  datos.descansoCambios[hoy()] = true;
  if (opcion.cambia) datos.descansoCambios[opcion.cambia] = false;
  registroDeHoy().tareas = registroDeHoy().tareas.map(() => false);
  guardar();
  return true;
}

// Apunta cómo acabó un día (para el calendario de la racha)
function resultadoDia(dia, resultado) {
  if (datos.dias[dia] === undefined) datos.dias[dia] = { tareas: [], completada: false, entreno: false };
  datos.dias[dia].resultado = resultado;
}

// Una misión no cumplida: penalización, castigo y llama
function fallarMision(dia) {
  // Foto de cómo estabas antes, por si luego se perdona el día
  datos.ultimoFallo = { dia: dia, pl: datos.pl, reserva: datos.reserva, racha: datos.racha, moribunda: datos.moribunda,
    rachaGuardada: datos.rachaGuardada, castigo: datos.castigo, titulo: datos.titulo, penal: datos.penalizaciones[dia.slice(0, 7)] || 0 };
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
  if (datos.escalon === undefined) {
    // 10.17: el rango global se conquista división a división.
    // Quien ya tenía rango lo conserva (con los límites de antes); quien despierta ahora empieza donde dicen sus marcas.
    let suma = 0;
    for (const stat of Object.keys(STATS)) {
      const reales = puntosStatReales(stat, datos.marcas, datos.perfil.peso);
      const techo = despertandoAhora ? undefined : datos.techo[stat];
      suma += techo === undefined ? reales : Math.min(reales, techo * 100 + 75);
    }
    datos.escalon = Math.min(ESCALON_MAXIMO, Math.floor(suma / Object.keys(STATS).length / 25));
  }
  if (datos.plCombate === undefined) datos.plCombate = despertandoAhora ? 0 : plEsteMes();
  if (despertandoAhora) anunciar("despertar", "ha completado el Despertar: rango " + nombreRango(puntosGlobal()) + ".");
  if (datos.reserva > 0) {
    datos.pl += datos.reserva;
    avisos.push("❄️→🔥 ¡Prueba de nivel completada! Se activan " + datos.reserva + " PL de reserva.");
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

