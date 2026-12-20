// =====================================================
// CRONÓMETROS: Cooper (12 min), plancha y descanso entre series
// Cuentan con la hora real, así que no se desajustan aunque bloquees el móvil.
// =====================================================
const cronos = [];
let bloqueoPantalla = null; // para que la pantalla no se apague

// Crea un cronómetro dentro de "caja".
// segundos > 0: cuenta atrás · segundos = 0: cuenta hacia arriba
// alParar(segundosHechos): se llama al pulsar PARAR (cuenta hacia arriba)
// alTerminar(): se llama cuando la cuenta atrás llega a 0
function crearCrono(caja, segundos, opciones) {
  // Si ya había un cronómetro en esta caja, se sustituye
  for (let i = cronos.length - 1; i >= 0; i--) {
    if (cronos[i].caja === caja) cronos.splice(i, 1);
  }
  const crono = {
    caja: caja,
    total: segundos,
    acumulado: 0,
    inicio: null,
    terminado: false,
    alParar: opciones.alParar || null,
    alTerminar: opciones.alTerminar || null,
    textoParar: opciones.textoParar || "⏸ PAUSA"
  };
  caja.innerHTML = '<div class="crono-tiempo"></div><div class="fila">' +
    '<button type="button" class="crono-marcha"></button>' +
    '<button type="button" class="crono-reinicio secundario">↺</button></div>';
  caja.querySelector(".crono-marcha").addEventListener("click", () => marchaCrono(crono));
  caja.querySelector(".crono-reinicio").addEventListener("click", () => reiniciarCrono(crono));
  cronos.push(crono);
  pintarCrono(crono);
  return crono;
}

function segundosHechos(crono) {
  return crono.acumulado + (crono.inicio !== null ? (Date.now() - crono.inicio) / 1000 : 0);
}

function textoReloj(segundos) {
  const s = Math.max(0, Math.round(segundos));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function pintarCrono(crono) {
  const hechos = segundosHechos(crono);
  const mostrado = crono.total > 0 ? Math.ceil(crono.total - hechos) : Math.floor(hechos);
  crono.caja.querySelector(".crono-tiempo").textContent = textoReloj(mostrado);
  crono.caja.classList.toggle("crono-activo", crono.inicio !== null);
  crono.caja.classList.toggle("crono-fin", crono.terminado);
  let texto = "▶ EMPEZAR";
  if (crono.inicio !== null) texto = crono.textoParar;
  else if (crono.acumulado > 0 && !crono.terminado) texto = "▶ SEGUIR";
  crono.caja.querySelector(".crono-marcha").textContent = texto;
}

function marchaCrono(crono) {
  if (crono.terminado) reiniciarCrono(crono);
  if (crono.inicio === null) {
    crono.inicio = Date.now();
    prepararSonido();
    mantenerPantalla(true);
  } else {
    crono.acumulado = segundosHechos(crono);
    crono.inicio = null;
    mantenerPantalla(false);
    if (crono.alParar) crono.alParar(Math.floor(crono.acumulado));
  }
  pintarCrono(crono);
}

function reiniciarCrono(crono) {
  crono.acumulado = 0;
  crono.inicio = null;
  crono.terminado = false;
  mantenerPantalla(false);
  pintarCrono(crono);
}

// Cada cuarto de segundo: actualiza los cronómetros y quita los que ya no se ven
setInterval(function () {
  for (let i = cronos.length - 1; i >= 0; i--) {
    const crono = cronos[i];
    if (!document.body.contains(crono.caja)) {
      if (crono.inicio !== null) mantenerPantalla(false);
      cronos.splice(i, 1);
      continue;
    }
    if (crono.inicio === null) continue;
    if (crono.total > 0 && segundosHechos(crono) >= crono.total) {
      crono.acumulado = crono.total;
      crono.inicio = null;
      crono.terminado = true;
      mantenerPantalla(false);
      avisarFin();
      if (crono.alTerminar) crono.alTerminar();
    }
    pintarCrono(crono);
  }
}, 250);

// ----- Sonido, vibración y pantalla encendida -----
let audio = null;

function prepararSonido() {
  // El navegador solo deja sonar si se prepara al pulsar un botón
  if (audio === null && window.AudioContext) audio = new AudioContext();
  if (audio !== null && audio.state === "suspended") audio.resume();
}

function pitido(retraso, duracion) {
  if (audio === null || datos.sonidos === false) return;
  const oscilador = audio.createOscillator();
  const volumen = audio.createGain();
  oscilador.frequency.value = 880;
  volumen.gain.value = 0.3;
  oscilador.connect(volumen);
  volumen.connect(audio.destination);
  oscilador.start(audio.currentTime + retraso);
  oscilador.stop(audio.currentTime + retraso + duracion);
}

function avisarFin() {
  pitido(0, 0.2);
  pitido(0.35, 0.2);
  pitido(0.7, 0.6);
  if (navigator.vibrate) navigator.vibrate([300, 100, 300, 100, 600]);
}

async function mantenerPantalla(encender) {
  try {
    if (encender && bloqueoPantalla === null && navigator.wakeLock) {
      bloqueoPantalla = await navigator.wakeLock.request("screen");
    } else if (!encender && bloqueoPantalla !== null && !cronos.some(c => c.inicio !== null)) {
      await bloqueoPantalla.release();
      bloqueoPantalla = null;
    }
  } catch (error) {
    bloqueoPantalla = null; // si el móvil no lo permite, no pasa nada
  }
}

// ----- Cronómetro en las pruebas -----
// Cooper: cuenta atrás de 12 minutos · pruebas en segundos (plancha): cuenta hacia arriba
function cronoDePrueba(prueba) {
  const caja = document.getElementById("cronoPrueba");
  if (caja === null) return;
  if (prueba.id === "cooper") {
    crearCrono(caja, 12 * 60, {
      alTerminar: function () {
        document.getElementById("ultimoResultado").textContent = "⏱ ¡Tiempo! Escribe los metros que has recorrido.";
      }
    });
  } else if (prueba.unidad === "s") {
    crearCrono(caja, 0, {
      textoParar: "⏹ PARAR",
      alParar: function (hechos) {
        document.getElementById("campoValor").value = hechos;
      }
    });
  }
}

// ----- Descanso entre series (registro de entrenos) -----
let cronoDescanso = null;

document.getElementById("descansoOpciones").addEventListener("click", function (evento) {
  const segundos = Number(evento.target.dataset.descanso);
  if (!segundos) return;
  const caja = document.getElementById("cronoDescanso");
  cronoDescanso = crearCrono(caja, segundos, {});
  marchaCrono(cronoDescanso);
});

// Descanso libre: eliges tú los minutos y segundos (se recuerda el último)
document.getElementById("botonDescansoLibre").addEventListener("click", function () {
  const caja = document.getElementById("descansoLibre");
  caja.classList.toggle("oculto");
  const ultimo = datos.descansoLibre || 300;
  document.getElementById("libreMin").value = Math.floor(ultimo / 60);
  document.getElementById("libreSeg").value = ultimo % 60;
});

document.getElementById("botonEmpezarLibre").addEventListener("click", function () {
  const segundos = Number(document.getElementById("libreMin").value || 0) * 60 +
    Number(document.getElementById("libreSeg").value || 0);
  if (segundos <= 0) return;
  datos.descansoLibre = segundos;
  guardar();
  cronoDescanso = crearCrono(document.getElementById("cronoDescanso"), segundos, {});
  marchaCrono(cronoDescanso);
});
