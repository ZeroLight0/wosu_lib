import { useEffect, useState } from "react";
import type { Loan, LoanStatus } from "../../api/types";
import { api, ApiError } from "../../api/client";
import { ErrorText } from "../../components/ErrorText";
import { Button, Select, StatusPill } from "../../components/ui";
import { formatNaira } from "../../lib/currency";

function statusTone(status: LoanStatus): "success" | "danger" | "neutral" {
  if (status === "returned") return "neutral";
  if (status === "overdue") return "danger";
  return "success";
}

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
        <Select value={status} onChange={(e) => setStatus(e.target.value as LoanStatus | "")} className="w-auto">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="overdue">Overdue</option>
          <option value="returned">Returned</option>
        </Select>
      </div>
      <div className="mb-3">
        <ErrorText message={error} />
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted/60 text-muted">
            <tr>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Book</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Member</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Due</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Status</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Fine</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id} className="border-t border-border">
                <td className="px-3 py-2.5">{loan.copy.book.title}</td>
                <td className="px-3 py-2.5">{loan.user?.fullName}</td>
                <td className="px-3 py-2.5">{new Date(loan.dueAt).toLocaleDateString()}</td>
                <td className="px-3 py-2.5">
                  <StatusPill tone={statusTone(loan.status)}>{loan.status}</StatusPill>
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">
                  {loan.fineAmount > 0 ? `${formatNaira(loan.fineAmount)}${loan.finePaid ? " (paid)" : ""}` : "—"}
                </td>
                <td className="px-3 py-2.5 text-right space-x-2 whitespace-nowrap">
                  {!loan.returnedAt && (
                    <Button variant="secondary" onClick={() => confirmReturn(loan.id)} className="text-xs py-1">
                      Confirm return
                    </Button>
                  )}
                  {loan.fineAmount > 0 && !loan.finePaid && (
                    <Button variant="secondary" onClick={() => waiveFine(loan.id)} className="text-xs py-1">
                      Waive fine
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
