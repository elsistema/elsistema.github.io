// =====================================================
// REGISTRO DE ENTRENOS (Paso 9.7)
// datos.entrenos["2026-12-20"] = { tipos, tipoOtro, ejercicios, wod, nota, deportes: { padel: "90" }, deporteOtro }
// =====================================================
let borrador = null; // el entreno que se está escribiendo

function entrenoVacio() {
  return { tipos: [], tipoOtro: "", ejercicios: [], wod: { nombre: "", resultado: "", rx: "rx" }, nota: "", deportes: {}, deporteOtro: "" };
}

// Minutos de deporte apuntados en un entreno
function minutosDeporte(entreno) {
  return Object.values(entreno.deportes || {}).reduce((total, min) => total + (Number(min) || 0), 0);
}

function nombreDeporte(entreno, id) {
  if (id === "otrodeporte") return "✏ " + ((entreno.deporteOtro || "").trim() || "Otro deporte");
  const deporte = DEPORTES.find(d => d.id === id);
  return deporte ? deporte.nombre : id;
}

// Máquinas de cardio con nivel de resistencia
const CON_NIVEL = ["Bici", "Elíptica", "Remo (máquina)"];

function esCardio(nombre) {
  return CATALOGO.cardio.ejercicios.includes(nombre);
}

// Abre la pantalla para apuntar (o editar) el entreno de hoy
function abrirEntreno() {
  const guardado = datos.entrenos[hoy()];
  borrador = guardado ? JSON.parse(JSON.stringify(guardado)) : entrenoVacio();
  if (borrador.deportes === undefined) borrador.deportes = {};
  if (borrador.deporteOtro === undefined) borrador.deporteOtro = "";
  if (borrador.ejercicios.length === 0) borrador.ejercicios.push(nuevoEjercicio(""));
  document.getElementById("botonBorrarEntreno").classList.toggle("oculto", !guardado);
  pintarEntreno();
  mostrar("pantallaEntreno");
}

// Ejercicios que se aguantan (isométricos): se apuntan por tiempo de entrada
const ISOMETRICOS = ["Plancha"];

// Segundos → "45 s" o "1:30 min"
function tiempoCorto(seg) {
  const s = Math.round(Number(seg) || 0);
  return s < 60 ? s + " s" : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + " min";
}

function nuevoEjercicio(nombre) {
  return { nombre: nombre, otro: false, series: "", reps: "", kg: "", min: "", km: "" };
}

// Lista de ejercicios: primero los de los tipos elegidos, luego los tuyos y luego el resto
function opcionesEjercicio(elegido) {
  const gruposElegidos = [];
  for (const tipo of TIPOS_ENTRENO) {
    if (borrador.tipos.includes(tipo.id)) {
      for (const grupo of tipo.grupos) {
        if (!gruposElegidos.includes(grupo)) gruposElegidos.push(grupo);
      }
    }
  }
  const resto = Object.keys(CATALOGO).filter(g => !gruposElegidos.includes(g));
  const opcion = nombre => '<option value="' + esc(nombre) + '"' + (nombre === elegido ? " selected" : "") + ">" + esc(nombre) + "</option>";

  let html = '<option value="">Elige un ejercicio…</option>';
  for (const grupo of gruposElegidos) {
    html += '<optgroup label="' + CATALOGO[grupo].nombre + '">' + CATALOGO[grupo].ejercicios.map(opcion).join("") + "</optgroup>";
  }
  if (datos.misEjercicios.length > 0) {
    html += '<optgroup label="Mis ejercicios">' + datos.misEjercicios.map(opcion).join("") + "</optgroup>";
  }
  for (const grupo of resto) {
    html += '<optgroup label="' + CATALOGO[grupo].nombre + '">' + CATALOGO[grupo].ejercicios.map(opcion).join("") + "</optgroup>";
  }
  html += '<option value="__otro">✏ Otro (escribir el nombre)</option>';
  return html;
}

function campo(i, clave, texto, valor) {
  return '<label class="mini">' + texto + '<input type="number" min="0" step="any" inputmode="decimal" data-i="' + i +
    '" data-campo="' + clave + '" value="' + esc(valor) + '"></label>';
}

// Una serie de un ejercicio con series distintas (cada una con sus reps y su peso)
function campoSerie(i, j, clave, texto, valor) {
  return '<label class="mini">' + texto + '<input type="number" min="0" step="any" inputmode="decimal" data-i="' + i +
    '" data-serie="' + j + '" data-campo="' + clave + '" value="' + esc(valor === undefined ? "" : valor) + '"></label>';
}

// Las series de un ejercicio: las distintas una a una, o todas iguales (series × reps × kg)
function seriesDe(ej) {
  if (Array.isArray(ej.detalle) && ej.detalle.length > 0) return ej.detalle;
  return [ej.porTiempo ? { seg: ej.seg, kg: ej.kg } : { reps: ej.reps, kg: ej.kg }];
}

function pintarEntreno() {
  // Tipo de entreno
  let html = "";
  for (const tipo of TIPOS_ENTRENO) {
    const activo = borrador.tipos.includes(tipo.id) ? " activo" : "";
    html += '<button type="button" class="chip' + activo + '" data-tipo="' + tipo.id + '">' + tipo.nombre + "</button>";
  }
  document.getElementById("entrenoTipos").innerHTML = html;

  // Deportes: chip y, si está elegido, sus minutos
  html = "";
  for (const deporte of DEPORTES) {
    const activo = borrador.deportes[deporte.id] !== undefined ? " activo" : "";
    html += '<button type="button" class="chip' + activo + '" data-deporte="' + deporte.id + '">' + deporte.nombre + "</button>";
  }
  document.getElementById("entrenoDeportes").innerHTML = html;
  html = "";
  for (const deporte of DEPORTES) {
    if (borrador.deportes[deporte.id] === undefined) continue;
    html += '<div class="fila-deporte"><span>' + deporte.nombre + "</span>";
    if (deporte.id === "otrodeporte") {
      html += '<input type="text" data-deporte-nombre placeholder="¿Cuál?" value="' + esc(borrador.deporteOtro) + '">';
    }
    html += '<label class="mini">Minutos<input type="number" min="0" step="5" inputmode="numeric" data-deporte-min="' + deporte.id +
      '" value="' + esc(borrador.deportes[deporte.id]) + '"></label></div>';
  }
  if (html) html += '<p class="texto-suave">El deporte cuenta como entreno desde ' + MIN_DEPORTE + " min en total.</p>";
  document.getElementById("entrenoDeporteMin").innerHTML = html;
  const otroTipo = document.getElementById("entrenoTipoOtro");
  otroTipo.classList.toggle("oculto", !borrador.tipos.includes("otro"));
  otroTipo.value = borrador.tipoOtro;

  // WOD
  document.getElementById("entrenoWod").classList.toggle("oculto", !borrador.tipos.includes("wod"));
  document.getElementById("wodNombre").value = borrador.wod.nombre;
  document.getElementById("wodResultado").value = borrador.wod.resultado;
  document.querySelector('input[name="wodRx"][value="' + (borrador.wod.rx === "escalado" ? "escalado" : "rx") + '"]').checked = true;

  // Ejercicios
  html = "";
  borrador.ejercicios.forEach(function (ej, i) {
    html += '<div class="ejercicio">';
    html += '<div class="ejercicio-cabeza"><span>' + (i + 1) + ".</span>";
    if (ej.otro) {
      html += '<input type="text" data-i="' + i + '" data-campo="nombre" placeholder="Nombre del ejercicio" value="' + esc(ej.nombre) + '">';
    } else {
      html += '<select data-i="' + i + '">' + opcionesEjercicio(ej.nombre) + "</select>";
    }
    html += '<button type="button" class="boton-mini" data-quitar="' + i + '" aria-label="Quitar">✕</button></div>';
    if (esCardio(ej.nombre) && !ej.otro) {
      html += '<div class="fila">' + campo(i, "min", "Minutos", ej.min) + campo(i, "km", "Km", ej.km);
      if (CON_NIVEL.includes(ej.nombre)) html += campo(i, "nivel", "Nivel", ej.nivel || "");
      html += "</div>";
    } else if (Array.isArray(ej.detalle)) {
      // Series distintas: cada una con sus reps (o segundos) y su peso
      ej.detalle.forEach(function (serie, j) {
        html += '<div class="fila fila-serie"><span class="num-serie">' + (j + 1) + ".ª</span>" +
          (ej.porTiempo ? campoSerie(i, j, "seg", "Segundos", serie.seg) : campoSerie(i, j, "reps", "Reps", serie.reps)) +
          campoSerie(i, j, "kg", "Kg", serie.kg) +
          '<button type="button" class="boton-mini" data-quitar-serie="' + i + "-" + j + '" aria-label="Quitar serie">✕</button></div>';
      });
      html += '<button type="button" class="enlace" data-anadir-serie="' + i + '">＋ Añadir serie</button>';
    } else {
      html += '<div class="fila">' + campo(i, "series", "Series", ej.series) +
        (ej.porTiempo ? campo(i, "seg", "Segundos", ej.seg) : campo(i, "reps", "Reps", ej.reps)) +
        campo(i, "kg", "Kg", ej.kg) + "</div>" +
        '<button type="button" class="enlace" data-detalle="' + i + '">⚖ ¿' + (ej.porTiempo ? "Tiempos" : "Peso o reps") + ' distintos en cada serie?</button>';
    }
    if (!(esCardio(ej.nombre) && !ej.otro)) {
      html += '<button type="button" class="enlace" data-por-tiempo="' + i + '">' +
        (ej.porTiempo ? "🔁 Apuntar por repeticiones" : "⏱ Apuntar por tiempo (plancha, isométricos…)") + "</button>";
    }
    html += "</div>";
  });
  document.getElementById("entrenoEjercicios").innerHTML = html;
  document.getElementById("entrenoNota").value = borrador.nota;
}

// Elegir tipo de entreno
document.getElementById("entrenoTipos").addEventListener("click", function (evento) {
  const id = evento.target.dataset.tipo;
  if (id === undefined) return;
  if (borrador.tipos.includes(id)) {
    borrador.tipos = borrador.tipos.filter(t => t !== id);
  } else {
    borrador.tipos.push(id);
  }
  pintarEntreno();
});

// Elegir deporte y escribir sus minutos
document.getElementById("entrenoDeportes").addEventListener("click", function (evento) {
  const id = evento.target.dataset.deporte;
  if (id === undefined) return;
  if (borrador.deportes[id] !== undefined) delete borrador.deportes[id];
  else borrador.deportes[id] = "";
  pintarEntreno();
});

document.getElementById("entrenoDeporteMin").addEventListener("input", function (evento) {
  const objetivo = evento.target;
  if (objetivo.dataset.deporteMin !== undefined) borrador.deportes[objetivo.dataset.deporteMin] = objetivo.value;
  if (objetivo.dataset.deporteNombre !== undefined) borrador.deporteOtro = objetivo.value;
});

document.getElementById("entrenoTipoOtro").addEventListener("input", function (evento) {
  borrador.tipoOtro = evento.target.value;
});

// Escribir en los ejercicios
document.getElementById("entrenoEjercicios").addEventListener("input", function (evento) {
  const objetivo = evento.target;
  if (objetivo.dataset.campo === undefined) return;
  const ej = borrador.ejercicios[Number(objetivo.dataset.i)];
  if (objetivo.dataset.serie !== undefined) ej.detalle[Number(objetivo.dataset.serie)][objetivo.dataset.campo] = objetivo.value;
  else ej[objetivo.dataset.campo] = objetivo.value;
});

document.getElementById("entrenoEjercicios").addEventListener("change", function (evento) {
  const objetivo = evento.target;
  if (objetivo.tagName !== "SELECT") return;
  const ej = borrador.ejercicios[Number(objetivo.dataset.i)];
  if (objetivo.value === "__otro") {
    ej.otro = true;
    ej.nombre = "";
  } else {
    ej.nombre = objetivo.value;
    if (ISOMETRICOS.includes(ej.nombre)) ej.porTiempo = true;
  }
  pintarEntreno();
});

document.getElementById("entrenoEjercicios").addEventListener("click", function (evento) {
  const d = evento.target.dataset;
  // Pasar a series distintas: empieza con las que tenías escritas
  if (d.detalle !== undefined) {
    const ej = borrador.ejercicios[Number(d.detalle)];
    const n = Math.min(10, Math.max(1, Math.round(Number(ej.series)) || 3));
    ej.detalle = Array.from({ length: n }, () => (ej.porTiempo ? { seg: ej.seg, kg: ej.kg } : { reps: ej.reps, kg: ej.kg }));
    pintarEntreno();
    return;
  }
  if (d.anadirSerie !== undefined) {
    const ej = borrador.ejercicios[Number(d.anadirSerie)];
    const ultima = ej.detalle[ej.detalle.length - 1] || {};
    ej.detalle.push(ej.porTiempo ? { seg: ultima.seg || "", kg: ultima.kg || "" } : { reps: ultima.reps || "", kg: ultima.kg || "" });
    pintarEntreno();
    return;
  }
  // Cambiar entre repeticiones y tiempo
  if (d.porTiempo !== undefined) {
    const ej = borrador.ejercicios[Number(d.porTiempo)];
    ej.porTiempo = !ej.porTiempo;
    delete ej.detalle; // las series se vuelven a escribir en la nueva forma
    pintarEntreno();
    return;
  }
  if (d.quitarSerie !== undefined) {
    const [i, j] = d.quitarSerie.split("-").map(Number);
    const ej = borrador.ejercicios[i];
    ej.detalle.splice(j, 1);
    if (ej.detalle.length === 0) delete ej.detalle; // vuelve a series iguales
    pintarEntreno();
    return;
  }
  const quitar = evento.target.dataset.quitar;
  if (quitar === undefined) return;
  borrador.ejercicios.splice(Number(quitar), 1);
  pintarEntreno();
});

document.getElementById("botonAnadirEjercicio").addEventListener("click", function () {
  borrador.ejercicios.push(nuevoEjercicio(""));
  pintarEntreno();
});

// WOD y nota
document.getElementById("entrenoWod").addEventListener("input", function () {
  borrador.wod.nombre = document.getElementById("wodNombre").value;
  borrador.wod.resultado = document.getElementById("wodResultado").value;
  borrador.wod.rx = document.querySelector('input[name="wodRx"]:checked').value;
});

document.getElementById("entrenoNota").addEventListener("input", function (evento) {
  borrador.nota = evento.target.value;
});

// GUARDAR
document.getElementById("botonGuardarEntreno").addEventListener("click", function () {
  borrador.ejercicios = borrador.ejercicios
    .map(ej => Object.assign(ej, { nombre: ej.nombre.trim() }))
    .filter(ej => ej.nombre !== "");
  // Series distintas: quita las vacías; series = cuántas hay; reps y kg = la mejor (para récords y versiones viejas)
  for (const ej of borrador.ejercicios) {
    if (!Array.isArray(ej.detalle)) continue;
    ej.detalle = ej.detalle.filter(s => String((ej.porTiempo ? s.seg : s.reps) || "") !== "" || String(s.kg || "") !== "");
    if (ej.detalle.length === 0) { delete ej.detalle; continue; }
    ej.series = String(ej.detalle.length);
    const valor = ej.porTiempo
      ? s => (Number(s.seg) || 0) * 1000 + (Number(s.kg) || 0)
      : s => Number(s.kg) > 0 && Number(s.reps) > 0 ? 100000 + maximoEstimado(Number(s.kg), Math.min(Number(s.reps), 10)) : Number(s.reps) || 0;
    const mejor = ej.detalle.reduce((a, s) => valor(s) > valor(a) ? s : a, ej.detalle[0]);
    if (ej.porTiempo) ej.seg = mejor.seg; else ej.reps = mejor.reps;
    ej.kg = mejor.kg;
  }
  const hayWod = borrador.tipos.includes("wod") && borrador.wod.nombre.trim() !== "";
  const sinMinutos = Object.keys(borrador.deportes).filter(id => !(Number(borrador.deportes[id]) > 0));
  if (sinMinutos.length > 0) {
    alert("Escribe los minutos de: " + sinMinutos.map(id => nombreDeporte(borrador, id)).join(", ") + ". Si no lo has hecho, quítalo.");
    return;
  }
  const minutos = minutosDeporte(borrador);
  if (borrador.ejercicios.length === 0 && !hayWod && minutos === 0) {
    alert("Apunta al menos un ejercicio, el WOD o un deporte antes de guardar.");
    if (borrador.ejercicios.length === 0) borrador.ejercicios.push(nuevoEjercicio(""));
    pintarEntreno();
    return;
  }
  if (!borrador.tipos.includes("wod")) borrador.wod = entrenoVacio().wod;
  if (!borrador.tipos.includes("otro")) borrador.tipoOtro = "";

  // Recordar los nombres nuevos para la próxima vez
  for (const ej of borrador.ejercicios) {
    if (ej.otro && !datos.misEjercicios.includes(ej.nombre) && !Object.values(CATALOGO).some(g => g.ejercicios.includes(ej.nombre))) {
      datos.misEjercicios.push(ej.nombre);
    }
    ej.otro = false;
  }

  if (!borrador.deportes.otrodeporte) borrador.deporteOtro = "";

  datos.entrenos[hoy()] = borrador;
  const cuenta = borrador.ejercicios.length > 0 || hayWod || minutos >= MIN_DEPORTE;
  if (cuenta) {
    registroDeHoy().entreno = true; // "He entrenado hoy" se marca solo
    avisos.push("📝 Entreno apuntado. Los PL se suman a las 00:00.");
  } else {
    avisos.push("📝 Apuntado. Para contar como entreno, el deporte tiene que sumar al menos " + MIN_DEPORTE + " min (llevas " + minutos + ").");
  }
  guardar();
  mostrarEstado();
});

document.getElementById("botonCancelarEntreno").addEventListener("click", function () {
  mostrarEstado();
});

document.getElementById("botonBorrarEntreno").addEventListener("click", function () {
  if (!confirm("¿Borrar el entreno apuntado hoy?")) return;
  delete datos.entrenos[hoy()];
  const registro = registroDeHoy();
  if (!registro.pagadoEntreno) registro.entreno = false;
  guardar();
  mostrarEstado();
});

// =====================================================
// TEXTOS PARA "HOY" Y "PROGRESO"
// =====================================================
function nombresTipos(entreno) {
  const tipos = entreno.tipos.map(function (id) {
    if (id === "otro") return entreno.tipoOtro || "Otro";
    return TIPOS_ENTRENO.find(t => t.id === id).nombre;
  });
  for (const id of Object.keys(entreno.deportes || {})) {
    tipos.push(nombreDeporte(entreno, id) + " " + entreno.deportes[id] + " min");
  }
  return tipos.join(" · ");
}

function textoEjercicio(ej) {
  if (esCardio(ej.nombre)) {
    const partes = [];
    if (ej.min) partes.push(ej.min + " min");
    if (ej.km) partes.push(ej.km + " km");
    if (ej.nivel) partes.push("nivel " + ej.nivel);
    return ej.nombre + (partes.length ? ": " + partes.join(", ") : "");
  }
  let texto = ej.nombre;
  if (ej.porTiempo) {
    if (Array.isArray(ej.detalle) && ej.detalle.length > 0) {
      return texto + ": " + ej.detalle.map(s => (s.seg ? tiempoCorto(s.seg) : "?") + (s.kg ? " con " + s.kg + " kg" : "")).join(" · ");
    }
    if (ej.series || ej.seg) texto += ": " + (ej.series || "1") + " × " + (ej.seg ? tiempoCorto(ej.seg) : "?");
    if (ej.kg) texto += " con " + ej.kg + " kg";
    return texto;
  }
  if (Array.isArray(ej.detalle) && ej.detalle.length > 0) {
    return texto + ": " + ej.detalle.map(s => (s.reps || "?") + (s.kg ? " × " + s.kg + " kg" : "")).join(" · ");
  }
  if (ej.series || ej.reps) texto += ": " + (ej.series || "?") + " × " + (ej.reps || "?");
  if (ej.kg) texto += " × " + ej.kg + " kg";
  return texto;
}

// Resumen del entreno de hoy en la pestaña Hoy
function mostrarEntrenoHoy() {
  const entreno = datos.entrenos[hoy()];
  const caja = document.getElementById("entrenoHoy");
  const boton = document.getElementById("botonApuntarEntreno");
  if (entreno === undefined) {
    caja.innerHTML = "";
    boton.textContent = "📝 APUNTAR ENTRENO";
    return;
  }
  const cuantos = entreno.ejercicios.length;
  const tipos = nombresTipos(entreno);
  caja.innerHTML = '<p class="texto-suave">📝 Entreno apuntado' + (tipos ? ": " + esc(tipos) : "") +
    (cuantos > 0 ? " · " + cuantos + (cuantos === 1 ? " ejercicio" : " ejercicios") : "") + "</p>";
  boton.textContent = "📝 EDITAR ENTRENO DE HOY";
}

// Historial y mejores marcas en la pestaña Progreso
function mostrarHistorialEntrenos() {
  const fechas = Object.keys(datos.entrenos).sort().reverse();
  let html = "";
  if (fechas.length === 0) {
    html = '<p class="texto-suave">Todavía no has apuntado ningún entreno. Hazlo desde la pestaña Hoy.</p>';
  }
  for (const fecha of fechas.slice(0, 30)) {
    const entreno = datos.entrenos[fecha];
    html += '<div class="dia-entreno"><p class="dia-entreno-fecha">' + fechaCorta(fecha) +
      (nombresTipos(entreno) ? " · " + esc(nombresTipos(entreno)) : "") + "</p>";
    for (const ej of entreno.ejercicios) html += "<p>• " + esc(textoEjercicio(ej)) + "</p>";
    if (entreno.wod.nombre) {
      html += "<p>⏱ WOD " + esc(entreno.wod.nombre) + (entreno.wod.resultado ? ": " + esc(entreno.wod.resultado) : "") +
        " (" + (entreno.wod.rx === "rx" ? "Rx" : "escalado") + ")</p>";
    }
    if (entreno.nota) html += '<p class="texto-suave">🗒 ' + esc(entreno.nota) + "</p>";
    html += "</div>";
  }
  document.getElementById("historialEntrenos").innerHTML = html;

  // Mejores marcas: máximo estimado con peso, más repeticiones sin peso, más km en cardio
  const mejores = {};
  for (const fecha of fechas) {
    // Cada serie cuenta por separado (con series distintas, la de más peso puede ser el récord)
    for (const original of datos.entrenos[fecha].ejercicios) for (const ej of (esCardio(original.nombre) ? [original] : seriesDe(original).map(s => Object.assign({}, original, s)))) {
      let valor, texto;
      if (esCardio(ej.nombre)) {
        if (!ej.km) continue;
        valor = Number(ej.km);
        texto = ej.km + " km" + (ej.min ? " en " + ej.min + " min" : "") + (ej.nivel ? " (nivel " + ej.nivel + ")" : "");
      } else if (ej.porTiempo) {
        if (!(Number(ej.seg) > 0)) continue;
        valor = Number(ej.seg) * 1000 + (Number(ej.kg) || 0); // más tiempo es mejor
        texto = tiempoCorto(ej.seg) + (ej.kg ? " con " + ej.kg + " kg" : "");
      } else if (Number(ej.kg) > 0 && Number(ej.reps) > 0) {
        valor = maximoEstimado(Number(ej.kg), Math.min(Number(ej.reps), 10)) + 100000; // con peso va por delante
        texto = ej.kg + " kg × " + ej.reps + " (máx. ≈ " + Math.round(valor - 100000) + " kg)";
      } else if (Number(ej.reps) > 0) {
        valor = Number(ej.reps);
        texto = ej.reps + " repeticiones";
      } else {
        continue;
      }
      if (mejores[ej.nombre] === undefined || valor > mejores[ej.nombre].valor) {
        mejores[ej.nombre] = { valor: valor, texto: texto, fecha: fecha };
      }
    }
  }
  const nombres = Object.keys(mejores).sort();
  document.getElementById("mejoresMarcas").innerHTML = nombres.length === 0
    ? '<p class="texto-suave">Aquí saldrá tu mejor marca de cada ejercicio.</p>'
    : nombres.map(n => fila(esc(n), esc(mejores[n].texto) + ' <span class="falta">' + fechaCorta(mejores[n].fecha) + "</span>")).join("");
}

document.getElementById("botonApuntarEntreno").addEventListener("click", abrirEntreno);
