import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma.js";
import * as loanService from "../src/services/loanService.js";
import { createTestBookWithCopy, createTestUser, resetDb } from "./testUtils.js";
import { HttpError } from "../src/lib/errors.js";
import { config } from "../src/config.js";

beforeEach(async () => {
  await resetDb();
});

describe("borrowCopy", () => {
  it("creates an active loan, marks the copy on_loan, and sets a due date 14 days out", async () => {
    const user = await createTestUser();
    const { copy } = await createTestBookWithCopy("available");

    const loan = await loanService.borrowCopy(user.id, copy.id);

    expect(loan.status).toBe("active");
    const diffDays = Math.round((loan.dueAt.getTime() - loan.borrowedAt.getTime()) / (1000 * 60 * 60 * 24));
    expect(diffDays).toBe(14);

    const updatedCopy = await prisma.bookCopy.findUniqueOrThrow({ where: { id: copy.id } });
    expect(updatedCopy.status).toBe("on_loan");
  });

  it("rejects borrowing a copy that is not available", async () => {
    const user = await createTestUser();
    const { copy } = await createTestBookWithCopy("on_loan");

    await expect(loanService.borrowCopy(user.id, copy.id)).rejects.toThrow(HttpError);
  });

  it("blocks a member from exceeding the borrow limit of 3 active loans", async () => {
    const user = await createTestUser();

    for (let i = 0; i < 3; i++) {
      const { copy } = await createTestBookWithCopy("available");
      await loanService.borrowCopy(user.id, copy.id);
    }

    const { copy: fourthCopy } = await createTestBookWithCopy("available");
    await expect(loanService.borrowCopy(user.id, fourthCopy.id)).rejects.toThrow(/borrow limit/i);

    const activeCount = await prisma.loan.count({ where: { userId: user.id, status: "active" } });
    expect(activeCount).toBe(3);
  });

  it("allows borrowing again after a loan is returned, freeing up the limit", async () => {
    const user = await createTestUser();
    const loanIds: number[] = [];
    for (let i = 0; i < 3; i++) {
      const { copy } = await createTestBookWithCopy("available");
      const loan = await loanService.borrowCopy(user.id, copy.id);
      loanIds.push(loan.id);
    }

    await loanService.confirmReturn(loanIds[0]);

    const { copy: fourthCopy } = await createTestBookWithCopy("available");
    await expect(loanService.borrowCopy(user.id, fourthCopy.id)).resolves.toMatchObject({ status: "active" });
  });
});

describe("confirmReturn", () => {
  it("calculates no fine and frees the copy when returned on time", async () => {
    const user = await createTestUser();
    const { copy } = await createTestBookWithCopy("available");
    const loan = await loanService.borrowCopy(user.id, copy.id);

    const returned = await loanService.confirmReturn(loan.id);

    expect(returned.status).toBe("returned");
    expect(returned.fineAmount).toBe(0);
    const updatedCopy = await prisma.bookCopy.findUniqueOrThrow({ where: { id: copy.id } });
    expect(updatedCopy.status).toBe("available");
  });

  it("calculates a fine proportional to days overdue", async () => {
    const user = await createTestUser();
    const { copy } = await createTestBookWithCopy("available");

    // Backdate the loan well into the past (nominally 16 days overdue) so
    // the ms this test takes to run can't materially change the result.
    const borrowedAt = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dueAt = new Date(borrowedAt.getTime() + 14 * 24 * 60 * 60 * 1000);
    const loan = await prisma.loan.create({
      data: { userId: user.id, copyId: copy.id, borrowedAt, dueAt, status: "active" },
    });
    await prisma.bookCopy.update({ where: { id: copy.id }, data: { status: "on_loan" } });

    const returned = await loanService.confirmReturn(loan.id);

    // Any part of a day overdue counts as a full day (daysOverdue rounds up),
    // so the instant `confirmReturn` runs is always just past the 16-day
    // mark: 17 days * config.finePerDay.
    expect(returned.fineAmount).toBeCloseTo(17 * config.finePerDay, 2);
  });
});

describe("refreshOverdueStatuses", () => {
  it("flags active loans past their due date as overdue", async () => {
    const user = await createTestUser();
    const { copy } = await createTestBookWithCopy("available");
    const borrowedAt = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000);
    const dueAt = new Date(borrowedAt.getTime() + 14 * 24 * 60 * 60 * 1000);
    const loan = await prisma.loan.create({
      data: { userId: user.id, copyId: copy.id, borrowedAt, dueAt, status: "active" },
    });

    await loanService.refreshOverdueStatuses();

    const updated = await prisma.loan.findUniqueOrThrow({ where: { id: loan.id } });
    expect(updated.status).toBe("overdue");
  });
});
