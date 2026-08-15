import { useEffect, useState } from "react";
import type { Loan } from "../../api/types";
import { api, ApiError } from "../../api/client";
import { ErrorText } from "../../components/ErrorText";
import { Button, Card, EmptyState, PageHeader, StatusPill } from "../../components/ui";
import { BookCover } from "../../components/BookCover";
import { formatNaira } from "../../lib/currency";

function statusTone(loan: Loan): "success" | "danger" | "neutral" {
  if (loan.status === "returned") return "neutral";
  if (loan.status === "overdue") return "danger";
  return "success";
}

export function MyLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  function load() {
    api.get<Loan[]>("/loans/mine").then(setLoans);
  }

  useEffect(load, []);

  async function requestReturn(loanId: number) {
    setError(null);
    setBusyId(loanId);
    try {
      await api.patch(`/loans/${loanId}/return`);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to request return");
    } finally {
      setBusyId(null);
    }
  }

  const activeCount = loans.filter((l) => l.status === "active" || l.status === "overdue").length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader
        eyebrow="Your borrowing record"
        title="My Loans"
        subtitle={`${activeCount} of 3 active loans`}
      />
      <div className="mb-4">
        <ErrorText message={error} />
      </div>

      {loans.length === 0 ? (
        <EmptyState>No loans yet — borrow a book from the catalogue to see it here.</EmptyState>
      ) : (
        <div className="space-y-3">
          {loans.map((loan) => (
            <Card key={loan.id} className="p-4 flex items-center gap-4">
              <div className="w-12 h-16 shrink-0 rounded-lg overflow-hidden ring-1 ring-black/5">
                <BookCover
                  title={loan.copy.book.title}
                  author={loan.copy.book.author}
                  category={loan.copy.book.category}
                  id={loan.copy.book.id}
                  coverImageUrl={loan.copy.book.coverImageUrl}
                  className="h-full w-full"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink truncate">{loan.copy.book.title}</p>
                <p className="text-sm text-muted">
                  Borrowed {new Date(loan.borrowedAt).toLocaleDateString()} · Due {new Date(loan.dueAt).toLocaleDateString()}
                  {loan.returnedAt && ` · Returned ${new Date(loan.returnedAt).toLocaleDateString()}`}
                </p>
                {loan.fineAmount > 0 && (
                  <p className="text-sm text-red-500 dark:text-red-400 mt-1">
                    Fine: {formatNaira(loan.fineAmount)} {loan.finePaid ? "(paid)" : "(unpaid)"}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <StatusPill tone={statusTone(loan)}>{loan.status}</StatusPill>
                {!loan.returnedAt && !loan.returnRequestedAt && (
                  <Button variant="secondary" onClick={() => requestReturn(loan.id)} disabled={busyId === loan.id} className="text-xs py-1">
                    Request return
                  </Button>
                )}
                {loan.returnRequestedAt && !loan.returnedAt && (
                  <span className="text-xs text-muted/70">Return requested</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
