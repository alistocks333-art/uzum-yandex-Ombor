import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";

const router = Router();

router.get("/", (req, res) => {
  const rows = req.user.role === "boss"
    ? db.prepare("SELECT * FROM stores ORDER BY name").all()
    : db.prepare(`
        SELECT s.*
        FROM stores s
        JOIN user_store_access usa ON usa.store_id = s.id
        WHERE usa.user_id = ?
        ORDER BY s.name
      `).all(req.user.id);

  res.json(rows);
});

router.post("/", (req, res) => {
  if (req.user?.role !== "boss") {
    return res.status(403).json({ message: "Faqat boss do'kon qo'sha oladi" });
  }
  const { name, short } = req.body;
  const id = req.body.id || `store-${randomUUID()}`;
  db.prepare(`
    INSERT INTO stores (id, name, short)
    VALUES (?, ?, ?)
  `).run(id, name, short);

  res.status(201).json({ id, name, short });
});

export default router;
