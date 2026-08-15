import { useEffect, useState } from "react";
import type { PublicUser } from "../../api/types";
import { api } from "../../api/client";

export function AdminUsersPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [q, setQ] = useState("");

  function load() {
    const params = q ? `?q=${encodeURIComponent(q)}` : "";
    api.get<PublicUser[]>(`/users${params}`).then(setUsers);
  }

  useEffect(load, [q]);

  async function toggleActive(user: PublicUser) {
    await api.patch(`/users/${user.id}`, { isActive: !user.isActive });
    load();
  }

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search members…"
        className="w-full sm:w-80 rounded-md border border-slate-300 px-3 py-2 text-sm mb-4"
      />
      <table className="w-full text-sm border border-slate-200 rounded-md overflow-hidden">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="text-left px-3 py-2">Name</th>
            <th className="text-left px-3 py-2">Email</th>
            <th className="text-left px-3 py-2">Role</th>
            <th className="text-left px-3 py-2">Status</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t border-slate-100">
              <td className="px-3 py-2">{u.fullName}</td>
              <td className="px-3 py-2">{u.email}</td>
              <td className="px-3 py-2">{u.role}</td>
              <td className="px-3 py-2">
                <span className={u.isActive ? "text-emerald-600" : "text-red-500"}>{u.isActive ? "active" : "deactivated"}</span>
              </td>
              <td className="px-3 py-2 text-right">
                <button onClick={() => toggleActive(u)} className="text-xs rounded-md border border-slate-300 px-2 py-1 hover:bg-slate-50">
                  {u.isActive ? "Deactivate" : "Reactivate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
