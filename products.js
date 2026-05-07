import { randomUUID } from "node:crypto";
import { Router } from "express";
import { db } from "../db.js";
import { requireStoreAccess } from "../middleware/auth.js";

const router = Router();

router.use("/:storeId", requireStoreAccess);

router.get("/:storeId", (req, res) => {
  const rows = db.prepare(`
    SELECT *
    FROM products
    WHERE store_id = ?
    ORDER BY name
  `).all(req.params.storeId);
  res.json(rows);
});

router.post("/:storeId", (req, res) => {
  const { code, name, price, imageUrl = "", baseQty = 0 } = req.body;
  const id = randomUUID();
  db.prepare(`
    INSERT INTO products (id, store_id, code, name, price, image_url, base_qty)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.params.storeId, code, name, price, imageUrl, baseQty);
  res.status(201).json({ id, storeId: req.params.storeId, code, name, price, imageUrl, baseQty });
});

router.put("/:storeId/:productId", (req, res) => {
  const { code, name, price, imageUrl = "", baseQty = 0 } = req.body;
  db.prepare(`
    UPDATE products
    SET code = ?, name = ?, price = ?, image_url = ?, base_qty = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND store_id = ?
  `).run(code, name, price, imageUrl, baseQty, req.params.productId, req.params.storeId);
  res.json({ id: req.params.productId, storeId: req.params.storeId, code, name, price, imageUrl, baseQty });
});

router.delete("/:storeId/:productId", (req, res) => {
  const product = db.prepare(`
    SELECT code
    FROM products
    WHERE id = ? AND store_id = ?
  `).get(req.params.productId, req.params.storeId);

  db.prepare(`
    DELETE FROM products
    WHERE id = ? AND store_id = ?
  `).run(req.params.productId, req.params.storeId);

  if (product?.code) {
    db.prepare(`
      DELETE FROM transactions
      WHERE store_id = ? AND product_code = ?
    `).run(req.params.storeId, product.code);
  }

  res.json({ ok: true });
});

export default router;
