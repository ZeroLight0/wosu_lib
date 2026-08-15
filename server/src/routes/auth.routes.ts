import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { loginSchema, registerSchema, requestResetSchema, resetPasswordSchema } from "../validation/schemas.js";
import * as authService from "../services/authService.js";
import { passwordResetEmailBody, sendMail } from "../services/mailer.js";

export const authRouter = Router();

function toPublicUser(user: { id: number; fullName: string; email: string; username: string; role: string }) {
  return { id: user.id, fullName: user.fullName, email: user.email, username: user.username, role: user.role };
}

authRouter.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const user = await authService.register(req.body);
    const { token } = await authService.login(user.username, req.body.password);
    res.status(201).json({ user: toPublicUser(user), token });
  }),
);

authRouter.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    const { user, token } = await authService.login(username, password);
    res.json({ user: toPublicUser(user), token });
  }),
);

authRouter.post("/logout", (_req, res) => {
  // JWT auth is stateless; logout is a client-side token discard. Endpoint kept
  // for API-surface parity with the PRD and as a hook point for future token blacklisting.
  res.status(204).end();
});

authRouter.post(
  "/request-password-reset",
  validateBody(requestResetSchema),
  asyncHandler(async (req, res) => {
    const token = await authService.requestPasswordReset(req.body.email);
    if (token) {
      await sendMail(req.body.email, "Password reset", passwordResetEmailBody(token));
    }
    // Same response regardless of whether the email exists.
    const body: Record<string, unknown> = { message: "If that account exists, a reset link has been sent." };
    if (process.env.NODE_ENV !== "production" && token) {
      // Dev convenience: no real email provider is wired up, so surface the token directly.
      body.devToken = token;
    }
    res.json(body);
  }),
);

authRouter.post(
  "/reset-password",
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    res.status(204).end();
  }),
);
