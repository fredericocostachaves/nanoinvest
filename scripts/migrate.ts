import fs from "fs";

// Minimal .env.local loader so this script works without dotenv.
function loadEnv(path: string) {
  if (!fs.existsSync(path)) return;
  for (const line of fs.readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m) {
      let v = m[2].trim();
      if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
      else if (v.startsWith("'") && v.endsWith("'")) v = v.slice(1, -1);
      if (!v.includes(" ")) process.env[m[1]] = v;
    }
  }
}
loadEnv(".env.local");

import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import * as schema from "../lib/schema";

async function run() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 1,
  });

  const db = drizzle(pool, { schema });

  await migrate(db, { migrationsFolder: "./drizzle" });
  await pool.end();
  console.log("✓ Domain migrations applied.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
