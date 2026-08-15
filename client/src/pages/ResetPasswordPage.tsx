import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "../api/client";
import { ErrorText } from "../components/ErrorText";
import { Button, Card, Label, TextInput } from "../components/ui";

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/auth/reset-password", { token, newPassword });
      setDone(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Reset failed");
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <p className="text-xs font-semibold text-primary mb-2 text-center">Account recovery</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-6 text-center">Set a new password</h1>
      <Card className="p-6">
        {done ? (
          <p className="text-sm text-emerald-600 dark:text-emerald-400">Password updated. Redirecting to login…</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <ErrorText message={error} />
            <div>
              <Label htmlFor="token">Reset token</Label>
              <TextInput id="token" value={token} onChange={(e) => setToken(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="newPassword">New password</Label>
              <TextInput
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <Button type="submit" className="w-full">
              Update password
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
