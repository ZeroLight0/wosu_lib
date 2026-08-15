import { useEffect, useState } from "react";
import type { InventoryReport, OverdueReportRow, PopularBookRow } from "../../api/types";
import { api } from "../../api/client";

export function AdminReportsPage() {
  const [overdue, setOverdue] = useState<OverdueReportRow[]>([]);
  const [popular, setPopular] = useState<PopularBookRow[]>([]);
  const [inventory, setInventory] = useState<InventoryReport | null>(null);

  useEffect(() => {
    api.get<OverdueReportRow[]>("/reports/overdue").then(setOverdue);
    api.get<PopularBookRow[]>("/reports/popular").then(setPopular);
    api.get<InventoryReport>("/reports/inventory").then(setInventory);
  }, []);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-semibold text-slate-900 mb-2">Overdue loans ({overdue.length})</h2>
        <table className="w-full text-sm border border-slate-200 rounded-md overflow-hidden">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="text-left px-3 py-2">Book</th>
              <th className="text-left px-3 py-2">Member</th>
              <th className="text-left px-3 py-2">Due date</th>
            </tr>
          </thead>
          <tbody>
            {overdue.map((l) => (
              <tr key={l.id} className="border-t border-slate-100">
                <td className="px-3 py-2">{l.copy.book.title}</td>
                <td className="px-3 py-2">{l.user?.fullName}</td>
                <td className="px-3 py-2">{new Date(l.dueAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="font-semibold text-slate-900 mb-2">Most borrowed books</h2>
        <table className="w-full text-sm border border-slate-200 rounded-md overflow-hidden">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="text-left px-3 py-2">Book</th>
              <th className="text-left px-3 py-2">Times borrowed</th>
            </tr>
          </thead>
          <tbody>
            {popular.map((p) => (
              <tr key={p.book.id} className="border-t border-slate-100">
                <td className="px-3 py-2">{p.book.title}</td>
                <td className="px-3 py-2">{p.loanCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {inventory && (
        <section>
          <h2 className="font-semibold text-slate-900 mb-2">Inventory summary</h2>
          <p className="text-sm text-slate-600 mb-3">
            {inventory.totalBooks} titles · {inventory.totalCopies} copies
          </p>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-1">By status</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                {inventory.byStatus.map((s) => (
                  <li key={s.status} className="flex justify-between border-b border-slate-100 py-1">
                    <span>{s.status}</span>
                    <span>{s.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-1">By category</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                {inventory.byCategory.map((c) => (
                  <li key={c.category} className="flex justify-between border-b border-slate-100 py-1">
                    <span>{c.category}</span>
                    <span>{c.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
