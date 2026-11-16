import { Router } from "express";
import pool from "../db.js";

const router = Router();

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

router.param("id", (req, res, next, id) => {
  const parsed = Number(id);

  if (
    !/^[1-9]\d*$/.test(id) ||
    !Number.isSafeInteger(parsed) ||
    parsed > 2147483647
  ) {
    return res.status(400).json({
      error: "O ID da tarefa é inválido."
    });
  }

  next();
});

router.get(
  "/",
  asyncRoute(async (req, res) => {
    const result = await pool.query(
      "SELECT * FROM tasks ORDER BY created_at DESC, id DESC"
    );

    res.json(result.rows);
  })
);

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const { title, description = "" } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 200
    ) {
      return res.status(400).json({
        error: "O título deve ter entre 1 e 200 caracteres."
      });
    }

    if (
      typeof description !== "string" ||
      description.length > 5000
    ) {
      return res.status(400).json({
        error: "A descrição deve ter até 5000 caracteres."
      });
    }

    const result = await pool.query(
      `INSERT INTO tasks (title, description)
       VALUES ($1, $2)
       RETURNING *`,
      [title.trim(), description.trim()]
    );

    res.status(201).json(result.rows[0]);
  })
);

router.patch(
  "/:id",
  asyncRoute(async (req, res) => {
    const { status } = req.body;

    if (!["pending", "completed"].includes(status)) {
      return res.status(400).json({
        error: "O estado deve ser pending ou completed."
      });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "Tarefa não encontrada."
      });
    }

    res.json(result.rows[0]);
  })
);

router.delete(
  "/:id",
  asyncRoute(async (req, res) => {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "Tarefa não encontrada."
      });
    }

    res.status(204).end();
  })
);

export default router;