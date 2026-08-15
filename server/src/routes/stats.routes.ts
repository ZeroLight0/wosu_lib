import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import * as reportService from "../services/reportService.js";

export const statsRouter = Router();

statsRouter.get(
  "/public",
  asyncHandler(async (_req, res) => {
    res.json(await reportService.publicStats());
  }),
);
