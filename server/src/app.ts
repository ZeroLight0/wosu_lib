import express from "express";
import cors from "cors";
import type { NextFunction, Request, Response } from "express";
import { authRouter } from "./routes/auth.routes.js";
import { booksRouter, copiesRouter } from "./routes/books.routes.js";
import { loansRouter } from "./routes/loans.routes.js";
import { usersRouter } from "./routes/users.routes.js";
import { reportsRouter } from "./routes/reports.routes.js";
import { storeRouter } from "./routes/store.routes.js";
import { statsRouter } from "./routes/stats.routes.js";
import { HttpError } from "./lib/errors.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/books", booksRouter);
app.use("/api/copies", copiesRouter);
app.use("/api/loans", loansRouter);
app.use("/api/users", usersRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/store", storeRouter);
app.use("/api/stats", statsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});
