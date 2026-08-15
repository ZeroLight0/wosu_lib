import { prisma } from "../lib/prisma.js";
import { conflict, notFound } from "../lib/errors.js";
import type { Prisma } from "@prisma/client";

export async function searchBooks(query: { q?: string; category?: string; author?: string }) {
  const where: Prisma.BookWhereInput = {};
  if (query.q) {
    where.OR = [
      { title: { contains: query.q } },
      { author: { contains: query.q } },
      { category: { contains: query.q } },
    ];
  }
  if (query.category) where.category = { equals: query.category };
  if (query.author) where.author = { contains: query.author };

  return prisma.book.findMany({
    where,
    include: { copies: true },
    orderBy: { title: "asc" },
  });
}

export async function getBookById(id: number) {
  const book = await prisma.book.findUnique({ where: { id }, include: { copies: true } });
  if (!book) throw notFound("Book not found");
  return book;
}

export async function createBook(data: Prisma.BookUncheckedCreateInput) {
  if (data.isbn) {
    const existing = await prisma.book.findUnique({ where: { isbn: data.isbn } });
    if (existing) throw conflict("A book with this ISBN already exists");
  }
  return prisma.book.create({ data });
}

export async function updateBook(id: number, data: Prisma.BookUncheckedUpdateInput) {
  await getBookById(id);
  return prisma.book.update({ where: { id }, data });
}

export async function deleteBook(id: number) {
  await getBookById(id);
  await prisma.book.delete({ where: { id } });
}

export async function addCopy(bookId: number, data: { copyCode: string; shelfLocation?: string | null; department?: string | null; status?: "available" | "on_loan" | "lost" | "withdrawn" }) {
  await getBookById(bookId);
  const existing = await prisma.bookCopy.findUnique({ where: { copyCode: data.copyCode } });
  if (existing) throw conflict("A copy with this code already exists");
  return prisma.bookCopy.create({ data: { ...data, bookId } });
}

export async function updateCopy(copyId: number, data: Partial<{ copyCode: string; shelfLocation: string | null; department: string | null; status: "available" | "on_loan" | "lost" | "withdrawn" }>) {
  const copy = await prisma.bookCopy.findUnique({ where: { id: copyId } });
  if (!copy) throw notFound("Copy not found");
  return prisma.bookCopy.update({ where: { id: copyId }, data });
}
