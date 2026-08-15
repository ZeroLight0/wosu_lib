import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { ErrorText } from "../components/ErrorText";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.post<{ message: string; devToken?: string }>("/auth/request-password-reset", { email });
      setMessage(res.message);
      setDevToken(res.devToken ?? null);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold text-slate-900 mb-2">Reset your password</h1>
      <p className="text-sm text-slate-500 mb-6">
        Enter your email and we'll send you a reset link (no real email provider is configured for this demo — see
        below).
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorText message={error} />
        {message && <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">{message}</p>}
        <div>
          <label className="block text-sm text-slate-600 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button type="submit" className="w-full rounded-md bg-slate-900 text-white py-2 text-sm hover:bg-slate-700">
          Send reset link
        </button>
      </form>
      {devToken && (
        <div className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <p className="font-medium mb-1">Dev mode: no email provider is wired up.</p>
          <p className="break-all">
            Reset token: <code>{devToken}</code>
          </p>
          <Link to="/reset-password" className="underline">
            Go to reset password page
          </Link>
        </div>
      )}
    </div>
  );
}
