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
// 2. GUARDADO (en la memoria del navegador)
// =====================================================
const CLAVE = "elSistema";
let datos = JSON.parse(localStorage.getItem(CLAVE)) || { perfil: null, marcas: {} };

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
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

// =====================================================
// 4. PANTALLAS
// =====================================================
function mostrar(idPantalla) {
  document.getElementById("pantallaRegistro").classList.add("oculto");
  document.getElementById("pantallaPrueba").classList.add("oculto");
  document.getElementById("pantallaEstado").classList.add("oculto");
  document.getElementById(idPantalla).classList.remove("oculto");
}

// ----- Pantalla 1: Registro -----
document.getElementById("formRegistro").addEventListener("submit", function (evento) {
  evento.preventDefault();
  datos.perfil = {
    nombre: document.getElementById("nombre").value.trim(),
    edad: Number(document.getElementById("edad").value),
    peso: Number(document.getElementById("peso").value)
  };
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
  const perfil = datos.perfil;
  const hechas = pruebasCompletadas();

  document.getElementById("estadoNombre").textContent = "Cazador " + perfil.nombre;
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
    let sumaStats = 0;
    const nombresStats = Object.keys(STATS);
    for (const stat of nombresStats) {
      // Media de las pruebas de este stat
      let suma = 0;
      let cantidad = 0;
      for (const prueba of PRUEBAS) {
        if (prueba.stat === stat) {
          suma += puntosPrueba(prueba);
          cantidad++;
        }
      }
      const puntosStat = suma / cantidad;
      sumaStats += puntosStat;
      html += '<div class="fila-stat"><span>' + STATS[stat] + "</span><span>" + nombreRango(puntosStat) + "</span></div>";
    }
    rango.textContent = "RANGO: " + nombreRango(sumaStats / nombresStats.length).toUpperCase();
    stats.innerHTML = html;
    botonContinuar.classList.add("oculto");
  }

  // Lista de pruebas
  let lista = "";
  for (const prueba of PRUEBAS) {
    let resultado = "Pendiente";
    if (datos.marcas[prueba.id] !== undefined) {
      resultado = textoMarca(prueba) + " · " + nombreRango(puntosPrueba(prueba));
    }
    lista += '<div class="fila-stat"><span>' + prueba.nombre + "</span><span>" + resultado + "</span></div>";
  }
  document.getElementById("estadoPruebas").innerHTML = lista;

  mostrar("pantallaEstado");
}

// CONTINUAR PRUEBAS: va a la primera pendiente
document.getElementById("botonContinuar").addEventListener("click", function () {
  document.getElementById("ultimoResultado").textContent = "";
  abrirPrueba(primeraPendiente(0));
});

// REINICIAR: borra todo (pide confirmación)
document.getElementById("botonReiniciar").addEventListener("click", function () {
  if (confirm("¿Seguro? Se borrarán tu perfil y todas tus marcas.")) {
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
  mostrarEstado();
}