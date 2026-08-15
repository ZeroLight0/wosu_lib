import { prisma } from "../lib/prisma.js";
import { badRequest, conflict, forbidden, notFound } from "../lib/errors.js";
import { config } from "../config.js";
import { calculateDueDate, calculateFine, hasReachedBorrowLimit } from "./loanLogic.js";

export async function borrowCopy(userId: number, copyId: number) {
  const copy = await prisma.bookCopy.findUnique({ where: { id: copyId } });
  if (!copy) throw notFound("Copy not found");
  if (copy.status !== "available") throw conflict("This copy is not available to borrow");

  const activeLoanCount = await prisma.loan.count({ where: { userId, status: { in: ["active", "overdue"] } } });
  if (hasReachedBorrowLimit(activeLoanCount)) {
    throw forbidden(`Borrow limit reached (max ${config.borrowLimit} active loans)`);
  }

  const borrowedAt = new Date();
  const dueAt = calculateDueDate(borrowedAt);

  const [loan] = await prisma.$transaction([
    prisma.loan.create({
      data: { userId, copyId, borrowedAt, dueAt, status: "active" },
      include: { copy: { include: { book: true } } },
    }),
    prisma.bookCopy.update({ where: { id: copyId }, data: { status: "on_loan" } }),
  ]);
  return loan;
}

export async function requestReturn(userId: number, loanId: number) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) throw notFound("Loan not found");
  if (loan.userId !== userId) throw forbidden("This is not your loan");
  if (loan.returnedAt) throw badRequest("Loan already returned");

  return prisma.loan.update({ where: { id: loanId }, data: { returnRequestedAt: new Date() } });
}

export async function confirmReturn(loanId: number) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) throw notFound("Loan not found");
  if (loan.returnedAt) throw badRequest("Loan already returned");

  const returnedAt = new Date();
  const fineAmount = calculateFine(loan.dueAt, returnedAt);

  const [updatedLoan] = await prisma.$transaction([
    prisma.loan.update({
      where: { id: loanId },
      data: { returnedAt, fineAmount, status: "returned" },
      include: { copy: { include: { book: true } }, user: true },
    }),
    prisma.bookCopy.update({ where: { id: loan.copyId }, data: { status: "available" } }),
  ]);
  return updatedLoan;
}

export async function adjustFine(loanId: number, data: { fineAmount?: number; finePaid?: boolean }) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) throw notFound("Loan not found");
  return prisma.loan.update({ where: { id: loanId }, data });
}

export async function getMyLoans(userId: number) {
  return prisma.loan.findMany({
    where: { userId },
    include: { copy: { include: { book: true } } },
    orderBy: { borrowedAt: "desc" },
  });
}

export async function getAllLoans(filter: { status?: string }) {
  return prisma.loan.findMany({
    where: filter.status ? { status: filter.status as never } : undefined,
    include: { copy: { include: { book: true } }, user: true },
    orderBy: { borrowedAt: "desc" },
  });
}

/** Flags active loans past their due date as overdue. Safe to call repeatedly (idempotent). */
export async function refreshOverdueStatuses() {
  const now = new Date();
  const result = await prisma.loan.updateMany({
    where: { status: "active", dueAt: { lt: now } },
    data: { status: "overdue" },
  });
  return result.count;
}
