const mensajes = document.getElementById("mensajes");
const formulario = document.getElementById("formulario");
const entrada = document.getElementById("entrada");
const btnEnviar = document.getElementById("btnEnviar");

let previousResponseId = null;

function bajarScroll() {
  mensajes.scrollTop = mensajes.scrollHeight;
}

function agregarMensaje(texto, tipo) {
  const mensaje = document.createElement("div");
  mensaje.className = `mensaje ${tipo}`;

  const burbuja = document.createElement("div");
  burbuja.className = "burbuja";
  burbuja.textContent = texto;

  mensaje.appendChild(burbuja);
  mensajes.appendChild(mensaje);
  bajarScroll();
}

function bloquearFormulario(bloquear) {
  entrada.disabled = bloquear;
  btnEnviar.disabled = bloquear;
}

async function enviarMensaje(texto) {
  agregarMensaje(texto, "usuario");
  bloquearFormulario(true);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensaje: texto, previousResponseId })
    });

    const data = await res.json();

    if (!res.ok) {
      agregarMensaje(data.error || "Ocurrió un error, intenta de nuevo.", "bot");
      return;
    }

    previousResponseId = data.previousResponseId;
    agregarMensaje(data.respuesta, "bot");
  } catch (error) {
    agregarMensaje("No pude conectarme con el servidor. Intenta de nuevo en un momento.", "bot");
  } finally {
    bloquearFormulario(false);
    entrada.focus();
  }
}

formulario.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = entrada.value.trim();
  if (!texto) return;
  entrada.value = "";
  enviarMensaje(texto);
});
