// =====================================================
// 1. DATOS DEL JUEGO
// =====================================================
// Seguridad: si otra web mete Vencex dentro de un marco (para engañarte y que pulses), se sale del marco
// Única excepción: tu panel personal. La dirección la da el navegador, la otra web no puede falsearla
const PANELES = ["https://mi-panel-eta-coral.vercel.app", "http://localhost:8137"];
const EN_TU_PANEL = window.top !== window.self && !!location.ancestorOrigins && [...location.ancestorOrigins].every(o => PANELES.includes(o));
if (window.top !== window.self && !EN_TU_PANEL) {
  document.documentElement.style.display = "none";
  try { window.top.location = window.self.location.href; } catch (e) { /* el navegador no deja: la app queda oculta */ }
}

const VERSION = "10.38";
const NOMBRE_APP = "Vencex";
// Cómo te llama el Mando según tu rango global (antes de las pruebas: Iniciado)
const TRATAMIENTOS = ["Recluta", "Aspirante", "Luchador", "Guerrero", "Veterano", "Campeón", "Titán", "Leyenda"];

// Enlace al formulario de sugerencias (Google Forms). Vacío = no se enseña el botón.
const URL_SUGERENCIAS = "https://docs.google.com/forms/d/e/1FAIpQLSdMpD8afT8KUK02_3j__OoPs83E0WP5sfoKUoiW-FLUydQT_w/viewform";

const RANGOS = ["Hierro", "Bronce", "Plata", "Oro", "Platino", "Esmeralda", "Diamante", "Maestro"];
const DIVISIONES = ["IV", "III", "II", "I"];

const STATS = {
  fuerza: "💪 Fuerza",
  control: "🤸 Calistenia",
  resistencia: "🫁 Resistencia",
  potencia: "⚡ Potencia",
  movilidad: "🧘 Movilidad"
};

// tipo "normal": más es mejor · "menos": menos es mejor · "peso": kg + repeticiones
// edad: true si se aplica el coeficiente de edad
// lugar: "gimnasio", "casa" (sin material) o "ambos"
// marcas: mínimo para entrar en cada rango (de Hierro a Maestro), h = hombres, m = mujeres
const TODAS_LAS_PRUEBAS = [  {
    id: "cajon", stat: "movilidad", nombre: "Sit and reach (cajón)",
    tipo: "normal", unidad: "cm", edad: false, lugar: "ambos",
    instrucciones: "Sentado, piernas estiradas y pies contra un cajón o escalón. Estírate hacia delante todo lo que puedas.",
    calentamiento: "5 min de movimiento suave (caminar, círculos de cadera y brazos). Estira despacio, sin rebotes.",
    marcas: { h: [-20, -10, -5, 0, 5, 10, 15, 20], m: [-15, -5, 0, 5, 10, 15, 20, 25] }
  },
  {
    id: "hombros", stat: "movilidad", nombre: "Pase de hombros con pica",
    tipo: "menos", unidad: "cm", edad: false, lugar: "ambos",
    instrucciones: "Con un palo de escoba (o una toalla tensa) y los brazos rectos, pásalo por encima de la cabeza hasta la espalda y vuelve. Apunta los cm entre tus manos con el agarre más estrecho que consigas.",
    calentamiento: "5 min de movimiento suave (caminar, círculos de cadera y brazos). Estira despacio, sin rebotes.",
    marcas: { h: [150, 120, 105, 90, 80, 70, 60, 50], m: [140, 110, 95, 80, 70, 60, 50, 40] }
  },
  {
    id: "salto", stat: "potencia", nombre: "Salto de longitud",
    tipo: "normal", unidad: "cm", edad: true, lugar: "ambos",
    instrucciones: "Sin carrera y con los pies juntos. Haz 3 intentos y escribe el mejor, en cm.",
    calentamiento: "5 min de trote suave, 10 sentadillas y 3-4 saltos suaves de práctica.",
    marcas: { h: [0, 150, 180, 200, 220, 240, 260, 280], m: [0, 120, 145, 165, 185, 200, 215, 235] }
  },
  {
    id: "sentadilla", stat: "fuerza", nombre: "Sentadilla",
    tipo: "peso", unidad: "kg", edad: true, lugar: "gimnasio",
    instrucciones: "Un peso que muevas de 3 a 10 veces. Escribe el peso de la barra y discos (no el tuyo) y las repeticiones.",
    calentamiento: "5 min de cardio suave. Luego haz series de aproximación (series cortas y cada vez más pesadas, sin cansarte): 10 reps con la barra sola, 5 reps con la mitad del peso final, 3 reps con el 70 % y 1-2 reps con el 85 %. Descansa 2-3 min antes de la serie de verdad.",
    marcas: { h: [0, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.4], m: [0, 0.5, 0.75, 1, 1.2, 1.4, 1.6, 1.9] }
  },
  {
    id: "bulgara", stat: "fuerza", nombre: "Sentadilla búlgara",
    tipo: "normal", unidad: "reps", edad: true, lugar: "casa",
    instrucciones: "Pie de atrás en una silla. Máximo seguido con la pierna más débil.",
    calentamiento: "5 min de movimiento suave y 1 serie fácil de 8-10 repeticiones del ejercicio. Descansa 2 min.",
    marcas: { h: [0, 5, 10, 15, 20, 25, 30, 40], m: [0, 3, 7, 11, 15, 20, 25, 32] }
  },
  {
    id: "banca", stat: "fuerza", nombre: "Press banca",
    tipo: "peso", unidad: "kg", edad: true, lugar: "gimnasio",
    instrucciones: "Un peso que muevas de 3 a 10 veces. Escribe el peso de la barra y discos (no el tuyo) y las repeticiones. Si entrenas solo, deja siempre 1 repetición en la recámara.",
    calentamiento: "5 min de cardio suave. Luego haz series de aproximación (series cortas y cada vez más pesadas, sin cansarte): 10 reps con la barra sola, 5 reps con la mitad del peso final, 3 reps con el 70 % y 1-2 reps con el 85 %. Descansa 2-3 min antes de la serie de verdad.",
    marcas: { h: [0, 0.5, 0.75, 1, 1.2, 1.4, 1.6, 1.85], m: [0, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.25] }
  },
  {
    id: "fondos", stat: "fuerza", nombre: "Fondos en silla o banco",
    tipo: "normal", unidad: "reps", edad: true, lugar: "casa",
    instrucciones: "Manos en el borde de una silla estable, piernas estiradas. Baja hasta que los codos formen 90° y sube. Máximo seguido.",
    calentamiento: "5 min de movimiento suave y 1 serie fácil de 8-10 repeticiones del ejercicio. Descansa 2 min.",
    marcas: { h: [0, 5, 10, 15, 20, 30, 40, 50], m: [0, 3, 6, 10, 15, 20, 28, 35] }
  },
  {
    id: "muerto", stat: "fuerza", nombre: "Peso muerto",
    tipo: "peso", unidad: "kg", edad: true, lugar: "gimnasio",
    instrucciones: "Un peso que muevas de 3 a 10 veces. Escribe el peso de la barra y discos (no el tuyo) y las repeticiones.",
    calentamiento: "5 min de cardio suave. Luego haz series de aproximación (series cortas y cada vez más pesadas, sin cansarte): 10 reps con la barra sola, 5 reps con la mitad del peso final, 3 reps con el 70 % y 1-2 reps con el 85 %. Descansa 2-3 min antes de la serie de verdad.",
    marcas: { h: [0, 1, 1.25, 1.5, 1.85, 2.15, 2.5, 2.9], m: [0, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.4] }
  },
  {
    id: "puente", stat: "fuerza", nombre: "Puente de glúteo a una pierna",
    tipo: "normal", unidad: "reps", edad: true, lugar: "casa",
    instrucciones: "Boca arriba, una pierna en el aire. Sube la cadera con la otra. Máximo seguido con la pierna más débil.",
    calentamiento: "5 min de movimiento suave y 1 serie fácil de 8-10 repeticiones del ejercicio. Descansa 2 min.",
    marcas: { h: [0, 8, 12, 18, 25, 32, 40, 50], m: [0, 8, 12, 18, 25, 32, 40, 50] }
  },
  {
    id: "dominadas", stat: "control", nombre: "Dominadas estrictas",
    tipo: "normal", unidad: "reps", edad: true, lugar: "gimnasio",
    instrucciones: "Sin balanceo: barbilla por encima de la barra y brazos estirados abajo. Máximo seguido.",
    calentamiento: "Círculos de brazos, 10 flexiones fáciles y 20 s colgado de la barra. Descansa 2 min.",
    marcas: { h: [0, 1, 5, 10, 15, 20, 25, 30], m: [0, 1, 2, 4, 7, 10, 13, 17] }
  },
  {
    id: "plancha", stat: "control", nombre: "Plancha",
    tipo: "normal", unidad: "s", edad: true, lugar: "casa",
    instrucciones: "Antebrazos y puntas de los pies, cuerpo recto. Escribe los segundos que aguantas.",
    calentamiento: "Círculos de brazos y cadera, y 15 s de plancha suave. Descansa 2 min.",
    marcas: { h: [0, 30, 60, 90, 120, 150, 180, 240], m: [0, 20, 45, 75, 105, 135, 165, 210] }
  },
  {
    id: "flexiones", stat: "control", nombre: "Flexiones",
    tipo: "normal", unidad: "reps", edad: true, lugar: "ambos",
    instrucciones: "Cuerpo recto, baja hasta un puño del suelo y sube del todo. Seguidas, sin parar. Escribe cuántas haces bien.",
    calentamiento: "Círculos de brazos y muñecas y 5 flexiones suaves. Descansa 2 min.",
    marcas: { h: [0, 10, 20, 30, 45, 60, 75, 90], m: [0, 3, 8, 15, 25, 35, 45, 60] }
  },
  {
    id: "cooper", stat: "resistencia", nombre: "Test de Cooper",
    tipo: "normal", unidad: "m", edad: true, lugar: "ambos",
    instrucciones: "Corre 12 minutos y escribe los metros recorridos (con el GPS del móvil o en una pista).",
    calentamiento: "10 min de trote muy suave y movilidad de tobillos y cadera. Empieza a un ritmo que puedas mantener.",
    marcas: { h: [0, 1800, 2100, 2400, 2650, 2850, 3050, 3300], m: [0, 1500, 1800, 2000, 2200, 2400, 2600, 2800] }
  }
];

// Las pruebas de TU modalidad (gimnasio o casa). Se eligen al cargar tu perfil.
let PRUEBAS = TODAS_LAS_PRUEBAS.filter(p => p.lugar !== "casa");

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
// base: qué cantidad usa (0 empuje, 1 pierna, 2 core/tiempo, 3 movilidad) · f: multiplicador
// rodillas: versión si tu marca de flexiones es de 3 o menos · suave: versión para mayores de 45 (manda sobre la de rodillas) · Cada lista tiene un largo distinto (6, 7, 5, 4) para que las combinaciones no se repitan
// 10.39: escalera de versiones según la dificultad (Fácil / Medio / Difícil) y el rango (a partir de Oro y de Diamante, un peldaño más):
// facil: peldaño 0 (sin saltos, con apoyo) · (el ejercicio tal cual): peldaño 1 · dificil: peldaño 2 · experto: peldaño 3 o más
const EJERCICIOS = {
  empuje: [
    { nombre: "flexiones", tec: "flexiones", base: 0, f: 1,
      rodillas: { nombre: "flexiones con las rodillas apoyadas", tec: "rodillas" },
      facil: { nombre: "flexiones inclinadas (manos en una mesa o banco)", tec: "inclinadas", f: 1 },
      dificil: { nombre: "flexiones con los pies en una silla", tec: "declinadas", f: 0.6 },
      experto: { nombre: "flexiones arqueras por lado", tec: "arqueras", f: 0.25 } },
    { nombre: "flexiones de tríceps (manos juntas)", tec: "triceps", base: 0, f: 0.6,
      rodillas: { nombre: "flexiones de tríceps con las rodillas apoyadas" },
      facil: { nombre: "flexiones en la pared con las manos juntas", tec: "flexpared", f: 0.9 },
      dificil: { nombre: "flexiones de tríceps lentas (3 s bajando)", tec: "triceps", f: 0.45 },
      experto: { nombre: "flexiones de tríceps con los pies en una silla", tec: "declinadas", f: 0.35 } },
    { nombre: "flexiones en pica", tec: "pica", base: 0, f: 0.5,
      rodillas: { nombre: "flexiones inclinadas (manos en una mesa o banco)", tec: "inclinadas", f: 1 },
      facil: { nombre: "flexiones en la pared", tec: "flexpared", f: 1 },
      dificil: { nombre: "flexiones en pica con los pies en una silla", tec: "picaalta", f: 0.4 } },
    { nombre: "flexiones abiertas", tec: "abiertas", base: 0, f: 0.9,
      rodillas: { nombre: "flexiones abiertas con las rodillas apoyadas" },
      facil: { nombre: "flexiones abiertas en una mesa o banco", tec: "inclinadas", f: 1 },
      dificil: { nombre: "flexiones abiertas lentas (3 s bajando)", tec: "abiertas", f: 0.6 },
      experto: { nombre: "flexiones arqueras por lado", tec: "arqueras", f: 0.25 } },
    { nombre: "flexiones lentas (3 s bajando)", tec: "lentas", base: 0, f: 0.5,
      rodillas: { nombre: "flexiones lentas con las rodillas apoyadas (3 s bajando)" },
      facil: { nombre: "flexiones con las rodillas apoyadas", tec: "rodillas", f: 0.45 },
      dificil: { nombre: "flexiones con los pies en una silla", tec: "declinadas", f: 0.5 },
      experto: { nombre: "flexiones con los pies en una silla, lentas (3 s bajando)", tec: "declinadas", f: 0.4 } },
    { nombre: "fondos en silla", tec: "fondos", base: 0, f: 0.6,
      rodillas: { nombre: "fondos en silla con las rodillas dobladas", tec: "fondosfacil" },
      suave: { nombre: "flexiones inclinadas (manos en una mesa o banco)", tec: "inclinadas", f: 1 },
      facil: { nombre: "fondos en silla con las rodillas dobladas", tec: "fondosfacil", f: 0.6 },
      dificil: { nombre: "fondos en silla lentos (3 s bajando)", tec: "fondos", f: 0.5 },
      experto: { nombre: "fondos con los pies en otra silla", tec: "fondospies", f: 0.5 } }
  ],
  pierna: [
    { nombre: "sentadillas", tec: "sentadillas", base: 1, f: 1,
      facil: { nombre: "sentadillas a una silla (tocar y subir)", tec: "silla", f: 0.8 },
      dificil: { nombre: "sentadillas con pausa abajo (2 s)", tec: "sentadillas", f: 0.7 },
      experto: { nombre: "sentadillas con salto", tec: "sentsalto", f: 0.4 } },
    { nombre: "zancadas (total de las dos piernas)", tec: "zancadas", base: 1, f: 0.8,
      facil: { nombre: "subidas a un escalón agarrado a la barandilla (total)", tec: "escalon", f: 0.8 },
      dificil: { nombre: "zancadas con pausa abajo (total de las dos piernas)", tec: "zancadas", f: 0.7 },
      experto: { nombre: "zancadas con salto (total)", tec: "zancadasalto", f: 0.4 } },
    { nombre: "hip thrust en el suelo", tec: "hipthrust", base: 1, f: 1,
      dificil: { nombre: "hip thrust a una pierna, por pierna", tec: "puente", f: 0.35 },
      experto: { nombre: "hip thrust a una pierna, lentos (3 s bajando), por pierna", tec: "puente", f: 0.3 } },
    { nombre: "sentadillas sumo", tec: "sumo", base: 1, f: 1,
      facil: { nombre: "sentadillas sumo sin bajar mucho", tec: "sumo", f: 0.8 },
      dificil: { nombre: "sentadillas sumo con pausa abajo (2 s)", tec: "sumo", f: 0.7 } },
    { nombre: "sentadillas búlgaras por pierna (pie atrás en una silla)", tec: "bulgara", base: 1, f: 0.25,
      suave: { nombre: "sentadillas a una silla (tocar y subir)", tec: "silla", f: 1 },
      facil: { nombre: "sentadillas a una silla (tocar y subir)", tec: "silla", f: 0.8 },
      dificil: { nombre: "sentadillas búlgaras lentas por pierna (3 s bajando)", tec: "bulgara", f: 0.22 },
      experto: { nombre: "sentadillas a una pierna agarrado a una puerta, por pierna", tec: "pistol", f: 0.08 } },
    { nombre: "zancadas hacia atrás (total de las dos piernas)", tec: "zancadasatras", base: 1, f: 0.8,
      facil: { nombre: "sentadillas a una silla (tocar y subir)", tec: "silla", f: 0.8 },
      dificil: { nombre: "zancadas hacia atrás con pausa abajo (total)", tec: "zancadasatras", f: 0.7 },
      experto: { nombre: "zancadas hacia atrás lentas (3 s bajando, total)", tec: "zancadasatras", f: 0.6 } },
    { nombre: "de sentadilla en la pared (aguantando)", tec: "pared", base: 2, f: 0.75,
      facil: { nombre: "de sentadilla en la pared sin bajar mucho", tec: "pared", f: 0.6 },
      dificil: { nombre: "de sentadilla en la pared con los muslos paralelos al suelo", tec: "pared", f: 0.9 } }
  ],
  core: [
    { nombre: "de plancha", tec: "plancha", base: 2, f: 1,
      facil: { nombre: "de plancha con las rodillas apoyadas", tec: "planchar", f: 0.75 },
      dificil: { nombre: "de plancha levantando un pie, alternando", tec: "planchapie", f: 0.8 } },
    { nombre: "de hollow hold (barquito)", tec: "hollow", base: 2, f: 0.5,
      facil: { nombre: "de barquito con las rodillas dobladas", tec: "hollowfacil", f: 0.5 },
      dificil: { nombre: "de hollow hold (barquito) con los brazos por encima de la cabeza", tec: "hollow", f: 0.6 } },
    { nombre: "de plancha lateral por lado", tec: "lateral", base: 2, f: 0.5,
      facil: { nombre: "de plancha lateral con las rodillas apoyadas por lado", tec: "lateralrod", f: 0.5 },
      dificil: { nombre: "de plancha lateral por lado, brazo de arriba estirado al techo", tec: "lateral", f: 0.6 } },
    { nombre: "de superman (tumbado boca abajo)", tec: "superman", base: 2, f: 0.75,
      facil: { nombre: "de bird-dog (a cuatro patas, brazo y pierna contrarios), alternando", tec: "birddog", f: 1 },
      dificil: { nombre: "de superman con balanceo", tec: "superman", f: 0.75 } },
    { nombre: "de bicho muerto (dead bug), alternando lento", tec: "deadbug", base: 2, f: 1,
      facil: { nombre: "de bird-dog (a cuatro patas, brazo y pierna contrarios), alternando", tec: "birddog", f: 1 },
      dificil: { nombre: "de bicho muerto (dead bug) con pausa de 2 s en cada lado", tec: "deadbug", f: 1 } }
  ],
  movilidad: [
    { nombre: "de movilidad de cadera e isquios", tec: "movcadera", base: 3, f: 1 },
    { nombre: "de movilidad de hombros y espalda", tec: "movhombros", base: 3, f: 1 },
    { nombre: "de movilidad de tobillos y cadera", tec: "movtobillos", base: 3, f: 1 },
    { nombre: "de estiramientos de cuerpo completo", tec: "estiramientos", base: 3, f: 1 }
  ]
};

// Desde Oro: tope por tarea (repeticiones y minutos de core)
const TOPE_REPETICIONES = 30;
const TOPE_MINUTOS = 2;
const TOPE_POR_LADO = 12; // ejercicios «por pierna» o «por lado»
// Topes fijos por ejercicio (en repeticiones o, para el barquito, en minutos)
const TOPES_SEGURIDAD = { picaalta: 20, fondospies: 20, hollow: 1 };

// Ejercicios con salto: nunca salen en «Fácil»
const TECNICAS_CON_SALTO = ["sentsalto", "rana", "zancadasalto", "burpees", "jacks"];

// Las chicas hacen el 60 % en los ejercicios de brazos (base 0), según la proporción de las tablas de flexiones
const FACTOR_EMPUJE_MUJER = 0.6;

// Tarea extra según tu punto débil (el stat más bajo)
const EXTRAS = {
  fuerza: [
    { nombre: "zancadas por pierna", tec: "zancadas", base: 1, f: 0.35,
      facil: { nombre: "sentadillas a una silla (tocar y subir)", tec: "silla", f: 0.5 },
      dificil: { nombre: "zancadas con pausa abajo, por pierna", tec: "zancadas", f: 0.3 } },
    { nombre: "sentadillas búlgaras por pierna", tec: "bulgara", base: 1, f: 0.25,
      suave: { nombre: "sentadillas a una silla (tocar y subir)", tec: "silla", f: 0.5 },
      facil: { nombre: "sentadillas a una silla (tocar y subir)", tec: "silla", f: 0.5 },
      dificil: { nombre: "sentadillas búlgaras lentas por pierna (3 s bajando)", tec: "bulgara", f: 0.22 } },
    { nombre: "hip thrust a una pierna, por pierna", tec: "puente", base: 1, f: 0.25,
      facil: { nombre: "hip thrust en el suelo", tec: "hipthrust", f: 0.5 },
      dificil: { nombre: "hip thrust a una pierna, lentos (3 s bajando), por pierna", tec: "puente", f: 0.25 } }
  ],
  control: [
    { nombre: "de hollow hold (barquito)", tec: "hollow", base: 2, f: 0.5,
      facil: { nombre: "de barquito con las rodillas dobladas", tec: "hollowfacil", f: 0.5 },
      dificil: { nombre: "de hollow hold (barquito) con los brazos por encima de la cabeza", tec: "hollow", f: 0.6 } },
    { nombre: "flexiones en pica", tec: "pica", base: 0, f: 0.4,
      rodillas: { nombre: "flexiones inclinadas (manos en una mesa o banco)", tec: "inclinadas", f: 0.8 },
      facil: { nombre: "flexiones en la pared", tec: "flexpared", f: 0.8 },
      dificil: { nombre: "flexiones en pica con los pies en una silla", tec: "picaalta", f: 0.35 } },
    { nombre: "toques de hombro en plancha", tec: "toques", base: 0, f: 0.8,
      rodillas: { nombre: "toques de hombro con las rodillas apoyadas", tec: "toques" },
      facil: { nombre: "toques de hombro con las rodillas apoyadas", tec: "toques", f: 0.8 },
      dificil: { nombre: "toques de hombro en plancha, lentos (2 s cada uno)", tec: "toques", f: 0.6 } }
  ],
  resistencia: [
    { nombre: "burpees", tec: "burpees", base: 0, f: 0.75,
      suave: { nombre: "burpees suaves (sin salto ni flexión)", tec: "burpeesuave", f: 0.75 },
      facil: { nombre: "burpees suaves (sin salto ni flexión)", tec: "burpeesuave", f: 0.75 },
      dificil: { nombre: "burpees con flexión", tec: "burpees", f: 0.6 } },
    { nombre: "mountain climbers", tec: "climbers", base: 1, f: 1,
      facil: { nombre: "pasos de marcha rápida en el sitio (total)", tec: "marcha", f: 2 },
      dificil: { nombre: "mountain climbers cruzados (rodilla al codo contrario)", tec: "climbers", f: 0.8 } },
    { nombre: "jumping jacks", tec: "jacks", base: 1, f: 1.5,
      suave: { nombre: "jumping jacks sin salto (paso a un lado)", tec: "jackssuave", f: 1.5 },
      facil: { nombre: "jumping jacks sin salto (paso a un lado)", tec: "jackssuave", f: 1.5 },
      dificil: { nombre: "jumping jacks rápidos", tec: "jacks", f: 2 } }
  ],
  potencia: [
    { nombre: "sentadillas con salto", tec: "sentsalto", base: 1, f: 0.35,
      suave: { nombre: "levantarse rápido de una silla", tec: "sillarapida", f: 0.35 },
      facil: { nombre: "levantarse rápido de una silla", tec: "sillarapida", f: 0.35 },
      dificil: { nombre: "sentadillas con salto, aterrizando suave y con pausa abajo", tec: "sentsalto", f: 0.3 } },
    { nombre: "saltos de rana", tec: "rana", base: 1, f: 0.2,
      suave: { nombre: "sentadillas rápidas (sube lo más rápido que puedas)", tec: "rapidas", f: 0.35 },
      facil: { nombre: "sentadillas rápidas (sube lo más rápido que puedas)", tec: "rapidas", f: 0.35 } },
    { nombre: "zancadas con salto (total)", tec: "zancadasalto", base: 1, f: 0.3,
      suave: { nombre: "subidas controladas a un escalón, agarrado (total)", tec: "escalon", f: 0.5 },
      facil: { nombre: "subidas controladas a un escalón, agarrado (total)", tec: "escalon", f: 0.5 } }
  ],
  movilidad: [
    { nombre: "extra de estiramientos de isquios", tec: "isquios", base: 3, f: 0.5 },
    { nombre: "extra de movilidad de hombros", tec: "movhombros", base: 3, f: 0.5 },
    { nombre: "extra de movilidad de tobillos", tec: "movtobillos", base: 3, f: 0.5 }
  ]
};

// =====================================================
// JEFES (exámenes de ascenso): uno por cada salto de rango
// armadura: puntos extra que hay que superar (más alto = más difícil)
// =====================================================
const JEFES = [
  { // Hierro → Bronce
    nombre: "Soldado Ryan", armadura: 4,
    reto: "«Todos empiezan conmigo. Enséñame que no eres uno más.»",
    victoria: "«Pasa. Te lo has ganado.»",
    derrota: "«Todavía no. Vuelve cuando seas otro.»"
  },
  { // Bronce → Plata
    nombre: "Cabo Miller", armadura: 5,
    reto: "«Voy a contar cada repetición en voz alta. Y no se me escapa ninguna.»",
    victoria: "«…48, 49, 50. Ni una menos. Adelante.»",
    derrota: "«Has fallado una. Ya sabes lo que toca: volver a empezar.»"
  },
  { // Plata → Oro
    nombre: "Sargento Walker", armadura: 10,
    reto: "«No me gustan los discursos. Ni los míos ni los tuyos. Aquí solo hablan las marcas, así que deja de mirarme y empieza.»",
    victoria: "«Bien.»",
    derrota: "«No.»"
  },
  { // Oro → Platino
    nombre: "Teniente Jackson", armadura: 15,
    reto: "«¿Excusas? Yo también las tenía. Las dejé en la puerta. Haz lo mismo.»",
    victoria: "«¿Ves? La edad no tenía nada que decir.»",
    derrota: "«No es la edad. Es que aún no estás listo.»"
  },
  { // Platino → Esmeralda
    nombre: "Capitán Hayes", armadura: 20,
    reto: "«Enséñame tu técnica. Ella me dirá todo lo que necesito saber de ti.»",
    victoria: "«Técnica limpia. He leído todo lo que necesitaba.»",
    derrota: "«Tu técnica te delata. Corrígela y vuelve.»"
  },
  { // Esmeralda → Diamante
    nombre: "Comandante Brooks", armadura: 25,
    reto: "«Yo no me canso. Veamos cuánto aguantas tú.»",
    victoria: "«Por fin alguien me hace sudar.»",
    derrota: "«¿Cansado? Yo no.»"
  },
  { // Diamante → Maestro
    nombre: "Coronel Graves", armadura: 35,
    reto: "«Treinta años esperando en este peldaño. No me hagas perder el tiempo.»",
    victoria: "«Treinta años esperando… Lo has conseguido. Bienvenido a la cima, Leyenda.»",
    derrota: "«Por un punto o por cien, la Escala no perdona. Lo sé mejor que nadie.»"
  }
];

// =====================================================
// RIVALES DE DIVISIÓN (10.17): 3 por rango, del mismo grado que su guardián.
// Se enfrentan en IV → III, III → II y II → I. El paso al rango siguiente es contra el guardián (JEFES).
// la: true → se dice «la» (la Sargento Ibarra)
// =====================================================
const RIVALES = [
  [ // Hierro (antes de Soldado Ryan)
    { nombre: "Soldado Novak", num: "0101-N", perfil: "El que te recibe el primer día. Grita mucho, [[pero en el fondo quiere que pases.]]",
      reto: "«¿Primer día? Se nota. Vamos a ver de qué estás hecho.»", victoria: "«Vale. No eres de los que se van a la primera.»", derrota: "«Tranquilo. Aquí todos caen la primera vez.»" },
    { nombre: "Soldado Ortega", la: true, num: "0104-O", perfil: "Nunca ha faltado a un entrenamiento. [[Ni con fiebre ni con nieve.]]",
      reto: "«Yo no soy más fuerte que tú. Solo vengo todos los días.»", victoria: "«Sigue viniendo. Así se gana.»", derrota: "«Vuelve mañana. Y pasado. Y al otro.»" },
    { nombre: "Soldado Kane", num: "0109-K", perfil: "Le llaman «el Muro». [[Nadie le ha movido de su sitio en dos años.]]",
      reto: "«Para llegar a Ryan tienes que pasar por mí. Y yo no me muevo.»", victoria: "«Me has movido. Ryan te espera.»", derrota: "«El Muro sigue en pie.»" }
  ],
  [ // Bronce (antes de Cabo Miller)
    { nombre: "Cabo Duarte", num: "0201-D", perfil: "Siempre con el cronómetro en la mano. [[Mide hasta los descansos entre series.]]",
      reto: "«Tienes los segundos contados. Literalmente.»", victoria: "«Buen tiempo. Apuntado.»", derrota: "«Te has dormido entre series. Se nota.»" },
    { nombre: "Cabo Fischer", la: true, num: "0206-F", perfil: "Fue gimnasta. [[Se fija en cada rodilla que se mete hacia dentro.]]",
      reto: "«Rango completo o no cuenta. Aquí no se hacen medias repeticiones.»", victoria: "«Limpio. Así sí.»", derrota: "«Medias repeticiones, medios resultados.»" },
    { nombre: "Cabo Grant", num: "0211-G", perfil: "El más callado de Bronce. [[Dicen que fue Miller quien le enseñó a contar.]]",
      reto: "«Miller cuenta. Yo solo miro. Y lo veo todo.»", victoria: "«Miller va a estar contento contigo.»", derrota: "«Lo he visto. Todavía no.»" }
  ],
  [ // Plata (antes de Sargento Walker)
    { nombre: "Sargento Ibarra", la: true, num: "0302-I", perfil: "Dirige el calentamiento de toda la Plata. [[No se ha lesionado nunca.]]",
      reto: "«¿Has calentado? Porque yo sí. Y llevo una hora.»", victoria: "«Bien preparado. Eso es medio combate.»", derrota: "«Nadie gana con el cuerpo frío.»" },
    { nombre: "Sargento Petrov", num: "0318-P", perfil: "Levanta piedras en su pueblo desde niño. [[No sabe lo que es una máquina de gimnasio.]]",
      reto: "«Nada de máquinas. Hierro, suelo y tú.»", victoria: "«Tienes fuerza de verdad.»", derrota: "«Fuerza de máquina. Aquí no sirve.»" },
    { nombre: "Sargento Doyle", num: "0331-D", perfil: "La mano derecha de Walker. [[Habla todavía menos que él.]]",
      reto: "«…»", victoria: "«Pasa.»", derrota: "«Otra vez.»" }
  ],
  [ // Oro (antes de Teniente Jackson)
    { nombre: "Teniente Laurent", la: true, num: "0401-L", perfil: "Planifica cada entreno en una libreta. [[Lleva doce libretas llenas.]]",
      reto: "«Sin plan, solo te estás moviendo. ¿Cuál es el tuyo?»", victoria: "«Se nota que tienes un plan.»", derrota: "«Apúntalo todo y vuelve.»" },
    { nombre: "Teniente Okafor", num: "0403-O", perfil: "Corre cada mañana antes de entrar de guardia. [[Nunca ha dicho cuántos kilómetros.]]",
      reto: "«Aguantar es fácil los primeros cinco minutos. Veamos el resto.»", victoria: "«Aguantas. Bien.»", derrota: "«Te ha faltado fondo.»" },
    { nombre: "Teniente Sato", num: "0406-S", perfil: "Volvió de una lesión de espalda más fuerte que antes. [[Tardó un año entero.]]",
      reto: "«La paciencia también se entrena. Yo tuve un año para aprenderlo.»", victoria: "«Paciencia y constancia. Lo tienes.»", derrota: "«Paciencia. Yo también tardé.»" }
  ],
  [ // Platino (antes de Capitán Hayes)
    { nombre: "Capitana Lowe", la: true, num: "0507-L", perfil: "Graba cada serie y la ve a cámara lenta. [[Tiene más vídeos de sentadillas que fotos de vacaciones.]]",
      reto: "«Te estoy grabando. Que quede bonito.»", victoria: "«Esto lo guardo para enseñarlo.»", derrota: "«Míralo a cámara lenta. Ahí está el fallo.»" },
    { nombre: "Capitán Brandt", num: "0513-B", perfil: "Entrenó a la unidad de montaña. [[Sube corriendo lo que otros suben andando.]]",
      reto: "«Aquí arriba el aire pesa. ¿Lo notas?»", victoria: "«Te has hecho a la altura.»", derrota: "«Te falta aire. Baja y vuelve.»" },
    { nombre: "Capitán Silva", num: "0520-S", perfil: "Fue el rival de Hayes durante diez años. [[Nunca le ganó, pero nunca dejó de intentarlo.]]",
      reto: "«Si me ganas a mí, Hayes va a querer verte.»", victoria: "«Ve. Hayes te está esperando.»", derrota: "«Todavía no estás para Hayes.»" }
  ],
  [ // Esmeralda (antes de Comandante Brooks)
    { nombre: "Comandante Reed", la: true, num: "0551-R", perfil: "No usa reloj. [[Sabe la hora por cómo le late el corazón.]]",
      reto: "«Escucha tu respiración. Te va a decir que te rindas. Ignórala.»", victoria: "«La has ignorado. Bien hecho.»", derrota: "«Le has hecho caso a tu respiración.»" },
    { nombre: "Comandante Kerr", num: "0558-K", perfil: "Hace cada entreno dos veces: una por él y otra por quien no pudo. [[Nunca dice por quién.]]",
      reto: "«Yo entreno por dos. ¿Tú por cuántos?»", victoria: "«Hoy has entrenado por dos.»", derrota: "«Hoy no llegabas ni por uno.»" },
    { nombre: "Comandante Hale", num: "0566-H", perfil: "Lleva años a la sombra de Brooks. [[Dicen que una vez casi consiguió cansarle.]]",
      reto: "«Brooks no se cansa. Yo casi tampoco. ¿Y tú?»", victoria: "«Ni yo he podido cansarte. Brooks lo va a intentar.»", derrota: "«Cansado. Como todos.»" }
  ],
  [ // Diamante (antes de Coronel Graves)
    { nombre: "Coronela Wren", la: true, num: "0601-W", perfil: "La más joven en llegar a Diamante. [[Desde entonces nadie le ha batido un récord.]]",
      reto: "«Llegué aquí con 25 años. No me impresiona tu edad. Me impresionan las marcas.»", victoria: "«Me has impresionado.»", derrota: "«Todavía no me impresionas.»" },
    { nombre: "Coronel Rourke", num: "0605-R", perfil: "Dejó la Escala una vez y volvió. [[Tardó cinco años en recuperar lo perdido.]]",
      reto: "«Yo lo perdí todo una vez. No dejes que te pase.»", victoria: "«Esto ya no te lo quita nadie.»", derrota: "«Caer no es perderlo todo. Vuelve.»" },
    { nombre: "Coronel Thorne", num: "0609-T", perfil: "El escolta de Graves. [[Nadie llega a la cima sin pasar por él.]]",
      reto: "«Graves lleva treinta años esperando. Yo decido si le haces perder el tiempo.»", victoria: "«Pasa. Graves lleva mucho esperando a alguien como tú.»", derrota: "«Graves seguirá esperando.»" }
  ]
];

// =====================================================
// PUNTOS DE LIGA (PL) Y REGLAS
// =====================================================
const PL_MISION = 5;
const PL_EXTRA_ENTRENO = 5; // 10.26: si entrenas y además haces las 5 tareas
const PL_DESCANSO = 1;          // recuperación en tu día de descanso: 1 PL fijo (y +1 día de racha)
const PL_ENTRENO = 20;
const PL_RECORD = 10;
const DESCARGA_DIAS = 7;        // la semana de descarga dura 7 días
const DESCARGA_ESPERA = 28;     // y se puede repetir cada 4 semanas
const DESCARGA_FACTOR = 0.6;    // -40 % de volumen
const PL_SUFICIENTE = 2;      // misión con 3 o 4 tareas (sin multiplicador)
const PL_PARCIAL = 0;         // misión con 1 o 2 tareas: no da PL, pero te libra del castigo
const TAREAS_SUFICIENTES = 3; // tareas mínimas para sumar racha
const PL_VICTORIA = 30;          // vencer al guardián en un cambio de rango (Oro I → Platino IV)
const PL_VICTORIA_DIVISION = 15; // vencer al guardián entre divisiones (Oro IV → Oro III)
const PL_PARA_COMBATE = 100;     // PL ganados desde tu último combate para poder desafiar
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
const REPS_MINIMAS = 3;          // pruebas de peso: de 3 a 10 repeticiones
const REPS_COMBATE = 3;          // en combate: de 3 a 10 (igual que en los récords)
const MAX_FALLOS_AUSENCIA = 3;   // si no abres la app varios días, solo cuentan 3 fallos
const HORAS_CORREGIR = 24;      // una marca se puede corregir durante 24 horas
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
// TÉCNICA: explicación de cada prueba y ejercicio (botón ⓘ)
// =====================================================
const TECNICA = {
  cajon: { titulo: "Sit and reach", texto: "1. Siéntate en el suelo con las piernas estiradas y las plantas de los pies contra un cajón o un escalón.\n2. Pon una mano encima de la otra, con los brazos estirados.\n3. Échate hacia delante despacio, con las rodillas estiradas, y aguanta 2 segundos lo más lejos que llegues.\n4. Mide desde la punta de los pies:\n• Si no llegas: «No llego» y los cm que te faltan.\n• Si llegas o pasas: «Llego» y los cm que pasas (0 si llegas justo).\n❌ Rebotar o doblar las rodillas." },
  hombros: { titulo: "Pase de hombros con pica", texto: "La «pica» es un palo: vale uno de escoba o una toalla tensa.\n1. De pie, coge el palo por delante, con las manos muy separadas.\n2. Sin doblar los codos, súbelo por encima de la cabeza y bájalo hasta tocar el culo por detrás. Vuelve igual.\n3. Si lo consigues, junta un poco las manos y repite. Si cuesta, sepáralas más.\n4. Mide la distancia entre los pulgares en el agarre más estrecho con el que lo consigas.\n❌ Doblar los codos o forzar con dolor." },
  salto: { titulo: "Salto de longitud", texto: "1. Pies juntos detrás de una línea.\n2. Lleva los brazos atrás, flexiona y salta hacia delante con todo.\n3. Aterriza con los dos pies sin caerte hacia atrás.\n4. Mide desde la línea hasta el talón más atrasado. Mejor de 3 intentos.\n❌ Dar un paso o carrera antes de saltar." },
  sentadilla: { titulo: "Sentadilla con barra", texto: "1. Barra apoyada en la parte alta de la espalda (encima de los omóplatos, no en el cuello), pies a la anchura de los hombros.\n2. Baja sentándote hacia atrás, con la espalda recta y las rodillas en la dirección de las puntas de los pies.\n3. Baja hasta que la cadera quede a la altura de las rodillas o un poco más abajo.\n4. Sube empujando el suelo.\n⚖ Apunta el peso de la barra + discos, NO tu peso corporal.\n❌ Rodillas hacia dentro o espalda redondeada.\n🛟 Hazla dentro de un rack (la jaula de sentadillas) con las barras de seguridad un poco por debajo de tu punto más bajo: si no puedes subir, dejas la barra encima." },
  banca: { titulo: "Press banca", texto: "1. Tumbado en el banco, con los ojos justo debajo de la barra y los pies firmes en el suelo.\n2. Agarra la barra algo más ancho que los hombros y junta los omóplatos (como si sacaras pecho).\n3. Baja la barra controlada hasta tocar el pecho, a la altura de los pezones.\n4. Empuja hasta estirar los brazos.\n⚖ Apunta el peso de la barra + discos.\n❌ Rebotar la barra en el pecho o levantar el culo del banco.\n🛟 Sin compañero: 5-10 repeticiones y deja siempre 1 en la recámara." },
  muerto: { titulo: "Peso muerto", texto: "1. Barra sobre la mitad del pie, pies a la anchura de la cadera.\n2. Agarra la barra, espalda recta y pecho arriba.\n3. Sube empujando el suelo con las piernas, la barra pegada al cuerpo.\n4. Termina de pie, con la cadera estirada. Baja con la misma técnica.\n⚖ Apunta el peso de la barra + discos.\n❌ Espalda redondeada. Si se redondea, baja el peso." },
  dominadas: { titulo: "Dominadas estrictas", texto: "1. Cuélgate de la barra con las palmas mirando hacia delante y los brazos estirados.\n2. Sube hasta que la barbilla pase por encima de la barra.\n3. Baja controlado hasta estirar los brazos del todo.\n❌ No cuentan: balancearte, hacer kipping (impulsarte con la cadera, típico del CrossFit) ni las repeticiones a medias." },
  flexiones: { titulo: "Flexiones", texto: "1. Manos algo más abiertas que los hombros, cuerpo recto de la cabeza a los talones.\n2. Baja hasta que el pecho quede a un puño del suelo.\n3. Sube hasta estirar los brazos.\n❌ Cadera caída o subida, o no bajar del todo: no cuentan.\n💡 Si no puedes, hazlas con las rodillas apoyadas o con las manos en una silla." },
  cooper: { titulo: "Test de Cooper", texto: "1. Calienta bien.\n2. Pon un cronómetro de 12 minutos y una app de GPS (Strava, Google Fit…), o corre en una pista de 400 m contando vueltas.\n3. Corre (o anda si hace falta) la mayor distancia posible en 12 minutos.\n4. Escribe los metros.\n⚠ Si notas dolor en el pecho, mareo o falta de aire extrema, para." },
  bulgara: { titulo: "Sentadilla búlgara", texto: "1. De espaldas a una silla, apoya el empeine de un pie en ella.\n2. Adelanta el otro pie lo suficiente para que, al bajar, la rodilla de delante no pase mucho de la punta del pie.\n3. Baja hasta que la rodilla de atrás casi toque el suelo.\n4. Sube empujando con la pierna de delante.\n❌ Perder el equilibrio o apoyarse en la pierna de atrás." },
  fondos: { titulo: "Fondos en silla", texto: "1. Siéntate al borde de una silla estable (contra la pared) y pon las manos a los lados de la cadera.\n2. Saca la cadera hacia delante, piernas estiradas.\n3. Baja hasta que los codos formen 90°.\n4. Sube hasta estirar los brazos.\n❌ Bajar demasiado o con los hombros hacia delante." },
  puente: { titulo: "Puente de glúteo a una pierna", texto: "1. Tumbado boca arriba, una rodilla doblada y la otra pierna estirada en el aire.\n2. Empuja con el talón y sube la cadera hasta alinear rodilla, cadera y hombro.\n3. Aprieta el glúteo 1 segundo arriba y baja.\n❌ Arquear la zona lumbar o empujar con la punta del pie." },
  triceps: { titulo: "Flexiones de tríceps", texto: "Como una flexión normal, pero con las manos juntas bajo el pecho (los pulgares y los índices se tocan formando un rombo) y los codos pegados al cuerpo.\n💡 Más fácil: con las rodillas apoyadas." },
  pica: { titulo: "Flexiones en pica", texto: "1. Ponte en forma de V invertida: manos y pies en el suelo, piernas lo más estiradas posible y cadera muy alta.\n2. Dobla los codos y baja la cabeza hacia el suelo, por delante de las manos.\n3. Empuja hasta estirar los brazos.\nTrabaja los hombros." },
  abiertas: { titulo: "Flexiones abiertas", texto: "Como una flexión normal, con las manos bastante más abiertas que los hombros. Trabaja más el pecho." },
  sentadillas: { titulo: "Sentadilla sin peso", texto: "1. Pies a la anchura de los hombros.\n2. Baja como si te sentaras en una silla baja, con el pecho arriba y los talones en el suelo.\n3. Sube hasta estar de pie del todo." },
  zancadas: { titulo: "Zancadas", texto: "1. De pie, da un paso largo hacia delante.\n2. Baja hasta que la rodilla de atrás casi toque el suelo.\n3. Vuelve empujando con la pierna de delante y cambia de pierna." },
  hipthrust: { titulo: "Hip thrust en el suelo", texto: "1. Tumbado boca arriba, rodillas dobladas y pies en el suelo.\n2. Sube la cadera apretando los glúteos hasta alinear rodillas, cadera y hombros.\n3. Aguanta 1 segundo y baja." },
  sumo: { titulo: "Sentadilla sumo", texto: "Sentadilla con los pies muy abiertos y las puntas hacia fuera. Las rodillas siguen la dirección de los pies." },
  plancha: { titulo: "Plancha", texto: "1. Túmbate boca abajo y apóyate en los antebrazos (codos justo debajo de los hombros) y en las puntas de los pies.\n2. Sube la cadera hasta que el cuerpo quede recto como una tabla, de la cabeza a los talones.\n3. Aprieta el abdomen y los glúteos, y mira al suelo.\n4. En la prueba: pon un cronómetro y aguanta todo lo que puedas. Se acaba cuando la cadera cae o sube claramente.\n❌ Cadera caída (te duele la zona lumbar) o culo en pico." },
  hollow: { titulo: "Hollow hold (barquito)", texto: "1. Tumbado boca arriba, aprieta el abdomen para pegar la zona lumbar (la parte baja de la espalda) al suelo.\n2. Levanta del suelo las piernas estiradas, los hombros y los brazos estirados por encima de la cabeza: el cuerpo queda curvado como un plátano.\n3. Aguanta sin que la zona lumbar se despegue.\n💡 Más fácil: con las rodillas dobladas y los brazos junto al cuerpo." },
  lateral: { titulo: "Plancha lateral", texto: "Túmbate de lado y apóyate en un antebrazo (codo debajo del hombro) y en el lateral del pie. Sube la cadera hasta que el cuerpo quede recto y aguanta. Luego cambia de lado." },
  superman: { titulo: "Superman", texto: "Tumbado boca abajo, con los brazos estirados por delante, levanta a la vez los brazos, el pecho y las piernas unos centímetros del suelo. Aguanta mirando al suelo." },
  movcadera: { titulo: "Movilidad de cadera e isquios", texto: "Reparte el tiempo entre estos ejercicios:\n• Bisagra de pie (10 reps): piernas casi estiradas, echa el culo hacia atrás y baja las manos por las piernas hasta las espinillas, con la espalda recta. Sube.\n• Estiramiento de isquios sentado (30 s por pierna): sentado, una pierna estirada y la otra doblada; lleva el pecho hacia la rodilla estirada.\n• Paloma (30 s por lado): desde cuatro patas, lleva una rodilla hacia delante entre las manos, con la pierna doblada y cruzada bajo el cuerpo; estira la otra pierna hacia atrás y baja la cadera. Se nota en el glúteo.\n• Círculos de cadera (10 por lado): a cuatro patas, levanta una rodilla hacia un lado y dibuja círculos grandes con ella." },
  movhombros: { titulo: "Movilidad de hombros y espalda", texto: "Reparte el tiempo entre estos ejercicios:\n• Pase de hombros con palo (10 reps): brazos rectos, pasa un palo por encima de la cabeza hasta la espalda y vuelve.\n• Gato-vaca (10 reps): a cuatro patas, arquea la espalda hacia arriba como un gato enfadado metiendo la barbilla, y luego húndela mirando hacia delante.\n• Rotaciones de espalda o «libro abierto» (10 por lado): túmbate de lado con las rodillas dobladas hacia delante, a la altura de la cadera, y los dos brazos estirados delante, palma con palma. Sin mover las rodillas del suelo, lleva el brazo de arriba por encima de ti, dibujando un arco, hasta apoyarlo (o acercarlo) al suelo del otro lado: el pecho mira al techo. Sigue la mano con la mirada, aguanta 2 segundos y vuelve despacio.\n• Colgarte de una barra (20 s), si tienes: cuelga con los brazos estirados y relaja los hombros." },
  movtobillos: { titulo: "Movilidad de tobillos y cadera", texto: "Reparte el tiempo entre estos ejercicios:\n• Rodilla a la pared (10 por pierna): de pie frente a una pared, un pie a un palmo de ella; lleva la rodilla a tocar la pared sin levantar el talón del suelo.\n• Sentadilla profunda aguantada (30 s): baja todo lo que puedas en sentadilla con los talones en el suelo y aguanta; puedes agarrarte a algo.\n• Zancada baja (30 s por lado): una rodilla apoyada en el suelo y el otro pie delante; lleva la cadera hacia delante hasta notar el estiramiento delante de la cadera de atrás." },
  estiramientos: { titulo: "Estiramientos de cuerpo completo", texto: "30 segundos cada uno, respirando lento y sin rebotes:\n• Cuello: inclina la oreja hacia el hombro, un lado y luego el otro.\n• Hombro: cruza un brazo estirado por delante del pecho y apriétalo con el otro.\n• Pecho: apoya la palma en una pared con el brazo estirado y gira el cuerpo hacia el otro lado.\n• Espalda: a cuatro patas, siéntate sobre los talones con los brazos estirados hacia delante (postura del niño).\n• Isquios: de pie, piernas estiradas, baja las manos hacia los pies.\n• Cuádriceps: de pie, coge un pie con la mano y llévalo al culo.\n• Gemelos: manos en una pared, una pierna atrás estirada con el talón en el suelo." },
  toques: { titulo: "Toques de hombro en plancha", texto: "En posición de flexión con los brazos estirados, toca el hombro contrario con una mano y luego con la otra, sin mover la cadera. Cada toque cuenta 1." },
  burpees: { titulo: "Burpees", texto: "1. Agáchate y apoya las manos.\n2. Lleva los pies atrás de un salto (posición de flexión).\n3. Vuelve los pies hacia las manos.\n4. Salta arriba con los brazos estirados." },
  climbers: { titulo: "Mountain climbers", texto: "En posición de flexión con los brazos estirados, lleva una rodilla al pecho y vuelve, y luego la otra, rápido, como si corrieras en el suelo. Cada rodilla cuenta 1." },
  jacks: { titulo: "Jumping jacks", texto: "Salta abriendo piernas y brazos por encima de la cabeza, y vuelve a cerrar. Ritmo constante." },
  sentsalto: { titulo: "Sentadillas con salto", texto: "Baja en sentadilla y salta hacia arriba con fuerza. Aterriza suave, con las rodillas dobladas, y encadena." },
  inclinadas: { titulo: "Flexiones inclinadas", texto: "Manos en el borde de una mesa, un banco o la encimera, a la anchura de los hombros. Cuerpo recto de la cabeza a los talones. Baja el pecho hasta el borde y empuja.\n💡 Cuanto más alto el apoyo, más fácil." },
  silla: { titulo: "Sentadilla a una silla", texto: "De pie delante de una silla, pies a la anchura de las caderas. Baja controlando hasta tocar la silla con el culo, sin dejarte caer ni sentarte del todo, y sube.\n❌ Que las rodillas se vayan hacia dentro." },
  burpeesuave: { titulo: "Burpee suave", texto: "Agáchate, apoya las manos, lleva los pies atrás de uno en uno hasta la plancha, vuelve a traerlos de uno en uno y ponte de pie. Sin flexión y sin salto." },
  rapidas: { titulo: "Sentadilla rápida", texto: "Sentadilla normal: baja controlando y sube lo más rápido que puedas, hasta ponerte de puntillas. Sin saltar." },
  escalon: { titulo: "Subida rápida a un escalón", texto: "Sube a un escalón firme con una pierna, sube la otra, y baja. Alterna la pierna que empieza. Rápido pero controlado. Cada subida cuenta 1.\n💡 Agárrate a la barandilla si lo necesitas." },
  rana: { titulo: "Saltos de rana", texto: "Desde sentadilla, salta hacia delante lo más lejos posible con los dos pies. Aterriza suave y vuelve a empezar." },
  zancadasalto: { titulo: "Zancadas con salto", texto: "Desde una zancada, salta y cambia de pierna en el aire. Aterriza suave. Cada aterrizaje cuenta 1." },
  rodillas: { titulo: "Flexiones con las rodillas apoyadas", texto: "1. Rodillas en el suelo (encima de una toalla si te molestan) y manos algo más abiertas que los hombros.\n2. Cuerpo recto de la cabeza a las rodillas, sin doblar la cadera.\n3. Baja hasta que el pecho quede a un puño del suelo y sube hasta estirar los brazos.\n💡 Cuando hagas más de 3 flexiones normales seguidas, repite la prueba de flexiones: la misión volverá a las normales." },
  lentas: { titulo: "Flexiones lentas", texto: "Flexión normal, pero bajando muy despacio: cuenta 3 segundos hasta abajo y sube a ritmo normal.\n💡 Más fácil: con las rodillas apoyadas." },
  fondosfacil: { titulo: "Fondos en silla (fácil)", texto: "Como los fondos en silla, pero con las rodillas dobladas y los pies cerca de la silla: las piernas ayudan a subir.\n1. Manos en el borde de una silla estable (contra la pared).\n2. Baja hasta que los codos formen 90° y sube.\n❌ Bajar demasiado o con los hombros hacia delante." },
  zancadasatras: { titulo: "Zancadas hacia atrás", texto: "1. De pie, da un paso largo hacia atrás.\n2. Baja hasta que la rodilla de atrás casi toque el suelo, con el peso en la pierna de delante.\n3. Vuelve empujando con la pierna de delante y cambia de pierna.\n💡 Cargan menos la rodilla que las zancadas hacia delante." },
  pared: { titulo: "Sentadilla en la pared", texto: "1. Espalda apoyada en una pared y pies un paso por delante, a la anchura de las caderas.\n2. Baja deslizando la espalda hasta que las rodillas formen más o menos 90°, como si estuvieras sentado en una silla invisible.\n3. Aguanta. Si no llegas, para un momento y sigue hasta completar el tiempo.\n💡 Más fácil: no bajes tanto." },
  deadbug: { titulo: "Bicho muerto (dead bug)", texto: "1. Tumbado boca arriba, brazos estirados hacia el techo y rodillas dobladas a 90° en el aire.\n2. Pega la zona lumbar al suelo apretando el abdomen.\n3. Estira despacio un brazo hacia atrás y la pierna contraria hacia delante, sin tocar el suelo. Vuelve y cambia de lado.\n❌ Que la zona lumbar se despegue del suelo." },
  sillarapida: { titulo: "Levantarse rápido de una silla", texto: "1. Sentado en una silla estable (contra la pared), pies a la anchura de las caderas y brazos cruzados en el pecho.\n2. Levántate lo más rápido que puedas hasta quedar de pie del todo.\n3. Siéntate despacio y controlado. Cada vez que te levantas cuenta 1." },
  jackssuave: { titulo: "Jumping jacks sin salto", texto: "En vez de saltar, abre un pie hacia un lado mientras subes los brazos por encima de la cabeza, y vuelve. Luego con el otro pie. Ritmo constante." },
  flexpared: { titulo: "Flexiones en la pared", texto: "1. De pie frente a una pared, a un paso largo de ella.\n2. Apoya las manos en la pared a la altura del pecho, algo más abiertas que los hombros.\n3. Con el cuerpo recto, dobla los codos y acerca el pecho a la pared.\n4. Empuja hasta estirar los brazos.\n💡 Cuanto más lejos pongas los pies, más difícil." },
  declinadas: { titulo: "Flexiones con los pies en una silla", texto: "1. Pon los pies encima de una silla estable (contra la pared) y las manos en el suelo, algo más abiertas que los hombros.\n2. Cuerpo recto de la cabeza a los talones.\n3. Baja hasta que el pecho quede a un puño del suelo y sube.\n❌ Que la cadera se caiga." },
  arqueras: { titulo: "Flexiones arqueras", texto: "1. Posición de flexión con las manos muy abiertas.\n2. Baja hacia una mano doblando ese brazo, mientras el otro se queda estirado hacia un lado.\n3. Sube y repite hacia el otro lado. Cada lado cuenta 1.\n💡 Más fácil: con las rodillas apoyadas." },
  picaalta: { titulo: "Flexiones en pica con los pies en una silla", texto: "1. Pies encima de una silla estable y manos en el suelo, con la cadera muy alta: el cuerpo forma una V invertida.\n2. Dobla los codos y baja la cabeza hacia el suelo, por delante de las manos.\n3. Empuja hasta estirar los brazos.\nTrabaja mucho los hombros. ❌ Bajar sin control." },
  fondospies: { titulo: "Fondos con los pies en otra silla", texto: "1. Manos en el borde de una silla estable (contra la pared) y los talones encima de otra silla, piernas estiradas.\n2. Baja hasta que los codos formen 90°.\n3. Sube hasta estirar los brazos.\n❌ Bajar demasiado o con los hombros hacia delante." },
  pistol: { titulo: "Sentadilla a una pierna agarrado", texto: "1. De pie junto a una puerta abierta o un marco, agárrate con una o dos manos.\n2. Levanta una pierna estirada hacia delante.\n3. Baja despacio sobre la otra pierna, llevando la cadera atrás, todo lo que puedas controlar.\n4. Sube ayudándote lo justo con los brazos.\n❌ Que la rodilla se vaya hacia dentro." },
  marcha: { titulo: "Marcha rápida en el sitio", texto: "Camina en el sitio subiendo las rodillas hasta la altura de la cadera y moviendo los brazos. Ritmo rápido, sin saltar. Cada paso cuenta 1.\n💡 Sin impacto: no molesta a los vecinos." },
  birddog: { titulo: "Bird-dog", texto: "1. A cuatro patas: manos debajo de los hombros y rodillas debajo de la cadera.\n2. Estira a la vez un brazo hacia delante y la pierna contraria hacia atrás, hasta que queden en línea con la espalda.\n3. Aguanta 2 segundos, vuelve y cambia de lado.\n❌ Arquear la zona lumbar o girar la cadera." },
  planchar: { titulo: "Plancha con las rodillas apoyadas", texto: "1. Apóyate en los antebrazos (codos debajo de los hombros) y en las rodillas.\n2. Cuerpo recto de la cabeza a las rodillas: no dobles la cadera.\n3. Aprieta el abdomen y aguanta mirando al suelo.\n💡 Cuando te resulte fácil, pasa a la plancha normal." },
  hollowfacil: { titulo: "Barquito fácil", texto: "1. Tumbado boca arriba, pega la zona lumbar al suelo apretando el abdomen.\n2. Levanta las rodillas dobladas, los hombros y los brazos, estirados junto al cuerpo.\n3. Aguanta sin que la zona lumbar se despegue." },
  lateralrod: { titulo: "Plancha lateral con las rodillas apoyadas", texto: "Túmbate de lado con las rodillas dobladas hacia atrás. Apóyate en un antebrazo (codo debajo del hombro) y en la rodilla, y sube la cadera hasta que el cuerpo quede recto de la cabeza a las rodillas. Aguanta y cambia de lado." },
  planchapie: { titulo: "Plancha levantando un pie", texto: "En plancha sobre los antebrazos, levanta un pie unos centímetros sin mover la cadera, aguanta 2 segundos y cambia de pie. Sigue alternando todo el tiempo.\n❌ Girar o subir la cadera." },
  isquios: { titulo: "Estiramiento de isquios", texto: "Sentado en el suelo con una pierna estirada y la otra doblada, lleva el pecho hacia la rodilla estirada con la espalda recta, hasta notar tirantez detrás del muslo. 30 s por pierna, varias veces. Sin rebotes." }
};

// =====================================================
// REGISTRO DE ENTRENOS
// =====================================================
const TIPOS_ENTRENO = [
  { id: "piernas", nombre: "🦵 Piernas", grupos: ["piernas"] },
  { id: "pecho", nombre: "🫀 Pecho", grupos: ["empuje"] },
  { id: "empuje", nombre: "🫸 Empuje", grupos: ["empuje"] },
  { id: "tiron", nombre: "🪢 Tirón", grupos: ["tiron"] },
  { id: "cardio", nombre: "🏃 Cardio", grupos: ["cardio"] },
  { id: "wod", nombre: "⏱ WOD", grupos: [] },
  { id: "completo", nombre: "💥 Cuerpo completo", grupos: ["piernas", "empuje", "tiron", "core"] },
  { id: "otro", nombre: "✏ Otro", grupos: [] }
];

// Deportes (10.15): cuentan como entreno si duran al menos MIN_DEPORTE minutos en total
const DEPORTES = [
  { id: "padel", nombre: "🎾 Pádel" },
  { id: "futbol", nombre: "⚽ Fútbol" },
  { id: "tenis", nombre: "🎾 Tenis" },
  { id: "baloncesto", nombre: "🏀 Baloncesto" },
  { id: "natacion", nombre: "🏊 Natación" },
  { id: "ciclismo", nombre: "🚴 Ciclismo" },
  { id: "escalada", nombre: "🧗 Escalada" },
  { id: "combate", nombre: "🥊 Artes marciales" },
  { id: "voley", nombre: "🏐 Vóley" },
  { id: "otrodeporte", nombre: "✏ Otro deporte" }
];
const MIN_DEPORTE = 30;

// Ejercicios típicos. Los de cardio se apuntan en minutos y km.
const CATALOGO = {
  piernas: { nombre: "Piernas", ejercicios: ["Sentadilla", "Prensa", "Peso muerto", "Peso muerto rumano", "Zancadas", "Sentadilla búlgara",
    "Extensión de cuádriceps", "Curl femoral", "Hip thrust", "Gemelos"] },
  empuje: { nombre: "Pecho y empuje", ejercicios: ["Press banca", "Press inclinado", "Press militar", "Press con mancuernas", "Aperturas",
    "Fondos", "Extensión de tríceps"] },
  tiron: { nombre: "Tirón", ejercicios: ["Dominadas", "Jalón al pecho", "Remo con barra", "Remo con mancuerna", "Remo en polea",
    "Face pull", "Curl de bíceps"] },
  core: { nombre: "Core", ejercicios: ["Plancha", "Rueda abdominal", "Elevaciones de piernas"] },
  cardio: { nombre: "Cardio", ejercicios: ["Correr", "Bici", "Remo (máquina)", "Elíptica", "Comba"] }
};

// =====================================================
// FRASES DEL DÍA (pantalla Hoy). La palabra entre *asteriscos* se resalta.
// =====================================================
const FRASES = [
  "El dolor de hoy es la *fuerza* de mañana.",
  "Nadie viene a salvarte. *Levántate* y entrena.",
  "La *disciplina* hace lo que la motivación solo promete.",
  "Un día normal más. Así se construye lo *extraordinario*.",
  "Cansado no es lo mismo que *acabado*.",
  "El peldaño no se mueve. *Tú sí*.",
  "Lo difícil de hoy será tu *calentamiento* de mañana.",
  "Hoy no hace falta ganar. Hace falta *presentarse*.",
  "Cada repetición es un voto por *quien quieres ser*.",
  "Los guardianes no esperan a nadie. *Prepárate*.",
  "Las excusas no levantan *peso*.",
  "La *constancia* vence al talento que no entrena.",
  "Firme. Constante. *Imparable*.",
  "No pares cuando estés cansado. Para cuando hayas *terminado*.",
  "Tu único rival es quien eras *ayer*.",
  "Pequeño pero diario. Así se sube la *Escala*.",
  "El Mando no regala nada. Por eso *vale tanto*.",
  "Que tu llama no se apague por un día *fácil*.",
  "Encaja hoy una pieza. Mañana, *otra*.",
  "La cima no tiene atajos. Solo *escalones*."
];

// =====================================================
// EXPEDIENTES DE LOS GUARDIANES (pantalla de combate)
// El texto entre [[corchetes dobles]] sale tachado hasta que vences (o superas) a ese guardián.
// =====================================================
const EXPEDIENTES = [
  { num: "0118-R", perfil: "El primero que todos encuentran. [[Vigila la puerta desde el primer día de la Escala]] y nunca ha dejado pasar a nadie que no lo mereciera. [[Dicen que recuerda el nombre de cada aspirante que ha tumbado.]]" },
  { num: "0215-M", perfil: "Cuenta cada repetición en voz alta. [[Si fallas una, vuelves a empezar.]] [[Fue el más rápido de su promoción hasta que una lesión le paró en seco.]]" },
  { num: "0347-W", perfil: "Habla poco. No le hace falta. [[Lleva veinte años en la puerta del Oro]] y nunca repite una orden. [[Nadie sabe por qué se quedó.]]" },
  { num: "0409-J", perfil: "Llegó a Platino con 40 años. [[Dice que la edad es una excusa con buena prensa.]] [[Entrena cada mañana antes de que salga el sol.]]" },
  { num: "0526-H", perfil: "Lee tu técnica como un libro abierto. [[Con un solo gesto ya sabe dónde vas a fallar.]] [[Corrigió a cien guerreros antes de aceptar el puesto.]]" },
  { num: "0574-B", perfil: "Nadie recuerda haberle visto cansado. [[Corrió tres días sin parar para sacar a su escuadra de la niebla.]] [[Desde entonces no se sienta nunca.]]" },
  { num: "0612-G", perfil: "El último guardián. [[Perdió su combate contra la Escala por un solo punto]] y lleva treinta años esperando a alguien que lo consiga. [[Dicen que una vez fue el mejor guerrero de la Escala.]]" }
];
