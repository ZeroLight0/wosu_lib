import { useEffect, useState } from "react";
import type { Loan, LoanStatus } from "../../api/types";
import { api, ApiError } from "../../api/client";
import { ErrorText } from "../../components/ErrorText";

export function AdminLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [status, setStatus] = useState<LoanStatus | "">("");
  const [error, setError] = useState<string | null>(null);

  function load() {
    const params = status ? `?status=${status}` : "";
    api.get<Loan[]>(`/loans${params}`).then(setLoans);
  }

  useEffect(load, [status]);

  async function confirmReturn(loanId: number) {
    setError(null);
    try {
      await api.patch(`/loans/${loanId}/return`);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to confirm return");
    }
  }

  async function waiveFine(loanId: number) {
    setError(null);
    try {
      await api.patch(`/loans/${loanId}/fine`, { fineAmount: 0, finePaid: true });
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to waive fine");
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <select value={status} onChange={(e) => setStatus(e.target.value as LoanStatus | "")} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="overdue">Overdue</option>
          <option value="returned">Returned</option>
        </select>
      </div>
      <ErrorText message={error} />
      <table className="w-full text-sm border border-slate-200 rounded-md overflow-hidden mt-3">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="text-left px-3 py-2">Book</th>
            <th className="text-left px-3 py-2">Member</th>
            <th className="text-left px-3 py-2">Due</th>
            <th className="text-left px-3 py-2">Status</th>
            <th className="text-left px-3 py-2">Fine</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr key={loan.id} className="border-t border-slate-100">
              <td className="px-3 py-2">{loan.copy.book.title}</td>
              <td className="px-3 py-2">{loan.user?.fullName}</td>
              <td className="px-3 py-2">{new Date(loan.dueAt).toLocaleDateString()}</td>
              <td className="px-3 py-2">{loan.status}</td>
              <td className="px-3 py-2">{loan.fineAmount > 0 ? `$${loan.fineAmount.toFixed(2)}${loan.finePaid ? " (paid)" : ""}` : "—"}</td>
              <td className="px-3 py-2 text-right space-x-2">
                {!loan.returnedAt && (
                  <button onClick={() => confirmReturn(loan.id)} className="text-xs rounded-md border border-slate-300 px-2 py-1 hover:bg-slate-50">
                    Confirm return
                  </button>
                )}
                {loan.fineAmount > 0 && !loan.finePaid && (
                  <button onClick={() => waiveFine(loan.id)} className="text-xs rounded-md border border-slate-300 px-2 py-1 hover:bg-slate-50">
                    Waive fine
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
