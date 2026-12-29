import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

/** An error whose message is safe to show to the caller. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const notFound: RequestHandler = (_req, _res, next) => next(new HttpError(404, "Not found"));

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof ZodError) {
    const issues = err.issues.map(({ path, message }) => ({ path: path.join("."), message }));
    res.status(400).json({ error: "Invalid input", issues });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  // Raised by express.json().
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Malformed JSON" });
    return;
  }
  if (err?.type === "entity.too.large") {
    res.status(413).json({ error: "Request body is too large" });
    return;
  }

  // Details stay in the server log. The caller only learns that it failed.
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
