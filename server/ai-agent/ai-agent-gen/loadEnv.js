import dotenv from "dotenv";
import { existsSync } from "fs";
import path from "path";

const cwd = process.cwd();
const candidatePaths = [
  path.join(cwd, ".env.local"),
  path.join(cwd, ".env"),
  path.join(cwd, "..", ".env.local"),
  path.join(cwd, "..", ".env"),
  path.join(cwd, "..", "..", ".env.local"),
  path.join(cwd, "..", "..", ".env"),
];

const envPath = candidatePaths.find((p) => existsSync(p));
if (envPath) {
  dotenv.config({ path: envPath, override: true });
  console.log(`📁 נטען ${envPath}`);
} else {
  console.warn("⚠️ לא נמצא קובץ .env/.env.local");
}

if (!process.env.OPENAI_API_KEY) {
  console.error("❌ OPENAI_API_KEY לא נטען");
}
