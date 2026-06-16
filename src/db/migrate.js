import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.join(__dirname, "./schema.sql");

export async function runMigration(app) {
  const schema = fs.readFileSync(schemaPath, "utf8");

  const hash = crypto.createHash("sha256").update(schema).digest("hex");

  const [rows] = await app.db.query(
    "SELECT schema_hash FROM migrations ORDER BY id DESC LIMIT 1"
  );

  const lastHash = rows[0]?.schema_hash;

  if (!lastHash) {
    app.log.info("First migration detected");
  }

  if (lastHash && lastHash !== hash) {
    app.log.warn("Schema has changed! Migration required.");
  }

  if (!lastHash || lastHash !== hash) {
    await app.db.query(
      "INSERT INTO migrations (schema_hash) VALUES (?)",
      [hash]
    );
  }
}