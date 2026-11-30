import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verificarConexion } from "./db.js";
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
    console.error("Error en POST /api/chat:", error.message);
    res.status(500).json({
      error: "Ocurrió un error al procesar tu consulta.",
      detalle: error.message,
    });
  }
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`No se pudo iniciar el servidor: ${error.message}`);
    process.exit(1);
  }
  console.log(`Servidor en http://localhost:${PORT}`);
});
