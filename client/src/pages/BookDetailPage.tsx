import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api/client";
import type { Book } from "../api/types";
import { useAuth } from "../context/AuthContext";
import { ErrorText } from "../components/ErrorText";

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
      setSuccess(`Borrowed! Due back ${new Date(loan.dueAt).toLocaleDateString()}.`);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to borrow this copy");
    } finally {
      setBorrowing(null);
    }
  }

  if (!book) return <div className="mx-auto max-w-4xl px-4 py-8 text-slate-500">Loading…</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-slate-500 hover:text-slate-900 mb-4">
        &larr; Back
      </button>
      <div className="grid sm:grid-cols-[200px_1fr] gap-6">
        <div className="aspect-[3/4] rounded bg-slate-100 flex items-center justify-center text-slate-400 text-xs overflow-hidden">
          {book.coverImageUrl ? (
            <img src={book.coverImageUrl} alt={book.title} className="h-full w-full object-cover" />
          ) : (
            "No cover"
          )}
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{book.title}</h1>
          <p className="text-slate-600 mt-1">by {book.author}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-slate-100 px-2 py-0.5">{book.category}</span>
            {book.publisher && <span className="rounded-full bg-slate-100 px-2 py-0.5">{book.publisher}</span>}
            {book.yearPublished && <span className="rounded-full bg-slate-100 px-2 py-0.5">{book.yearPublished}</span>}
            {book.isbn && <span className="rounded-full bg-slate-100 px-2 py-0.5">ISBN {book.isbn}</span>}
          </div>
          {book.description && <p className="mt-4 text-slate-700 leading-relaxed">{book.description}</p>}
          <p className="mt-4 font-medium text-slate-900">Store price: ${book.price.toFixed(2)}</p>
        </div>
      </div>

      <h2 className="text-lg font-semibold text-slate-900 mt-8 mb-3">Copies</h2>
      <div className="mt-3 space-y-2">
        <ErrorText message={error} />
        {success && (
          <p className="rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-3 py-2">
            {success}
          </p>
        )}
      </div>
      <table className="w-full text-sm border border-slate-200 rounded-md overflow-hidden mt-2">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="text-left px-3 py-2">Copy code</th>
            <th className="text-left px-3 py-2">Shelf</th>
            <th className="text-left px-3 py-2">Department</th>
            <th className="text-left px-3 py-2">Status</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {book.copies.map((c) => (
            <tr key={c.id} className="border-t border-slate-100">
              <td className="px-3 py-2">{c.copyCode}</td>
              <td className="px-3 py-2">{c.shelfLocation ?? "—"}</td>
              <td className="px-3 py-2">{c.department ?? "—"}</td>
              <td className="px-3 py-2">
                <span className={c.status === "available" ? "text-emerald-600" : "text-slate-500"}>
                  {c.status.replace("_", " ")}
                </span>
              </td>
              <td className="px-3 py-2 text-right">
                {user?.role === "member" && c.status === "available" && (
                  <button
                    onClick={() => handleBorrow(c.id)}
                    disabled={borrowing === c.id}
                    className="rounded-md bg-slate-900 text-white px-3 py-1 text-xs hover:bg-slate-700 disabled:opacity-50"
                  >
                    {borrowing === c.id ? "Borrowing…" : "Borrow"}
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
