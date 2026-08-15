import { Link } from "react-router-dom";
import type { Book } from "../api/types";

export function BookCard({ book }: { book: Book }) {
  const availableCopies = book.copies.filter((c) => c.status === "available").length;

  return (
    <Link
      to={`/books/${book.id}`}
      className="block rounded-lg border border-slate-200 bg-white p-4 hover:shadow-md transition-shadow"
    >
      <div className="aspect-[3/4] w-full rounded bg-slate-100 mb-3 flex items-center justify-center text-slate-400 text-xs overflow-hidden">
        {book.coverImageUrl ? (
          <img src={book.coverImageUrl} alt={book.title} className="h-full w-full object-cover" />
        ) : (
          "No cover"
        )}
      </div>
      <h3 className="font-medium text-slate-900 leading-snug line-clamp-2">{book.title}</h3>
      <p className="text-sm text-slate-500 mt-1">{book.author}</p>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{book.category}</span>
        <span className={availableCopies > 0 ? "text-emerald-600" : "text-red-500"}>
          {availableCopies > 0 ? `${availableCopies} available` : "Unavailable"}
        </span>
      </div>
    </Link>
  );
}
