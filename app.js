// 1. Buscamos en la página los elementos que vamos a usar
const formulario = document.getElementById("formulario");
const inputNombre = document.getElementById("nombre");
const titulo = document.getElementById("titulo");
const mensaje = document.getElementById("mensaje");

// 2. Cuando se envía el formulario (al pulsar ACEPTAR)...
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // evita que la página se recargue

  const nombre = inputNombre.value.trim();

  titulo.textContent = "Bienvenido, cazador " + nombre + ".";
  mensaje.textContent = "Rango actual: HIERRO IV. Completa la Prueba de Despertar para conocer tu verdadero nivel.";
  formulario.style.display = "none";
});