import { useEffect, useState } from "react";
import type { Order, OrderStatus } from "../../api/types";
import { api } from "../../api/client";
import { Button, StatusPill } from "../../components/ui";
import { formatNaira } from "../../lib/currency";

function statusTone(status: OrderStatus): "success" | "danger" | "neutral" {
  if (status === "completed") return "success";
  if (status === "cancelled") return "danger";
  return "neutral";
}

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
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-surface-muted/60 text-muted">
          <tr>
            <th className="text-left px-3 py-2.5 text-xs font-semibold">Order</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold">Member</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold">Items</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold">Total</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold">Status</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-border">
              <td className="px-3 py-2.5 font-mono text-xs">#{o.id}</td>
              <td className="px-3 py-2.5">{o.user?.fullName}</td>
              <td className="px-3 py-2.5">{o.items.map((i) => `${i.book.title} x${i.quantity}`).join(", ")}</td>
              <td className="px-3 py-2.5 font-mono">{formatNaira(o.totalAmount)}</td>
              <td className="px-3 py-2.5">
                <StatusPill tone={statusTone(o.status)}>{o.status}</StatusPill>
              </td>
              <td className="px-3 py-2.5 text-right space-x-2 whitespace-nowrap">
                {o.status !== "completed" && (
                  <Button variant="secondary" onClick={() => setStatus(o.id, "completed")} className="text-xs py-1">
                    Mark fulfilled
                  </Button>
                )}
                {o.status !== "cancelled" && (
                  <Button variant="secondary" onClick={() => setStatus(o.id, "cancelled")} className="text-xs py-1">
                    Cancel
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
