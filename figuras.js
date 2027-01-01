// =====================================================
// MUÑEQUITOS: un muñeco gris que hace cada ejercicio (sin imágenes: líneas)
// De lado: c cabeza, n hombro, e codo, w mano, p cadera, k rodilla, f pie.
// De frente o de espaldas: s/s2 hombros y e2,w2,k2,f2 del otro lado. b = disco de la barra.
// Cada figura tiene 2 o más posturas y va y vuelve entre ellas (o en bucle).
// =====================================================
const LADO = [["w", "e", "n", "p", "k", "f"]];
const FRENTE = [["w", "e", "s", "s2", "e2", "w2"], ["n", "p"], ["f", "k", "p", "k2", "f2"]];
const OTRA_PIERNA = [["p", "k2", "f2"]];
const OTRO_BRAZO = [["n", "e2", "w2"]];
const SILLA = [[12, 66, 32, 66], [14, 66, 14, 90], [30, 66, 30, 90], [14, 66, 14, 44]];
// Silla a la derecha (para apoyar los pies)
const SILLA_DCHA = [[70, 66, 90, 66], [72, 66, 72, 90], [88, 66, 88, 90]];
const MESA = [[8, 60, 32, 60], [12, 60, 12, 90], [28, 60, 28, 90]];

// Posturas que se repiten
const DE_PIE = { c: [50, 19], n: [50, 28], e: [50, 40], w: [50, 52], p: [50, 54], k: [50, 72], f: [50, 90] };
const DE_PIE_FRENTE = { c: [50, 19], n: [50, 28], s: [43, 29], s2: [57, 29], e: [41, 40], w: [40, 51], e2: [59, 40], w2: [60, 51],
  p: [50, 54], k: [47, 72], f: [46, 90], k2: [53, 72], f2: [54, 90] };
const FLEX_ARRIBA = { c: [21, 58], n: [30, 64], e: [29, 76], w: [29, 88], p: [57, 74], k: [72, 80], f: [87, 87] };
const FLEX_ABAJO = { c: [20, 78], n: [29, 82], e: [38, 76], w: [31, 88], p: [57, 84], k: [72, 86], f: [87, 87] };
const SENT_ARRIBA = { c: [50, 19], n: [50, 28], e: [61, 29], w: [73, 29], p: [50, 54], k: [50, 72], f: [50, 90] };
const SENT_ABAJO = { c: [61, 42], n: [57, 50], e: [68, 50], w: [80, 50], p: [42, 71], k: [59, 75], f: [50, 90] };
const SENT_SALTO = { c: [50, 9], n: [50, 18], e: [59, 12], w: [65, 2], p: [50, 44], k: [50, 62], f: [50, 78] };
const ZANCADA = { c: [48, 37], n: [48, 46], e: [42, 57], w: [48, 68], p: [48, 72], k: [66, 72], f: [66, 90], k2: [38, 86], f2: [24, 88] };
const ZANCADA_PIE = { c: [50, 19], n: [50, 28], e: [43, 40], w: [50, 52], p: [50, 54], k: [50, 72], f: [50, 90], k2: [50, 72], f2: [50, 90] };
const SALTO_A = { c: [41, 42], n: [36, 50], e: [26, 56], w: [17, 61], p: [24, 69], k: [38, 75], f: [30, 90] };
const SALTO_M = { c: [58, 22], n: [52, 30], e: [62, 31], w: [72, 29], p: [44, 52], k: [58, 60], f: [52, 74] };
const SALTO_B = { c: [82, 44], n: [76, 51], e: [84, 58], w: [90, 66], p: [64, 70], k: [80, 75], f: [72, 90] };
const PUENTE_ABAJO = { c: [17, 83], n: [26, 87], e: [36, 88], w: [47, 88], p: [50, 87], k: [64, 72], f: [72, 88] };
const PUENTE_ARRIBA = { c: [17, 83], n: [26, 87], e: [36, 88], w: [47, 88], p: [50, 72], k: [66, 70], f: [72, 88] };

const FIGURAS = {
  // ---------- PRUEBAS ----------
  cajon: { props: [[80, 90, 80, 74], [80, 74, 94, 74], [94, 74, 94, 90]],
    poses: [{ c: [34, 54], n: [35, 63], e: [43, 73], w: [52, 78], p: [36, 88], k: [56, 88], f: [77, 87] },
            { c: [58, 69], n: [51, 74], e: [63, 79], w: [75, 81], p: [36, 88], k: [56, 88], f: [77, 87] }] },
  hombros: { // con un palo: de delante, por encima de la cabeza, hasta la espalda
    poses: [{ ...DE_PIE, e: [58, 39], w: [66, 49] }, { ...DE_PIE, e: [52, 16], w: [53, 4] }, { ...DE_PIE, e: [42, 38], w: [35, 48] }] },
  salto: { bucle: true, poses: [DE_PIE, SALTO_A, SALTO_M, SALTO_B] },
  sentadilla: { // con barra (el disco se ve de lado)
    poses: [{ ...DE_PIE, e: [41, 34], w: [46, 28], b: [44, 29] }, { ...SENT_ABAJO, e: [47, 56], w: [52, 51], b: [51, 50] }] },
  banca: { props: [[22, 72, 76, 72], [28, 72, 28, 90], [70, 72, 70, 90]],
    poses: [{ c: [24, 63], n: [33, 67], e: [33, 55], w: [33, 43], b: [33, 43], p: [59, 67], k: [74, 60], f: [82, 88] },
            { c: [24, 63], n: [33, 67], e: [42, 72], w: [36, 60], b: [36, 60], p: [59, 67], k: [74, 60], f: [82, 88] }] },
  muerto: { poses: [{ c: [63, 46], n: [56, 52], e: [55, 64], w: [54, 76], b: [54, 83], p: [37, 64], k: [56, 74], f: [50, 90] },
                    { ...DE_PIE, w: [50, 52], b: [50, 53] }], radioDisco: 7 },
  dominadas: { lineas: FRENTE, props: [[20, 12, 80, 12], [24, 12, 24, 4], [76, 12, 76, 4]], // vista de espaldas
    poses: [{ c: [50, 27], n: [50, 34], s: [42, 35], s2: [58, 35], e: [36, 24], w: [32, 12], e2: [64, 24], w2: [68, 12],
              p: [50, 62], k: [47, 76], f: [46, 88], k2: [53, 76], f2: [54, 88] },
            { c: [50, 6], n: [50, 14], s: [41, 16], s2: [59, 16], e: [27, 24], w: [32, 12], e2: [73, 24], w2: [68, 12],
              p: [50, 42], k: [47, 56], f: [46, 68], k2: [53, 56], f2: [54, 68] }] },
  flexiones: { poses: [FLEX_ARRIBA, FLEX_ABAJO] },
  cooper: { lejos: OTRA_PIERNA.concat(OTRO_BRAZO), vel: 0.8,
    poses: [{ c: [53, 19], n: [51, 28], e: [44, 37], w: [40, 47], e2: [57, 36], w2: [64, 30], p: [48, 54], k: [58, 66], f: [55, 84], k2: [42, 70], f2: [32, 78] },
            { c: [53, 19], n: [51, 28], e: [57, 36], w: [64, 30], e2: [44, 37], w2: [40, 47], p: [48, 54], k: [42, 70], f: [32, 78], k2: [58, 66], f2: [55, 84] }] },
  bulgara: { props: SILLA, lejos: OTRA_PIERNA,
    poses: [{ c: [47, 17], n: [46, 26], e: [46, 38], w: [46, 50], p: [46, 52], k: [55, 70], f: [60, 90], k2: [38, 66], f2: [29, 66] },
            { c: [47, 35], n: [46, 44], e: [46, 56], w: [46, 68], p: [44, 70], k: [62, 72], f: [60, 90], k2: [40, 86], f2: [29, 66] }] },
  fondos: { props: SILLA,
    poses: [{ c: [33, 35], n: [32, 44], e: [31, 55], w: [30, 66], p: [36, 68], k: [56, 78], f: [76, 88] },
            { c: [35, 49], n: [34, 58], e: [24, 61], w: [30, 66], p: [37, 81], k: [57, 86], f: [76, 88] }] },
  puente: { lejos: [["p", "k2", "f2"]], // a una pierna: la otra estirada en el aire
    poses: [{ ...PUENTE_ABAJO, k2: [64, 78], f2: [80, 70] }, { ...PUENTE_ARRIBA, k2: [67, 66], f2: [83, 60] }] },
  plancha: { vel: 0.4, // boca abajo, codos bajo los hombros y antebrazos hacia delante
    poses: [{ c: [22, 67], n: [31, 72], e: [31, 88], w: [17, 88], p: [58, 75], k: [72, 81], f: [87, 87] },
            { c: [22, 68], n: [31, 72], e: [31, 88], w: [17, 88], p: [58, 77], k: [72, 82], f: [87, 87] }] },

  // ---------- MISIÓN: EMPUJE ----------
  triceps: { poses: [{ ...FLEX_ARRIBA, e: [33, 76], w: [35, 88] }, { ...FLEX_ABAJO, e: [42, 77], w: [35, 88] }] },
  pica: { poses: [{ c: [28, 74], n: [34, 67], e: [31, 77], w: [28, 88], p: [53, 50], k: [65, 69], f: [76, 88] },
                  { c: [28, 82], n: [36, 75], e: [43, 79], w: [28, 88], p: [55, 56], k: [66, 72], f: [76, 88] }] },
  abiertas: { poses: [{ ...FLEX_ARRIBA, e: [25, 76], w: [24, 88] }, { ...FLEX_ABAJO, e: [32, 74], w: [24, 88] }] },
  lentas: { vel: 0.35, poses: [FLEX_ARRIBA, FLEX_ABAJO] },
  rodillas: { poses: [{ c: [21, 58], n: [30, 64], e: [29, 76], w: [29, 88], p: [54, 76], k: [68, 88], f: [80, 76] },
                      { c: [20, 78], n: [29, 82], e: [38, 76], w: [31, 88], p: [54, 85], k: [68, 88], f: [80, 76] }] },
  inclinadas: { props: MESA,
    poses: [{ c: [26, 34], n: [32, 40], e: [28, 50], w: [24, 60], p: [56, 62], k: [70, 75], f: [84, 88] },
            { c: [27, 46], n: [33, 52], e: [37, 48], w: [24, 60], p: [57, 68], k: [71, 78], f: [84, 88] }] },
  toques: { lejos: [["n", "e2", "w2"]], // en plancha, una mano toca el hombro contrario
    poses: [{ ...FLEX_ARRIBA, e2: [29, 76], w2: [29, 88] }, { ...FLEX_ARRIBA, e: [38, 76], w: [31, 66], e2: [29, 76], w2: [29, 88] }] },
  fondosfacil: { props: SILLA,
    poses: [{ c: [33, 35], n: [32, 44], e: [31, 55], w: [30, 66], p: [36, 68], k: [54, 66], f: [56, 88] },
            { c: [35, 49], n: [34, 58], e: [24, 61], w: [30, 66], p: [37, 80], k: [55, 74], f: [56, 88] }] },

  // ---------- MISIÓN: PIERNAS ----------
  sentadillas: { poses: [SENT_ARRIBA, SENT_ABAJO] },
  rapidas: { vel: 1.1, poses: [SENT_ARRIBA, SENT_ABAJO] },
  zancadas: { lejos: OTRA_PIERNA, poses: [ZANCADA_PIE, ZANCADA] },
  zancadasatras: { lejos: OTRA_PIERNA,
    poses: [ZANCADA_PIE, { c: [36, 37], n: [36, 46], e: [30, 57], w: [36, 68], p: [36, 72], k: [52, 72], f: [52, 90], k2: [26, 86], f2: [12, 88] }] },
  zancadasalto: { lejos: OTRA_PIERNA,
    poses: [ZANCADA, { c: [48, 19], n: [48, 28], e: [42, 40], w: [48, 50], p: [48, 54], k: [56, 66], f: [54, 82], k2: [42, 68], f2: [36, 82] },
            { ...ZANCADA, k: [38, 86], f: [24, 88], k2: [66, 72], f2: [66, 90] }] },
  hipthrust: { poses: [PUENTE_ABAJO, PUENTE_ARRIBA] },
  sumo: { lineas: FRENTE,
    poses: [{ c: [50, 19], n: [50, 28], s: [43, 29], s2: [57, 29], e: [42, 40], w: [48, 44], e2: [58, 40], w2: [52, 44],
              p: [50, 54], k: [40, 72], f: [36, 90], k2: [60, 72], f2: [64, 90] },
            { c: [50, 34], n: [50, 43], s: [43, 44], s2: [57, 44], e: [42, 55], w: [48, 59], e2: [58, 55], w2: [52, 59],
              p: [50, 69], k: [34, 72], f: [36, 90], k2: [66, 72], f2: [64, 90] }] },
  silla: { props: SILLA,
    poses: [{ c: [46, 19], n: [46, 28], e: [57, 29], w: [69, 29], p: [46, 54], k: [47, 72], f: [48, 90] },
            { c: [47, 35], n: [43, 43], e: [54, 44], w: [66, 44], p: [32, 64], k: [49, 68], f: [48, 90] }] },
  sillarapida: { props: SILLA, vel: 1.1,
    poses: [{ c: [46, 19], n: [46, 28], e: [57, 29], w: [69, 29], p: [46, 54], k: [47, 72], f: [48, 90] },
            { c: [47, 35], n: [43, 43], e: [54, 44], w: [66, 44], p: [32, 64], k: [49, 68], f: [48, 90] }] },
  pared: { props: [[16, 8, 16, 90]], vel: 0.3,
    poses: [{ c: [24, 37], n: [22, 46], e: [32, 56], w: [40, 68], p: [22, 72], k: [40, 72], f: [40, 90] },
            { c: [24, 38], n: [22, 46], e: [32, 57], w: [40, 69], p: [22, 72], k: [40, 72], f: [40, 90] }] },
  sentsalto: { poses: [SENT_ABAJO, SENT_SALTO] },
  rana: { bucle: true, poses: [SALTO_A, SALTO_M, SALTO_B] },
  escalon: { props: [[56, 78, 88, 78], [56, 78, 56, 90], [88, 78, 88, 90]], lejos: OTRA_PIERNA,
    poses: [{ c: [40, 19], n: [40, 28], e: [40, 40], w: [40, 52], p: [40, 54], k: [40, 72], f: [40, 90], k2: [41, 72], f2: [42, 90] },
            { c: [52, 15], n: [50, 24], e: [48, 36], w: [50, 48], p: [48, 50], k: [60, 60], f: [62, 78], k2: [44, 70], f2: [42, 90] },
            { c: [66, 7], n: [66, 16], e: [66, 28], w: [66, 40], p: [66, 42], k: [66, 60], f: [66, 78], k2: [67, 60], f2: [69, 78] }] },

  // ---------- MISIÓN: CORE ----------
  hollow: { vel: 0.4, // boca arriba: brazos estirados atrás y piernas en el aire
    poses: [{ c: [25, 79], n: [33, 83], e: [21, 80], w: [9, 77], p: [52, 87], k: [66, 83], f: [81, 79] },
            { c: [25, 77], n: [33, 81], e: [21, 77], w: [9, 73], p: [52, 87], k: [66, 82], f: [81, 76] }] },
  lateral: { lejos: OTRO_BRAZO, vel: 0.4, // de lado, apoyado en un antebrazo y el otro brazo arriba
    poses: [{ c: [24, 57], n: [31, 64], e: [31, 88], w: [40, 88], e2: [31, 52], w2: [31, 40], p: [58, 74], k: [72, 80], f: [87, 87] },
            { c: [24, 58], n: [31, 64], e: [31, 88], w: [40, 88], e2: [31, 52], w2: [31, 40], p: [58, 77], k: [72, 82], f: [87, 87] }] },
  superman: { // boca abajo, levanta brazos y piernas
    poses: [{ c: [20, 84], n: [28, 87], e: [17, 87], w: [6, 87], p: [56, 87], k: [70, 87], f: [86, 87] },
            { c: [20, 80], n: [29, 85], e: [18, 81], w: [7, 77], p: [56, 88], k: [70, 85], f: [85, 80] }] },
  deadbug: { lejos: OTRA_PIERNA.concat(OTRO_BRAZO), // boca arriba: brazo y pierna contrarios se estiran
    poses: [{ c: [21, 84], n: [30, 86], e: [30, 75], w: [30, 63], e2: [31, 75], w2: [31, 63], p: [56, 86], k: [57, 72], f: [71, 72], k2: [56, 72], f2: [70, 72] },
            { c: [21, 84], n: [30, 86], e: [19, 82], w: [8, 79], e2: [31, 75], w2: [31, 63], p: [56, 86], k: [57, 72], f: [71, 72], k2: [72, 83], f2: [88, 81] }] },
  climbers: { lejos: OTRA_PIERNA, vel: 1.1, // en plancha, rodillas al pecho alternando
    poses: [{ ...FLEX_ARRIBA, k: [45, 80], f: [56, 86], k2: [72, 80], f2: [87, 87] },
            { ...FLEX_ARRIBA, k: [72, 80], f: [87, 87], k2: [45, 80], f2: [56, 86] }] },

  // ---------- MISIÓN: CARDIO ----------
  // Burpee: plancha, flexión (pecho al suelo) y salto con los brazos arriba
  burpees: { bucle: true, vel: 0.6,
    poses: [{ c: [56, 19], n: [56, 28], e: [56, 40], w: [56, 52], p: [56, 54], k: [56, 72], f: [56, 90] },
            { c: [38, 53], n: [43, 61], e: [37, 74], w: [34, 88], p: [62, 70], k: [46, 74], f: [56, 90] },
            { c: [26, 59], n: [34, 64], e: [34, 76], w: [34, 88], p: [60, 74], k: [74, 80], f: [88, 87] },
            { c: [25, 78], n: [33, 82], e: [42, 76], w: [35, 88], p: [60, 84], k: [74, 86], f: [88, 87] },
            { c: [26, 59], n: [34, 64], e: [34, 76], w: [34, 88], p: [60, 74], k: [74, 80], f: [88, 87] },
            { c: [38, 53], n: [43, 61], e: [37, 74], w: [34, 88], p: [62, 70], k: [46, 74], f: [56, 90] },
            { c: [56, 7], n: [56, 16], e: [47, 11], w: [41, 1], p: [56, 42], k: [56, 60], f: [56, 78] }] },
  // Burpee suave: sin salto ni flexión; las piernas van atrás de una en una
  burpeesuave: { bucle: true, vel: 0.5, lejos: OTRA_PIERNA,
    poses: [{ c: [56, 19], n: [56, 28], e: [56, 40], w: [56, 52], p: [56, 54], k: [56, 72], f: [56, 90], k2: [56, 72], f2: [56, 90] },
            { c: [38, 53], n: [43, 61], e: [37, 74], w: [34, 88], p: [62, 70], k: [46, 74], f: [56, 90], k2: [46, 74], f2: [56, 90] },
            { c: [33, 57], n: [40, 63], e: [37, 75], w: [34, 88], p: [62, 72], k: [48, 76], f: [56, 90], k2: [76, 80], f2: [88, 87] },
            { c: [26, 59], n: [34, 64], e: [34, 76], w: [34, 88], p: [60, 74], k: [74, 80], f: [88, 87], k2: [74, 80], f2: [88, 87] },
            { c: [33, 57], n: [40, 63], e: [37, 75], w: [34, 88], p: [62, 72], k: [48, 76], f: [56, 90], k2: [76, 80], f2: [88, 87] },
            { c: [38, 53], n: [43, 61], e: [37, 74], w: [34, 88], p: [62, 70], k: [46, 74], f: [56, 90], k2: [46, 74], f2: [56, 90] },
            { c: [56, 19], n: [56, 28], e: [56, 40], w: [56, 52], p: [56, 54], k: [56, 72], f: [56, 90], k2: [56, 72], f2: [56, 90] }] },
  jacks: { lineas: FRENTE, vel: 1.1,
    poses: [DE_PIE_FRENTE, { ...DE_PIE_FRENTE, e: [37, 18], w: [34, 7], e2: [63, 18], w2: [66, 7], k: [42, 72], f: [36, 90], k2: [58, 72], f2: [64, 90] }] },
  jackssuave: { lineas: FRENTE,
    poses: [DE_PIE_FRENTE, { ...DE_PIE_FRENTE, e: [37, 18], w: [34, 7], e2: [63, 18], w2: [66, 7], k2: [59, 72], f2: [68, 90] }] },

  // ---------- 10.39: VERSIONES FÁCILES Y DIFÍCILES ----------
  // Flexiones en la pared: cuerpo recto inclinado, manos en la pared
  flexpared: { props: [[18, 8, 18, 90]],
    poses: [{ c: [41, 23], n: [44, 32], e: [32, 33], w: [20, 34], p: [51, 57], k: [56, 74], f: [60, 90] },
            { c: [28, 28], n: [32, 36], e: [26, 45], w: [20, 34], p: [44, 59], k: [52, 75], f: [60, 90] }] },
  // Flexiones con los pies en una silla
  declinadas: { props: SILLA_DCHA,
    poses: [{ c: [17, 63], n: [26, 66], e: [26, 77], w: [26, 88], p: [54, 65], k: [70, 64.5], f: [86, 64] },
            { c: [19, 82], n: [28, 80], e: [36, 78], w: [27, 88], p: [55, 72.6], k: [70, 68.3], f: [86, 64] }] },
  // Flexión arquera (de lado): un brazo se dobla y el otro se queda estirado por delante
  arqueras: { lejos: OTRO_BRAZO, vel: 0.5,
    poses: [{ ...FLEX_ARRIBA, e2: [22, 76], w2: [13, 88] }, { ...FLEX_ABAJO, e2: [19, 86], w2: [7, 88] }] },
  // Flexiones en pica con los pies en una silla
  picaalta: { props: SILLA_DCHA,
    poses: [{ c: [29, 73], n: [34, 66], e: [31, 77], w: [28, 88], p: [52, 48], k: [70, 58], f: [84, 65] },
            { c: [28, 82], n: [36, 75], e: [43, 79], w: [28, 88], p: [54, 54], k: [70, 60], f: [84, 65] }] },
  // Fondos con los pies en otra silla
  fondospies: { props: SILLA.concat(SILLA_DCHA),
    poses: [{ c: [33, 35], n: [32, 44], e: [31, 55], w: [30, 66], p: [36, 68], k: [56, 67], f: [76, 65] },
            { c: [35, 49], n: [34, 58], e: [24, 61], w: [30, 66], p: [37, 81], k: [57, 74], f: [76, 65] }] },
  // Sentadilla a una pierna agarrado a una puerta (la otra pierna, estirada delante)
  pistol: { props: [[82, 6, 82, 90]], lejos: OTRA_PIERNA, vel: 0.5,
    poses: [{ c: [50, 19], n: [50, 28], e: [63, 33], w: [76, 36], p: [50, 54], k: [50, 72], f: [50, 90], k2: [56, 71], f2: [64, 86] },
            { c: [61, 42], n: [57, 50], e: [68, 52], w: [79, 48], p: [42, 71], k: [59, 75], f: [50, 90], k2: [60, 69], f2: [77, 67] }] },
  // Marcha rápida en el sitio: rodillas arriba, alternando
  marcha: { lejos: OTRA_PIERNA.concat(OTRO_BRAZO), vel: 0.9,
    poses: [{ c: [50, 19], n: [50, 28], e: [44, 38], w: [40, 48], e2: [57, 37], w2: [63, 31], p: [50, 54], k: [64, 62], f: [62, 78], k2: [50, 72], f2: [50, 90] },
            { c: [50, 19], n: [50, 28], e: [57, 37], w: [63, 31], e2: [44, 38], w2: [40, 48], p: [50, 54], k: [50, 72], f: [50, 90], k2: [64, 62], f2: [62, 78] }] },
  // Bird-dog: a cuatro patas, brazo y pierna contrarios estirados
  birddog: { lejos: OTRA_PIERNA.concat(OTRO_BRAZO), vel: 0.5,
    poses: [{ c: [21, 62], n: [30, 66], e: [30, 77], w: [30, 88], e2: [31, 77], w2: [31, 88], p: [58, 70], k: [58, 88], f: [76, 88], k2: [59, 88], f2: [77, 88] },
            { c: [21, 61], n: [30, 66], e: [18, 69], w: [6, 71], e2: [31, 77], w2: [31, 88], p: [58, 70], k: [58, 88], f: [76, 88], k2: [76, 69], f2: [93, 68] }] },
  // Plancha con las rodillas apoyadas
  planchar: { vel: 0.4,
    poses: [{ c: [22, 67], n: [31, 72], e: [31, 88], w: [17, 88], p: [55, 82], k: [70, 88], f: [84, 82] },
            { c: [22, 68], n: [31, 72], e: [31, 88], w: [17, 88], p: [55, 83], k: [70, 88], f: [84, 82] }] },
  // Barquito fácil: boca arriba, rodillas dobladas en el aire y brazos junto al cuerpo
  hollowfacil: { vel: 0.4,
    poses: [{ c: [25, 79], n: [33, 83], e: [44, 82], w: [55, 80], p: [52, 87], k: [62, 76], f: [74, 78] },
            { c: [25, 77], n: [33, 81], e: [44, 80], w: [55, 78], p: [52, 87], k: [62, 75], f: [74, 76] }] },
  // Plancha lateral con las rodillas apoyadas
  lateralrod: { lejos: OTRO_BRAZO, vel: 0.4,
    poses: [{ c: [24, 57], n: [31, 64], e: [31, 88], w: [40, 88], e2: [31, 52], w2: [31, 40], p: [52, 79], k: [66, 88], f: [52, 88] },
            { c: [24, 58], n: [31, 64], e: [31, 88], w: [40, 88], e2: [31, 52], w2: [31, 40], p: [52, 81], k: [66, 88], f: [52, 88] }] },
  // Plancha levantando un pie, alternando
  planchapie: { lejos: OTRA_PIERNA, vel: 0.6,
    poses: [{ c: [22, 67], n: [31, 72], e: [31, 88], w: [17, 88], p: [58, 75], k: [73, 78], f: [88, 79], k2: [72, 81], f2: [87, 87] },
            { c: [22, 67], n: [31, 72], e: [31, 88], w: [17, 88], p: [58, 75], k: [72, 81], f: [87, 87], k2: [73, 78], f2: [88, 79] }] },

  // ---------- MISIÓN: MOVILIDAD ----------
  movcadera: { secuencia: [
    { nombre: "Bisagra de pie", vel: 0.6, // espalda recta, cadera atrás
      poses: [DE_PIE, { c: [76, 48], n: [68, 50], e: [66, 62], w: [65, 72], p: [44, 56], k: [50, 72], f: [50, 90] }] },
    { nombre: "Isquios sentado", vel: 0.6, lejos: OTRA_PIERNA, // una pierna estirada y la otra doblada
      poses: [{ c: [34, 54], n: [35, 63], e: [43, 73], w: [52, 78], p: [36, 88], k: [56, 88], f: [77, 87], k2: [48, 74], f2: [52, 88] },
              { c: [58, 69], n: [51, 74], e: [63, 79], w: [75, 82], p: [36, 88], k: [56, 88], f: [77, 87], k2: [48, 74], f2: [52, 88] }] },
    { nombre: "Paloma", vel: 0.5, lejos: OTRA_PIERNA, // pierna de delante doblada, la de atrás estirada; baja la cadera
      poses: [{ c: [28, 56], n: [35, 64], e: [33, 76], w: [31, 88], p: [56, 74], k: [40, 86], f: [56, 89], k2: [72, 84], f2: [90, 88] },
              { c: [30, 62], n: [37, 70], e: [34, 79], w: [31, 88], p: [55, 83], k: [40, 87], f: [56, 89], k2: [72, 87], f2: [90, 89] }] },
    { nombre: "Círculos de cadera", vel: 0.8, lejos: OTRA_PIERNA, // a cuatro patas: la rodilla dibuja círculos
      poses: [{ c: [26, 61], n: [35, 66], e: [35, 77], w: [35, 88], p: [60, 66], k: [60, 88], f: [78, 88], k2: [60, 88], f2: [78, 88] },
              { c: [26, 61], n: [35, 66], e: [35, 77], w: [35, 88], p: [60, 66], k: [60, 88], f: [78, 88], k2: [72, 70], f2: [88, 78] },
              { c: [26, 61], n: [35, 66], e: [35, 77], w: [35, 88], p: [60, 66], k: [60, 88], f: [78, 88], k2: [50, 74], f2: [66, 80] }] }
  ] },
  movhombros: { secuencia: [
    { nombre: "Pase de hombros con palo", vel: 0.8,
      poses: [{ ...DE_PIE, e: [58, 39], w: [66, 49] }, { ...DE_PIE, e: [52, 16], w: [53, 4] }, { ...DE_PIE, e: [42, 38], w: [35, 48] }] },
    { nombre: "Gato-vaca", vel: 0.5, lineas: [["w", "e", "n", "m", "p", "k", "f"]], // espalda arriba (gato) y abajo (vaca)
      poses: [{ c: [30, 75], n: [35, 66], m: [48, 55], e: [35, 77], w: [35, 88], p: [60, 66], k: [60, 88], f: [78, 88] },
              { c: [25, 57], n: [35, 66], m: [48, 73], e: [35, 77], w: [35, 88], p: [60, 66], k: [60, 88], f: [78, 88] }] },
    { nombre: "Rotación de espalda (vista desde arriba)", vel: 0.45, sinSuelo: true, lejos: OTRO_BRAZO,
      props: [[6, 18, 94, 18], [94, 18, 94, 84], [94, 84, 6, 84], [6, 84, 6, 18]], // la esterilla, vista desde arriba
      // tumbado de lado, rodillas dobladas delante; el brazo de arriba se abre hasta el otro lado
      poses: [{ c: [18, 50], n: [29, 52], e: [36, 63], w: [44, 73], p: [60, 52], k: [66, 70], f: [84, 71], e2: [34, 64], w2: [40, 75] },
              { c: [18, 49], n: [29, 50], e: [32, 47], w: [34, 44], p: [60, 52], k: [66, 70], f: [84, 71], e2: [34, 64], w2: [40, 75] },
              { c: [17, 46], n: [28, 47], e: [34, 35], w: [41, 25], p: [60, 52], k: [66, 70], f: [84, 71], e2: [34, 64], w2: [40, 75] }] },
    { nombre: "Colgarte de una barra", vel: 0.5, lineas: FRENTE, props: [[28, 7, 72, 7]], // brazos estirados, hombros relajados
      poses: [{ c: [50, 25], n: [50, 34], s: [43, 35], s2: [57, 35], e: [41, 21], w: [40, 8], e2: [59, 21], w2: [60, 8], p: [50, 60], k: [48, 75], f: [47, 87], k2: [52, 75], f2: [53, 87] },
              { c: [50, 29], n: [50, 37], s: [44, 34], s2: [56, 34], e: [42, 21], w: [40, 8], e2: [58, 21], w2: [60, 8], p: [50, 63], k: [48, 77], f: [47, 89], k2: [52, 77], f2: [53, 89] }] }
  ] },
  movtobillos: { secuencia: [
    { nombre: "Rodilla a la pared", vel: 0.6, lejos: OTRA_PIERNA, props: [[84, 8, 84, 90]], // sin levantar el talón
      poses: [{ c: [56, 19], n: [56, 28], e: [68, 34], w: [82, 36], p: [54, 54], k: [64, 72], f: [68, 90], k2: [48, 72], f2: [40, 90] },
              { c: [62, 21], n: [61, 30], e: [72, 36], w: [82, 36], p: [58, 56], k: [80, 72], f: [68, 90], k2: [50, 73], f2: [40, 90] }] },
    { nombre: "Sentadilla profunda", vel: 0.5, // baja todo lo que puedas, talones en el suelo
      poses: [{ c: [61, 42], n: [57, 50], e: [68, 50], w: [80, 50], p: [42, 71], k: [59, 75], f: [50, 90] },
              { c: [62, 52], n: [57, 60], e: [68, 62], w: [80, 62], p: [44, 84], k: [62, 75], f: [50, 90] }] },
    { nombre: "Zancada baja", vel: 0.5, lejos: OTRA_PIERNA, // rodilla de atrás en el suelo; cadera hacia delante
      poses: [{ c: [42, 37], n: [42, 46], e: [50, 56], w: [58, 66], p: [42, 72], k: [60, 72], f: [60, 90], k2: [40, 88], f2: [26, 88] },
              { c: [49, 35], n: [48, 44], e: [56, 55], w: [65, 68], p: [48, 70], k: [67, 74], f: [60, 90], k2: [42, 88], f2: [26, 88] }] }
  ] },
  // Los 7 estiramientos, uno detrás de otro (cada uno con su nombre)
  estiramientos: { secuencia: [
    { nombre: "Cuello", lineas: FRENTE, vel: 0.6,
      poses: [DE_PIE_FRENTE, { ...DE_PIE_FRENTE, c: [41, 23], e: [33, 16], w: [47, 12] }] }, // la mano ayuda a inclinar la cabeza
    { nombre: "Hombro", lineas: FRENTE, vel: 0.6, // brazo cruzado por delante del pecho
      poses: [DE_PIE_FRENTE, { ...DE_PIE_FRENTE, e: [52, 32], w: [64, 32], e2: [64, 40], w2: [57, 33] }] },
    { nombre: "Pecho", vel: 0.6, props: [[22, 8, 22, 90]], // palma en la pared, gira el cuerpo
      poses: [{ ...DE_PIE, e: [37, 28], w: [24, 27] }, { ...DE_PIE, c: [54, 19], n: [53, 28], e: [39, 29], w: [24, 27] }] },
    { nombre: "Espalda", vel: 0.6, // de cuatro patas a sentarse en los talones
      poses: [{ c: [26, 61], n: [35, 66], e: [35, 77], w: [35, 88], p: [60, 66], k: [60, 88], f: [78, 88] },
              { c: [35, 80], n: [43, 77], e: [30, 82], w: [17, 87], p: [70, 76], k: [56, 88], f: [76, 89] }] },
    { nombre: "Isquios", vel: 0.6, // de pie, baja las manos hacia los pies
      poses: [DE_PIE, { c: [70, 78], n: [64, 71], e: [60, 80], w: [55, 89], p: [46, 54], k: [50, 72], f: [50, 90] }] },
    { nombre: "Cuádriceps", vel: 0.6, lejos: OTRA_PIERNA, // coge el pie y llévalo al culo
      poses: [{ ...DE_PIE, k2: [50, 72], f2: [50, 90] }, { ...DE_PIE, e: [45, 42], w: [39, 56], k2: [51, 73], f2: [38, 57] }] },
    { nombre: "Gemelos", vel: 0.6, lejos: OTRA_PIERNA, props: [[84, 8, 84, 90]], // manos en la pared, pierna atrás estirada
      poses: [{ c: [58, 20], n: [57, 29], e: [68, 30], w: [80, 30], p: [52, 55], k: [56, 73], f: [58, 90], k2: [46, 73], f2: [40, 90] },
              { c: [64, 24], n: [62, 33], e: [71, 38], w: [80, 33], p: [50, 58], k: [58, 74], f: [58, 90], k2: [38, 75], f2: [26, 90] }] }
  ] },
  isquios: { vel: 0.4, // sentado, piernas estiradas: llega a los pies
    poses: [{ c: [34, 54], n: [35, 63], e: [43, 73], w: [52, 78], p: [36, 88], k: [56, 88], f: [77, 87] },
            { c: [58, 69], n: [51, 74], e: [63, 79], w: [75, 82], p: [36, 88], k: [56, 88], f: [77, 87] }] }
};

// Dibuja el muñeco de un ejercicio dentro de una caja (y lo anima mientras se vea)
function dibujarFigura(caja, id) {
  caja.innerHTML = "";
  const fig = FIGURAS[id];
  if (fig === undefined) return false;
  if (fig.secuencia) return dibujarSecuencia(caja, fig.secuencia);
  return pintarMuneco(caja, fig);
}

// Varios ejercicios seguidos: cada uno hace su movimiento 2 veces, con su nombre debajo
function dibujarSecuencia(caja, partes) {
  // Mismo encuadre para todos, para que el muñeco no salte de tamaño
  let arriba = 90;
  for (const parte of partes) arriba = Math.min(arriba, alturaFigura(parte));
  const dibujo = document.createElement("div");
  const nombre = document.createElement("p");
  nombre.className = "figura-paso";
  caja.append(dibujo, nombre);
  let n = 0;
  function siguiente() {
    if (!caja.isConnected || !caja.contains(dibujo)) return;
    const parte = partes[n % partes.length];
    pintarMuneco(dibujo, parte, arriba);
    nombre.textContent = (n % partes.length + 1) + "/" + partes.length + " · " + parte.nombre;
    n++;
    setTimeout(siguiente, duracionIda(parte) * 2000 + 600); // una ida y vuelta (y un respiro)
  }
  siguiente();
  return true;
}

function duracionIda(fig) {
  return ((fig.poses.length - 1) * 1.6) / (fig.vel || 0.7);
}

// Hasta dónde llega el dibujo por arriba (los de suelo no necesitan tanto hueco)
function alturaFigura(fig) {
  let arriba = 90;
  for (const pose of fig.poses) for (const k in pose) arriba = Math.min(arriba, pose[k][1] - (k === "c" ? 8 : 4));
  for (const l of fig.props || []) arriba = Math.min(arriba, l[1] - 4, l[3] - 4);
  return Math.min(arriba, 52); // nunca demasiado aplastado
}

function pintarMuneco(caja, fig, arribaFijo) {
  caja.innerHTML = "";
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  // Recorta el dibujo a su altura (los de suelo no necesitan tanto hueco arriba)
  const arriba = arribaFijo !== undefined ? arribaFijo : alturaFigura(fig);
  svg.setAttribute("viewBox", "0 " + arriba + " 100 " + (94 - arriba));
  svg.setAttribute("class", "figura");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = (fig.sinSuelo ? "" : '<line x1="4" y1="90.5" x2="96" y2="90.5" class="suelo"/>') +
    (fig.props || []).map(l => '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" class="prop"/>').join("") +
    '<path class="lejos"/><path class="cuerpo"/><circle r="6" class="cabeza"/>' +
    (fig.poses[0].b ? '<circle r="' + (fig.radioDisco || 5) + '" class="disco"/>' : "");
  caja.appendChild(svg);
  const cuerpo = svg.querySelector(".cuerpo"), lejos = svg.querySelector(".lejos");
  const cabeza = svg.querySelector(".cabeza"), disco = svg.querySelector(".disco");
  const poses = fig.poses, tramos = poses.length - 1;
  const duracion = duracionIda(fig); // segundos de una ida
  const inicio = performance.now();
  const suave = x => (1 - Math.cos(Math.PI * x)) / 2;

  function pintar(ahora) {
    if (!svg.isConnected) return;
    let t = Math.max(0, (ahora - inicio) / 1000) / duracion; // el reloj del navegador puede ir un poco por detrás
    let u;
    if (fig.bucle) { t = t % 1.25; u = Math.min(1, t); }            // ida y pausa al final
    else { t = t % 2; u = t < 1 ? t : 2 - t; }                       // ida y vuelta
    const pos = u * tramos, i = Math.min(tramos - 1, Math.floor(pos)), x = suave(pos - i);
    const A = poses[i], B = poses[i + 1];
    const P = k => { const a = A[k] || B[k], b = B[k] || a; return (a[0] + (b[0] - a[0]) * x) + " " + (a[1] + (b[1] - a[1]) * x); };
    const trazo = lineas => lineas.map(ks => "M" + ks.map(P).join(" L")).join(" ");
    cuerpo.setAttribute("d", trazo(fig.lineas || LADO));
    lejos.setAttribute("d", fig.lejos ? trazo(fig.lejos) : "");
    const c = P("c").split(" ");
    cabeza.setAttribute("cx", c[0]); cabeza.setAttribute("cy", c[1]);
    if (disco) { const b = P("b").split(" "); disco.setAttribute("cx", b[0]); disco.setAttribute("cy", b[1]); }
    requestAnimationFrame(pintar);
  }
  pintar(inicio); // la primera postura se ve al momento
  return true;
}
