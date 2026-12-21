// =====================================================
// SONIDOS: hechos con código (Web Audio), sin archivos
// Se pueden apagar en Ajustes (datos.sonidos = false)
// =====================================================
let ctxSonido = null;

function contextoAudio() {
  if (ctxSonido === null) {
    const Clase = window.AudioContext || window.webkitAudioContext;
    if (!Clase) return null;
    ctxSonido = new Clase();
  }
  if (ctxSonido.state === "suspended") ctxSonido.resume();
  return ctxSonido;
}

// Un tono: frecuencia, cuándo empieza, cuánto dura, tipo de onda, volumen y frecuencia final
function tono(f, inicio, duracion, tipo, volumen, fFinal) {
  const c = contextoAudio();
  if (c === null) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + inicio;
  o.type = tipo || "sine";
  o.frequency.setValueAtTime(f, t);
  if (fFinal) o.frequency.exponentialRampToValueAtTime(fFinal, t + duracion);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volumen || 0.25, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + duracion + 0.05);
}

// Un golpe de ruido filtrado (clics, sellos, teclas)
function ruido(inicio, duracion, volumen, filtro, q) {
  const c = contextoAudio();
  if (c === null) return;
  const n = c.createBufferSource();
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * duracion), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = b;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = filtro || 1200;
  f.Q.value = q || 1;
  const g = c.createGain(), t = c.currentTime + inicio;
  g.gain.setValueAtTime(volumen || 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  n.connect(f).connect(g).connect(c.destination);
  n.start(t);
}

function vibrar(patron) {
  if (navigator.vibrate) navigator.vibrate(patron);
}

const SONIDOS = {
  aviso: () => { tono(1046, 0, 0.09, "square", 0.08); tono(1046, 0.14, 0.09, "square", 0.08); },
  click: () => { tono(1800, 0, 0.03, "triangle", 0.2); ruido(0, 0.02, 0.15, 3000); },
  mision: () => { [523, 659, 784].forEach((f, i) => tono(f, i * 0.1, 0.6, "triangle", 0.18)); },
  record: () => { tono(1320, 0, 1.4, "sine", 0.2); tono(3643, 0, 0.8, "sine", 0.06); tono(7128, 0, 0.3, "sine", 0.03); },
  derrota: () => { tono(220, 0, 1.3, "sawtooth", 0.08, 70); tono(110, 0, 1.3, "sine", 0.25, 45); },
  castigo: () => {
    for (let k = 0; k < 3; k++) { tono(60, k * 0.9, 0.18, "sine", 0.5, 40); tono(55, k * 0.9 + 0.22, 0.25, "sine", 0.4, 38); }
    tono(330, 0, 2.4, "sine", 0.02);
  },
  // Combate: golpe que entra (seco y grave) y golpe bloqueado (metálico)
  golpe: () => { ruido(0, 0.09, 0.7, 380, 0.8); tono(95, 0, 0.28, "sine", 0.6, 42); ruido(0.03, 0.05, 0.25, 3200, 2); },
  bloqueo: () => { tono(1250, 0, 0.5, "triangle", 0.12); tono(1870, 0, 0.35, "triangle", 0.06); ruido(0, 0.03, 0.22, 5000, 4); },
  tecla: () => { ruido(0, 0.03, 0.2, 2500 + Math.random() * 1500, 3); },
  // Victoria contra un guardián: el sello (golpe seco y zumbido profundo)
  sello: () => {
    ruido(0, 0.12, 0.6, 180, 0.6); tono(70, 0, 0.3, "sine", 0.6, 40); ruido(0.02, 0.08, 0.25, 2200, 2);
    tono(110, 0.3, 2.6, "sine", 0.14); tono(165, 0.3, 2.6, "sine", 0.07); tono(220, 0.32, 2.4, "triangle", 0.03);
  }
};

function sonar(nombre) {
  if (typeof datos !== "undefined" && datos.sonidos === false) return;
  try { SONIDOS[nombre](); } catch (e) { /* sin sonido si el navegador no puede */ }
}

// El navegador no deja sonar nada hasta que tocas la pantalla.
// Los sonidos de "al abrir la app" esperan a tu primer toque.
let sonidosPendientes = [];
function sonarAlTocar(nombre) {
  if (!sonidosPendientes.includes(nombre)) sonidosPendientes.push(nombre);
}
document.addEventListener("pointerdown", function () {
  const lista = sonidosPendientes;
  sonidosPendientes = [];
  lista.forEach((nombre, i) => setTimeout(() => sonar(nombre), i * 600));
}, true);

// Avisos del Mando y latido de la Zona de Castigo (el latido, una vez al día)
function sonidosDelDia(hayAvisos, ahoraMismo) {
  const lanzar = ahoraMismo ? sonar : sonarAlTocar;
  if (hayAvisos) lanzar("aviso");
  if ((datos.castigo || datos.moribunda) && datos.ultimoLatido !== hoy()) {
    datos.ultimoLatido = hoy();
    guardar();
    if (ahoraMismo) setTimeout(() => sonar("castigo"), 600); else sonarAlTocar("castigo");
  }
}
