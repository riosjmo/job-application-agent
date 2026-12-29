import { describe, expect, it } from "vitest";
import { createApplicationSchema, updateApplicationSchema } from "../src/index.ts";

const minimal = { company: "Acme", role: "Engineer" };

describe("createApplicationSchema", () => {
  it("fills unknown fields with null instead of guessing", () => {
    expect(createApplicationSchema.parse(minimal)).toEqual({
      ...minimal,
      location: null,
      workMode: null,
      url: null,
      notes: null,
      status: "SAVED",
    });
  });

  it("trims text and treats blanks as unknown", () => {
    const parsed = createApplicationSchema.parse({ ...minimal, company: "  Acme ", location: "  " });
    expect(parsed.company).toBe("Acme");
    expect(parsed.location).toBeNull();
  });

  it("rejects a blank company", () => {
    expect(createApplicationSchema.safeParse({ ...minimal, company: "   " }).success).toBe(false);
  });

  it.each(["javascript:alert(1)", "data:text/html,hi", "not a url"])("rejects url %s", (url) => {
    expect(createApplicationSchema.safeParse({ ...minimal, url }).success).toBe(false);
  });

  it("accepts https urls", () => {
    const url = "https://example.com/jobs/1";
    expect(createApplicationSchema.parse({ ...minimal, url }).url).toBe(url);
  });

  it("rejects fields it does not know", () => {
    expect(createApplicationSchema.safeParse({ ...minimal, id: "chosen-by-client" }).success).toBe(false);
  });
});

describe("updateApplicationSchema", () => {
  it("changes only the fields that were sent", () => {
    expect(updateApplicationSchema.parse({ notes: "Called back" })).toEqual({ notes: "Called back" });
  });

  it("rejects an empty update", () => {
    expect(updateApplicationSchema.safeParse({}).success).toBe(false);
  });

  it("does not allow status changes that would skip the history", () => {
    expect(updateApplicationSchema.safeParse({ status: "OFFER" }).success).toBe(false);
  });
});
