import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { Book } from "../api/types";
import { BookCard } from "../components/BookCard";

export function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Book[]>("/books").then((all) => setAllCategories([...new Set(all.map((b) => b.category))].sort()));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    setLoading(true);
    api
      .get<Book[]>(`/books?${params.toString()}`)
      .then(setBooks)
      .finally(() => setLoading(false));
  }, [q, category]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Catalogue</h1>
      <p className="text-slate-500 mb-6">Search the library — no login required.</p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by title, author, or category..."
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : books.length === 0 ? (
        <p className="text-slate-500">No books found.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {books.map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      )}
    </div>
  );
}
