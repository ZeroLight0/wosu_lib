import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import * as reportService from "../services/reportService.js";

export const reportsRouter = Router();

reportsRouter.use(authenticate, requireRole("admin"));

reportsRouter.get(
  "/overdue",
  asyncHandler(async (_req, res) => {
    res.json(await reportService.overdueReport());
  }),
);

reportsRouter.get(
  "/popular",
  asyncHandler(async (_req, res) => {
    res.json(await reportService.popularBooksReport());
  }),
);

reportsRouter.get(
  "/inventory",
  asyncHandler(async (_req, res) => {
    res.json(await reportService.inventoryReport());
  }),
);
