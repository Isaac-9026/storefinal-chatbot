const mensajes = document.getElementById("mensajes");
const formulario = document.getElementById("formulario");
const entrada = document.getElementById("entrada");
const btnEnviar = document.getElementById("btnEnviar");

let previousResponseId = null;
let esperando = false;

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

function capitalizar(texto) {
  if (!texto) return "";
  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
}

function crearTarjeta(producto) {
  const tarjeta = document.createElement("div");
  tarjeta.className = "tarjeta";

  const foto = document.createElement("img");
  foto.className = "tarjeta-foto";
  foto.src = producto.fotografia || "";
  foto.alt = `${producto.marca} ${producto.modelo}`;
  foto.onerror = () => {
    const sinFoto = document.createElement("div");
    sinFoto.className = "tarjeta-foto sin-foto";
    sinFoto.textContent = producto.marca;
    foto.replaceWith(sinFoto);
  };

  const cuerpo = document.createElement("div");
  cuerpo.className = "tarjeta-cuerpo";

  const categoria = document.createElement("span");
  categoria.className = "tarjeta-categoria";
  categoria.textContent = producto.categoria;

  const nombre = document.createElement("h3");
  nombre.className = "tarjeta-nombre";
  nombre.textContent = `${producto.marca} ${producto.modelo}`;

  const precio = document.createElement("p");
  precio.className = "tarjeta-precio";
  precio.textContent = `S/ ${producto.precio}`;

  const stock = document.createElement("p");
  stock.className = "tarjeta-detalle";
  stock.textContent = `${producto.stock} en stock`;

  const pago = document.createElement("p");
  pago.className = "tarjeta-detalle";
  pago.textContent = `Pago con ${capitalizar(producto.metodopago)}`;

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "btn-tecnico";
  boton.textContent = "Ver datos técnicos";
  boton.addEventListener("click", () => {
    enviarMensaje(`Quiero ver los datos técnicos del ${producto.marca} ${producto.modelo} (ID ${producto.id})`);
  });

  cuerpo.append(categoria, nombre, precio, stock, pago, boton);
  tarjeta.append(foto, cuerpo);
  return tarjeta;
}

function mostrarProductos(productos) {
  const contenedor = document.createElement("div");
  contenedor.className = "productos";
  productos.forEach((producto) => contenedor.appendChild(crearTarjeta(producto)));
  mensajes.appendChild(contenedor);
  bajarScroll();
}

function bloquearFormulario(bloquear) {
  esperando = bloquear;
  entrada.disabled = bloquear;
  btnEnviar.disabled = bloquear;
  document.querySelectorAll(".btn-tecnico").forEach((boton) => {
    boton.disabled = bloquear;
  });
}

async function enviarMensaje(texto) {
  if (esperando) return;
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

    if (Array.isArray(data.productos) && data.productos.length > 0) {
      mostrarProductos(data.productos);
    }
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
