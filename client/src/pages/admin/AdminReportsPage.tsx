import { useEffect, useState, type ReactNode } from "react";
import type { InventoryReport, OverdueReportRow, PopularBookRow } from "../../api/types";
import { api } from "../../api/client";
import { Card, EmptyState } from "../../components/ui";

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-bold text-ink mb-3">{children}</h2>;
}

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
    <div className="space-y-10">
      <section>
        <SectionTitle>Overdue loans ({overdue.length})</SectionTitle>
        {overdue.length === 0 ? (
          <EmptyState>Nothing overdue right now.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-surface-muted/60 text-muted">
                <tr>
                  <th className="text-left px-3 py-2.5 text-xs font-semibold">Book</th>
                  <th className="text-left px-3 py-2.5 text-xs font-semibold">Member</th>
                  <th className="text-left px-3 py-2.5 text-xs font-semibold">Due date</th>
                </tr>
              </thead>
              <tbody>
                {overdue.map((l) => (
                  <tr key={l.id} className="border-t border-border">
                    <td className="px-3 py-2.5">{l.copy.book.title}</td>
                    <td className="px-3 py-2.5">{l.user?.fullName}</td>
                    <td className="px-3 py-2.5 text-red-500 dark:text-red-400">{new Date(l.dueAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <SectionTitle>Most borrowed books</SectionTitle>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-surface-muted/60 text-muted">
              <tr>
                <th className="text-left px-3 py-2.5 text-xs font-semibold">Book</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold">Times borrowed</th>
              </tr>
            </thead>
            <tbody>
              {popular.map((p) => (
                <tr key={p.book.id} className="border-t border-border">
                  <td className="px-3 py-2.5">{p.book.title}</td>
                  <td className="px-3 py-2.5 font-mono">{p.loanCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {inventory && (
        <section>
          <SectionTitle>Inventory summary</SectionTitle>
          <p className="text-sm text-muted mb-4 font-mono">
            {inventory.totalBooks} titles · {inventory.totalCopies} copies
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <Card className="p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">By status</h3>
              <ul className="text-sm text-ink space-y-1">
                {inventory.byStatus.map((s) => (
                  <li key={s.status} className="flex justify-between border-b border-border/70 py-1.5">
                    <span className="capitalize">{s.status.replace("_", " ")}</span>
                    <span className="font-mono">{s.count}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">By category</h3>
              <ul className="text-sm text-ink space-y-1">
                {inventory.byCategory.map((c) => (
                  <li key={c.category} className="flex justify-between border-b border-border/70 py-1.5">
                    <span>{c.category}</span>
                    <span className="font-mono">{c.count}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}
