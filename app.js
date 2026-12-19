// ===== DATOS DEL JUEGO =====
const RANGOS = ["Hierro", "Bronce", "Plata", "Oro", "Platino", "Esmeralda", "Diamante", "Maestro"];
const DIVISIONES = ["IV", "III", "II", "I"];

// Marca mínima para entrar en cada rango (Hierro empieza en 0)
const MARCAS_FLEXIONES = [0, 10, 20, 30, 45, 60, 75, 90];
const MARCAS_DOMINADAS = [0, 1, 5, 10, 15, 20, 25, 30];

// ===== LÓGICA =====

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
  const division = Math.floor(progreso * 4);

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

// ===== PANTALLA =====
const formulario = document.getElementById("formulario");
const inputNombre = document.getElementById("nombre");
const titulo = document.getElementById("titulo");
const mensaje = document.getElementById("mensaje");
const formPrueba = document.getElementById("formPrueba");
const inputFlexiones = document.getElementById("flexiones");
const inputDominadas = document.getElementById("dominadas");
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

  // 1. Leer las marcas
  const flexiones = Number(inputFlexiones.value);
  const dominadas = Number(inputDominadas.value);

  // 2. Calcular los puntos de cada prueba
  const puntosFlexiones = calcularPuntos(flexiones, MARCAS_FLEXIONES);
  const puntosDominadas = calcularPuntos(dominadas, MARCAS_DOMINADAS);

  // 3. El stat CONTROL es la media de las dos pruebas
  const puntosControl = (puntosFlexiones + puntosDominadas) / 2;

  // 4. Mostrarlo en pantalla
  resultado.innerHTML =
    "Flexiones: " + flexiones + " → " + nombreRango(puntosFlexiones) + "<br>" +
    "Dominadas: " + dominadas + " → " + nombreRango(puntosDominadas) +
    "<span class='grande'>🤸 CONTROL: " + nombreRango(puntosControl).toUpperCase() + "</span>";
});