import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Book } from "../api/types";

export interface CartLine {
  book: Book;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  addToCart: (book: Book, quantity?: number) => void;
  removeFromCart: (bookId: number) => void;
  setQuantity: (bookId: number, quantity: number) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const CART_KEY = "wosu_lib_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines]);

  function addToCart(book: Book, quantity = 1) {
    setLines((prev) => {
      const existing = prev.find((l) => l.book.id === book.id);
      if (existing) {
        return prev.map((l) => (l.book.id === book.id ? { ...l, quantity: l.quantity + quantity } : l));
      }
      return [...prev, { book, quantity }];
    });
  }

  function removeFromCart(bookId: number) {
    setLines((prev) => prev.filter((l) => l.book.id !== bookId));
  }

  function setQuantity(bookId: number, quantity: number) {
    if (quantity <= 0) return removeFromCart(bookId);
    setLines((prev) => prev.map((l) => (l.book.id === bookId ? { ...l, quantity } : l)));
  }

  function clearCart() {
    setLines([]);
  }

  const total = lines.reduce((sum, l) => sum + l.book.price * l.quantity, 0);

  return (
    <CartContext.Provider value={{ lines, addToCart, removeFromCart, setQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
