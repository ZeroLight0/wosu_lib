import { useEffect, useState } from "react";
import type { Order, OrderStatus } from "../../api/types";
import { api } from "../../api/client";

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  function load() {
    api.get<Order[]>("/store/orders").then(setOrders);
  }

  useEffect(load, []);

  async function setStatus(orderId: number, status: OrderStatus) {
    await api.patch(`/store/orders/${orderId}`, { status });
    load();
  }

  return (
    <table className="w-full text-sm border border-slate-200 rounded-md overflow-hidden">
      <thead className="bg-slate-50 text-slate-500">
        <tr>
          <th className="text-left px-3 py-2">Order</th>
          <th className="text-left px-3 py-2">Member</th>
          <th className="text-left px-3 py-2">Items</th>
          <th className="text-left px-3 py-2">Total</th>
          <th className="text-left px-3 py-2">Status</th>
          <th className="px-3 py-2"></th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id} className="border-t border-slate-100">
            <td className="px-3 py-2">#{o.id}</td>
            <td className="px-3 py-2">{o.user?.fullName}</td>
            <td className="px-3 py-2">{o.items.map((i) => `${i.book.title} x${i.quantity}`).join(", ")}</td>
            <td className="px-3 py-2">${o.totalAmount.toFixed(2)}</td>
            <td className="px-3 py-2">{o.status}</td>
            <td className="px-3 py-2 text-right space-x-2">
              {o.status !== "completed" && (
                <button onClick={() => setStatus(o.id, "completed")} className="text-xs rounded-md border border-slate-300 px-2 py-1 hover:bg-slate-50">
                  Mark fulfilled
                </button>
              )}
              {o.status !== "cancelled" && (
                <button onClick={() => setStatus(o.id, "cancelled")} className="text-xs rounded-md border border-slate-300 px-2 py-1 hover:bg-slate-50">
                  Cancel
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
