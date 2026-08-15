import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { borrowSchema, fineAdjustSchema } from "../validation/schemas.js";
import * as loanService from "../services/loanService.js";
import { unauthorized } from "../lib/errors.js";

export const loansRouter = Router();

loansRouter.use(authenticate);

loansRouter.post(
  "/",
  requireRole("member", "admin"),
  validateBody(borrowSchema),
  asyncHandler(async (req, res) => {
    const loan = await loanService.borrowCopy(req.user!.id, req.body.copyId);
    res.status(201).json(loan);
  }),
);

loansRouter.get(
  "/mine",
  asyncHandler(async (req, res) => {
    await loanService.refreshOverdueStatuses();
    const loans = await loanService.getMyLoans(req.user!.id);
    res.json(loans);
  }),
);

loansRouter.get(
  "/",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    await loanService.refreshOverdueStatuses();
    const loans = await loanService.getAllLoans({ status: req.query.status as string | undefined });
    res.json(loans);
  }),
);

loansRouter.patch(
  "/:id/return",
  asyncHandler(async (req, res) => {
    if (!req.user) throw unauthorized();
    const loanId = Number(req.params.id);
    if (req.user.role === "admin") {
      const loan = await loanService.confirmReturn(loanId);
      return res.json(loan);
    }
    const loan = await loanService.requestReturn(req.user.id, loanId);
    res.json(loan);
  }),
);

loansRouter.patch(
  "/:id/fine",
  requireRole("admin"),
  validateBody(fineAdjustSchema),
  asyncHandler(async (req, res) => {
    const loan = await loanService.adjustFine(Number(req.params.id), req.body);
    res.json(loan);
  }),
);
