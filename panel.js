// =====================================================
// AVISO PARA MI PANEL: lee de la nube qué días has entrenado y se lo dice a tu panel
// Tu panel abre esta página de fondo, sin enseñarla. Fuera de tu panel no hace nada.
// SOLO LEE: nunca llama a guardar() ni a subir(), así que no puede cambiar ni pisar tus datos de Vencex.
// =====================================================
(async function () {
  if (!EN_TU_PANEL) return;
  const URL_NUBE = "https://zggwlvnofohsrsjoqnaw.supabase.co"; // la misma dirección y clave pública que nube.js
  const CLAVE = "sb_publishable_QGCSwoRBJwWVPt0MkMgOlw_VuNbe2Va";
  const leerSesion = () => JSON.parse(localStorage.getItem("eliteSesion") || "null");

  async function pedir(ruta, llave, cuerpo) {
    const r = await fetch(URL_NUBE + ruta, {
      method: cuerpo ? "POST" : "GET",
      headers: Object.assign({ apikey: CLAVE, "Content-Type": "application/json" }, llave ? { Authorization: "Bearer " + llave } : {}),
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    if (!r.ok) throw new Error("La nube responde " + r.status);
    return r.json();
  }

  try {
    let sesion = leerSesion();
    if (!sesion) return; // aún no has entrado en Vencex dentro del panel
    if (sesion.expires_at * 1000 - 60000 < Date.now()) {
      const nueva = await pedir("/auth/v1/token?grant_type=refresh_token", null, { refresh_token: sesion.refresh_token });
      sesion = Object.assign({}, sesion, {
        access_token: nueva.access_token, refresh_token: nueva.refresh_token,
        expires_at: Number(nueva.expires_at) || Math.floor(Date.now() / 1000) + Number(nueva.expires_in || 3600)
      });
      localStorage.setItem("eliteSesion", JSON.stringify(sesion)); // Vencex sigue con esta misma sesión
    }
    // Solo se piden los días y los descansos: ni peso, ni notas, ni marcas
    const filas = await pedir("/rest/v1/copias?select=dias:datos->dias,descanso:datos->descanso,descansoCambios:datos->descansoCambios&id=eq." + sesion.usuario.id, sesion.access_token);
    if (!filas || !filas[0]) return;
    datos = { dias: filas[0].dias || {}, descanso: filas[0].descanso || [], descansoCambios: filas[0].descansoCambios || {} }; // solo en memoria, para esDescanso()

    const dias = {}, lunes = sumarDias(lunesDe(hoy()), -7);
    for (let i = 0; i < 21; i++) { // la semana pasada, esta y la próxima
      const fecha = sumarDias(lunes, i), registro = datos.dias[fecha];
      dias[fecha] = { entreno: !!(registro && registro.entreno), descanso: esDescanso(fecha) };
    }
    window.parent.postMessage({ tipo: "vencex-semana", resumen: true, dias: dias }, location.ancestorOrigins[0]);
  } catch (e) { console.warn("Aviso para el panel:", e.message); }
})();
