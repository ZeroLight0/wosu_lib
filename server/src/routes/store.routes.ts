import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { checkoutSchema, orderStatusSchema } from "../validation/schemas.js";
import * as storeService from "../services/storeService.js";

export const storeRouter = Router();

storeRouter.get(
  "/books",
  asyncHandler(async (_req, res) => {
    res.json(await storeService.listStoreBooks());
  }),
);

storeRouter.post(
  "/cart/checkout",
  authenticate,
  requireRole("member", "admin"),
  validateBody(checkoutSchema),
  asyncHandler(async (req, res) => {
    const order = await storeService.checkout(req.user!.id, req.body.items);
    res.status(201).json(order);
  }),
);

storeRouter.get(
  "/orders",
  authenticate,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    res.json(await storeService.listOrders());
  }),
);

storeRouter.patch(
  "/orders/:id",
  authenticate,
  requireRole("admin"),
  validateBody(orderStatusSchema),
  asyncHandler(async (req, res) => {
    const order = await storeService.updateOrderStatus(Number(req.params.id), req.body.status);
    res.json(order);
  }),
);
