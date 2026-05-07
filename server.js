import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";
import managerRoutes from "./routes/managers.js";
import productRoutes from "./routes/products.js";
import reportRoutes from "./routes/reports.js";
import storeRoutes from "./routes/stores.js";
import transactionRoutes from "./routes/transactions.js";
import { requireAuth, requireBoss } from "./middleware/auth.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "..", "..");

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(express.static(frontendRoot));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/stores", requireAuth, storeRoutes);
app.use("/api/products", requireAuth, productRoutes);
app.use("/api/transactions", requireAuth, transactionRoutes);
app.use("/api/reports", requireAuth, reportRoutes);
app.use("/api/managers", requireAuth, requireBoss, managerRoutes);

app.get("/", (_req, res) => {
  res.sendFile(path.join(frontendRoot, "index.html"));
});

app.listen(port, host, () => {
  console.log(`App running on http://${host}:${port}`);
});
