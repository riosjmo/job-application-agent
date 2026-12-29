import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // `generate` does not need a database, so a missing URL is only an error for migrations.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
