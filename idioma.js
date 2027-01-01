// ----- Idiomas: español (original), inglés y francés -----
// La app se escribe en español. Si el idioma elegido es otro, este archivo traduce lo que
// aparece en pantalla usando los diccionarios de idioma-en.js e idioma-fr.js.
// Truco: los números y los nombres propios (rangos, llamas…) se cambian por {n} y {t}
// para que una sola frase traducida valga para «Faltan 2 días» y «Faltan 5 días».
const IDIOMAS = { es: null, en: {}, fr: {} };
const NOMBRES_IDIOMAS = { es: "Español", en: "English", fr: "Français" };

function idiomaElegido() {
  const guardado = localStorage.getItem("vencexIdioma");
  if (guardado && guardado in IDIOMAS) return guardado;
  const delMovil = (navigator.language || "es").slice(0, 2).toLowerCase();
  return delMovil in IDIOMAS ? delMovil : "es";
}
const IDIOMA = idiomaElegido();
document.documentElement.lang = IDIOMA;

function cambiarIdioma(codigo) {
  localStorage.setItem("vencexIdioma", codigo);
  location.reload();
}

// Términos sueltos que pueden ir dentro de frases (rangos, llamas, días, meses…): se traducen aparte
let reTerminos = null;
let mayusculas = null;   // «PRESS BANCA» usa la traducción de «Press banca»
let minusculas = null;   // «press banca» usa la de «Press banca»
let patrones = [];       // frases con huecos {x} que se traducen por dentro
function prepararTerminos() {
  const dic = IDIOMAS[IDIOMA];
  const terminos = Object.assign({}, dic.__terminos || {});
  if (typeof datos !== "undefined" && datos.perfil && datos.perfil.nombre) terminos[datos.perfil.nombre] = datos.perfil.nombre;
  for (const [k, v] of Object.entries(terminos)) {
    const K = k.toLocaleUpperCase("es");
    if (!(K in terminos)) terminos[K] = v.toLocaleUpperCase(IDIOMA);
  }
  dic.__terminos = terminos;
  const lista = Object.keys(terminos).sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  reTerminos = lista.length ? new RegExp("(^|[^\\p{L}])(" + lista.join("|") + ")(?=$|[^\\p{L}])", "gu") : null;
  mayusculas = new Map(); minusculas = new Map();
  for (const [clave, valor] of Object.entries(dic)) {
    if (typeof valor !== "string") continue;
    mayusculas.set(huecosEnMinuscula(clave.toLocaleUpperCase("es")), huecosEnMinuscula(valor.toLocaleUpperCase(IDIOMA)));
    const min = clave.charAt(0).toLocaleLowerCase("es") + clave.slice(1);
    if (min !== clave) minusculas.set(min, valor.charAt(0).toLocaleLowerCase(IDIOMA) + valor.slice(1));
  }
  for (const [clave, valor] of Object.entries(terminos)) mayusculas.set(clave.toLocaleUpperCase("es"), valor.toLocaleUpperCase(IDIOMA));
  patrones = Object.keys(dic).filter(k => k.includes("{x}")).map(clave => {
    const tipos = [];
    const re = clave.split(/(\{[xnt]\})/).map(trozo => {
      if (trozo === "{x}") { tipos.push("x"); return "(.+?)"; }
      if (trozo === "{n}") { tipos.push("n"); return "(\\d+(?:[.,]\\d+)?)"; }
      if (trozo === "{t}") { tipos.push("t"); return "(" + (lista.join("|") || "\\u0000") + ")"; }
      return trozo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }).join("");
    return { re: new RegExp("^" + re + "$", "u"), tipos, destino: dic[clave] };
  });
}

const NUMERO = /\d+(?:[.,]\d+)?/g;
const huecosEnMinuscula = texto => texto.replace(/\{([NTX])(\d?)\}/g, (m, a, b) => "{" + a.toLowerCase() + b + "}");
const sinTraducir = new Set(); // para revisar qué falta (modo pruebas)

function buscar(clave) {
  const dic = IDIOMAS[IDIOMA];
  if (typeof dic[clave] === "string") return dic[clave];
  if (mayusculas.has(clave)) return mayusculas.get(clave);
  if (minusculas.has(clave)) return minusculas.get(clave);
  return undefined;
}

// Rellena {n}, {t} y {x}; {n2} o {t1} eligen cuál si el orden cambia en el otro idioma
function rellenar(destino, valores) {
  const cuenta = { n: 0, t: 0, x: 0 };
  return destino.replace(/\{([ntx])(\d?)\}/g, (m, tipo, num) => {
    const i = num ? Number(num) - 1 : cuenta[tipo]++;
    const v = valores[tipo][i];
    if (v === undefined) return "";
    return tipo === "t" ? termino(v) : tipo === "x" ? (traducirFrase(v, true) ?? v) : v;
  });
}

function traducirFrase(limpio, interno) {
  let r = buscar(limpio);
  if (r !== undefined) return r;
  // Plantilla: números → {n}, términos → {t}
  const valores = { n: [], t: [], x: [] };
  let plantilla = limpio.replace(NUMERO, m => { valores.n.push(m); return "{n}"; });
  r = buscar(plantilla);
  if (r === undefined && reTerminos) {
    plantilla = plantilla.replace(reTerminos, (m, antes, t) => { valores.t.push(t); return antes + "{t}"; });
    r = buscar(plantilla);
    // Solo términos, números y símbolos: se traduce sola
    if (r === undefined && !/\p{L}/u.test(plantilla.replace(/\{[nt]\}/g, ""))) r = plantilla;
    // Tratamiento + un nombre propio («Guerrero Laia»)
    if (r === undefined && /^\{t\} \p{Lu}[\p{L}'’-]*$/u.test(plantilla)) r = "{t}" + plantilla.slice(3);
  }
  if (r !== undefined) return rellenar(r, valores);
  // Frases con huecos
  for (const p of patrones) {
    const m = limpio.match(p.re);
    if (!m) continue;
    const v = { n: [], t: [], x: [] };
    p.tipos.forEach((tipo, i) => v[tipo].push(m[i + 1]));
    return rellenar(p.destino, v);
  }
  // Un número delante de algo que sí está traducido («6 hip thrust a una pierna») → «6 » + traducción
  // «1 min 25 s de X»: se traduce como «25 s de X» y se le pone delante «1 min»
  const conMinutos = limpio.match(/^(\d+ min) (\d+ s .+)$/);
  if (conMinutos) {
    const resto = traducirFrase(conMinutos[2], true);
    if (resto !== null) return conMinutos[1] + " " + resto;
  }
  const conNumero = limpio.match(/^(\d+(?:[.,]\d+)?(?: ?(?:s|min|m|km|kg|cm|x|×))?) (\D.*)$/);
  if (conNumero) {
    const resto = traducirFrase(conNumero[2], true);
    if (resto !== null) return conNumero[1] + " " + resto;
  }
  // Símbolos delante (✔ ⚔ ⭐ 💪 •…): se apartan y se vuelven a poner
  const delante = limpio.match(/^[^\p{L}\p{N}«¿¡(“"'+−-]+/u);
  if (delante && delante[0].length < limpio.length) {
    const resto = traducirFrase(limpio.slice(delante[0].length), true);
    if (resto !== null) return delante[0] + resto;
  }
  if (window.VENCEX_REVISAR_IDIOMA && !interno) sinTraducir.add(plantilla);
  return null;
}

// Traduce un texto. Devuelve el original si no hay traducción.
function T(texto) {
  if (IDIOMA === "es" || texto == null) return texto;
  const original = String(texto);
  const limpio = original.replace(/\s+/g, " ").trim();
  if (!limpio || !/\p{L}{2}/u.test(limpio)) return original;
  if (!reTerminos && !mayusculas) prepararTerminos();
  const traducido = traducirFrase(limpio);
  if (traducido === null || window.VENCEX_SOLO_REVISAR) return original; // en pruebas: solo apunta lo que falta
  // Conserva los espacios de los lados (importan entre trozos de texto)
  return original.match(/^\s*/)[0] + traducido + original.match(/\s*$/)[0];
}

function termino(t) {
  const dic = IDIOMAS[IDIOMA].__terminos || {};
  if (t === undefined) return "";
  if (dic[t] !== undefined) return dic[t];
  for (const [k, v] of Object.entries(dic)) if (k.toLocaleUpperCase("es") === t) return v.toLocaleUpperCase(IDIOMA);
  return t;
}

// Traduce todo lo que aparece en pantalla y lo que vaya apareciendo
const ATRIBUTOS_TRADUCIBLES = ["placeholder", "title", "aria-label", "alt"];
function traducirNodo(nodo) {
  if (nodo.nodeType === Node.TEXT_NODE) {
    const padre = nodo.parentNode;
    if (!padre || padre.closest && padre.closest("script, style, .no-traducir, [translate=no]")) return;
    const nuevo = T(nodo.nodeValue);
    if (nuevo !== nodo.nodeValue) nodo.nodeValue = nuevo;
    return;
  }
  if (nodo.nodeType !== Node.ELEMENT_NODE) return;
  if (nodo.matches("script, style, .no-traducir, [translate=no]")) return;
  for (const atributo of ATRIBUTOS_TRADUCIBLES) {
    const valor = nodo.getAttribute(atributo);
    if (valor) {
      const nuevo = T(valor);
      if (nuevo !== valor) nodo.setAttribute(atributo, nuevo);
    }
  }
  if (nodo.tagName === "INPUT" && (nodo.type === "button" || nodo.type === "submit") && nodo.value) nodo.value = T(nodo.value);
  for (const hijo of nodo.childNodes) traducirNodo(hijo);
}

function empezarTraduccion() {
  if (IDIOMA === "es") return;
  prepararTerminos(); // otra vez, ya con tu nombre cargado
  document.title = T(document.title);
  traducirNodo(document.body);
  new MutationObserver(function (cambios) {
    for (const cambio of cambios) {
      if (cambio.type === "characterData") traducirNodo(cambio.target);
      else if (cambio.type === "attributes") traducirNodo(cambio.target);
      else for (const nodo of cambio.addedNodes) traducirNodo(nodo);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS_TRADUCIBLES });

  // Ventanas del navegador (avisos y confirmaciones)
  const alertaOriginal = window.alert.bind(window);
  const confirmarOriginal = window.confirm.bind(window);
  const preguntarOriginal = window.prompt.bind(window);
  window.alert = m => alertaOriginal(traducirLargo(m));
  window.confirm = m => confirmarOriginal(traducirLargo(m));
  window.prompt = (m, v) => preguntarOriginal(traducirLargo(m), v);
}

// Mensajes con varias líneas: se traduce cada línea
function traducirLargo(texto) {
  if (IDIOMA === "es" || texto == null) return texto;
  const entero = T(texto);
  if (entero !== texto) return entero;
  return String(texto).split("\n").map(T).join("\n");
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", empezarTraduccion);
else empezarTraduccion();

// Selector de idioma en Ajustes
function pintarSelectorIdioma() {
  const caja = document.getElementById("botonesIdioma");
  if (!caja) return;
  document.getElementById("resumenIdioma").textContent = NOMBRES_IDIOMAS[IDIOMA];
  caja.innerHTML = Object.keys(NOMBRES_IDIOMAS).map(c =>
    '<button type="button" class="secundario' + (c === IDIOMA ? " activo" : "") + '" data-idioma="' + c + '">' +
    { es: "🇪🇸", en: "🇬🇧", fr: "🇫🇷" }[c] + " " + NOMBRES_IDIOMAS[c] + "</button>").join("");
  caja.addEventListener("click", function (evento) {
    const boton = evento.target.closest("[data-idioma]");
    if (boton && boton.dataset.idioma !== IDIOMA) cambiarIdioma(boton.dataset.idioma);
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pintarSelectorIdioma);
else pintarSelectorIdioma();
