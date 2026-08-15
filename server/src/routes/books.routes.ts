import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { bookSchema, copySchema, updateBookSchema, updateCopySchema } from "../validation/schemas.js";
import * as bookService from "../services/bookService.js";

export const booksRouter = Router();
export const copiesRouter = Router();

booksRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { q, category, author } = req.query as Record<string, string | undefined>;
    const books = await bookService.searchBooks({ q, category, author });
    res.json(books);
  }),
);

booksRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const book = await bookService.getBookById(Number(req.params.id));
    res.json(book);
  }),
);

booksRouter.post(
  "/",
  authenticate,
  requireRole("admin"),
  validateBody(bookSchema),
  asyncHandler(async (req, res) => {
    const book = await bookService.createBook(req.body);
    res.status(201).json(book);
  }),
);

booksRouter.patch(
  "/:id",
  authenticate,
  requireRole("admin"),
  validateBody(updateBookSchema),
  asyncHandler(async (req, res) => {
    const book = await bookService.updateBook(Number(req.params.id), req.body);
    res.json(book);
  }),
);

booksRouter.delete(
  "/:id",
  authenticate,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    await bookService.deleteBook(Number(req.params.id));
    res.status(204).end();
  }),
);

booksRouter.post(
  "/:id/copies",
  authenticate,
  requireRole("admin"),
  validateBody(copySchema),
  asyncHandler(async (req, res) => {
    const copy = await bookService.addCopy(Number(req.params.id), req.body);
    res.status(201).json(copy);
  }),
);

copiesRouter.patch(
  "/:id",
  authenticate,
  requireRole("admin"),
  validateBody(updateCopySchema),
  asyncHandler(async (req, res) => {
    const copy = await bookService.updateCopy(Number(req.params.id), req.body);
    res.json(copy);
  }),
);
