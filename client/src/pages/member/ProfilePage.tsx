import { useState, type FormEvent } from "react";
import { useAuth } from "../../context/AuthContext";
import { api, ApiError } from "../../api/client";
import type { PublicUser } from "../../api/types";
import { ErrorText } from "../../components/ErrorText";
import { SuccessText } from "../../components/SuccessText";
import { Button, Card, Label, PageHeader, TextInput } from "../../components/ui";

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    try {
      const payload: Record<string, string> = { fullName, email, phone };
      if (password) payload.password = password;
      const updated = await api.patch<PublicUser>(`/users/${user!.id}`, payload);
      refreshUser(updated);
      setPassword("");
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Update failed");
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-10">
      <PageHeader eyebrow="Account" title="My Profile" />
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorText message={error} />
          {saved && <SuccessText message="Profile updated." />}
          <div>
            <Label htmlFor="fullName">Full name</Label>
            <TextInput id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <TextInput id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <TextInput id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="password">New password (optional)</Label>
            <TextInput id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">
            Save changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
