import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { api, ApiError } from "../api/client";
import type { Order } from "../api/types";
import { ErrorText } from "../components/ErrorText";
import { Button, Card, EmptyState, PageHeader, TextInput } from "../components/ui";
import { BookCover } from "../components/BookCover";
import { formatNaira } from "../lib/currency";

export function CartPage() {
  const { lines, removeFromCart, setQuantity, clearCart, total } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const navigate = useNavigate();

  async function handleCheckout() {
    setError(null);
    setPlacing(true);
    try {
      const items = lines.map((l) => ({ bookId: l.book.id, quantity: l.quantity }));
      const placed = await api.post<Order>("/store/cart/checkout", { items });
      setOrder(placed);
      clearCart();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Checkout failed");
    } finally {
      setPlacing(false);
    }
  }

  if (order) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-xs font-semibold text-primary mb-3">Order confirmed</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-2">Order #{order.id} placed</h1>
        <p className="text-muted mb-1">{formatNaira(order.totalAmount)} · status: {order.status}</p>
        <p className="text-sm text-muted/70 mb-8">
          This is a mock checkout — no real payment was processed, per the store feature's scoped-down demo mode.
        </p>
        <Button onClick={() => navigate("/store")}>Back to store</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <PageHeader eyebrow="Checkout" title="Your Cart" />
      <div className="mb-4">
        <ErrorText message={error} />
      </div>
      {lines.length === 0 ? (
        <EmptyState>Your cart is empty — add a book from the store.</EmptyState>
      ) : (
        <div className="space-y-3">
          {lines.map((l) => (
            <Card key={l.book.id} className="p-3 flex items-center gap-4">
              <div className="w-10 h-14 shrink-0 rounded-lg overflow-hidden ring-1 ring-black/5">
                <BookCover title={l.book.title} author={l.book.author} category={l.book.category} id={l.book.id} coverImageUrl={l.book.coverImageUrl} className="h-full w-full" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-ink">{l.book.title}</p>
                <p className="text-sm text-muted font-mono">{formatNaira(l.book.price)} each</p>
              </div>
              <TextInput
                type="number"
                min={1}
                value={l.quantity}
                onChange={(e) => setQuantity(l.book.id, Number(e.target.value))}
                className="w-16"
              />
              <button onClick={() => removeFromCart(l.book.id)} className="text-sm text-red-500 hover:underline">
                Remove
              </button>
            </Card>
          ))}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <span className="text-lg font-bold text-ink">Total: {formatNaira(total)}</span>
            <Button onClick={handleCheckout} disabled={placing}>
              {placing ? "Placing order…" : "Checkout"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
