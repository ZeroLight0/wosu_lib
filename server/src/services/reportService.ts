import { prisma } from "../lib/prisma.js";

export async function overdueReport() {
  const now = new Date();
  return prisma.loan.findMany({
    where: { status: { in: ["active", "overdue"] }, dueAt: { lt: now }, returnedAt: null },
    include: { copy: { include: { book: true } }, user: true },
    orderBy: { dueAt: "asc" },
  });
}

export async function popularBooksReport(limit = 10) {
  const grouped = await prisma.loan.groupBy({
    by: ["copyId"],
    _count: { copyId: true },
  });
  const copyIds = grouped.map((g) => g.copyId);
  const copies = await prisma.bookCopy.findMany({
    where: { id: { in: copyIds } },
    include: { book: true },
  });
  const copyToBook = new Map(copies.map((c) => [c.id, c.book]));

  const byBook = new Map<number, { book: (typeof copies)[number]["book"]; loanCount: number }>();
  for (const g of grouped) {
    const book = copyToBook.get(g.copyId);
    if (!book) continue;
    const existing = byBook.get(book.id);
    const count = g._count.copyId;
    if (existing) {
      existing.loanCount += count;
    } else {
      byBook.set(book.id, { book, loanCount: count });
    }
  }

  return [...byBook.values()].sort((a, b) => b.loanCount - a.loanCount).slice(0, limit);
}

export async function inventoryReport() {
  const [byStatus, byCategory, totalBooks, totalCopies] = await Promise.all([
    prisma.bookCopy.groupBy({ by: ["status"], _count: { status: true } }),
    prisma.book.groupBy({ by: ["category"], _count: { category: true } }),
    prisma.book.count(),
    prisma.bookCopy.count(),
  ]);

  return {
    totalBooks,
    totalCopies,
    byStatus: byStatus.map((s) => ({ status: s.status, count: s._count.status })),
    byCategory: byCategory.map((c) => ({ category: c.category, count: c._count.category })),
  };
}
