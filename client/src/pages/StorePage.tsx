import { useEffect, useState } from "react";
import type { Book } from "../api/types";
import { api } from "../api/client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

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
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Book Store</h1>
      <p className="text-slate-500 mb-6">
        Buy your own copy to keep. {!user && (
          <>
            <Link to="/login" className="underline">
              Log in
            </Link>{" "}
            to check out.
          </>
        )}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {books.map((b) => (
          <div key={b.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="aspect-[3/4] w-full rounded bg-slate-100 mb-3 flex items-center justify-center text-slate-400 text-xs overflow-hidden">
              {b.coverImageUrl ? (
                <img src={b.coverImageUrl} alt={b.title} className="h-full w-full object-cover" />
              ) : (
                "No cover"
              )}
            </div>
            <h3 className="font-medium text-slate-900 leading-snug line-clamp-2">{b.title}</h3>
            <p className="text-sm text-slate-500">{b.author}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-medium text-slate-900">${b.price.toFixed(2)}</span>
              {user?.role !== "admin" && (
                <button
                  onClick={() => handleAdd(b)}
                  className="rounded-md bg-slate-900 text-white text-xs px-3 py-1.5 hover:bg-slate-700"
                >
                  {added === b.id ? "Added" : "Add to cart"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
