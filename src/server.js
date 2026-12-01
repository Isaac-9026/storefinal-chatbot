import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verificarConexion, obtenerMasConsultados } from "./db.js";
import { preguntar } from "./chatbot.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: "100kb" }));

app.get("/vendor/marked.umd.js", (_req, res) => {
  res.sendFile(
    path.join(__dirname, "..", "node_modules", "marked", "lib", "marked.umd.js")
  );
});

app.get("/vendor/purify.min.js", (_req, res) => {
  res.sendFile(
    path.join(__dirname, "..", "node_modules", "dompurify", "dist", "purify.min.js")
  );
});

app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/salud", async (req, res) => {
  try {
    const db = await verificarConexion();
    res.json({
      ok: true,
      db: "conectada",
      hora_servidor: db.hora_servidor,
    });
  } catch (error) {
    console.error("Error de conexión a la BD:", error.message);
    res.status(500).json({
      ok: false,
      db: "desconectada",
      detalle: error.message,
    });
  }
});

app.get("/api/metricas", async (_req, res) => {
  try {
    const masConsultados = await obtenerMasConsultados();
    res.json({
      total_productos_consultados: masConsultados.length,
      mas_consultados: masConsultados,
    });
  } catch (error) {
    console.error("Error en GET /api/metricas:", error.message);
    res.status(500).json({
      error: "No se pudieron obtener las métricas de consultas.",
    });
  }
});

function mapearErrorAzure(error) {
  const status = error?.status;
  const msg = error?.message || "";

  if (msg.includes("Faltan variables AZURE_")) {
    return {
      status: 503,
      error: "El servicio de IA no está configurado en el servidor.",
    };
  }
  if (status === 401 || status === 403) {
    return {
      status: 503,
      error: "Error de autenticación con el servicio de IA. Verifica las credenciales.",
    };
  }
  if (status === 404) {
    return {
      status: 503,
      error: "No se encontró el recurso o modelo de IA configurado.",
    };
  }
  if (status === 429) {
    return {
      status: 429,
      error: "El asistente está recibiendo muchas consultas. Intenta nuevamente en unos segundos.",
    };
  }
  if (
    status === 400 &&
    (error?.code === "previous_response_not_found" || /previous[_\s]response/i.test(msg))
  ) {
    return {
      status: 400,
      error: "La sesión anterior expiró. Inicia una nueva conversación.",
    };
  }
  if (
    error?.name === "APIConnectionError" ||
    error?.name === "APIConnectionTimeoutError" ||
    error?.code === "ENOTFOUND" ||
    error?.code === "ETIMEDOUT"
  ) {
    return {
      status: 503,
      error: "No se pudo conectar con el servicio de IA. Intenta más tarde.",
    };
  }

  return {
    status: 500,
    error: "Ocurrió un error inesperado al procesar tu consulta.",
  };
}

app.post("/api/chat", async (req, res) => {
  const mensaje = typeof req.body?.mensaje === "string" ? req.body.mensaje.trim() : "";
  const previousResponseId =
    typeof req.body?.previousResponseId === "string" && req.body.previousResponseId.trim()
      ? req.body.previousResponseId.trim()
      : null;

  if (!mensaje) {
    return res.status(400).json({ error: "Escribe un mensaje para continuar" });
  }

  try {
    const resultado = await preguntar(mensaje, previousResponseId);
    res.json(resultado);
  } catch (error) {
    console.error("Error en POST /api/chat:", error.status || "", error.message);
    const { status, error: mensajeCliente } = mapearErrorAzure(error);
    res.status(status).json({ error: mensajeCliente });
  }
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`No se pudo iniciar el servidor: ${error.message}`);
    process.exit(1);
  }
  console.log(`Servidor en http://localhost:${PORT}`);
});
