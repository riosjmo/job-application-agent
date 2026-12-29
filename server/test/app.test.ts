import request from "supertest";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.ts";
import { createDb } from "../src/db.ts";
import { testDatabaseUrl } from "./helpers.ts";

const db = createDb(testDatabaseUrl());
const app = createApp({ db });

afterEach(() => vi.restoreAllMocks());
afterAll(() => db.$disconnect());

describe("health", () => {
  it("is ok when the database answers", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("returns 503 without leaking details when the database is down", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const downDb = createDb("postgresql://user:hunter2@127.0.0.1:1/none");
    const res = await request(createApp({ db: downDb })).get("/api/health");
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "database unavailable" });
    await downDb.$disconnect();
  });
});

describe("errors", () => {
  it("returns JSON for unknown routes", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Not found" });
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app).post("/api/nope").type("json").send("{oops");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Malformed JSON" });
  });

  it("returns 413 for oversized bodies", async () => {
    const res = await request(app).post("/api/nope").send({ text: "x".repeat(200_000) });
    expect(res.status).toBe(413);
  });
});
