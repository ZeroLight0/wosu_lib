import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api/client";
import type { Book } from "../api/types";
import { useAuth } from "../context/AuthContext";
import { ErrorText } from "../components/ErrorText";
import { SuccessText } from "../components/SuccessText";
import { BookCover } from "../components/BookCover";
import { Button, StatusPill } from "../components/ui";
import { formatNaira } from "../lib/currency";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2 py-1.5 text-sm">
      <span className="text-xs font-semibold text-muted w-24 shrink-0">{label}</span>
      <span className="flex-1 border-b border-dotted border-border" />
      <span className="text-ink text-right">{value}</span>
    </div>
  );
}

export function BookDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [borrowing, setBorrowing] = useState<number | null>(null);

  function load() {
    api.get<Book>(`/books/${id}`).then(setBook);
  }

  useEffect(load, [id]);

  async function handleBorrow(copyId: number) {
    setError(null);
    setSuccess(null);
    setBorrowing(copyId);
    try {
      const loan = await api.post<{ dueAt: string }>("/loans", { copyId });
      setSuccess(`Borrowed — due back ${new Date(loan.dueAt).toLocaleDateString()}.`);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to borrow this copy");
    } finally {
      setBorrowing(null);
    }
  }

  if (!book) return <div className="mx-auto max-w-4xl px-4 py-8 text-muted">Loading…</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <button onClick={() => navigate(-1)} className="text-sm text-muted hover:text-primary mb-6 transition-colors">
        ← Back to catalogue
      </button>
      <div className="grid sm:grid-cols-[220px_1fr] gap-8">
        <div className="aspect-[5/7] rounded-xl overflow-hidden shadow-md ring-1 ring-black/5">
          <BookCover
            title={book.title}
            author={book.author}
            category={book.category}
            id={book.id}
            coverImageUrl={book.coverImageUrl}
            className="h-full w-full"
          />
        </div>
        <div>
          <p className="text-xs font-semibold text-primary mb-2">{book.category}</p>
          <h1 className="text-3xl font-extrabold text-ink leading-tight tracking-tight">{book.title}</h1>
          <p className="text-muted mt-1">by {book.author}</p>

          <div className="mt-5 rounded-xl border border-border bg-surface-muted/60 px-4 py-1">
            <DetailRow label="Publisher" value={book.publisher ?? "—"} />
            <DetailRow label="Year" value={book.yearPublished?.toString() ?? "—"} />
            <DetailRow label="ISBN" value={book.isbn ?? "—"} />
            <DetailRow label="Store price" value={formatNaira(book.price)} />
          </div>

          {book.description && <p className="mt-5 text-ink leading-relaxed text-sm">{book.description}</p>}
        </div>
      </div>

      <h2 className="text-xl font-bold text-ink mt-10 mb-3">Copies on record</h2>
      <div className="space-y-2 mb-3">
        <ErrorText message={error} />
        <SuccessText message={success} />
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted/60 text-muted">
            <tr>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Copy</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Shelf</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Department</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Status</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {book.copies.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="px-3 py-2.5 font-mono text-xs">{c.copyCode}</td>
                <td className="px-3 py-2.5">{c.shelfLocation ?? "—"}</td>
                <td className="px-3 py-2.5">{c.department ?? "—"}</td>
                <td className="px-3 py-2.5">
                  <StatusPill tone={c.status === "available" ? "success" : "neutral"}>{c.status.replace("_", " ")}</StatusPill>
                </td>
                <td className="px-3 py-2.5 text-right">
                  {user?.role === "member" && c.status === "available" && (
                    <Button onClick={() => handleBorrow(c.id)} disabled={borrowing === c.id} className="text-xs py-1.5">
                      {borrowing === c.id ? "Borrowing…" : "Borrow"}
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
