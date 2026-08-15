import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { api, ApiError } from "../api/client";
import type { Order } from "../api/types";
import { ErrorText } from "../components/ErrorText";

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
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 mb-2">Order placed!</h1>
        <p className="text-slate-500 mb-6">
          Order #{order.id} — ${order.totalAmount.toFixed(2)} — status: {order.status}
        </p>
        <p className="text-sm text-slate-400 mb-6">
          This is a mock checkout: no real payment was processed, per the PRD's scoped-down store feature.
        </p>
        <button onClick={() => navigate("/store")} className="rounded-md bg-slate-900 text-white px-4 py-2 text-sm">
          Back to store
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Your Cart</h1>
      <ErrorText message={error} />
      {lines.length === 0 ? (
        <p className="text-slate-500">Your cart is empty.</p>
      ) : (
        <div className="space-y-3">
          {lines.map((l) => (
            <div key={l.book.id} className="flex items-center gap-4 rounded-md border border-slate-200 p-3">
              <div className="flex-1">
                <p className="font-medium text-slate-900">{l.book.title}</p>
                <p className="text-sm text-slate-500">${l.book.price.toFixed(2)} each</p>
              </div>
              <input
                type="number"
                min={1}
                value={l.quantity}
                onChange={(e) => setQuantity(l.book.id, Number(e.target.value))}
                className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm"
              />
              <button onClick={() => removeFromCart(l.book.id)} className="text-sm text-red-600 hover:underline">
                Remove
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <span className="font-medium text-slate-900">Total: ${total.toFixed(2)}</span>
            <button
              onClick={handleCheckout}
              disabled={placing}
              className="rounded-md bg-slate-900 text-white px-4 py-2 text-sm hover:bg-slate-700 disabled:opacity-50"
            >
              {placing ? "Placing order…" : "Checkout"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
