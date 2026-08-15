import { useEffect, useState } from "react";
import type { Book } from "../api/types";
import { api } from "../api/client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { BookCover } from "../components/BookCover";
import { Button, PageHeader } from "../components/ui";
import { formatNaira } from "../lib/currency";

export function StorePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [added, setAdded] = useState<number | null>(null);

  useEffect(() => {
    api.get<Book[]>("/store/books").then(setBooks);
  }, []);

  function handleAdd(book: Book) {
    addToCart(book);
    setAdded(book.id);
    setTimeout(() => setAdded(null), 1200);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader
        eyebrow="Own a copy"
        title="Book Store"
        subtitle={
          <>
            Buy your own copy to keep — a mock checkout, no payment required.{" "}
            {!user && (
              <>
                <Link to="/login" className="text-primary hover:underline">
                  Log in
                </Link>{" "}
                to check out.
              </>
            )}
          </>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-5 gap-y-8">
        {books.map((b) => (
          <div key={b.id}>
            <div className="aspect-[5/7] w-full overflow-hidden rounded-xl shadow-sm ring-1 ring-black/5">
              <BookCover title={b.title} author={b.author} category={b.category} id={b.id} coverImageUrl={b.coverImageUrl} className="h-full w-full" />
            </div>
            <h3 className="font-semibold text-ink leading-snug mt-2.5 line-clamp-2">{b.title}</h3>
            <p className="text-sm text-muted">{b.author}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-mono text-sm text-ink">{formatNaira(b.price)}</span>
              {user?.role !== "admin" && (
                <Button onClick={() => handleAdd(b)} variant={added === b.id ? "secondary" : "primary"} className="text-xs py-1">
                  {added === b.id ? "Added ✓" : "Add to cart"}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
