const mensajes = document.getElementById("mensajes");
const formulario = document.getElementById("formulario");
const entrada = document.getElementById("entrada");
const btnEnviar = document.getElementById("btnEnviar");

let previousResponseId = null;
let esperando = false;
const saludoInicial = mensajes.innerHTML;

if (window.marked?.use) {
  window.marked.use({
    gfm: true,
    breaks: true
  });
}

function bajarScroll() {
  mensajes.scrollTop = mensajes.scrollHeight;
}

function renderizarMarkdown(texto, contenedor) {
  if (!window.marked || !window.DOMPurify) {
    contenedor.textContent = texto;
    return;
  }

  const html = window.marked.parse(String(texto ?? ""));
  const limpio = window.DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true }
  });

  contenedor.classList.add("md-contenido");
  contenedor.innerHTML = limpio;

  contenedor.querySelectorAll("table").forEach((tabla) => {
    const envoltura = document.createElement("div");
    envoltura.className = "md-tabla-wrap";
    tabla.parentNode.insertBefore(envoltura, tabla);
    envoltura.appendChild(tabla);
  });

  contenedor.querySelectorAll("a").forEach((enlace) => {
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
  });

  contenedor.querySelectorAll('input[type="checkbox"]').forEach((check) => {
    check.disabled = true;
  });
}

function agregarMensaje(texto, tipo) {
  const mensaje = document.createElement("div");
  mensaje.className = `mensaje ${tipo}`;

  const burbuja = document.createElement("div");
  burbuja.className = "burbuja";

  if (tipo === "bot") {
    renderizarMarkdown(texto, burbuja);
  } else {
    burbuja.textContent = texto;
  }

  mensaje.appendChild(burbuja);
  mensajes.appendChild(mensaje);
  bajarScroll();
}

const formatoSoles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });

function estadoProducto(producto) {
  if (!producto.disponible) return { texto: "No disponible", clase: "no-disponible" };
  if (Number(producto.stock) <= 0) return { texto: "Agotado", clase: "agotado" };
  if (Number(producto.stock) <= 3) return { texto: "Últimas unidades", clase: "pocas" };
  return { texto: "Disponible", clase: "disponible" };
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
  precio.textContent = formatoSoles.format(Number(producto.precio));

  const stock = document.createElement("p");
  stock.className = "tarjeta-detalle";
  stock.textContent = Number(producto.stock) > 0 ? `${producto.stock} en stock` : "Sin stock por ahora";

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
  const estado = estadoProducto(producto);
  const etiqueta = document.createElement("span");
  etiqueta.className = `etiqueta-estado ${estado.clase}`;
  etiqueta.textContent = estado.texto;

  if (estado.clase === "agotado" || estado.clase === "no-disponible") {
    tarjeta.classList.add("tarjeta-inactiva");
  }

  tarjeta.append(foto, etiqueta, cuerpo);
  return tarjeta;
}

function mostrarProductos(productos) {
  const contenedor = document.createElement("div");
  contenedor.className = "productos";
  productos.forEach((producto) => contenedor.appendChild(crearTarjeta(producto)));
  mensajes.appendChild(contenedor);
  bajarScroll();
}

async function cargarMetricas() {
  const lista = document.getElementById("listaMetricas");
  const vacio = document.getElementById("metricasVacio");
  if (!lista) return;

  try {
    const res = await fetch("/api/metricas");
    if (!res.ok) return;
    const data = await res.json();
    const top = (data.mas_consultados || []).slice(0, 5);

    lista.innerHTML = "";
    vacio.hidden = top.length > 0;
    if (top.length === 0) return;

    const maximo = Math.max(...top.map((p) => p.total_consultas));

    top.forEach((producto) => {
      const item = document.createElement("li");

      const fila = document.createElement("div");
      fila.className = "metricas-fila";

      const nombre = document.createElement("span");
      nombre.className = "metricas-nombre";
      nombre.textContent = `${producto.marca} ${producto.modelo}`;

      const total = document.createElement("span");
      total.className = "metricas-total";
      total.textContent = producto.total_consultas === 1 ? "1 consulta" : `${producto.total_consultas} consultas`;

      fila.append(nombre, total);

      const barra = document.createElement("div");
      barra.className = "metricas-barra";
      const relleno = document.createElement("div");
      relleno.className = "metricas-relleno";
      relleno.style.width = `${(producto.total_consultas / maximo) * 100}%`;
      barra.appendChild(relleno);

      item.append(fila, barra);
      lista.appendChild(item);
    });
  } catch (error) {
    console.error("No se pudieron cargar las métricas", error);
  }
}

function bloquearFormulario(bloquear) {
  esperando = bloquear;
  entrada.disabled = bloquear;
  btnEnviar.disabled = bloquear;
  document.querySelectorAll(".btn-tecnico, .sugerencia").forEach((boton) => {
    boton.disabled = bloquear;
  });
}

function mostrarEscribiendo() {
  const mensaje = document.createElement("div");
  mensaje.className = "mensaje bot";

  const burbuja = document.createElement("div");
  burbuja.className = "burbuja escribiendo";
  burbuja.setAttribute("aria-label", "El asistente está escribiendo");

  for (let i = 0; i < 3; i++) {
    burbuja.appendChild(document.createElement("span"));
  }

  mensaje.appendChild(burbuja);
  mensajes.appendChild(mensaje);
  bajarScroll();
  return mensaje;
}

async function enviarMensaje(texto) {
  if (esperando) return;
  agregarMensaje(texto, "usuario");
  bloquearFormulario(true);
  const escribiendo = mostrarEscribiendo();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensaje: texto, previousResponseId })
    });

    const data = await res.json();
    escribiendo.remove();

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
    escribiendo.remove();
    agregarMensaje("No pude conectarme con el servidor. Intenta de nuevo en un momento.", "bot");
  } finally {
    bloquearFormulario(false);
    entrada.focus();
    cargarMetricas();
  }
}

document.getElementById("btnNueva").addEventListener("click", () => {
  if (esperando) return;
  previousResponseId = null;
  mensajes.innerHTML = saludoInicial;
  entrada.value = "";
  entrada.focus();
});

document.querySelectorAll(".sugerencia").forEach((boton) => {
  boton.addEventListener("click", () => enviarMensaje(boton.textContent));
});

formulario.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = entrada.value.trim();
  if (!texto) return;
  entrada.value = "";
  enviarMensaje(texto);
});

cargarMetricas();
