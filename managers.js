import { randomUUID } from "node:crypto";
import { Router } from "express";
import { db } from "../db.js";

const router = Router();

router.get("/", (req, res) => {
  const managers = db.prepare(`
    SELECT id, name, username, password, role
    FROM users
    WHERE role = 'manager'
    ORDER BY name
  `).all();

  const access = db.prepare(`
    SELECT user_id, store_id
    FROM user_store_access
  `).all();

  const stores = db.prepare("SELECT id, name FROM stores").all();
  const storeMap = new Map(stores.map((item) => [item.id, item.name]));

  res.json(managers.map((manager) => ({
    ...manager,
    storeIds: access.filter((item) => item.user_id === manager.id).map((item) => item.store_id),
    storeNames: access
      .filter((item) => item.user_id === manager.id)
      .map((item) => storeMap.get(item.store_id))
      .filter(Boolean)
  })));
});

router.post("/", (req, res) => {
  const { name, username, password, storeIds = [] } = req.body;
  const id = `manager-${randomUUID()}`;
  db.prepare(`
    INSERT INTO users (id, name, username, password, role)
    VALUES (?, ?, ?, ?, 'manager')
  `).run(id, name, username, password);

  const insertAccess = db.prepare(`
    INSERT INTO user_store_access (user_id, store_id)
    VALUES (?, ?)
  `);
  for (const storeId of storeIds) insertAccess.run(id, storeId);

  res.status(201).json({ id, name, username, storeIds });
});

router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { name, username, password, storeIds = [] } = req.body;

  db.prepare(`
    UPDATE users
    SET name = ?, username = ?, password = ?
    WHERE id = ? AND role = 'manager'
  `).run(name, username, password, id);

  db.prepare("DELETE FROM user_store_access WHERE user_id = ?").run(id);
  const insertAccess = db.prepare(`
    INSERT INTO user_store_access (user_id, store_id)
    VALUES (?, ?)
  `);
  for (const storeId of storeIds) insertAccess.run(id, storeId);

  res.json({ id, name, username, storeIds });
});

export default router;
