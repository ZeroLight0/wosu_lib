import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { updateUserSchema } from "../validation/schemas.js";
import * as userService from "../services/userService.js";
import { forbidden } from "../lib/errors.js";

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get(
  "/",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const users = await userService.listUsers(req.query.q as string | undefined);
    res.json(users);
  }),
);

usersRouter.patch(
  "/:id",
  validateBody(updateUserSchema),
  asyncHandler(async (req, res) => {
    const targetId = Number(req.params.id);
    const isSelf = req.user!.id === targetId;
    const isAdmin = req.user!.role === "admin";
    if (!isSelf && !isAdmin) throw forbidden("You can only update your own profile");

    const payload = { ...req.body };
    if (!isAdmin) {
      // Members may edit their own contact/profile info, but not elevate role or reactivate themselves.
      delete payload.role;
      delete payload.isActive;
    }

    const user = await userService.updateUser(targetId, payload);
    res.json(user);
  }),
);
