import { Link } from "react-router-dom";
import type { Book } from "../api/types";
import { BookCover } from "./BookCover";

export function BookCard({ book }: { book: Book }) {
  const availableCopies = book.copies.filter((c) => c.status === "available").length;

  return (
    <Link
      to={`/books/${book.id}`}
      className="group block transition-transform duration-200 ease-out hover:-translate-y-1"
    >
      <div className="aspect-[5/7] w-full overflow-hidden rounded-xl shadow-sm ring-1 ring-black/5 group-hover:shadow-lg transition-shadow duration-200">
        <BookCover
          title={book.title}
          author={book.author}
          category={book.category}
          id={book.id}
          coverImageUrl={book.coverImageUrl}
          className="h-full w-full"
        />
      </div>
      <h3 className="font-semibold text-ink leading-snug mt-2.5 line-clamp-2 group-hover:text-primary transition-colors">
        {book.title}
      </h3>
      <p className="text-sm text-muted">{book.author}</p>
      <p className={`text-xs mt-1 font-medium ${availableCopies > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}>
        {availableCopies > 0 ? `${availableCopies} on the shelf` : "All copies out"}
      </p>
    </Link>
  );
}
