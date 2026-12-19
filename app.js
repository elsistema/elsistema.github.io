// ===== DATOS DEL JUEGO =====
const RANGOS = ["Hierro", "Bronce", "Plata", "Oro", "Platino", "Esmeralda", "Diamante", "Maestro"];
const DIVISIONES = ["IV", "III", "II", "I"];

// Marca mínima para entrar en cada rango (Hierro empieza en 0)
const MARCAS_FLEXIONES = [0, 10, 20, 30, 45, 60, 75, 90];

// ===== LÓGICA =====
function calcularRango(marca, marcas) {
  let rango = 0;
  for (let i = 0; i < marcas.length; i++) {
    if (marca >= marcas[i]) {
      rango = i;
    }
  }

  if (rango === RANGOS.length - 1) {
    return "Maestro";
  }

  const inicio = marcas[rango];
  const fin = marcas[rango + 1];
  const progreso = (marca - inicio) / (fin - inicio);
  const division = Math.floor(progreso * 4);

  return RANGOS[rango] + " " + DIVISIONES[division];
}

// ===== PANTALLA =====
const formulario = document.getElementById("formulario");
const inputNombre = document.getElementById("nombre");
const titulo = document.getElementById("titulo");
const mensaje = document.getElementById("mensaje");
const formPrueba = document.getElementById("formPrueba");
const inputFlexiones = document.getElementById("flexiones");
const resultado = document.getElementById("resultado");

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const nombre = inputNombre.value.trim();
  titulo.textContent = "Bienvenido, cazador " + nombre + ".";
  mensaje.textContent = "Comienza la Prueba de Despertar.";
  formulario.classList.add("oculto");
  formPrueba.classList.remove("oculto");
});

formPrueba.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const flexiones = Number(inputFlexiones.value);
  const rango = calcularRango(flexiones, MARCAS_FLEXIONES);
  resultado.textContent = flexiones + " flexiones → " + rango.toUpperCase();
});