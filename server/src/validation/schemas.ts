import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().min(1).max(200),
  email: z.string().email(),
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(200),
  phone: z.string().max(30).optional(),
});

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const requestResetSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(6).max(200),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(1).max(200).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(30).optional(),
  password: z.string().min(6).max(200).optional(),
  isActive: z.boolean().optional(),
  role: z.enum(["member", "admin"]).optional(),
});

export const bookSchema = z.object({
  title: z.string().min(1).max(300),
  author: z.string().min(1).max(200),
  isbn: z.string().max(30).optional().nullable(),
  publisher: z.string().max(200).optional().nullable(),
  yearPublished: z.number().int().min(0).max(3000).optional().nullable(),
  category: z.string().min(1).max(100),
  description: z.string().max(5000).optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  price: z.number().min(0).optional(),
});

export const updateBookSchema = bookSchema.partial();

export const copySchema = z.object({
  copyCode: z.string().min(1).max(100),
  shelfLocation: z.string().max(100).optional().nullable(),
  department: z.string().max(100).optional().nullable(),
  status: z.enum(["available", "on_loan", "lost", "withdrawn"]).optional(),
});

export const updateCopySchema = copySchema.partial();

export const borrowSchema = z.object({
  copyId: z.number().int().positive(),
});

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        bookId: z.number().int().positive(),
        quantity: z.number().int().positive().max(100),
      }),
    )
    .min(1),
});

export const orderStatusSchema = z.object({
  status: z.enum(["pending", "completed", "cancelled"]),
});

export const fineAdjustSchema = z.object({
  fineAmount: z.number().min(0).optional(),
  finePaid: z.boolean().optional(),
});
