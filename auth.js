import { Router } from "express";
import { db } from "../db.js";
import { signToken } from "../middleware/auth.js";

const router = Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare(`
    SELECT id, name, username, role
    FROM users
    WHERE username = ? AND password = ?
  `).get(username, password);

  if (!user) {
    return res.status(401).json({ message: "Login yoki parol noto'g'ri" });
  }

  const storeIds = db.prepare(`
    SELECT store_id
    FROM user_store_access
    WHERE user_id = ?
  `).all(user.id).map((item) => item.store_id);

  const token = signToken({
    id: user.id,
    name: user.name,
    role: user.role,
    storeIds
  });

  res.json({ token, user: { ...user, storeIds } });
});

export default router;
