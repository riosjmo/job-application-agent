import { expect, it } from "vitest";
import { loadConfig } from "../src/config.ts";

const DATABASE_URL = "postgresql://user:hunter2@localhost:5432/app";

it("uses port 8080 by default", () => {
  expect(loadConfig({ DATABASE_URL }).PORT).toBe(8080);
});

it("names the bad variables without printing their values", () => {
  const load = () => loadConfig({ DATABASE_URL: "mysql://user:hunter2@host/db", PORT: "abc" });
  expect(load).toThrow("Missing or invalid environment variables: DATABASE_URL, PORT");
  expect(load).not.toThrow(/hunter2/);
});
