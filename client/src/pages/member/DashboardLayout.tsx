import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

export function DashboardLayout() {
  const { user } = useAuth();
  const { lines } = useCart();
  const cartCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const firstName = user?.fullName.split(" ")[0] ?? "there";

  const tabs = [
    { to: "/dashboard", label: "Overview", end: true },
    { to: "/dashboard/loans", label: "My Loans" },
    { to: "/dashboard/cart", label: `Cart${cartCount > 0 ? ` (${cartCount})` : ""}` },
    { to: "/dashboard/profile", label: "Profile" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs font-semibold text-primary mb-2">Member dashboard</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-6">Welcome back, {firstName}</h1>
      <div className="flex gap-1 border-b border-border mb-6 overflow-x-auto">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `px-3 py-2 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${
                isActive ? "border-primary text-ink font-semibold" : "border-transparent text-muted hover:text-primary"
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </div>
      <Outlet />
    </div>
  );
}
