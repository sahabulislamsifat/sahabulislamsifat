import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

// Load .env.local first (Next.js convention), then fallback to .env.
for (const filename of [".env.local", ".env"]) {
  const filePath = resolve(process.cwd(), filename);
  if (existsSync(filePath)) {
    loadEnv({ path: filePath });
  }
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Allow `prisma generate` to run cleanly before DATABASE_URL is configured;
    // migrate and seed commands validate a non-empty URL at execution time.
    url: process.env.DATABASE_URL ?? "",
  },
});
