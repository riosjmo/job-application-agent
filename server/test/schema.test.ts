import { afterAll, beforeEach, expect, it } from "vitest";
import { createDb } from "../src/db.ts";
import { testDatabaseUrl } from "./helpers.ts";

const db = createDb(testDatabaseUrl());

beforeEach(async () => {
  await db.proposal.deleteMany();
  await db.application.deleteMany();
});
afterAll(() => db.$disconnect());

it("deletes an application's history with it, but keeps the proposal", async () => {
  const application = await db.application.create({
    data: {
      company: "Acme",
      role: "Engineer",
      events: { create: { to: "SAVED" } },
      proposal: { create: { postingText: "We are hiring", extracted: { company: "Acme" } } },
    },
  });

  await db.application.delete({ where: { id: application.id } });

  expect(await db.statusEvent.count()).toBe(0);
  expect(await db.proposal.findFirst()).toMatchObject({ applicationId: null, state: "PENDING" });
});

it("does not let two proposals create the same application", async () => {
  const { id: applicationId } = await db.application.create({ data: { company: "Acme", role: "Engineer" } });
  const proposal = { postingText: "We are hiring", extracted: {}, applicationId };
  await db.proposal.create({ data: proposal });
  await expect(db.proposal.create({ data: proposal })).rejects.toMatchObject({ code: "P2002" });
});
