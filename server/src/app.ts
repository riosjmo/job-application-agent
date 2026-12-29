import express from "express";
import helmet from "helmet";
import type { Db } from "./db.ts";
import { errorHandler, notFound } from "./errors.ts";

export function createApp({ db }: { db: Db }) {
  const app = express();
  app.use(helmet());
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", async (_req, res) => {
    try {
      await db.$queryRaw`SELECT 1`;
      res.json({ status: "ok" });
    } catch (err) {
      console.error("Health check failed", err);
      res.status(503).json({ status: "database unavailable" });
    }
  });

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
