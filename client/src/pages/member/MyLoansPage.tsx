import { useEffect, useState } from "react";
import type { Loan } from "../../api/types";
import { api, ApiError } from "../../api/client";
import { ErrorText } from "../../components/ErrorText";

function statusBadge(loan: Loan) {
  if (loan.status === "returned") return "bg-slate-100 text-slate-600";
  if (loan.status === "overdue") return "bg-red-100 text-red-700";
  return "bg-emerald-100 text-emerald-700";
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
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">My Loans</h1>
      <p className="text-slate-500 mb-6">
        {activeCount}/3 active loans
      </p>
      <ErrorText message={error} />

      <div className="mt-4 space-y-3">
        {loans.length === 0 && <p className="text-slate-500">No loans yet.</p>}
        {loans.map((loan) => (
          <div key={loan.id} className="rounded-md border border-slate-200 p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-slate-900">{loan.copy.book.title}</p>
              <p className="text-sm text-slate-500">
                Borrowed {new Date(loan.borrowedAt).toLocaleDateString()} · Due {new Date(loan.dueAt).toLocaleDateString()}
                {loan.returnedAt && ` · Returned ${new Date(loan.returnedAt).toLocaleDateString()}`}
              </p>
              {loan.fineAmount > 0 && (
                <p className="text-sm text-red-600 mt-1">
                  Fine: ${loan.fineAmount.toFixed(2)} {loan.finePaid ? "(paid)" : "(unpaid)"}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full ${statusBadge(loan)}`}>{loan.status}</span>
              {!loan.returnedAt && !loan.returnRequestedAt && (
                <button
                  onClick={() => requestReturn(loan.id)}
                  disabled={busyId === loan.id}
                  className="text-xs rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50"
                >
                  Request return
                </button>
              )}
              {loan.returnRequestedAt && !loan.returnedAt && (
                <span className="text-xs text-slate-400">Return requested</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
