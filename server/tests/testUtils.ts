import { prisma } from "../src/lib/prisma.js";

/** Deletes rows in FK-safe order so tests start from a clean slate. */
export async function resetDb() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.bookCopy.deleteMany();
  await prisma.book.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.user.deleteMany();
}

export async function createTestUser(overrides: Partial<{ role: "member" | "admin"; username: string; email: string }> = {}) {
  return prisma.user.create({
    data: {
      fullName: "Test User",
      email: overrides.email ?? `user-${Date.now()}-${Math.random()}@test.local`,
      username: overrides.username ?? `user-${Date.now()}-${Math.random()}`,
      passwordHash: "irrelevant-for-these-tests",
      role: overrides.role ?? "member",
    },
  });
}

export async function createTestBookWithCopy(status: "available" | "on_loan" | "lost" | "withdrawn" = "available") {
  const book = await prisma.book.create({
    data: { title: "Test Book", author: "Test Author", category: "Test", price: 10 },
  });
  const copy = await prisma.bookCopy.create({
    data: { bookId: book.id, copyCode: `code-${Date.now()}-${Math.random()}`, status },
  });
  return { book, copy };
}
