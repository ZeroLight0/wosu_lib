import { config } from "../config.js";

/** Due date is `loanPeriodDays` after the borrow date, at the same time of day. */
export function calculateDueDate(borrowedAt: Date, loanPeriodDays: number = config.loanPeriodDays): Date {
  const due = new Date(borrowedAt);
  due.setDate(due.getDate() + loanPeriodDays);
  return due;
}

/** Whole days late; 0 if not overdue (returned on/before the due date, or not yet due). */
export function daysOverdue(dueAt: Date, comparedTo: Date): number {
  const msLate = comparedTo.getTime() - dueAt.getTime();
  if (msLate <= 0) return 0;
  return Math.ceil(msLate / (1000 * 60 * 60 * 24));
}

export function calculateFine(
  dueAt: Date,
  comparedTo: Date,
  finePerDay: number = config.finePerDay,
): number {
  const days = daysOverdue(dueAt, comparedTo);
  return Math.round(days * finePerDay * 100) / 100;
}

export function hasReachedBorrowLimit(activeLoanCount: number, limit: number = config.borrowLimit): boolean {
  return activeLoanCount >= limit;
}
