import { z } from "zod";

export const STATUSES = ["SAVED", "APPLIED", "INTERVIEWING", "OFFER", "REJECTED"] as const;
export const WORK_MODES = ["REMOTE", "HYBRID", "ONSITE"] as const;

export const statusSchema = z.enum(STATUSES);
export const workModeSchema = z.enum(WORK_MODES);

const requiredText = (max: number) => z.string().trim().min(1).max(max);

/** Blank input means "unknown", so it is stored as null instead of an empty string. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((value) => value || null);

/** Only http(s): these links are rendered in the UI, so `javascript:` must never get in. */
const jobUrlSchema = z.url({ protocol: /^https?$/ }).max(2000).nullable();

const applicationFields = {
  company: requiredText(200),
  role: requiredText(200),
  location: optionalText(200),
  workMode: workModeSchema.nullable(),
  url: jobUrlSchema,
  notes: optionalText(5000),
};

export const createApplicationSchema = z.strictObject({
  ...applicationFields,
  location: applicationFields.location.default(null),
  workMode: applicationFields.workMode.default(null),
  url: applicationFields.url.default(null),
  notes: applicationFields.notes.default(null),
  status: statusSchema.default("SAVED"),
});

/** Status is not editable here: moves go through their own route so each one is recorded. */
export const updateApplicationSchema = z
  .strictObject(applicationFields)
  .partial()
  .refine((fields) => Object.keys(fields).length > 0, "Provide at least one field to update");

export type Status = z.infer<typeof statusSchema>;
export type WorkMode = z.infer<typeof workModeSchema>;
export type CreateApplication = z.infer<typeof createApplicationSchema>;
export type UpdateApplication = z.infer<typeof updateApplicationSchema>;
