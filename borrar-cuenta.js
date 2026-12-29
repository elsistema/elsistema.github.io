// Seguridad: nada de meter esta página dentro de otra web
if (window.top !== window.self) {
  document.documentElement.style.display = "none";
  try { window.top.location = window.self.location.href; } catch (e) { /* queda oculta */ }
}
// Misma dirección y clave pública que la app (nube.js)
const NUBE_URL = "https://zggwlvnofohsrsjoqnaw.supabase.co";
const NUBE_CLAVE = "sb_publishable_QGCSwoRBJwWVPt0MkMgOlw_VuNbe2Va";
document.getElementById("formBorrar").addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const aviso = document.getElementById("aviso");
  const boton = this.querySelector("button");
  boton.disabled = true;
  aviso.textContent = "Comprobando…";
  try {
    const entrada = await fetch(NUBE_URL + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { apikey: NUBE_CLAVE, "Content-Type": "application/json" },
      body: JSON.stringify({ email: document.getElementById("email").value.trim(), password: document.getElementById("contrasena").value })
    });
    if (!entrada.ok) throw new Error("Email o contraseña incorrectos.");
    const sesion = await entrada.json();
    const borrado = await fetch(NUBE_URL + "/rest/v1/rpc/borrar_cuenta", {
      method: "POST",
      headers: { apikey: NUBE_CLAVE, Authorization: "Bearer " + sesion.access_token, "Content-Type": "application/json" },
      body: "{}"
    });
    if (!borrado.ok) throw new Error("No se ha podido borrar. Inténtalo de nuevo más tarde.");
    this.remove();
    aviso.textContent = "✔ Tu cuenta y todos tus datos de la nube se han borrado.";
  } catch (e) {
    aviso.textContent = "✖ " + (e.message === "Failed to fetch" ? "Sin conexión. Inténtalo cuando tengas internet." : e.message);
    boton.disabled = false;
  }
});
