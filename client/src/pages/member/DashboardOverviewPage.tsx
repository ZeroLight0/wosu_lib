import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Loan } from "../../api/types";
import { api } from "../../api/client";
import { formatNaira } from "../../lib/currency";
import { BookIcon, BookmarkIcon, ClockIcon, ShieldIcon } from "../../components/icons";

function daysUntil(dueAt: string): number {
  return Math.ceil((new Date(dueAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function StatTile({ icon: Icon, tint, label, value, hint }: { icon: typeof BookIcon; tint: string; label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted">{label}</span>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${tint}`}>
          <Icon width={14} height={14} />
        </span>
      </div>
      <p className="text-2xl font-extrabold text-ink">{value}</p>
      <p className="text-xs text-muted mt-0.5">{hint}</p>
    </div>
  );
}

export function DashboardOverviewPage() {
  const [loans, setLoans] = useState<Loan[] | null>(null);

  useEffect(() => {
    api.get<Loan[]>("/loans/mine").then(setLoans);
  }, []);

  if (!loans) return <p className="text-muted">Loading…</p>;

  const active = loans.filter((l) => l.status === "active" || l.status === "overdue");
  const overdue = active.filter((l) => l.status === "overdue" || daysUntil(l.dueAt) < 0);
  const dueSoon = active.filter((l) => !overdue.includes(l) && daysUntil(l.dueAt) <= 3);
  const borrowedThisWeek = loans.filter((l) => Date.now() - new Date(l.borrowedAt).getTime() <= 7 * 24 * 60 * 60 * 1000).length;
  const fineBalance = loans.filter((l) => !l.finePaid).reduce((sum, l) => sum + l.fineAmount, 0);

  const notifications = [
    ...overdue.map((l) => ({
      id: l.id,
      tone: "danger" as const,
      text: `${l.copy.book.title} is ${Math.abs(daysUntil(l.dueAt))} day${Math.abs(daysUntil(l.dueAt)) === 1 ? "" : "s"} overdue`,
    })),
    ...dueSoon.map((l) => ({
      id: l.id,
      tone: "warning" as const,
      text: `${l.copy.book.title} due in ${daysUntil(l.dueAt)} day${daysUntil(l.dueAt) === 1 ? "" : "s"}`,
    })),
  ].slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatTile
          icon={BookmarkIcon}
          tint="bg-indigo-100 text-primary dark:bg-indigo-950/50"
          label="Borrowed Books"
          value={String(active.length)}
          hint={borrowedThisWeek > 0 ? `+${borrowedThisWeek} this week` : "No new loans this week"}
        />
        <StatTile
          icon={ClockIcon}
          tint="bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400"
          label="Due in 3 Days"
          value={String(dueSoon.length)}
          hint={dueSoon.length > 0 ? "Action required" : "Nothing due soon"}
        />
        <StatTile
          icon={ShieldIcon}
          tint="bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
          label="Fine Balance"
          value={formatNaira(fineBalance)}
          hint={fineBalance > 0 ? "Settle at the library desk" : "All clear"}
        />
        <StatTile
          icon={BookIcon}
          tint="bg-purple-100 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400"
          label="Borrow Limit"
          value={`${active.length} / 3`}
          hint="Max active loans"
        />
      </div>

      <div className="grid sm:grid-cols-[1fr_1.4fr] gap-4">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-ink text-sm">Notifications</h2>
            {notifications.length > 0 && (
              <span className="rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs px-2 py-0.5">
                {notifications.length} new
              </span>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-muted">You're all caught up — nothing due soon.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {notifications.map((n) => (
                <p
                  key={n.id}
                  className={`rounded-lg px-3 py-2 ${
                    n.tone === "danger"
                      ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                      : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
                  }`}
                >
                  {n.tone === "danger" ? "⚠️" : "📅"} {n.text}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-ink text-sm">Current Borrowings</h2>
            <Link to="/dashboard/loans" className="text-xs text-primary hover:underline">
              See all →
            </Link>
          </div>
          {active.length === 0 ? (
            <p className="text-sm text-muted">
              No active loans yet.{" "}
              <Link to="/catalogue" className="text-primary hover:underline">
                Browse the catalogue
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-2.5 text-sm">
              {active.slice(0, 5).map((l) => {
                const isOverdue = overdue.includes(l);
                const d = daysUntil(l.dueAt);
                return (
                  <div key={l.id} className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-ink font-medium truncate">{l.copy.book.title}</p>
                      <p className="text-muted text-xs">{l.copy.book.author}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                        isOverdue
                          ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                          : d <= 3
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                      }`}
                    >
                      {isOverdue ? `${Math.abs(d)}d overdue` : d === 0 ? "Due today" : `${d} day${d === 1 ? "" : "s"} left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Link to="/catalogue" className="rounded-2xl border border-border bg-surface p-5 hover:border-primary/40 transition-colors">
          <p className="font-semibold text-ink">Browse the Catalogue</p>
          <p className="text-sm text-muted mt-1">Search by title, author, or subject and borrow an available copy.</p>
        </Link>
        <Link to="/store" className="rounded-2xl border border-border bg-surface p-5 hover:border-primary/40 transition-colors">
          <p className="font-semibold text-ink">Visit the Book Store</p>
          <p className="text-sm text-muted mt-1">Buy your own copy of a title to keep.</p>
        </Link>
      </div>
    </div>
  );
}
