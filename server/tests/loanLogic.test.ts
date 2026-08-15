import { describe, expect, it } from "vitest";
import { calculateDueDate, calculateFine, daysOverdue, hasReachedBorrowLimit } from "../src/services/loanLogic.js";

describe("calculateDueDate", () => {
  it("adds the loan period in days to the borrow date", () => {
    const borrowedAt = new Date("2026-01-01T10:00:00.000Z");
    const due = calculateDueDate(borrowedAt, 14);
    expect(due.toISOString()).toBe("2026-01-15T10:00:00.000Z");
  });

  it("uses the configured default loan period when none is passed", () => {
    const borrowedAt = new Date("2026-01-01T00:00:00.000Z");
    const due = calculateDueDate(borrowedAt);
    const diffDays = (due.getTime() - borrowedAt.getTime()) / (1000 * 60 * 60 * 24);
    expect(diffDays).toBe(14); // default from config/.env
  });
});

describe("daysOverdue", () => {
  it("is 0 when compared date is before the due date", () => {
    const due = new Date("2026-01-15T00:00:00.000Z");
    const compared = new Date("2026-01-10T00:00:00.000Z");
    expect(daysOverdue(due, compared)).toBe(0);
  });

  it("is 0 exactly on the due date", () => {
    const due = new Date("2026-01-15T00:00:00.000Z");
    expect(daysOverdue(due, due)).toBe(0);
  });

  it("rounds up partial days late", () => {
    const due = new Date("2026-01-15T00:00:00.000Z");
    const compared = new Date("2026-01-16T01:00:00.000Z"); // 1 day + 1 hour late
    expect(daysOverdue(due, compared)).toBe(2);
  });

  it("counts exact whole days late", () => {
    const due = new Date("2026-01-15T00:00:00.000Z");
    const compared = new Date("2026-01-20T00:00:00.000Z");
    expect(daysOverdue(due, compared)).toBe(5);
  });
});

describe("calculateFine", () => {
  it("is 0 when not overdue", () => {
    const due = new Date("2026-01-15T00:00:00.000Z");
    expect(calculateFine(due, due, 0.5)).toBe(0);
  });

  it("multiplies days overdue by the per-day rate", () => {
    const due = new Date("2026-01-15T00:00:00.000Z");
    const compared = new Date("2026-01-19T00:00:00.000Z"); // 4 days late
    expect(calculateFine(due, compared, 0.5)).toBe(2);
  });

  it("rounds to 2 decimal places", () => {
    const due = new Date("2026-01-15T00:00:00.000Z");
    const compared = new Date("2026-01-18T00:00:00.000Z"); // 3 days late
    expect(calculateFine(due, compared, 0.33)).toBe(0.99);
  });
});

describe("hasReachedBorrowLimit", () => {
  it("is false below the limit", () => {
    expect(hasReachedBorrowLimit(2, 3)).toBe(false);
  });

  it("is true at the limit", () => {
    expect(hasReachedBorrowLimit(3, 3)).toBe(true);
  });

  it("is true above the limit", () => {
    expect(hasReachedBorrowLimit(4, 3)).toBe(true);
  });
});
