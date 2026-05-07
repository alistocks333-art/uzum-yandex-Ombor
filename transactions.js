import { randomUUID } from "node:crypto";
import { Router } from "express";
import { db } from "../db.js";
import { requireStoreAccess } from "../middleware/auth.js";

const router = Router();

router.use("/:storeId", requireStoreAccess);

router.get("/:storeId", (req, res) => {
  const rows = db.prepare(`
    SELECT t.*, u.name AS manager
    FROM transactions t
    JOIN users u ON u.id = t.user_id
    WHERE store_id = ?
    ORDER BY date DESC, created_at DESC
  `).all(req.params.storeId);
  res.json(rows);
});

router.post("/:storeId", (req, res) => {
  const { type, date, items = [], managerId } = req.body;
  const actingUserId = req.user.role === "boss" && managerId ? managerId : req.user.id;
  const insert = db.prepare(`
    INSERT INTO transactions (id, store_id, user_id, type, product_code, qty, price, date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const item of items) {
    insert.run(
      randomUUID(),
      req.params.storeId,
      actingUserId,
      type,
      item.productCode,
      item.qty,
      item.price,
      date
    );
  }

  res.status(201).json({ ok: true, count: items.length });
});

router.delete("/:storeId/by-day", (req, res) => {
  const { type, date } = req.query;
  db.prepare(`
    DELETE FROM transactions
    WHERE store_id = ? AND type = ? AND date = ?
  `).run(req.params.storeId, type, date);

  res.json({ ok: true });
});

export default router;
