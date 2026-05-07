import fs from "node:fs";
import path from "node:path";
import { db } from "./db.js";
import { seedAccess, seedStores, seedUsers } from "./seed.js";

const schemaPath = path.resolve(process.cwd(), "src/schema.sql");
const schemaSql = fs.readFileSync(schemaPath, "utf8");
db.exec(schemaSql);

const insertStore = db.prepare(`
  INSERT OR IGNORE INTO stores (id, name, short)
  VALUES (@id, @name, @short)
`);

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (id, name, username, password, role)
  VALUES (@id, @name, @username, @password, @role)
`);

const insertAccess = db.prepare(`
  INSERT OR IGNORE INTO user_store_access (user_id, store_id)
  VALUES (@user_id, @store_id)
`);

for (const item of seedStores) insertStore.run(item);
for (const item of seedUsers) insertUser.run(item);
for (const item of seedAccess) insertAccess.run(item);

console.log("Database initialized");
