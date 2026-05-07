import { randomUUID } from "node:crypto";
import { Router } from "express";
import { db } from "../db.js";
import { requireStoreAccess } from "../middleware/auth.js";

const router = Router();

router.use("/cash/:storeId", requireStoreAccess);
router.use("/archive/:storeId", requireStoreAccess);

router.get("/cash/:storeId", (req, res) => {
  const rows = db.prepare(`
    SELECT *
    FROM monthly_cash
    WHERE store_id = ?
    ORDER BY year DESC, month DESC
  `).all(req.params.storeId);
  res.json(rows);
});

router.get("/archive/:storeId", (req, res) => {
  const rows = db.prepare(`
    SELECT *
    FROM monthly_archive
    WHERE store_id = ?
    ORDER BY year DESC, month DESC
  `).all(req.params.storeId);
  res.json(rows);
});

router.post("/cash/:storeId", (req, res) => {
  if (req.user?.role !== "boss") {
    return res.status(403).json({ message: "Faqat boss kassa yozadi" });
  }
  const { year, month, amount } = req.body;
  db.prepare(`
    INSERT INTO monthly_cash (id, store_id, year, month, amount)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(store_id, year, month)
    DO UPDATE SET amount = excluded.amount, updated_at = CURRENT_TIMESTAMP
  `).run(randomUUID(), req.params.storeId, year, month, amount);

  res.json({ storeId: req.params.storeId, year, month, amount });
});

router.post("/archive/:storeId", (req, res) => {
  const { year, month, type, amount } = req.body;
  db.prepare(`
    INSERT INTO monthly_archive (id, store_id, year, month, type, amount)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(store_id, year, month, type)
    DO UPDATE SET amount = excluded.amount, updated_at = CURRENT_TIMESTAMP
  `).run(randomUUID(), req.params.storeId, year, month, type, amount);

  res.json({ storeId: req.params.storeId, year, month, type, amount });
});

export default router;
