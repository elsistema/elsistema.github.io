// Activa el modo sin internet (solo funciona cuando la app está publicada)
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js");
}
