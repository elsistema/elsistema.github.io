// =====================================================
// 4. PANTALLAS
// =====================================================
const PANTALLAS = ["pantallaPrologo", "pantallaRegistro", "pantallaEntreno", "pantallaPrueba", "pantallaHecha", "pantallaCombate",
  "pantallaHoy", "pantallaPruebas", "pantallaExpediente", "pantallaEscuadra", "pantallaCodice", "pantallaAjustes"];
const PESTANAS = ["pantallaHoy", "pantallaPruebas", "pantallaExpediente", "pantallaEscuadra", "pantallaCodice", "pantallaAjustes"];
let pestanaActual = "pantallaHoy";
let pantallaVisible = null;
let avisoReciente = ""; // mensaje de un récord o combate, para enseñarlo en su pestaña

function mostrar(idPantalla) {
  for (const id of PANTALLAS) {
    document.getElementById(id).classList.add("oculto");
  }
  document.getElementById(idPantalla).classList.remove("oculto");
  const cambiaDePantalla = idPantalla !== pantallaVisible;
  pantallaVisible = idPantalla;

  // La barra de pestañas solo se ve en las pestañas (no en pruebas ni combates)
  const esPestana = PESTANAS.includes(idPantalla);
  document.getElementById("barraPestanas").classList.toggle("oculto", !esPestana);
  if (esPestana) {
    pestanaActual = idPantalla;
    for (const boton of document.querySelectorAll("#barraPestanas button")) {
      // El Códice vive dentro de Ajustes
      boton.classList.toggle("activa", boton.dataset.pestana === (idPantalla === "pantallaCodice" ? "pantallaAjustes" : idPantalla));
    }
  }
  // Solo se sube arriba al cambiar de pantalla (no al marcar una tarea)
  if (cambiaDePantalla) window.scrollTo(0, 0);
}

// Cambiar de pestaña
document.getElementById("barraPestanas").addEventListener("click", function (evento) {
  const boton = evento.target.closest("button");
  if (boton === null) return;
  avisoReciente = "";
  pestanaActual = boton.dataset.pestana;
  mostrarEstado();
});

// Botones que llevan de una pantalla a otra (Ajustes ↔ Códice)
document.addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-ir]");
  if (boton === null) return;
  sonar("click");
  pestanaActual = boton.dataset.ir;
  mostrarEstado();
});

function fila(izquierda, derecha) {
  return '<div class="fila-stat"><span>' + izquierda + "</span><span>" + derecha + "</span></div>";
}

// ----- Prólogo (una sola pantalla: el emblema, el lema y a empezar) -----
const PROLOGO = [
  "⚠ NOTIFICACIÓN DEL MANDO\n\nNuevo candidato detectado.\nAquí no valen promesas: solo hechos."
];
let pantallaPrologo = 0;
let temporizadorPrologo = null;
let letrasEscritas = 0;

// Lo primero que ve alguien nuevo: el emblema dorado, el nombre y la escalera de los 8 rangos
function pintarHeroePrologo() {
  let escalera = "";
  for (let r = 0; r < 8; r++) escalera += '<span style="--i:' + r + '">' + galon(r, "galon-escala") + "</span>";
  document.getElementById("prologoHeroe").innerHTML =
    '<div class="heroe-emblema">' + galon(7, "galon-heroe") + "</div>" +
    '<p class="heroe-marca">VENCEX</p><p class="heroe-lema">Vence cada día</p>' +
    '<div class="heroe-escala">' + escalera + "</div>";
}

function empezarPrologo() {
  pantallaPrologo = 0;
  pintarHeroePrologo();
  mostrar("pantallaPrologo");
  escribirPrologo();
}

function escribirPrologo() {
  const texto = traducirLargo(PROLOGO[pantallaPrologo]);
  const caja = document.getElementById("prologoTexto");
  const ultima = pantallaPrologo === PROLOGO.length - 1;
  document.getElementById("botonPrologo").textContent = ultima ? "EMPEZAR" : "SIGUIENTE";
  document.getElementById("botonSaltarPrologo").classList.toggle("oculto", ultima);
  clearInterval(temporizadorPrologo);
  letrasEscritas = 0;
  caja.textContent = "";
  temporizadorPrologo = setInterval(function () {
    letrasEscritas++;
    caja.textContent = texto.slice(0, letrasEscritas);
    if (letrasEscritas % 2 === 0 && texto[letrasEscritas - 1] !== " " && texto[letrasEscritas - 1] !== "\n") sonar("tecla");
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
  const texto = traducirLargo(PROLOGO[pantallaPrologo]);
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
  datos.novedadesVistas = NOVEDADES; // quien llega nuevo no necesita el aviso de novedades
  datos.perfil = {
    nombre: document.getElementById("nombre").value.trim(),
    edad: Number(document.getElementById("edad").value),
    peso: Number(document.getElementById("peso").value),
    sexo: document.querySelector('input[name="sexo"]:checked').value,
    material: document.querySelector('input[name="material"]:checked').value
  };
  // En casa el peso no hace falta: se pone uno orientativo y no se enseña hasta que lo escribas
  if (!(datos.perfil.peso > 0)) {
    datos.perfil.peso = datos.perfil.sexo === "m" ? 62 : 75;
    datos.perfil.pesoAuto = true;
  }
  datos.dificultad = document.querySelector('input[name="dificultad"]:checked').value;
  completarDatos();
  guardar();
  // 10.38: sin pruebas al principio. Empiezas con la misión estándar y cada día toca una prueba
  pestanaActual = "pantallaHoy";
  avisos.push("Bienvenido, " + datos.perfil.nombre + ". Tu primera misión está lista. Cada día te pondré una prueba: al completar las " +
    PRUEBAS.length + " recibirás tu rango.");
  mostrarEstado();
});

// El peso solo se pide si vas a hacer las pruebas en el gimnasio (se usa para la barra)
document.getElementById("formRegistro").addEventListener("change", function () {
  const gimnasio = document.querySelector('input[name="material"]:checked');
  const campo = document.getElementById("peso");
  const pedir = gimnasio !== null && gimnasio.value === "gimnasio";
  campo.classList.toggle("oculto", !pedir);
  campo.required = pedir;
  if (gimnasio !== null && !pedir) campo.value = "";
});

// ----- Pantalla 2: Pruebas -----
// modo: "despertar", "record", "examen" o "reevaluacion"
let modo = "despertar";
let lista = [];     // posiciones (en PRUEBAS) de las pruebas de esta tanda
let paso = 0;       // en qué prueba de la lista estamos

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
    despertar: "PRUEBA DE NIVEL",
    record: "🏆 NUEVO RÉCORD",
    examen: "⚔ COMBATE: " + (combate ? combate.rival.nombre.toUpperCase() : ""),
    reevaluacion: "🔄 REEVALUACIÓN",
    corregir: "✏ CORREGIR MARCA"
  };
  document.getElementById("pruebaModo").textContent = titulos[modo];
  let contador = "Prueba " + (p + 1) + " de " + lista.length;
  if (modo === "despertar") contador = pruebasCompletadas() + " de " + PRUEBAS.length + " hechas · sin prisa";
  document.getElementById("avisoNivel").classList.add("oculto"); // el botón «Más tarde» de arriba ya lo dice
  if (modo === "examen") contador += " · Para golpear: " + textoMarcaGuardian(prueba, combate.escalon);
  if (modo === "record") contador = "Marca actual: " + textoMarca(prueba);
  if (modo === "corregir") contador = "Solo para errores al escribir. No da ni quita PL.";
  document.getElementById("pruebaContador").textContent = contador;
  document.getElementById("pruebaStat").textContent = STATS[prueba.stat];
  document.getElementById("pruebaNombre").innerHTML = prueba.nombre + botonTecnica(prueba.id);
  document.getElementById("pruebaInstrucciones").textContent = prueba.instrucciones;
  const figura = document.getElementById("pruebaFigura");
  figura.classList.toggle("oculto", !dibujarFigura(figura, prueba.id));
  document.getElementById("pruebaCalentamiento").innerHTML =
    modo === "corregir" ? "" : "<details><summary>🔥 Calienta antes (ver cómo)</summary>" + prueba.calentamiento + "</details>";

  const campos = document.getElementById("pruebaCampos");
  if (prueba.tipo === "peso") {
    // De 3 a 10 repeticiones, también en combate
    const minimo = modo === "examen" ? REPS_COMBATE : REPS_MINIMAS;
    campos.innerHTML =
      '<input id="campoKg" type="number" min="1" step="0.5" inputmode="decimal" placeholder="Kg de barra y discos" required>' +
      '<input id="campoReps" type="number" min="' + minimo + '" max="10" placeholder="Repeticiones (' + minimo + ' a 10)" required>' +
      '<p class="nota-prueba">⚖ Tu peso hoy (si ha cambiado):</p>' +
      '<input id="campoPesoCorporal" type="number" min="30" max="250" step="0.1" inputmode="decimal" placeholder="Tu peso corporal hoy (kg)" required>';
    document.getElementById("campoPesoCorporal").value = datos.perfil.peso;
    if (marca !== undefined) {
      document.getElementById("campoKg").value = marca.kg;
      document.getElementById("campoReps").value = marca.reps;
      if (modo === "corregir" && marca.peso) document.getElementById("campoPesoCorporal").value = marca.peso;
    }
  } else if (esCajon) {
    // El teclado del móvil no tiene signo menos: se elige con dos botones
    campos.innerHTML =
      '<p class="nota-prueba">¿Llegas a la punta de los pies? Elige y escribe los cm que te faltan o que pasas.</p>' +
      '<div class="signo">' +
      '<label><input type="radio" name="signo" value="-1" required> No llego</label>' +
      '<label><input type="radio" name="signo" value="1"> Llego</label>' +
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

  // Cronómetro (Cooper y plancha), salvo al corregir una marca
  if (modo !== "corregir" && (prueba.id === "cooper" || prueba.unidad === "s")) {
    campos.insertAdjacentHTML("afterbegin", '<div id="cronoPrueba" class="crono"></div>');
    cronoDePrueba(prueba);
  }

  // Qué botones se ven en cada modo
  const atras = document.getElementById("botonAtras");
  const saltar = document.getElementById("botonSaltar");
  const masTarde = document.getElementById("botonMasTarde");
  atras.disabled = (p === 0);
  atras.classList.toggle("oculto", modo === "record" || modo === "corregir");
  saltar.classList.toggle("oculto", modo !== "despertar");
  document.getElementById("botonMasTardeArriba").classList.toggle("oculto", modo !== "despertar");
  masTarde.classList.toggle("oculto", modo === "despertar"); // en las pruebas iniciales ya está arriba
  if (modo === "despertar") atras.classList.add("oculto");
  document.getElementById("botonSiguiente").textContent =
    { record: "GUARDAR RÉCORD", corregir: "GUARDAR CORRECCIÓN" }[modo] || "SIGUIENTE";
  masTarde.textContent = {
    despertar: "Dejarlo para otro día",
    record: "Cancelar",
    examen: "Huir del combate (no cuenta como derrota)",
    reevaluacion: "Seguir más tarde",
    corregir: "Cancelar"
  }[modo];

  mostrar("pantallaPrueba");
}

// Peso corporal escrito en la prueba: si ha cambiado, se actualiza el perfil
function leerPesoCorporal() {
  const peso = Number(document.getElementById("campoPesoCorporal").value);
  if (modo !== "corregir" && peso !== datos.perfil.peso) {
    datos.perfil.peso = peso;
    avisos.push("⚖ Peso actualizado: " + peso + " kg.");
  }
  return peso;
}

// Lee lo que has escrito en la pantalla de la prueba
function leerCampos(prueba) {
  if (prueba.tipo === "peso") {
    return {
      kg: Number(document.getElementById("campoKg").value),
      reps: Number(document.getElementById("campoReps").value),
      peso: leerPesoCorporal()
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
    datos.historial[prueba.id] = [{ fecha: hoy(), hora: Date.now(), marca: marca, origen: "despertar" }];
    datos.premio[prueba.id] = valorComparable(prueba, marca);
    guardar();
    resultado.textContent = "";
    pantallaHecha(prueba);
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
    const necesarios = golpesNecesarios(combate.pruebas.length);
    const acertados = combate.pruebas.filter(p => superaGuardian(p, marcasExamen[p.id], combate.escalon, datos.perfil.peso)).length;
    const supera = superaGuardian(prueba, marca, combate.escalon, datos.perfil.peso);
    resultado.textContent = "⚔ " + prueba.nombre + (supera ? ": ¡golpe!" : ": bloqueado");
    animarGolpe(prueba, supera, acertados, necesarios, function () { abrirPaso(paso + 1); });
    return;
  }

  if (modo === "reevaluacion") {
    const statAntes = puntosStat(prueba.stat);
    apuntarMarca(prueba, marca, "reevaluacion");
    comprobarSubida(prueba.stat, statAntes);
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
  const statAntes = puntosStat(prueba.stat);
  apuntarMarca(prueba, marca, "record");
  anunciar("record", "ha batido su récord en " + prueba.nombre + ": " + textoMarca(prueba) + ".");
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
  avisos.push(mensaje);
  avisoReciente = mensaje;
  apuntarEvolucion();
  guardar();
  mostrarEstado();
  sonar("record");
  comprobarSubida(prueba.stat, statAntes);
}

// Solo se puede corregir una marca durante las 24 horas siguientes a apuntarla
function sePuedeCorregir(prueba) {
  const historial = datos.historial[prueba.id] || [];
  const ultima = historial[historial.length - 1];
  return ultima !== undefined && ultima.hora !== undefined &&
    Date.now() - ultima.hora < HORAS_CORREGIR * 3600000;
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
    // Si todavía no has combatido nunca, tu rango de partida se recalcula con la marca corregida
    const nadaMasQueDespertar = PRUEBAS.every(p => (datos.historial[p.id] || []).length <= 1);
    if (soloDespertar && nadaMasQueDespertar && !datos.victorias && datos.escalon !== undefined) {
      datos.escalon = Math.min(ESCALON_MAXIMO, Math.floor(puntosRecords() / 25));
    }
  }

  const mensaje = "✏ Marca corregida. " + prueba.nombre + ": " + textoMarca(prueba) + " · " + nombreRango(puntosPrueba(prueba)) + ".";
  avisos.push(mensaje);
  avisoReciente = mensaje;
  apuntarEvolucion();
  guardar();
  mostrarEstado();
}

// La siguiente prueba de nivel pendiente (da la vuelta al llegar al final)
function siguientePendiente(desde) {
  let siguiente = primeraPendiente(desde);
  if (siguiente === -1) siguiente = primeraPendiente(0);
  return siguiente;
}

// SALTAR (solo en la prueba de nivel): pasa a otra pendiente
document.getElementById("botonSaltar").addEventListener("click", function () {
  const prueba = PRUEBAS[lista[paso]];
  const siguiente = siguientePendiente(lista[paso] + 1);
  if (siguiente === lista[paso]) {
    document.getElementById("ultimoResultado").textContent = "Es la última que te queda. Si hoy no puedes, déjala para otro día.";
    return;
  }
  document.getElementById("ultimoResultado").textContent = "⏭ " + prueba.nombre + ": la dejas para otro día";
  abrirPaso(siguiente === -1 ? -1 : lista.indexOf(siguiente));
});

// Puntitos de la prueba de nivel (● hecha · ○ pendiente)
function puntosNivel() {
  return PRUEBAS.map(p => '<i class="' + (datos.marcas[p.id] !== undefined ? "lleno" : "") + '"></i>').join("");
}

// Tras cada prueba de nivel: ¿otra o lo dejas por hoy?
function pantallaHecha(prueba) {
  const hechas = pruebasCompletadas();
  const quedan = PRUEBAS.length - hechas;
  document.getElementById("hechaTitulo").textContent = prueba.nombre + ": anotada";
  document.getElementById("hechaPuntos").innerHTML = puntosNivel();
  if (quedan === 0) {
    document.getElementById("hechaTexto").textContent = "¡Las tienes todas! Ya puedes ver tu rango.";
    document.getElementById("botonOtraPrueba").textContent = "VER MI RANGO";
    document.getElementById("botonOtraPrueba").className = "";
    document.getElementById("botonBastaHoy").classList.add("oculto");
  } else {
    document.getElementById("hechaTexto").textContent = "Prueba del día hecha: llevas " + hechas + " de " + PRUEBAS.length +
      ". Mañana te espera la siguiente: " + PRUEBAS[siguientePendiente(0)].nombre + ".";
    document.getElementById("botonOtraPrueba").textContent = "Hacer otra ahora";
    document.getElementById("botonOtraPrueba").className = "secundario";
    document.getElementById("botonBastaHoy").textContent = "VOLVER A HOY";
    document.getElementById("botonBastaHoy").className = "";
    // «Volver a Hoy» va primero
    document.getElementById("botonBastaHoy").after(document.getElementById("botonOtraPrueba"));
  }
  sonar("mision");
  mostrar("pantallaHecha");
}

document.getElementById("botonOtraPrueba").addEventListener("click", function () {
  const siguiente = siguientePendiente(0);
  if (siguiente === -1) {
    terminarPruebas();
    return;
  }
  empezarPruebas("despertar", PRUEBAS.map((p, i) => i), siguiente);
});

document.getElementById("botonBastaHoy").addEventListener("click", function () {
  pestanaActual = "pantallaHoy";
  mostrarEstado();
});

// Tarjeta de Hoy mientras faltan pruebas de nivel
function mostrarTarjetaNivel() {
  const caja = document.getElementById("tarjetaNivel");
  const hechas = pruebasCompletadas();
  if (estaDespertado() || hechas >= PRUEBAS.length) {
    caja.innerHTML = "";
    return;
  }
  const siguiente = PRUEBAS[siguientePendiente(0)];
  const hechaHoy = PRUEBAS.some(p => (datos.historial[p.id] || []).some(h => h.origen === "despertar" && h.fecha === hoy()));
  const puntos = '<div class="puntos-nivel">' + puntosNivel() + "</div>";
  const cuenta = hechas + " de " + PRUEBAS.length + " · al completarlas recibes tu rango";
  if (hechaHoy || esDescanso(hoy())) {
    caja.innerHTML = '<div class="tarjeta-nivel hecha"><p class="pc-titulo">' + (hechaHoy ? "✔ Prueba del día hecha" : "😴 Hoy no hay prueba: descansas") + "</p>" + puntos +
      '<p class="texto-suave">Mañana: <b>' + siguiente.nombre + "</b>. " + cuenta + ".</p>" +
      '<button type="button" id="botonUnaPrueba" class="enlace">' + (hechaHoy ? "Hacer otra ahora" : "Hacerla igualmente") + "</button></div>";
    return;
  }
  caja.innerHTML = '<div class="tarjeta-nivel"><p class="pc-titulo">⭐ Prueba del día</p>' + puntos +
    '<p class="prueba-dia-nombre">' + siguiente.nombre + "</p>" +
    '<p class="texto-suave">' + cuenta + ".</p>" +
    '<button type="button" id="botonUnaPrueba">HACER LA PRUEBA</button></div>';
}

document.getElementById("tarjetaNivel").addEventListener("click", function (evento) {
  if (evento.target.id !== "botonUnaPrueba") return;
  empezarPruebas("despertar", PRUEBAS.map((p, i) => i), siguientePendiente(0));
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
document.getElementById("botonMasTardeArriba").addEventListener("click", function () {
  document.getElementById("botonMasTarde").click();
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

// ----- Pantalla 3: Combate contra el guardián de tu división (10.17) -----
let combate = null; // { escalon, jefe, deRango, pruebas }

function textoEscalon(escalon) {
  return nombreRango(escalon * 25);
}

function abrirCombate() {
  const permiso = puedeDesafiar();
  if (datos.escalon === undefined || datos.escalon >= ESCALON_MAXIMO) return;
  combate = combateActual();
  const jefe = combate.rival;
  const golpes = golpesNecesarios(combate.pruebas.length);

  let html = '<p class="modo">' + (combate.deRango ? "⚔ COMBATE DE RANGO" : "⚔ COMBATE DE DIVISIÓN") + "</p>";
  html += expedienteJefe(combate.escalon);
  html += '<p class="prueba" style="margin-top:12px">🎲 Tus pruebas de hoy</p>';
  for (const prueba of combate.pruebas) {
    html += fila(STATS[prueba.stat].split(" ")[0] + " " + prueba.nombre, textoMarcaGuardian(prueba, combate.escalon));
  }
  html += '<p class="texto-suave">Supera <b>' + golpes + " de las " + combate.pruebas.length + "</b> y " + elRival(jefe) + " cae: subes a <b>" +
    textoEscalon(combate.escalon + 1) + "</b> (+" + (combate.deRango ? PL_VICTORIA : PL_VICTORIA_DIVISION) + " PL)." +
    " En las de peso vale cualquier opción (de 3 a 10 repeticiones). El combate cuenta como tu entreno de hoy.</p>";
  if (!permiso.si) {
    html += '<p class="castigo">🔒 ' + permiso.motivo + "</p>";
  } else {
    html += '<p class="aviso-salud">🔥 Antes de luchar: calienta 10-15 min y haz series de aproximación (series cortas y cada vez más pesadas). ' +
      "Si tienes dolor, estás enfermo o has dormido mal, huye: no cuenta como derrota y las pruebas sorteadas te esperan.</p>";
  }
  document.getElementById("combateContenido").innerHTML = html;
  document.getElementById("botonEmpezarCombate").classList.toggle("oculto", !permiso.si);
  document.getElementById("botonVolverCombate").textContent = "VOLVER";
  mostrar("pantallaCombate");
}

// Tarjeta «Próximo combate» (Hoy y Stats)
function htmlProximoCombate() {
  if (!estaDespertado() || datos.escalon === undefined) return "";
  if (datos.escalon >= ESCALON_MAXIMO) return '<p class="pieza-falta">👑 Has vencido a todos los guardianes. Eres Maestro.</p>';
  const jefe = rivalDeEscalon(datos.escalon);
  const permiso = puedeDesafiar();
  const llevas = Math.min(PL_PARA_COMBATE, datos.plCombate || 0);
  let html = '<div class="proximo-combate' + (permiso.si ? " listo" : "") + '">' +
    '<p class="pc-titulo">⚔ ' + (jefe.guardian ? "Combate final contra el guardián" : "Próximo rival") + ": <b>" + jefe.nombre + "</b></p>" +
    '<p class="texto-suave">' + textoEscalon(datos.escalon) + " → " + textoEscalon(datos.escalon + 1) + "</p>";
  if (permiso.si) {
    html += '<button type="button" data-desafio="1">⚔ DESAFIAR AL GUARDIÁN</button>';
  } else {
    html += '<div class="barra"><div style="width: ' + Math.round(llevas / PL_PARA_COMBATE * 100) + '%"></div></div>' +
      '<p class="texto-suave">' + llevas + " / " + PL_PARA_COMBATE + ' PL para poder desafiarle · <button type="button" class="enlace" data-desafio="1">ver combate</button></p>';
  }
  return html + "</div>";
}

document.addEventListener("click", function (evento) {
  if (evento.target.closest && evento.target.closest("[data-desafio]")) abrirCombate();
});

document.getElementById("botonEmpezarCombate").addEventListener("click", function () {
  marcasExamen = {};
  const posiciones = combate.pruebas.map(p => PRUEBAS.indexOf(p));
  empezarPruebas("examen", posiciones, posiciones[0]);
});

document.getElementById("botonVolverCombate").addEventListener("click", function () {
  mostrarEstado();
});

// ----- Animación de cada golpe en el combate (1,6 s; se salta tocando la pantalla) -----
const GRIETAS = [
  "M50 50 L40 33 L43 20 M50 50 L64 38 L70 26",
  "M50 50 L31 57 L19 53 M50 50 L45 72 L51 85",
  "M50 50 L72 61 L84 77 M50 50 L60 24",
  "M50 50 L26 40 L14 30 M50 50 L66 78 L62 90"
];
let finGolpe = null;

function animarGolpe(prueba, supera, acertados, necesarios, alAcabar) {
  const caja = document.getElementById("golpe");
  const antes = Math.max(0, 1 - (supera ? acertados - 1 : acertados) / necesarios) * 100;
  const despues = Math.max(0, 1 - acertados / necesarios) * 100;
  document.getElementById("golpePrueba").textContent = "⚔ " + prueba.nombre.toUpperCase();
  document.getElementById("golpeEmblema").innerHTML = simboloJefe(combate.jefe);
  document.getElementById("golpeImpacto").textContent = supera ? "💥" : "🛡";
  document.getElementById("golpeTexto").textContent = !supera ? "¡BLOQUEADO!" : despues === 0 && antes > 0 ? "¡GOLPE FINAL!" : "¡GOLPE!";
  // Grietas: las de golpes anteriores ya están; la nueva se dibuja ahora
  let grietas = "";
  const total = Math.min(acertados, GRIETAS.length);
  for (let i = 0; i < total; i++) {
    grietas += '<path class="' + (supera && i === total - 1 ? "nueva" : "vieja") + '" d="' + GRIETAS[i] + '"/>';
  }
  document.getElementById("golpeGrietas").innerHTML = grietas;
  // Vida: empieza como estaba y baja el trozo del golpe
  const vida = document.getElementById("golpeVida");
  const trozo = document.getElementById("golpeTrozo");
  vida.style.transition = "none";
  vida.style.width = antes + "%";
  trozo.style.left = despues + "%";
  trozo.style.width = (antes - despues) + "%";
  document.getElementById("golpeDano").textContent = supera && antes > despues ? "−" + Math.round(antes - despues) + " %" : "";
  document.getElementById("golpeCuenta").textContent = "Golpes: " + acertados + " de " + necesarios + " necesarios";
  caja.className = "";
  void caja.offsetWidth; // reinicia las animaciones
  caja.className = supera ? "golpe-si" : "golpe-no";
  const tiempos = [];
  tiempos.push(setTimeout(function () {
    sonar(supera ? "golpe" : "bloqueo");
    vibrar(supera ? [60, 40, 140] : [30]);
    if (supera) {
      vida.style.transition = "";
      vida.style.width = despues + "%";
    }
  }, 260));
  const terminar = function () {
    if (finGolpe === null) return;
    tiempos.forEach(clearTimeout);
    finGolpe = null;
    caja.className = "oculto";
    alAcabar();
  };
  finGolpe = terminar;
  tiempos.push(setTimeout(terminar, 1600));
}

document.getElementById("golpe").addEventListener("click", function () {
  if (finGolpe !== null) finGolpe();
});

// Al terminar las pruebas del combate
function resolverCombate() {
  const jefe = combate.rival;
  const escalon = combate.escalon;

  // Las marcas del combate van a tu historial; si alguna es mejor que tu récord, pasa a ser tu marca
  for (const prueba of combate.pruebas) {
    const marca = marcasExamen[prueba.id];
    if (marca === undefined) continue;
    const vieja = datos.marcas[prueba.id];
    if (vieja === undefined || esMejor(prueba, valorComparable(prueba, marca), valorComparable(prueba, vieja))) {
      apuntarMarca(prueba, marca, "examen");
    } else {
      if (datos.historial[prueba.id] === undefined) datos.historial[prueba.id] = [];
      datos.historial[prueba.id].push({ fecha: hoy(), hora: Date.now(), marca: marca, origen: "examen" });
    }
  }
  const golpes = golpesNecesarios(combate.pruebas.length);
  let acertados = 0;
  let filas = "";
  for (const prueba of combate.pruebas) {
    const marca = marcasExamen[prueba.id];
    const supera = superaGuardian(prueba, marca, escalon, datos.perfil.peso);
    if (supera) acertados++;
    filas += fila((supera ? "✔ " : "✘ ") + prueba.nombre,
      (marca === undefined ? "—" : prueba.tipo === "peso" ? marca.kg.toLocaleString("es-ES") + " kg × " + marca.reps : textoDe(prueba, marca)) +
      '<br><span class="falta">pedía ' + textoMarcaGuardian(prueba, escalon) + "</span>");
  }
  const porcentaje = Math.max(0, Math.round((1 - acertados / golpes) * 100));

  // El combate cuenta como el entreno de hoy, y los PL para el próximo empiezan de cero
  registroDeHoy().entreno = true;
  datos.plCombate = 0;
  datos.desafio = null;

  let html = '<p class="modo">' + (combate.deRango ? "⚔ COMBATE DE RANGO" : "⚔ COMBATE DE DIVISIÓN") + "</p>";
  html += '<p class="jefe">' + jefe.nombre + "</p>";
  html += fila("Golpes", acertados + " de " + golpes + " necesarios");
  html += filas;

  if (acertados >= golpes) {
    const premio = combate.deRango ? PL_VICTORIA : PL_VICTORIA_DIVISION;
    datos.escalon = escalon + 1;
    datos.victorias = (datos.victorias || 0) + 1;
    if (datos.escalon >= ESCALON_MAXIMO) datos.leyenda = true;
    sumarPL(premio);
    datos.plCombate = 0; // la recompensa no cuenta para el siguiente combate
    anunciar("victoria", "ha vencido " + alRival(jefe) + " y sube a " + textoEscalon(datos.escalon) + ".");
    html += '<div class="barra vida"><div style="width: 0%"></div></div>';
    html += '<p class="victoria">🏆 ¡VICTORIA!</p>';
    html += '<p class="frase-jefe">' + jefe.victoria + "</p>";
    html += '<p class="texto-suave">' + elRival(jefe).replace(/^./, c => c.toUpperCase()) + " ha caído. Subes a " + textoEscalon(datos.escalon).toUpperCase() + ". +" + premio + " PL.</p>";
    avisos.push("⚔ ¡VICTORIA! Has vencido " + alRival(jefe) + ". Rango: " + textoEscalon(datos.escalon) + ".");
    if (combate.deRango) {
      pantallaAscenso(jefe, combate.jefe, null);
    } else {
      sonar("sello");
      vibrar([120, 80, 300]);
    }
  } else {
    html += '<div class="barra vida"><div style="width: ' + porcentaje + '%"></div></div>';
    html += '<p class="derrota">💀 DERROTA</p>';
    html += '<p class="frase-jefe">' + jefe.derrota + "</p>";
    html += '<p class="texto-suave">' + alRival(jefe).replace(/^a/, "A") + " le queda un " + porcentaje + " % de vida. Junta otros " + PL_PARA_COMBATE +
      " PL y vuelve a desafiarle (con pruebas nuevas). El combate cuenta como tu entreno de hoy.</p>";
    sonar("derrota");
    vibrar([300]);
    avisos.push("💀 Derrota contra " + elRival(jefe) + ". Junta " + PL_PARA_COMBATE + " PL y vuelve a intentarlo.");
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

  // Avisos del Mando (los 5 últimos)
  let htmlAvisos = "";
  for (const aviso of avisos.slice(-5)) {
    htmlAvisos += "<p>" + esc(aviso) + "</p>";
  }
  document.getElementById("estadoAvisos").innerHTML = htmlAvisos;

  document.getElementById("estadoNombre").textContent = tratamiento() + " " + perfil.nombre;
  document.getElementById("estadoTitulo").textContent = datos.titulo ? "☠ " + datos.titulo : (tituloVisible() ? "«" + tituloVisible() + "»" : "");
  document.getElementById("estadoDatos").textContent = perfil.edad + " años" + (perfil.pesoAuto ? "" : " · " + perfil.peso + " kg");

  // Aviso de reevaluación
  const caja = document.getElementById("estadoReevaluacion");
  if (datos.reevaluacion !== null) {
    caja.innerHTML = '<button type="button" id="botonReevaluar">🔄 CONTINUAR REEVALUACIÓN (' +
      datos.reevaluacion.hechas.length + "/" + PRUEBAS.length + ")</button>";
  } else if (tocaReevaluacion()) {
    caja.innerHTML = '<p class="castigo">📢 El Mando solicita una reevaluación</p>' +
      '<button type="button" id="botonReevaluar">🔄 EMPEZAR REEVALUACIÓN (+' + PL_REEVALUACION + " PL)</button>";
  } else {
    caja.innerHTML = "";
  }

  comprobarLogros();
  comprobarTratamiento();
  mostrarCabecera();
  mostrarTarjetaNivel();
  pintarPistaDificultad();
  mostrarMision();

  document.getElementById("estadoPruebas").innerHTML = htmlListaPruebas(despertado);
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
  mostrarAjustes();
  mostrarEntrenoHoy();
  mostrarHistorialEntrenos();
  mostrarCalendario();
  mostrarLogros();
  mostrarTarjeta();
  mostrar(pestanaActual);
  if (pestanaActual === "pantallaEscuadra") mostrarEscuadra();
}

// La llama en porcentaje, sin decimales: ×1,35 → «+35 % PL»
function textoExtraLlama(x) {
  const extra = Math.round((x - 1) * 100);
  return extra > 0 ? "+" + extra + " % PL" : "PL normales";
}

function mostrarMision() {
  const caja = document.getElementById("estadoMision");
  const botonEntreno = document.getElementById("botonEntreno");

  if (datos.pausa) {
    const motivo = { enfermedad: "🤒 Enfermo", lesion: "🩹 Lesionado", viaje: "✈ De viaje" }[datos.pausaMotivo] || "⏸ En pausa";
    const hasta = datos.pausaHasta ? " hasta el " + fechaBonita(sumarDias(datos.pausaHasta, -1)) + " incluido" : "";
    caja.innerHTML = '<p class="texto-suave">' + motivo + hasta + ". Sin misiones ni castigos; tu racha te espera. Recupérate.</p>" +
      '<button type="button" id="botonVolverPausa" class="secundario">YA PUEDO VOLVER</button>';
    botonEntreno.classList.add("oculto");
    plegarMision(false, false, false, 0, 0);
    document.getElementById("resumenMision").textContent = "⏸ en pausa";
    return;
  }
  botonEntreno.classList.remove("oculto");

  const registro = registroDeHoy();
  const tareas = misionDeHoy();
  // Se guardan las tareas del día, para poder verlas luego en el calendario
  const textos = tareas.map(t => t.texto);
  if (JSON.stringify(registro.textos) !== JSON.stringify(textos)) { registro.textos = textos; guardar(); }
  let html = "";


  const descansoHoy = esDescanso(hoy());
  if (datos.castigo) {
    html += descansoHoy
      ? '<p class="castigo">🔴 ZONA DE CASTIGO: sigue activa. Hoy descansas; para salir, completa la misión doble en tu próximo día normal.</p>'
      : '<p class="castigo">🔴 ZONA DE CASTIGO: misión doble</p>';
  }
  caja.classList.toggle("mision-descanso", descansoHoy);
  if (descansoHoy) {

  }
  const ligera = !descansoHoy && esLigera(registro, hoy());
  if (ligera) {
    html += '<p class="aviso-mision">💪 Has entrenado: el día ya cuenta 🔥. Tareas extra: 3 → +' + plConRacha(PL_MISION) +
      " PL · las 5 → +" + (plConRacha(PL_MISION) + plConRacha(PL_EXTRA_ENTRENO)) + " PL.</p>";
  }
  if (descargaActiva() && !datos.castigo) {
    html += '<p class="aviso-mision">🌙 SEMANA DE DESCARGA · día ' + diaDescarga() + " de " + DESCARGA_DIAS + ": 40 % menos de volumen.</p>";
  }

  // Pendientes a la vista; las hechas pasan a su propio apartado plegable
  const cuentan = tareasQueCuentan(registro, hoy());
  // Con entreno: las 3 de siempre y, además, las 2 de fuerza como extra (10.26)
  const visibles = ligera ? cuentan.concat([0, 1]) : cuentan;
  const htmlTarea = i => '<div class="tarea"><label><input type="checkbox" data-tarea="' + i + '"' + (registro.tareas[i] ? " checked" : "") + "> " +
    tareas[i].texto + "</label>" +
    (tareas[i].segundos > 0 && !registro.tareas[i] ? '<button type="button" class="boton-crono" data-crono="' + i + '" aria-label="Cronómetro">⏱</button>' : "") +
    botonTecnica(tareas[i].tec) + "</div>";
  const marcadas = visibles.filter(i => registro.tareas[i]);
  for (const i of visibles) if (!registro.tareas[i]) html += htmlTarea(i);
  if (marcadas.length > 0) {
    html += '<details class="tareas-hechas"' + (hechasAbiertas ? " open" : "") + "><summary>✔ Hechas (" + marcadas.length + ")</summary>" +
      marcadas.map(htmlTarea).join("") + "</details>";
  }

  // Cómo va la misión de hoy
  const nivel = nivelMision(registro);
  const hechas = cuentan.filter(i => registro.tareas[i]).length;
  const total = cuentan.length;
  const todas = casillasCompletas(registro, hoy());
  if (nivel === "completa" && descansoHoy) {
    html += '<p class="hecho descanso-hecho">✔ Descanso activo: hoy cuenta 🔥</p>';
  } else if (nivel === "completa" && ligera && hizoLasCinco(registro, hoy())) {
    html += '<p class="hecho">💥 Entreno + las 5 tareas: día completo</p>';
  } else if (nivel === "completa" && ligera && todas) {
    html += '<p class="hecho">✔ 3 extra hechas. Haz las 2 que quedan y +' + plConRacha(PL_EXTRA_ENTRENO) + " PL más.</p>";
  } else if (nivel === "completa" && ligera && !todas) {
    html += '<p class="hecho">✔ Día cumplido con tu entreno</p>';
  } else if (nivel === "completa") {
    html += '<p class="hecho">✔ Misión de hoy cumplida</p>';
  } else if (nivel === "suficiente") {
    html += '<p class="hecho parcial">🔸 ' + hechas + " de " + total + (datos.castigo
      ? ": te libras del castigo extra, pero para salir de la Zona de Castigo tienes que hacerlas todas.</p>"
      : ": +" + PL_SUFICIENTE + " PL y +1 día 🔥. Todas: PL enteros.</p>");
  } else if (nivel === "parcial") {
    html += '<p class="hecho parcial">🟠 ' + hechas + " de " + total +
      ": sin castigo, pero aún no suma. Con " + (ligera ? 2 : 3) + ", +1 día 🔥.</p>";
  }
  if (descansoHoy && nivel !== "completa") html += '<p class="nota-descanso">😴 Hoy descansas: las tareas son opcionales. Haz una (o entrena) y suma 🔥 +1 día.</p>';
  if (descansoHoy) {
    // Mover el descanso: solo hoy, y a un día que quede de esta semana
    const destinos = diasParaMoverDescanso();
    if (destinos.length > 0) {
      html += '<details class="mover-descanso"><summary>¿Mover el descanso a otro día?</summary>' +
        '<div class="fila-mover"><select id="destinoDescanso">' +
        destinos.map(d => '<option value="' + d + '">' + fechaBonita(d) + "</option>").join("") +
        '</select><button type="button" id="botonMoverDescanso" class="secundario">MOVER</button></div></details>';
    } else {
      html += "";
    }
  }
  const pendientes = plPendientes();
  if (pendientes > 0) {
    html += '<p class="texto-suave">⏳ +' + pendientes + " PL a las 00:00.</p>";
  }
  const opcionDescanso = opcionDescansoHoy();
  if (opcionDescanso !== null) {
    html += '<button type="button" id="botonDescansarHoy" class="enlace">😴 ¿Hoy descansas?' +
      (opcionDescanso.cambia ? " (cambia tu descanso del " + NOMBRES_DIAS_LARGOS[leerFecha(opcionDescanso.cambia).getDay()].toLowerCase() + ")" : "") + "</button>";
  }
  html += '<button type="button" id="botonHoyNoPuedo" class="enlace">🤒 Hoy no puedo (enfermo, lesión o viaje)</button>';
  caja.innerHTML = html;
  recolocarCronoTarea(registro);
  actualizarReloj();
  // La misión entera solo se pliega cuando ya no queda ninguna tarea
  plegarMision(visibles.every(i => registro.tareas[i]), nivel === "completa", descansoHoy,
    visibles.filter(i => registro.tareas[i]).length, visibles.length);

  if (registro.entreno) {
    botonEntreno.textContent = "✔ ENTRENO MARCADO (pulsa para quitarlo)";
    botonEntreno.classList.add("activo");
  } else {
    botonEntreno.textContent = "HE ENTRENADO HOY (+" + plConRacha(PL_ENTRENO) + " PL a las 00:00)";
    botonEntreno.classList.remove("activo");
  }
}

// La misión está abierta mientras queda algo por hacer y se pliega sola al cumplirla.
// Si la abres o la cierras tú, se respeta hasta que cambie su estado.
let misionCumplidaAntes = null;
let hechasAbiertas = false; // el apartado «✔ Hechas» de la misión
function plegarMision(plegar, cumplida, descanso, hechas, total) {
  const plegable = document.getElementById("plegableMision");
  if (misionCumplidaAntes !== plegar) {
    plegable.open = !plegar;
    misionCumplidaAntes = plegar;
  }
  document.getElementById("resumenMision").textContent = cumplida ? (descanso ? "😴 ✔" : "✔ cumplida")
    : total > 0 ? (descanso ? "😴 " : "") + hechas + " / " + total : "";
}

// La llama de la racha (dibujada con SVG)
function dibujarLlama(llama, apagada) {
  const c1 = apagada ? "#4b5563" : llama.color1;
  const c2 = apagada ? "#9ca3af" : llama.color2;
  const clases = "llama" + (llama.desde > 0 && !apagada ? " viva" : "") + (llama.x >= 2 && !apagada ? " aura" : "");
  const t = llama.tamano;
  return '<div class="llama-caja" style="--t:' + t + ";--brillo:" + c1 + '">' +
    '<svg class="' + clases + '" viewBox="0 0 100 120">' +
    '<path d="M50 5 C60 30 85 45 85 75 C85 100 68 115 50 115 C32 115 15 100 15 75 C15 55 30 45 35 30 C40 45 45 50 48 52 C46 35 48 20 50 5 Z" fill="' + c1 + '"/>' +
    '<path d="M50 50 C56 65 70 72 70 88 C70 103 61 110 50 110 C39 110 30 103 30 88 C30 76 40 70 44 60 C46 68 49 72 51 73 C50 65 49 58 50 50 Z" fill="' + c2 + '"/>' +
    "</svg></div>";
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
  html += '<div class="multiplicador">' + textoExtraLlama(nivelLlama(datos.racha).x) + "</div>";
  if (datos.moribunda) {
    html += '<p class="moribunda">💀 Llama moribunda: completa la Zona de Castigo para salvar tus ' + dias + " días.</p>";
  } else if (siguiente !== undefined) {
    const anterior = llama.desde;
    const progreso = Math.round((dias - anterior) / (siguiente.desde - anterior) * 100);
    html += '<div class="barra"><div style="width: ' + progreso + '%"></div></div>';
    html += '<p class="texto-suave">' + (siguiente.desde - dias === 1 ? "Falta 1 día" : "Faltan " + (siguiente.desde - dias) + " días") + " para " + siguiente.nombre + " (" + textoExtraLlama(siguiente.x) + ")</p>";
  }
  html += "</div>";
  caja.innerHTML = html;
}



// Pestaña Pruebas: las 5 especialidades se despliegan; cada prueba se abre al tocarla
const especialidadesAbiertas = new Set();
let pruebaAbierta = null;

function marcaCorta(prueba, marca) {
  if (marca === undefined) return "—";
  return prueba.tipo === "peso" ? marca.kg.toLocaleString("es-ES") + " kg × " + marca.reps : textoDe(prueba, marca);
}

function htmlListaPruebas(despertado) {
  let html = "";
  for (const stat of Object.keys(STATS)) {
    const pruebas = PRUEBAS.filter(p => p.stat === stat);
    if (pruebas.length === 0) continue;
    const hechas = pruebas.filter(p => datos.marcas[p.id] !== undefined).length;
    const resumen = despertado ? galon(Math.floor(puntosStat(stat) / 100), "galon-mini") : hechas + " / " + pruebas.length;
    html += '<details class="plegable especialidad" data-especialidad="' + stat + '"' + (especialidadesAbiertas.has(stat) ? " open" : "") + ">" +
      '<summary><span class="plegable-titulo">' + STATS[stat] + '</span><span class="plegable-resumen">' + resumen + "</span></summary>";
    for (const prueba of pruebas) {
      const marca = datos.marcas[prueba.id];
      const abierta = pruebaAbierta === prueba.id;
      const color = marca !== undefined && despertado ? ASPECTO_RANGOS[Math.min(7, Math.floor(puntosPrueba(prueba) / 100))].c : "transparent";
      html += '<button type="button" class="prueba-fila' + (abierta ? " abierta" : "") + '" data-abrir-prueba="' + prueba.id + '">' +
        "<span>" + prueba.nombre + "</span>" +
        '<span class="prueba-marca">' + (marca === undefined ? '<i class="texto-suave">Pendiente</i>' : marcaCorta(prueba, marca)) +
        '<i class="punto-rango" style="background:' + color + '"></i></span></button>';
      if (abierta) {
        html += '<div class="prueba-detalle">';
        if (marca !== undefined && despertado) {
          const meta = marcaNecesaria(prueba);
          html += '<p class="texto-suave">' + (meta === null ? "👑 Has llegado al máximo." : "Para subir de nivel: <b>" +
            (prueba.tipo === "peso" ? combinaciones(meta.necesario, 3, [3, 5, 8, 10]) : textoNecesario(prueba, meta.necesario)) + "</b>") + "</p>";
        }
        html += '<div class="prueba-botones">';
        if (TECNICA[prueba.id] !== undefined) html += '<button type="button" class="secundario" data-tecnica="' + prueba.id + '">ⓘ TÉCNICA</button>';
        if (marca !== undefined && despertado) html += '<button type="button" data-record="' + prueba.id + '">🏆 NUEVO RÉCORD</button>';
        if (marca !== undefined && sePuedeCorregir(prueba)) html += '<button type="button" class="secundario" data-corregir="' + prueba.id + '">✏ CORREGIR</button>';
        html += "</div></div>";
      }
    }
    html += "</details>";
  }
  return html;
}

document.getElementById("estadoPruebas").addEventListener("toggle", function (evento) {
  const caja = evento.target;
  if (!caja.dataset || !caja.dataset.especialidad) return;
  if (caja.open) especialidadesAbiertas.add(caja.dataset.especialidad);
  else especialidadesAbiertas.delete(caja.dataset.especialidad);
}, true);

// Tocar una prueba la abre (técnica, récord, corregir)
document.getElementById("estadoPruebas").addEventListener("click", function (evento) {
  const fila = evento.target.closest("[data-abrir-prueba]");
  if (fila === null) return;
  pruebaAbierta = pruebaAbierta === fila.dataset.abrirPrueba ? null : fila.dataset.abrirPrueba;
  document.getElementById("estadoPruebas").innerHTML = htmlListaPruebas(estaDespertado());
});

// Botones de récord (🏆) y corregir (✏) en las pruebas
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
    const avisosAntes = avisos.length;
    revisarDias();
    sonidosDelDia(avisos.length > avisosAntes, true);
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
  if (casilla.dataset.tarea === undefined) return;
  const registro = registroDeHoy();
  const antes = nivelMision(registro);
  registro.tareas[Number(casilla.dataset.tarea)] = casilla.checked;
  guardar();
  if (casilla.checked && nivelMision(registro) === "completa" && antes !== "completa") sonar("mision");
  else if (casilla.checked) sonar("click");
  mostrarEstado();
});

document.getElementById("estadoMision").addEventListener("toggle", function (evento) {
  if (evento.target.classList && evento.target.classList.contains("tareas-hechas")) hechasAbiertas = evento.target.open;
}, true);

// Mover el descanso de hoy a otro día de esta semana
document.getElementById("estadoMision").addEventListener("click", function (evento) {
  if (evento.target.id !== "botonMoverDescanso") return;
  const destino = document.getElementById("destinoDescanso").value;
  if (!confirm("¿Mover tu descanso a " + fechaBonita(destino) + "? Hoy pasará a tener la misión normal y no podrás deshacerlo.")) return;
  if (moverDescanso(destino)) {
    avisos.push("😴 Descanso movido a " + fechaBonita(destino) + ". Hoy toca misión normal.");
    mostrarEstado();
  }
});

// HE ENTRENADO HOY: se marca y se desmarca; cuenta a medianoche
document.getElementById("botonEntreno").addEventListener("click", function () {
  const registro = registroDeHoy();
  if (registro.pagadoEntreno) return; // ya se pagó con la versión antigua
  // ¿Entrenas en tu día de descanso? Te ofrecemos pasarlo a otro día para no perderlo
  if (!registro.entreno && esDescanso(hoy()) && diasParaMoverDescanso().length > 0) {
    preguntarDescanso();
    return;
  }
  registro.entreno = !registro.entreno;
  guardar();
  mostrarEstado();
});

const NOMBRES_DIAS_LARGOS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

function preguntarDescanso() {
  document.getElementById("opcionesDescanso").innerHTML = diasParaMoverDescanso().map(function (d) {
    const fecha = leerFecha(d);
    const texto = NOMBRES_DIAS_LARGOS[fecha.getDay()] + " " + fecha.getDate();
    return '<button type="button" data-descanso-a="' + d + '">' + texto + "</button>";
  }).join("");
  document.getElementById("ventanaDescanso").classList.remove("oculto");
}

function marcarEntrenoHoy() {
  registroDeHoy().entreno = true;
  guardar();
  document.getElementById("ventanaDescanso").classList.add("oculto");
  mostrarEstado();
}

document.getElementById("opcionesDescanso").addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-descanso-a]");
  if (boton === null) return;
  if (moverDescanso(boton.dataset.descansoA)) avisos.push("😴 Tu descanso pasa al " + fechaBonita(boton.dataset.descansoA) + ".");
  marcarEntrenoHoy();
});

document.getElementById("botonDescansoHoy").addEventListener("click", marcarEntrenoHoy);

// =====================================================
// TÉCNICA: ventana con la explicación (botón ⓘ)
// =====================================================
function botonTecnica(clave) {
  if (TECNICA[clave] === undefined) return "";
  return '<button type="button" class="boton-info" data-tecnica="' + clave + '" aria-label="Ver técnica">ⓘ</button>';
}

document.addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-tecnica]");
  if (boton === null) return;
  evento.preventDefault();
  const tecnica = TECNICA[boton.dataset.tecnica];
  document.getElementById("tecnicaTitulo").textContent = tecnica.titulo;
  document.getElementById("tecnicaTexto").textContent = tecnica.texto;
  const figura = document.getElementById("tecnicaFigura");
  figura.classList.toggle("oculto", !dibujarFigura(figura, boton.dataset.tecnica));
  document.getElementById("ventanaTecnica").classList.remove("oculto");
});

document.getElementById("botonCerrarTecnica").addEventListener("click", function () {
  document.getElementById("ventanaTecnica").classList.add("oculto");
  document.getElementById("tecnicaFigura").innerHTML = ""; // para la animación
});

// Elegir días de descanso
document.getElementById("estadoDescanso").addEventListener("click", function (evento) {
  const dia = evento.target.dataset.dia;
  if (dia === undefined) return;
  const numero = Number(dia);

  if (datos.descanso.includes(numero)) {
    cambiarDiasDescanso(datos.descanso.filter(d => d !== numero));
  } else if (datos.descanso.length >= 2) {
    alert("Máximo 2 días de descanso por semana. Quita uno primero.");
    return;
  } else {
    cambiarDiasDescanso(datos.descanso.concat(numero));
  }
  mostrarEstado();
});

// Activar o quitar la pausa
document.getElementById("botonPausa").addEventListener("click", function () {
  if (!datos.pausa) {
    if (confirm("La pausa es para lesión, enfermedad o viaje. No tendrás misiones, penalizaciones ni PL. ¿Activar?")) {
      ponerPausa(null, "");
    }
  } else {
    revisarDias(); // los días en pausa no cuentan
    quitarPausa();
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
  enlace.download = "elite-copia-" + hoy() + ".json";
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
      if (!copiaValida(copia)) throw new Error("no es una copia");
      if (confirm("¿Restaurar la copia de " + copia.perfil.nombre + "? Se sustituirán los datos actuales.")) {
        localStorage.setItem(CLAVE, JSON.stringify(copia));
        location.reload();
      }
    } catch (error) {
      alert("Ese archivo no es una copia válida de Vencex.");
    }
  };
  lector.readAsText(archivo);
  evento.target.value = "";
});

// ----- Pestaña: Expediente -----
// Lo primero de Progreso: tus números del mes en grande y tu araña (día 1 en gris, ahora en color)
function pintarResumenProgreso() {
  const mes = hoy().slice(0, 7);
  const delMes = Object.keys(datos.dias || {}).filter(f => f.startsWith(mes) && f <= hoy());
  const cumplidos = delMes.filter(f => ["cumplido", "hoyCumplido"].includes(estadoDia(f))).length;
  const entrenos = delMes.filter(f => datos.dias[f].entreno || datos.entrenos[f]).length;
  const racha = datos.moribunda ? datos.rachaGuardada : datos.racha;
  const tarjeta = (valor, texto, clase) => '<div class="cifra ' + clase + '"><b>' + valor + "</b><span>" + texto + "</span></div>";
  let html = '<div class="cifras">' +
    tarjeta("🔥 " + racha, racha === 1 ? "día de racha" : "días de racha", "cifra-racha") +
    tarjeta(plEsteMes(), "PL este mes", "cifra-pl") +
    tarjeta(cumplidos, cumplidos === 1 ? "día cumplido" : "días cumplidos", "cifra-dias") +
    tarjeta(entrenos, entrenos === 1 ? "entreno" : "entrenos", "cifra-entrenos") + "</div>";
  if (estaDespertado()) {
    const uno = datos.diaUno;
    const antes = uno ? Object.fromEntries(Object.keys(STATS).map(st => [st, Math.min(puntosStatReales(st, uno.marcas, uno.peso), 700)])) : null;
    html += radarAtributos(antes);
    if (antes) html += '<p class="radar-leyenda"><i class="ley-antes"></i> Día 1 · <i class="ley-ahora"></i> Ahora</p>';
  }
  document.getElementById("progresoResumen").innerHTML = html;
}

function mostrarExpediente() {
  pintarResumenProgreso();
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
  delete datos.perfil.pesoAuto;
  document.getElementById("nuevoPeso").value = "";
  pestanaActual = "pantallaHoy";
  avisos.push("⚖ Peso actualizado: " + datos.perfil.peso + " kg. Tus marcas ya guardadas no cambian: el nuevo peso se usará en tus próximas marcas de fuerza.");
  apuntarEvolucion();
  guardar();
  mostrarEstado();
});

// Sexo (cambia los baremos)
document.getElementById("ajusteSexo").addEventListener("change", function (evento) {
  datos.perfil.sexo = evento.target.value;
  avisos.push("Baremos cambiados a " + (datos.perfil.sexo === "m" ? "mujer" : "hombre") + ".");
  apuntarEvolucion();
  guardar();
  mostrarEstado();
});

// Semana de descarga: la pides tú (máx. 1 cada 4 semanas)
document.getElementById("botonDescarga").addEventListener("click", function () {
  if (descargaActiva()) {
    if (!confirm("¿Terminar ya la semana de descarga? La misión vuelve a su volumen normal desde hoy.")) return;
    datos.descarga = sumarDias(hoy(), -DESCARGA_DIAS); // termina hoy, pero la espera de 4 semanas sigue contando
  } else {
    if (datos.castigo || diasParaDescarga() > 0) return;
    if (!confirm("¿Empezar la semana de descarga? Durante 7 días la misión tendrá un 40 % menos de volumen. La racha y los PL funcionan igual. No podrás pedir otra hasta dentro de 4 semanas.")) return;
    datos.descarga = hoy();
    avisos.push("🌙 El Mando concede una semana de descarga. Recupera, que la vuelta será dura.");
  }
  guardar();
  sonar("click");
  mostrarAjustes();
});

document.getElementById("botonSonidos").addEventListener("click", function () {
  datos.sonidos = datos.sonidos === false;
  guardar();
  mostrarAjustes();
  sonar("click");
});

function mostrarAjustes() {
  mostrarCuenta();
  pintarDificultad();
  pintarAvisos();
  const botonDescarga = document.getElementById("botonDescarga");
  const espera = diasParaDescarga();
  botonDescarga.disabled = false;
  botonDescarga.classList.toggle("activo", descargaActiva());
  if (descargaActiva()) {
    botonDescarga.textContent = "🌙 EN DESCARGA · DÍA " + diaDescarga() + " DE " + DESCARGA_DIAS + " (pulsa para terminar)";
  } else if (datos.castigo) {
    botonDescarga.textContent = "🔒 NO DISPONIBLE EN ZONA DE CASTIGO";
    botonDescarga.disabled = true;
  } else if (espera > 0) {
    botonDescarga.textContent = "🔒 DISPONIBLE EN " + espera + (espera === 1 ? " DÍA" : " DÍAS");
    botonDescarga.disabled = true;
  } else {
    botonDescarga.textContent = "🌙 EMPEZAR SEMANA DE DESCARGA";
  }
  document.getElementById("ajusteSexo").value = datos.perfil.sexo;
  document.getElementById("textoMaterial").textContent = datos.perfil.material === "casa"
    ? "🏠 En casa: pruebas con tu propio peso corporal. Se elige al registrarte."
    : "🏋️ Gimnasio: pruebas con barra y discos. Se elige al registrarte.";
  document.getElementById("botonSonidos").textContent = datos.sonidos === false ? "🔇 SONIDOS DESACTIVADOS" : "🔊 SONIDOS ACTIVADOS";
  document.getElementById("botonSonidos").classList.toggle("activo", datos.sonidos !== false);
  document.getElementById("textoVersion").textContent = NOMBRE_APP + " · Versión " + VERSION;
  const sugerencia = document.getElementById("botonSugerencia");
  sugerencia.classList.toggle("oculto", URL_SUGERENCIAS === "");
  sugerencia.href = URL_SUGERENCIAS;
}

// ----- Cómo te llama el Mando (cambia con tu rango global) -----
function tratamiento() {
  if (!estaDespertado()) return "Iniciado";
  return TRATAMIENTOS[Math.min(7, Math.floor(puntosGlobal() / 100))];
}

// Si el tratamiento sube, el Mando lo anuncia una vez
function comprobarTratamiento() {
  if (!estaDespertado()) return;
  const indice = Math.min(7, Math.floor(puntosGlobal() / 100));
  if (datos.tratamiento === undefined) { datos.tratamiento = indice; guardar(); return; }
  if (indice > datos.tratamiento) {
    datos.tratamiento = indice;
    anunciar("tratamiento", "ya es " + TRATAMIENTOS[indice] + ".");
    avisos.push("🎖 El Mando ya no te llama igual. A partir de hoy eres: " + TRATAMIENTOS[indice].toUpperCase() + ".");
    guardar();
  }
}

// ----- Cabecera de Hoy: galón, rango, frase del día y puzle -----
function colorDeRango(indice) {
  return indice === null ? COLOR_INICIADO : ASPECTO_RANGOS[Math.min(7, indice)].c;
}

// Atributos en barras: 8 tramos (uno por rango), cada uno de su color
function barraAtributo(puntos) {
  let tramos = "";
  for (let r = 0; r < 8; r++) {
    const lleno = Math.max(0, Math.min(1, (puntos - r * 100) / 100));
    tramos += '<i style="--c:' + ASPECTO_RANGOS[r].c + '"><b style="width:' + Math.round(lleno * 100) + '%"></b></i>';
  }
  return '<span class="barra-atributo">' + tramos + "</span>";
}

// Gráfica de araña: un pico por atributo; cuanto más lejos del centro, más alto el rango (de Hierro a Maestro)
function radarAtributos(antes) {
  const stats = Object.keys(STATS);
  const n = stats.length, cx = 160, cy = 138, R = 92;
  const punto = (i, f) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f];
  };
  const poligono = f => stats.map((_, i) => punto(i, f).map(v => v.toFixed(1)).join(",")).join(" ");
  let s = '<svg class="radar" viewBox="-34 0 388 280" role="img" aria-label="Tus atributos">';
  // Redes: una cada 2 rangos (Plata, Platino, Diamante, Maestro)
  for (const f of [0.25, 0.5, 0.75, 1]) s += '<polygon class="radar-red" points="' + poligono(f) + '"/>';
  stats.forEach((_, i) => { const [x, y] = punto(i, 1); s += '<line class="radar-eje" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>'; });
  // Cómo estabas el día 1 (gris, debajo)
  if (antes) {
    const previos = stats.map(st => Math.max(0.06, Math.min(1, (antes[st] || 0) / 800)));
    s += '<polygon class="radar-antes" points="' + previos.map((f, i) => punto(i, f).map(v => v.toFixed(1)).join(",")).join(" ") + '"/>';
  }
  // Tu forma
  const valores = stats.map(st => Math.max(0.06, Math.min(1, puntosStat(st) / 800)));
  s += '<polygon class="radar-forma" points="' + valores.map((f, i) => punto(i, f).map(v => v.toFixed(1)).join(",")).join(" ") + '"/>';
  valores.forEach((f, i) => {
    const [x, y] = punto(i, f);
    const color = ASPECTO_RANGOS[Math.min(7, Math.floor(puntosStat(stats[i]) / 100))].c;
    s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" fill="' + color + '" class="radar-punto"/>';
  });
  // Nombres y rango de cada atributo
  stats.forEach((st, i) => {
    const [x, y] = punto(i, 1.2);
    const ancla = x < cx - 10 ? "end" : x > cx + 10 ? "start" : "middle";
    const yTexto = y < cy ? y - 4 : y + 6;
    s += '<text x="' + x.toFixed(1) + '" y="' + yTexto.toFixed(1) + '" text-anchor="' + ancla + '" class="radar-nombre">' + esc(STATS[st]) + "</text>" +
      '<text x="' + x.toFixed(1) + '" y="' + (yTexto + 15).toFixed(1) + '" text-anchor="' + ancla + '" class="radar-rango">' + esc(nombreRango(puntosStat(st))) + "</text>";
  });
  return s + "</svg>";
}

let fichaAbierta = false;

function mostrarCabecera() {
  const despertado = estaDespertado();
  const puntos = despertado ? puntosGlobal() : 0;
  const indice = despertado ? Math.min(7, Math.floor(puntos / 100)) : null;
  document.documentElement.style.setProperty("--acento", colorDeRango(indice));

  // Cabecera: escudo, nombre, rango y PL. Al tocarla se abre tu ficha.
  const dentro = puntos >= 700 ? 1 : (puntos % 100) / 100;
  const radio = 38, vuelta = 2 * Math.PI * radio;
  const frase = FRASES[diasEntre("2026-01-01", hoy()) % FRASES.length];
  document.getElementById("cabeceraHoy").innerHTML =
    '<p class="frase-dia frase-arriba">' + T(frase).replace(/\*(.+?)\*/, "<b>$1</b>") + "</p>" +
    '<button type="button" class="cabecera tarjeta-cabecera" id="botonFicha" aria-expanded="' + fichaAbierta + '" aria-label="Ver mi ficha"><div class="anillo">' +
    '<svg class="aro" viewBox="0 0 84 84"><circle cx="42" cy="42" r="' + radio + '" class="aro-fondo"/>' +
    (dentro > 0 ? '<circle cx="42" cy="42" r="' + radio + '" class="aro-avance" stroke-dasharray="' + (vuelta * dentro).toFixed(1) + ' 999" transform="rotate(-90 42 42)"/>' : "") + "</svg>" +
    galon(despertado ? indice : 0, despertado ? "" : "apagado") + "</div><div class=\"cab-textos\">" +
    '<p class="cab-rango">' + (despertado ? nombreRango(puntos) : "Iniciado") + "</p>" +
    '<p class="cab-nombre">' + tratamiento() + " " + esc(datos.perfil.nombre) + "</p>" +
    '<p class="cab-pl">' + datos.pl + " PL · 🔥 " + (datos.moribunda ? datos.rachaGuardada : datos.racha) + "</p>" +
    '</div><span class="cab-flecha' + (fichaAbierta ? " abierta" : "") + '"></span></button>';

  // La ficha (oculta hasta que tocas el escudo)
  document.getElementById("fichaHoy").classList.toggle("oculto", !fichaAbierta);
  let html = "";
  if (!despertado) {
    html += '<p class="texto-suave">Pruebas hechas: <b>' + pruebasCompletadas() + " / " + PRUEBAS.length +
      "</b>. Cuando las tengas todas recibirás tu rango.</p>";
  } else {
    if (puntos < 700) html += puzle(puntos);
    html += radarAtributos();
    html += '<details class="atributos-detalle"><summary>Ver barras de cada atributo</summary><div class="atributos">';
    for (const stat of Object.keys(STATS)) {
      const p = puntosStat(stat);
      html += '<div class="atributo"><span class="atributo-nombre">' + STATS[stat] + "</span>" + barraAtributo(p) +
        galon(Math.min(7, Math.floor(p / 100)), "galon-mini") + "</div>";
    }
    html += "</div></details>";
    if (!puedeDesafiar().si) html += htmlProximoCombate();
    const pieza = piezaMasCercana();
    if (pieza !== null) {
      html += '<p class="pieza-falta">' + icono("pieza") + " Récord más cercano: <b>" + pieza.prueba.nombre + "</b> con " +
        textoNecesario(pieza.prueba, pieza.meta.necesario) + "</p>";
    }
  }
  const mes = hoy().slice(0, 7);
  html += fila("Puntos de Liga", datos.pl + " PL");
  if (!despertado && datos.reserva > 0) html += fila("PL en reserva ❄️", datos.reserva + " PL");
  html += fila("Penalizaciones este mes", (datos.penalizaciones[mes] || 0) + " / " + MAX_PENALIZACIONES);
  document.getElementById("fichaContenido").innerHTML = html;

  // Si ya puedes desafiar al guardián, el aviso se ve fuera de la ficha
  document.getElementById("combateListo").innerHTML = despertado && puedeDesafiar().si ? htmlProximoCombate() : "";


  const titulo = document.getElementById("tituloMision");
  titulo.lastChild.textContent = "Misión diaria";
}

document.getElementById("cabeceraHoy").addEventListener("click", function (evento) {
  if (evento.target.closest("#botonFicha") === null) return;
  fichaAbierta = !fichaAbierta;
  mostrarCabecera();
});

// ----- Paso 9.9.2: expediente del guardián, ascenso y subida de división -----
function nombreStat(stat) {
  return STATS[stat].replace(/^\S+\s/, "");
}

// ¿Este guardián ya ha caído (o lo has superado) en algún atributo?
function jefeDesclasificado(indice) {
  return datos.escalon !== undefined && jefeDeEscalon(datos.escalon) > indice || datos.escalon >= ESCALON_MAXIMO;
}

// Cuántos golpes darías hoy con tus récords actuales
// Cuántos golpes darías hoy con tus récords actuales
function golpesConRecords(escalon) {
  const pruebas = combate.pruebas;
  const golpes = pruebas.filter(p => superaGuardian(p, datos.marcas[p.id], escalon, datos.perfil.peso)).length;
  return "superarías " + golpes + " de " + pruebas.length + " (necesitas " + golpesNecesarios(pruebas.length) + ")";
}

function expedienteJefe(escalon) {
  const rival = rivalDeEscalon(escalon);
  const indice = rival.indice;
  const abierto = datos.escalon !== undefined && datos.escalon > escalon;
  const perfil = T(rival.perfil).replace(/\[\[(.+?)\]\]/g, abierto ? "$1" : '<span class="tachado">$1</span>');
  const meta = rival.guardian ? "GUARDIÁN " + (indice + 1) + "/" + JEFES.length : "RIVAL " + (escalon % 4 + 1) + "/3 · " + RANGOS[indice].toUpperCase();
  const armadura = rival.guardian ? "máxima" : ["ligera", "media", "alta"][escalon % 4];
  return '<div class="expediente">' +
    '<div class="exp-meta"><span>EXP. Nº ' + rival.num + "</span><span>" + meta + "</span></div>" +
    '<h3 class="exp-nombre">' + rival.nombre.toUpperCase() + "</h3>" + simboloJefe(indice) +
    '<div class="sello' + (abierto ? " verde" : "") + '">' + (abierto ? "DESCLASIFICADO" : "CLASIFICADO") + "</div>" +
    (rival.guardian
      ? '<p><span class="maquina">GUARDA:</span> el paso de ' + RANGOS[indice] + " a " + RANGOS[indice + 1] + "</p>"
      : '<p><span class="maquina">GUARDA:</span> una división de ' + RANGOS[indice] + " (el combate final es contra " + elRival(rivalDeEscalon(indice * 4 + 3)) + ")</p>") +
    '<p><span class="maquina">COMBATE:</span> ' + textoEscalon(escalon) + " → " + textoEscalon(escalon + 1) + "</p>" +
    '<p><span class="maquina">ARMADURA:</span> ' + armadura + " (+" + rival.armadura + ")</p>" +
    '<p><span class="maquina">CON TUS RÉCORDS:</span> ' + golpesConRecords(escalon) + "</p>" +
    '<p><span class="maquina">PERFIL:</span> ' + perfil + "</p>" +
    '<p class="maquina exp-reto">ÚLTIMAS PALABRAS ANTES DEL COMBATE:</p>' +
    '<p class="frase-jefe">' + rival.reto + "</p></div>";
}

let tiemposAscenso = [];

function escribirLento(elemento, texto, velocidad, alAcabar) {
  let i = 0;
  elemento.textContent = "";
  const paso = function () {
    elemento.textContent = texto.slice(0, ++i);
    if (i % 2) sonar("tecla");
    if (i < texto.length) tiemposAscenso.push(setTimeout(paso, velocidad));
    else if (alAcabar) alAcabar();
  };
  paso();
}

function pantallaAscenso(jefe, rangoViejo, stat) {
  const caja = document.getElementById("ascenso");
  const galonCaja = document.getElementById("ascGalon");
  const rangoNuevo = Math.min(7, Math.floor((stat ? puntosStat(stat) : puntosGlobal()) / 100));
  tiemposAscenso.forEach(clearTimeout);
  tiemposAscenso = [];
  caja.className = "";
  caja.style.setProperty("--acento", ASPECTO_RANGOS[rangoViejo].c);
  for (const id of ["ascTexto", "ascFrase", "ascRango", "ascPl"]) document.getElementById(id).textContent = "";
  document.getElementById("botonCerrarAscenso").classList.add("oculto");
  galonCaja.className = "asc-galon";
  galonCaja.innerHTML = galon(rangoViejo);

  tiemposAscenso.push(setTimeout(function () {
    document.getElementById("ascSistema").classList.add("parpadeo");
    sonar("aviso");
  }, 300));
  tiemposAscenso.push(setTimeout(function () {
    escribirLento(document.getElementById("ascTexto"), "⚔ HAS VENCIDO " + alRival(jefe).toUpperCase(), 45, function () {
      escribirLento(document.getElementById("ascFrase"), jefe.victoria, 40, function () {
        caja.style.setProperty("--acento", ASPECTO_RANGOS[rangoNuevo].c);
        caja.classList.add("luz");
        sonar("sello");
        vibrar([120, 80, 300]);
        galonCaja.innerHTML = galon(rangoNuevo);
        void galonCaja.offsetWidth;
        galonCaja.classList.add("sube");
        chispas(caja);
        tiemposAscenso.push(setTimeout(function () {
          document.getElementById("ascRango").textContent = stat
            ? nombreStat(stat).toUpperCase() + " · " + nombreRango(puntosStat(stat)).toUpperCase()
            : "RANGO · " + nombreRango(puntosGlobal()).toUpperCase();
          let n = 0;
          const contar = function () {
            document.getElementById("ascPl").textContent = "+" + n + " PL";
            if (n++ < PL_VICTORIA) tiemposAscenso.push(setTimeout(contar, 35));
            else document.getElementById("botonCerrarAscenso").classList.remove("oculto");
          };
          contar();
        }, 900));
      });
    });
  }, 1500));
}

function chispas(caja) {
  for (let k = 0; k < 40; k++) {
    const c = document.createElement("i");
    c.className = "chispa";
    c.style.left = (45 + Math.random() * 10) + "%";
    c.style.top = "50%";
    c.style.setProperty("--dx", (Math.random() * 300 - 150) + "px");
    c.style.setProperty("--dy", (-80 - Math.random() * 260) + "px");
    c.style.animationDelay = (Math.random() * 0.6) + "s";
    caja.appendChild(c);
  }
}

document.getElementById("botonCerrarAscenso").addEventListener("click", function () {
  tiemposAscenso.forEach(clearTimeout);
  const caja = document.getElementById("ascenso");
  caja.querySelectorAll(".chispa").forEach(c => c.remove());
  caja.className = "oculto";
  document.getElementById("ascSistema").classList.remove("parpadeo");
});

// Versión corta (2 s) cuando un atributo sube de división
function comprobarSubida(stat, antes) {
  const despues = puntosStat(stat);
  if (Math.floor(despues / 25) <= Math.floor(antes / 25)) return;
  anunciar("division", "sube " + nombreStat(stat) + " a " + nombreRango(despues) + ".");
  const aviso = document.getElementById("subidaDivision");
  const indice = Math.min(7, Math.floor(despues / 100));
  aviso.style.setProperty("--acento", ASPECTO_RANGOS[indice].c);
  aviso.innerHTML = galon(indice) + '<div><p class="sub-titulo">▲ SUBES DE DIVISIÓN</p><p class="sub-rango">' +
    nombreStat(stat) + " · " + nombreRango(despues) + "</p></div>";
  aviso.className = "";
  void aviso.offsetWidth;
  aviso.className = "visible";
  sonar("mision");
  vibrar([60, 40, 60]);
  setTimeout(function () { aviso.className = "oculto"; }, 2600);
}

// =====================================================
// CRONÓMETRO DE LAS TAREAS DE TIEMPO (plancha, movilidad…)
// Al acabar la cuenta atrás, la tarea se marca sola
// =====================================================
let cronoTarea = null; // { i, caja }

function cerrarCronoTarea() {
  if (cronoTarea !== null) cronoTarea.caja.remove();
  cronoTarea = null;
}

// La misión se vuelve a dibujar a menudo: el cronómetro abierto vuelve a su sitio sin pararse
function recolocarCronoTarea(registro) {
  if (cronoTarea === null) return;
  const boton = document.querySelector('#estadoMision [data-crono="' + cronoTarea.i + '"]');
  if (boton === null || registro.tareas[cronoTarea.i] || cronoTarea.dia !== hoy()) { cerrarCronoTarea(); return; }
  boton.closest(".tarea").after(cronoTarea.caja);
  boton.classList.add("abierto");
}

document.getElementById("estadoMision").addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-crono]");
  if (boton === null) return;
  const i = Number(boton.dataset.crono);
  const abierto = cronoTarea !== null && cronoTarea.i === i;
  cerrarCronoTarea();
  document.querySelectorAll("#estadoMision .boton-crono.abierto").forEach(b => b.classList.remove("abierto"));
  if (abierto) return;
  const tarea = misionDeHoy()[i];
  const lados = tarea.lados || 1;
  // Caja: un letrero («Lado 1 de 2») y el cronómetro debajo
  const caja = document.createElement("div");
  caja.className = "crono-tarea";
  const letrero = document.createElement("p");
  letrero.className = "crono-lado";
  const reloj = document.createElement("div");
  reloj.className = "crono";
  caja.append(letrero, reloj);
  boton.closest(".tarea").after(caja);
  boton.classList.add("abierto");
  cronoTarea = { i: i, caja: caja, dia: hoy() };
  function empezarLado(lado) {
    letrero.textContent = lados > 1 ? (lado === 1 ? "Lado 1 de " + lados : "✔ Lado " + (lado - 1) + " hecho. Ahora el lado " + lado + " de " + lados) : "";
    letrero.classList.toggle("oculto", lados === 1);
    crearCrono(reloj, tarea.segundos, {
      alTerminar: function () {
        if (lado < lados) { setTimeout(() => empezarLado(lado + 1), 0); return; } // falta el otro lado
        const registro = registroDeHoy();
        registro.tareas[i] = true;
        guardar();
        cerrarCronoTarea();
        sonar(nivelMision(registro) === "completa" ? "mision" : "click");
        mostrarEstado();
      }
    });
  }
  empezarLado(1);
});

// =====================================================
// «HOY NO PUEDO»: pausa rápida desde la misión
// =====================================================
let motivoPausa = "";

document.getElementById("estadoMision").addEventListener("click", function (evento) {
  if (evento.target.id === "botonHoyNoPuedo") {
    motivoPausa = "";
    document.querySelectorAll("#motivosPausa button").forEach(b => b.classList.remove("elegido"));
    document.getElementById("diasPausa").classList.add("oculto");
    document.getElementById("ventanaPausa").classList.remove("oculto");
  }
  if (evento.target.id === "botonDescansarHoy") {
    const opcion = opcionDescansoHoy();
    if (opcion === null) return;
    const texto = opcion.cambia ? "Hoy pasa a ser tu descanso y el " + fechaBonita(opcion.cambia) + " será un día normal. ¿Seguro?"
      : "Hoy pasa a ser tu día de descanso. ¿Seguro?";
    if (confirm(texto) && descansarHoy()) {
      avisos.push("😴 Hoy descansas. Haz una tarea suave (o entrena) y suma 🔥 +1 día.");
      mostrarEstado();
    }
  }
  if (evento.target.id === "botonVolverPausa") {
    quitarPausa();
    guardar();
    mostrarEstado();
  }
});

document.getElementById("motivosPausa").addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-motivo]");
  if (boton === null) return;
  motivoPausa = boton.dataset.motivo;
  document.querySelectorAll("#motivosPausa button").forEach(b => b.classList.toggle("elegido", b === boton));
  document.getElementById("diasPausa").classList.remove("oculto");
});

document.getElementById("diasPausa").addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-dias]");
  if (boton === null) return;
  ponerPausa(Number(boton.dataset.dias), motivoPausa);
  document.getElementById("ventanaPausa").classList.add("oculto");
  mostrarEstado();
});

document.getElementById("botonCerrarPausa").addEventListener("click", function () {
  document.getElementById("ventanaPausa").classList.add("oculto");
});

// =====================================================
// PERDÓN: al abrir la app, si ayer fallaste
// =====================================================
function preguntarPerdon() {
  if (!hayQuePreguntarPerdon()) return false;
  const quedan = perdonesQuedan();
  const olvidos = olvidosQuedan();
  document.getElementById("textoPerdon").textContent = "Si entrenaste o no pudiste, no pierdes la racha.";
  document.getElementById("botonOlvido").classList.toggle("oculto", olvidos <= 0);
  document.getElementById("botonPerdonSi").classList.toggle("oculto", quedan <= 0);
  document.getElementById("ventanaPerdon").classList.remove("oculto");
  return true;
}

document.getElementById("botonPerdonSi").addEventListener("click", function () {
  if (perdonarAyer()) avisos.push("🙏 Día de ayer perdonado. Sin castigo y con tu racha. Cuídate.");
  document.getElementById("ventanaPerdon").classList.add("oculto");
  mostrarEstado();
});

document.getElementById("botonOlvido").addEventListener("click", function () {
  const ganados = entreneAyer();
  if (ganados > 0) avisos.push("💪 Entreno de ayer apuntado: +" + ganados + " PL y +1 día de racha.");
  document.getElementById("ventanaPerdon").classList.add("oculto");
  mostrarEstado();
});

document.getElementById("botonPerdonNo").addEventListener("click", function () {
  datos.ultimoFallo = null;
  guardar();
  document.getElementById("ventanaPerdon").classList.add("oculto");
});

// =====================================================
// NOVEDADES: se enseñan UNA sola vez a quien ya usaba la app
// =====================================================
const NOVEDADES = "novedades-10.29";

function mostrarNovedades() {
  if (datos.novedadesVistas === NOVEDADES) return;
  document.getElementById("ventanaNovedades").classList.remove("oculto");
}

document.getElementById("botonNovedades").addEventListener("click", function () {
  datos.novedadesVistas = NOVEDADES;
  guardar();
  document.getElementById("ventanaNovedades").classList.add("oculto");
  sonar("click");
});

// =====================================================
// 5. AL ABRIR LA APP
// =====================================================
ponerIconos();
if (datos.perfil === null) {
  empezarPrologo();
} else {
  completarDatos();
  revisarDias();
  sonidosDelDia(avisos.length > 0, false);
  mostrarEstado();
  if (!preguntarPerdon()) mostrarNovedades();
}
document.getElementById("entrarRegistro").innerHTML = formularioCuenta(true);
if (sesion && sesion.usuario.id) comprobarNube().then(revisarAvisos, revisarAvisos);
if (invitacionPendiente() && !sesion && datos.perfil) {
  avisos.push("👥 Te han invitado a una escuadra. Crea tu cuenta en Ajustes → Cuenta y te añadirá solo.");
  mostrarEstado();
}

// ----- Gestos: deslizar el dedo para cambiar de pestaña y botón «atrás» del móvil -----
const ORDEN_PESTANAS = ["pantallaHoy", "pantallaPruebas", "pantallaExpediente", "pantallaEscuadra", "pantallaAjustes"];
const PANTALLAS_DE_SALIDA = ["pantallaHoy", "pantallaPrologo", "pantallaRegistro"];

function irAPestana(id, direccion) {
  avisoReciente = "";
  pestanaActual = id;
  mostrarEstado();
  if (direccion) {
    const pantalla = document.getElementById(id);
    pantalla.classList.remove("entra-izq", "entra-der");
    void pantalla.offsetWidth; // reinicia la animación
    pantalla.classList.add(direccion > 0 ? "entra-der" : "entra-izq");
  }
}

// Un mensajito abajo que se va solo
function avisoBreve(texto) {
  let caja = document.getElementById("avisoBreve");
  if (!caja) {
    caja = document.createElement("div");
    caja.id = "avisoBreve";
    caja.setAttribute("role", "status");
    document.body.appendChild(caja);
  }
  caja.textContent = texto;
  caja.classList.add("visible");
  clearTimeout(avisoBreve.temporizador);
  avisoBreve.temporizador = setTimeout(() => caja.classList.remove("visible"), 2200);
}

// ¿El dedo empezó en algo que se mueve en horizontal por sí mismo? (deslizadores, campos, listas que se desplazan)
function gestoPropio(elemento) {
  for (let e = elemento; e && e !== document.body; e = e.parentElement) {
    if (e.matches("input, textarea, select, svg.radar, .sin-deslizar")) return true;
    if (e.scrollWidth > e.clientWidth + 4 && getComputedStyle(e).overflowX !== "visible") return true;
  }
  return false;
}

let toqueInicio = null;
document.addEventListener("touchstart", function (evento) {
  if (evento.touches.length !== 1 || !PESTANAS.includes(pantallaVisible) || gestoPropio(evento.target)) { toqueInicio = null; return; }
  const t = evento.touches[0];
  toqueInicio = { x: t.clientX, y: t.clientY, cuando: Date.now() };
}, { passive: true });

document.addEventListener("touchend", function (evento) {
  if (toqueInicio === null) return;
  const t = evento.changedTouches[0];
  const dx = t.clientX - toqueInicio.x;
  const dy = t.clientY - toqueInicio.y;
  const rapido = Date.now() - toqueInicio.cuando < 700;
  toqueInicio = null;
  if (!rapido || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
  if (!PESTANAS.includes(pantallaVisible)) return;
  const actual = ORDEN_PESTANAS.indexOf(pantallaVisible === "pantallaCodice" ? "pantallaAjustes" : pantallaVisible);
  const siguiente = actual + (dx < 0 ? 1 : -1);
  if (siguiente < 0 || siguiente >= ORDEN_PESTANAS.length) return;
  irAPestana(ORDEN_PESTANAS[siguiente], dx < 0 ? 1 : -1);
}, { passive: true });

// Botón «atrás»: dejamos una marca en el historial; al pulsar atrás vuelve a Hoy en vez de cerrar la app.
// En Hoy, la primera vez avisa y la segunda sí sale.
let marcaPuesta = false;
function ponerMarcaAtras() {
  if (marcaPuesta) return;
  history.pushState({ vencex: true }, "", location.pathname + location.search);
  marcaPuesta = true;
}
window.addEventListener("popstate", function () {
  marcaPuesta = false;
  const visible = pantallaVisible;
  if (visible === "pantallaCodice") { irAPestana("pantallaAjustes", -1); ponerMarcaAtras(); return; }
  if (PESTANAS.includes(visible) && visible !== "pantallaHoy") { irAPestana("pantallaHoy", -1); ponerMarcaAtras(); return; }
  if (!PANTALLAS_DE_SALIDA.includes(visible)) {
    // En mitad de una prueba o un combate no te sacamos: se sale con sus botones
    ponerMarcaAtras();
    avisoBreve("Usa los botones de la pantalla para salir de aquí");
    return;
  }
  avisoBreve("Pulsa «atrás» otra vez para salir");
  setTimeout(ponerMarcaAtras, 2500); // si no vuelve a pulsar, recuperamos la protección
});
// La marca se pone al primer toque (Chrome no la respeta si se pone sin que hayas tocado la pantalla)
document.addEventListener("pointerdown", ponerMarcaAtras, { capture: true });

// ----- Dificultad (10.39): Fácil / Medio / Difícil -----
function pintarDificultad() {
  // (dentro de la función: se puede llamar al arrancar, antes de que se lea el final de este archivo)
  const NOMBRES_DIFICULTAD = { facil: "🌱 Fácil", medio: "🎯 Medio", dificil: "🔥 Difícil" };
  const NOTAS_DIFICULTAD = { facil: "Sin saltos, con apoyo", medio: "Lo normal", dificil: "Versiones exigentes" };
  const elegida = datos.dificultadNueva ? datos.dificultadNueva.valor : dificultad();
  document.getElementById("botonesDificultad").innerHTML = DIFICULTADES.map(d =>
    '<label><input type="radio" name="dificultadAjustes" value="' + d + '"' + (d === elegida ? " checked" : "") + "> " +
    NOMBRES_DIFICULTAD[d] + "<small>" + NOTAS_DIFICULTAD[d] + "</small></label>").join("");
  const nota = document.getElementById("notaDificultad");
  nota.textContent = datos.dificultadNueva
    ? "Cuenta desde mañana: hoy ya habías empezado la misión."
    : "Cambia qué versión de cada ejercicio te toca (en Fácil, sin saltos). No cambia tus PL ni tu rango.";
}

function cambiarDificultad(valor) {
  if (!DIFICULTADES.includes(valor)) return;
  const empezada = registroDeHoy().tareas.some(Boolean);
  delete datos.dificultadNueva;
  if (empezada && valor !== dificultad()) {
    datos.dificultadNueva = { valor: valor, desde: sumarDias(hoy(), 1) };
  } else {
    datos.dificultad = valor;
  }
  guardar();
  sonar("click");
  pintarDificultad();
}

document.getElementById("botonesDificultad").addEventListener("change", function (evento) {
  cambiarDificultad(evento.target.value);
});

// Si fallas 2 días seguidos y no estás en Fácil: una pista suave
function pintarPistaDificultad() {
  const caja = document.getElementById("pistaDificultad");
  const fallado = d => datos.dias[d] !== undefined && datos.dias[d].resultado === "fallado";
  const mostrar = dificultad() !== "facil" && !datos.dificultadNueva &&
    fallado(sumarDias(hoy(), -1)) && fallado(sumarDias(hoy(), -2));
  caja.innerHTML = mostrar
    ? '<p class="pista-dificultad">🌱 ¿Te cuesta? Prueba la dificultad Fácil: mismos PL, ejercicios más sencillos y sin saltos. ' +
      '<button type="button" class="enlace" id="botonPasarFacil">Pasar a Fácil</button></p>'
    : "";
}

document.getElementById("pistaDificultad").addEventListener("click", function (evento) {
  if (evento.target.id !== "botonPasarFacil") return;
  cambiarDificultad("facil");
  avisos.push(registroDeHoy().tareas.some(Boolean) ? "🌱 Dificultad Fácil desde mañana." : "🌱 Dificultad Fácil desde hoy.");
  mostrarEstado();
});
