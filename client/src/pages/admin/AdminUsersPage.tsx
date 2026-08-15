import { useEffect, useState } from "react";
import type { PublicUser } from "../../api/types";
import { api } from "../../api/client";
import { Button, StatusPill, TextInput } from "../../components/ui";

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
      <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members…" className="w-full sm:w-80 mb-4" />
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted/60 text-muted">
            <tr>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Name</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Email</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Role</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold">Status</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="px-3 py-2.5">{u.fullName}</td>
                <td className="px-3 py-2.5">{u.email}</td>
                <td className="px-3 py-2.5 capitalize">{u.role}</td>
                <td className="px-3 py-2.5">
                  <StatusPill tone={u.isActive ? "success" : "danger"}>{u.isActive ? "active" : "deactivated"}</StatusPill>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <Button variant="secondary" onClick={() => toggleActive(u)} className="text-xs py-1">
                    {u.isActive ? "Deactivate" : "Reactivate"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
