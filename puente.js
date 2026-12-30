// =====================================================
// PUENTE: le dice a tu panel personal qué días has entrenado
// Solo funciona dentro de tu panel. Envía los días, los descansos y los ejercicios con sus series y kilos.
// No envía tu peso corporal, tus notas ni la sesión.
// =====================================================
(function () {
  if (!EN_TU_PANEL) return; // Vencex abierta normal: no hace nada (tu panel está apuntado en datos.js)

  function avisarPanel() {
    try {
      if (!datos.perfil) return;
      const dias = {}, lunes = lunesDe(hoy());
      for (let i = 0; i < 14; i++) { // esta semana y la próxima
        const fecha = sumarDias(lunes, i), registro = (datos.dias || {})[fecha], entreno = (datos.entrenos || {})[fecha];
        dias[fecha] = { entreno: !!(registro && registro.entreno), descanso: esDescanso(fecha) };
        if (entreno) {
          dias[fecha].tipos = nombresTipos(entreno);
          dias[fecha].ejercicios = entreno.ejercicios.map(textoEjercicio);
        }
      }
      window.parent.postMessage({ tipo: "vencex-semana", dias: dias }, location.ancestorOrigins[0]);
    } catch (e) { console.warn("Puente con el panel:", e); } // un fallo aquí nunca estropea Vencex
  }

  const guardarSinPuente = guardar;
  guardar = function () { guardarSinPuente(); avisarPanel(); };
  window.addEventListener("message", function (evento) {
    if (evento.source === window.parent && evento.data === "vencex-pide") avisarPanel();
  });
  avisarPanel();
})();
