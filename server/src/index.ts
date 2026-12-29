import "dotenv/config";
import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createDb } from "./db.ts";

const config = loadConfig(process.env);
const db = createDb(config.DATABASE_URL);
const server = createApp({ db }).listen(config.PORT, (err) => {
  if (err) throw err;
  console.log(`Listening on port ${config.PORT}`);
});

// Cloud Run sends SIGTERM before stopping an instance: finish open requests first.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => {
    server.close(async () => {
      await db.$disconnect();
      process.exit(0);
    });
  });
}
