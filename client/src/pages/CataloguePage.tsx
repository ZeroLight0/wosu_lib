import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import type { Book } from "../api/types";
import { BookCard } from "../components/BookCard";
import { EmptyState, PageHeader, TextInput } from "../components/ui";

export function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState<Book[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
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

  function updateQuery(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("q", next);
    else params.delete("q");
    setSearchParams(params);
  }

  function updateCategory(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("category", next);
    else params.delete("category");
    setSearchParams(params);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader eyebrow="Open catalogue · no login required" title="Catalogue" subtitle="Search by title, author, or subject." />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <TextInput value={q} onChange={(e) => updateQuery(e.target.value)} placeholder="Search by title, author, or category…" className="flex-1" />
        <select
          value={category}
          onChange={(e) => updateCategory(e.target.value)}
          className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          <option value="">All subjects</option>
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-muted mb-5">{loading ? "Searching…" : `${books.length} title${books.length === 1 ? "" : "s"} found`}</p>

      {!loading && books.length === 0 ? (
        <EmptyState>No books match that search. Try another title, author, or subject.</EmptyState>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-8">
          {books.map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      )}
    </div>
  );
}
