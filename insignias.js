// =====================================================
// INSIGNIAS: galones de rango, iconos propios y puzle de divisiones
// (todo dibujado con SVG, sin imágenes)
// =====================================================

// Aspecto de cada rango: color del marco, metal del galón y gema
const ASPECTO_RANGOS = [
  { c: "#a3a9b2", metal: ["#5d626a", "#a4a9b0", "#3f4248"], gema: null, galones: 1, mate: true },              // Hierro
  { c: "#d08a55", metal: ["#6e4021", "#e3a06a", "#4f2d16"], gema: "#ff7a45", galones: 2, tam: 6 },             // Bronce
  { c: "#cfd6e0", metal: ["#7d8693", "#f4f7fb", "#5c6470"], gema: "#7fb2ff", galones: 2, tam: 9 },             // Plata
  { c: "#f2c14e", metal: ["#9a6a14", "#ffe599", "#6e4b0c"], gema: "#ff4d5e", galones: 3, tam: 9 },             // Oro
  { c: "#5eead4", metal: ["#8aa0a8", "#ffffff", "#5d727a"], gema: "#2dd4bf", galones: 3, tam: 17, chispas: 2 }, // Platino
  { c: "#34d399", metal: ["#8aa0a8", "#ffffff", "#5d727a"], gema: "#10b981", galones: 3, tam: 18, chispas: 3 }, // Esmeralda
  { c: "#7aa7ff", metal: ["#9fb0c8", "#ffffff", "#64748b"], gema: "#a5c8ff", galones: 3, tam: 19, chispas: 5 }, // Diamante
  { c: "#b98cff", metal: ["#a3741a", "#fff1b8", "#6e4b0c"], gema: "#b57bff", galones: 3, tam: 19, chispas: 5, alas: true } // Maestro
];
const COLOR_INICIADO = "#a8a27a"; // caqui, antes de tener rango

let idGalon = 0;

// Galón del rango i (0 = Hierro … 7 = Maestro)
function galon(i, clase) {
  const r = ASPECTO_RANGOS[Math.max(0, Math.min(7, Math.floor(Number(i)) || 0))];
  const id = "gal" + (idGalon++);
  const [m1, m2, m3] = r.metal;
  const arriba = r.alas ? 30 : 12;
  let s = '<defs><linearGradient id="' + id + 'm" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + m2 + '"/><stop offset=".45" stop-color="' + m1 + '"/>' +
    '<stop offset=".6" stop-color="' + (r.mate ? m1 : m2) + '"/><stop offset="1" stop-color="' + m3 + '"/></linearGradient>';
  if (r.gema) {
    s += '<linearGradient id="' + id + 'g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff"/>' +
      '<stop offset=".35" stop-color="' + r.gema + '"/><stop offset="1" stop-color="#05050a"/></linearGradient>';
  }
  s += "</defs>";

  if (r.alas) {
    const ala = '<g fill="url(#' + id + 'm)" stroke="' + m3 + '" stroke-width=".6">' +
      '<path d="M84 62 Q118 34 160 22 Q132 46 88 72Z"/><path d="M86 72 Q122 52 158 46 Q128 64 88 82Z"/>' +
      '<path d="M86 82 Q118 70 150 70 Q122 82 86 92Z"/><path d="M85 92 Q110 88 138 92 Q112 100 84 101Z"/></g>';
    s += ala + '<g transform="translate(120 0) scale(-1 1)">' + ala + "</g>";
    s += '<path d="M60 4 L64.5 15 L76 15.5 L67 22.5 L70 34 L60 27.5 L50 34 L53 22.5 L44 15.5 L55.5 15Z" fill="url(#' + id + 'm)" stroke="' + m3 + '" stroke-width=".8"/>';
  }

  for (let k = 0; k < r.galones; k++) {
    const y = arriba + k * 19;
    s += '<path d="M18 ' + (y + 28) + " L60 " + y + " L102 " + (y + 28) + " L102 " + (y + 41) + " L60 " + (y + 13) + " L18 " + (y + 41) +
      'Z" fill="url(#' + id + 'm)" stroke="' + m3 + '" stroke-width="1"/>';
    if (!r.mate) {
      s += '<path d="M21 ' + (y + 28.5) + " L60 " + (y + 2.5) + " L99 " + (y + 28.5) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>';
    }
  }

  if (r.gema) {
    const t = r.tam, cx = 60, cy = arriba + (r.galones - 1) * 19 + 48 + t * 0.55;
    const P = (a, b) => (cx + a * t).toFixed(1) + "," + (cy + b * t).toFixed(1);
    s += '<polygon points="' + [P(-1, -.25), P(-.55, -.8), P(.55, -.8), P(1, -.25), P(0, 1)].join(" ") +
      '" fill="url(#' + id + 'g)" stroke="' + m2 + '" stroke-width="' + (t > 12 ? 1.2 : .8) + '"/>';
    if (t > 12) {
      s += '<g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7">' +
        '<polyline points="' + P(-1, -.25) + " " + P(1, -.25) + '"/>' +
        '<polyline points="' + [P(-.55, -.8), P(-.3, -.25), P(0, 1), P(.3, -.25), P(.55, -.8)].join(" ") + '"/>' +
        '<polyline points="' + [P(-.3, -.25), P(0, -.8), P(.3, -.25)].join(" ") + '"/></g>' +
        '<polygon points="' + [P(-.5, -.7), P(-.15, -.7), P(-.35, -.35)].join(" ") + '" fill="#fff" opacity=".7"/>';
    }
    const sitios = [[-1.5, -.9], [1.45, -.4], [1.1, .9], [-1.2, .7], [0, -1.6]];
    for (let k = 0; k < (r.chispas || 0); k++) {
      const x = cx + sitios[k][0] * t, y = cy + sitios[k][1] * t, z = 4 + (k % 2) * 2;
      s += '<path class="destello" style="animation-delay:' + (k * .45) + 's" d="M' + x + " " + (y - z) + " Q" + x + " " + y + " " + (x + z) + " " + y +
        " Q" + x + " " + y + " " + x + " " + (y + z) + " Q" + x + " " + y + " " + (x - z) + " " + y + " Q" + x + " " + y + " " + x + " " + (y - z) + 'Z" fill="#fff"/>';
    }
  }
  const caja = r.alas ? "-42 0 204 150" : "0 0 120 150";
  return '<svg class="galon ' + (r.alas ? "galon-maestro " : "") + (clase || "") + '" viewBox="' + caja + '" aria-hidden="true">' + s + "</svg>";
}

// ----- Iconos de línea -----
const ICONOS = {
  hoy: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
  stats: '<path d="M12 2.5l9 6.5-3.4 10.5H6.4L3 9z"/><path d="M12 8l4 3-1.5 4.8h-5L8 11z"/>',
  pruebas: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
  progreso: '<path d="M3 20h18"/><path d="M4 16l5-5 4 3 7-8"/><path d="M15 6h5v5"/>',
  codice: '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6z"/><path d="M12 6v14.5"/>',
  ajustes: '<path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="16" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  mision: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 15h7M9 19h4"/>',
  entreno: '<path d="M7 10V7a2 2 0 014 0v3M13 10V6a2 2 0 014 0v6"/><path d="M5 12a2 2 0 014 0v1M17 12c2 0 2 2 2 3 0 4-3 7-7 7s-7-3-7-7v-3"/>',
  guardian: '<path d="M12 2l8 3v6c0 5.2-3.4 9.3-8 11-4.6-1.7-8-5.8-8-11V5z"/><path d="M8 12.5l4-3 4 3"/>',
  logro: '<circle cx="12" cy="9" r="6"/><path d="M8.5 13.8L7 22l5-3 5 3-1.5-8.2"/><path d="M12 6.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/>',
  escuadra: '<circle cx="12" cy="8" r="3"/><path d="M6.5 20v-1.5a5.5 5.5 0 0111 0V20"/><circle cx="4.5" cy="10.5" r="2"/><circle cx="19.5" cy="10.5" r="2"/><path d="M1 18.5a3.5 3.5 0 014.5-3.3M23 18.5a3.5 3.5 0 00-4.5-3.3"/>',
  pieza: '<path d="M4 8h4a2 2 0 114 0h4v4a2 2 0 110 4v4H4v-4a2 2 0 100-4z"/>'
};
function icono(nombre) {
  return '<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ICONOS[nombre] + "</svg>";
}

// ----- Puzle de divisiones: 4 piezas (IV, III, II, I) del rango actual -----
// puntos: puntos globales (pueden tener decimales)
function puzle(puntos) {
  const w = 66, h = 40, r = 7;
  const dentro = puntos >= 700 ? 100 : puntos % 100;
  const hechas = Math.floor(dentro / 25);
  const avance = (dentro % 25) / 25;
  let s = "";
  for (let i = 0; i < 4; i++) {
    const x = i * w + 2;
    let d = "M" + x + " 2 H" + (x + w);
    d += i < 3 ? " V" + (h / 2 - r + 2) + " a" + r + " " + r + " 0 1 1 0 " + (2 * r) + " V" + (h + 2) : " V" + (h + 2);
    d += " H" + x;
    d += i > 0 ? " V" + (h / 2 + r + 2) + " a" + r + " " + r + " 0 1 0 0 " + (-2 * r) + " V2Z" : " V2Z";
    const llena = i < hechas, actual = i === hechas;
    if (actual && avance > 0) {
      // la pieza en la que estás se va llenando desde abajo
      s += '<clipPath id="puzleAvance"><rect x="' + x + '" y="' + (h + 2 - h * avance) + '" width="' + (w + 10) + '" height="' + (h * avance) + '"/></clipPath>';
      s += '<path d="' + d + '" fill="var(--acento)" fill-opacity=".35" clip-path="url(#puzleAvance)"/>';
    }
    s += '<path d="' + d + '" class="pieza' + (llena ? " llena" : "") + (actual ? " actual" : "") + '"/>';
    s += '<text x="' + (x + w / 2) + '" y="' + (h / 2 + 6) + '" class="pieza-texto' + (llena ? " llena" : "") + '">' + DIVISIONES[i] + "</text>";
  }
  return '<svg class="puzle" viewBox="0 0 278 46" aria-hidden="true">' + s + "</svg>";
}

// Pone los iconos en la barra de pestañas y en los títulos con data-icono
function ponerIconos() {
  const nombres = { pantallaHoy: "hoy", pantallaPruebas: "pruebas",
    pantallaExpediente: "progreso", pantallaEscuadra: "escuadra", pantallaCodice: "codice", pantallaAjustes: "ajustes" };
  for (const boton of document.querySelectorAll("#barraPestanas button")) {
    const texto = boton.querySelector("span").outerHTML;
    boton.innerHTML = icono(nombres[boton.dataset.pestana]) + texto;
  }
  for (const el of document.querySelectorAll("[data-icono]")) {
    el.insertAdjacentHTML("afterbegin", icono(el.dataset.icono));
  }
}

// ----- Símbolo de cada guardián (insignia militar de línea) -----
// 0 Ryan: 1 galón · 1 Miller: 2 · 2 Walker: 3 y arco · 3 Jackson: 1 barra · 4 Hayes: 2 barras
// 5 Brooks: 1 estrella · 6 Graves: 2 estrellas
function simboloJefe(i) {
  const escudo = '<path d="M32 4l24 9v17c0 15-10 26-24 30C18 56 8 45 8 30V13z"/>';
  const hexagono = '<path d="M32 3l25 14.5v29L32 61 7 46.5v-29z"/>';
  const estrella = (x, y, r) => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.42 : r;
      d += (k ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1);
    }
    return '<path d="' + d + 'Z"/>';
  };
  const galones = n => {
    let d = "";
    for (let k = 0; k < n; k++) d += '<path d="M19 ' + (30 + k * 8) + "l13-8 13 8" + '"/>';
    return d;
  };
  let s;
  if (i === 0) s = escudo + galones(1);
  else if (i === 1) s = escudo + galones(2);
  else if (i === 2) s = escudo + galones(3) + '<path d="M19 50q13 7 26 0"/>';
  else if (i === 3) s = escudo + '<rect x="27" y="18" width="10" height="26" rx="1"/>';
  else if (i === 4) s = escudo + '<rect x="21" y="18" width="8" height="26" rx="1"/><rect x="35" y="18" width="8" height="26" rx="1"/>';
  else if (i === 5) s = hexagono + estrella(32, 31, 13);
  else s = hexagono + estrella(23, 30, 9) + estrella(41, 30, 9) + '<path d="M20 46h24"/>';
  return '<svg class="simbolo-jefe" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + s + "</svg>";
}
