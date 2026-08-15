import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import { ErrorText } from "../components/ErrorText";
import { Button, Card, Label, TextInput } from "../components/ui";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(username, password);
      navigate(user.role === "admin" ? "/admin" : "/dashboard", { replace: true });
    } catch (err) {
      // Invalid credentials send the user back with an error, matching the thesis flow.
      setError(err instanceof ApiError ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <p className="text-xs font-semibold text-primary mb-2 text-center">Member access</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-6 text-center">Log in</h1>
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorText message={error} />
          <div>
            <Label htmlFor="username">Username</Label>
            <TextInput id="username" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <TextInput id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Logging in…" : "Log in"}
          </Button>
        </form>
      </Card>
      <p className="text-sm text-muted mt-4 text-center">
        <Link to="/forgot-password" className="text-primary hover:underline">
          Forgot password?
        </Link>
      </p>
      <p className="text-sm text-muted mt-2 text-center">
        No account?{" "}
        <Link to="/register" className="text-primary hover:underline">
          Register
        </Link>
      </p>
      <p className="text-xs text-muted/70 mt-8 text-center font-mono">
        demo: admin1 / Admin@123 · member1 / Member@123
      </p>
    </div>
  );
}
