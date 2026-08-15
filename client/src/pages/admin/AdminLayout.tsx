import { NavLink, Outlet } from "react-router-dom";

const tabs = [
  { to: "/admin", label: "Books", end: true },
  { to: "/admin/loans", label: "Loans" },
  { to: "/admin/users", label: "Members" },
  { to: "/admin/reports", label: "Reports" },
  { to: "/admin/orders", label: "Store Orders" },
];

export function AdminLayout() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-4">Admin Dashboard</h1>
      <div className="flex gap-1 border-b border-slate-200 mb-6 overflow-x-auto">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `px-3 py-2 text-sm whitespace-nowrap border-b-2 -mb-px ${
                isActive ? "border-slate-900 text-slate-900 font-medium" : "border-transparent text-slate-500 hover:text-slate-800"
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
