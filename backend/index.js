import  "dotenv/config";
import express from "express";
import cors from "cors";
import pool, { initDatabase } from "./src/db.js";
import tasksRouter from "./src/routes/task.js";

const app = express();
const port = Number(process.env.PORT || 8000);

app.disable("x-powered-by");

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000"
  })
);

app.use(express.json({ limit: "32kb" }));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/ready", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "not ready" });
  }
});

app.use("/api/tasks", tasksRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada." });
});

app.use((error, req, res, next) => {
  console.error(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON inválido." });
  }

  res.status(500).json({
    error: "Ocorreu um erro no servidor."
  });
});

async function start() {
  await initDatabase();

  app.listen(port, "0.0.0.0", () => {
    console.log(`Backend disponível na porta ${port}`);
  });
}

start().catch((error) => {
  console.error("Não foi possível iniciar o backend:", error);
  process.exit(1);
});