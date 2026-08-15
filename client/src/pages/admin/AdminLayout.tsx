import { NavLink, Outlet } from "react-router-dom";

const tabs = [
  { to: "/admin", label: "Books", end: true },
  { to: "/admin/loans", label: "Loans" },
  { to: "/admin/users", label: "Members" },
  { to: "/admin/reports", label: "Reports" },
  { to: "/admin/orders", label: "Store Orders" },
  { to: "/admin/profile", label: "Profile" },
];

export function AdminLayout() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs font-semibold text-primary mb-2">Librarian desk</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-6">Admin Dashboard</h1>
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
