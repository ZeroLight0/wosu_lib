import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import { ErrorText } from "../components/ErrorText";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", username: "", password: "", phone: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Create an account</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorText message={error} />
        {[
          { key: "fullName", label: "Full name", type: "text" },
          { key: "email", label: "Email", type: "email" },
          { key: "username", label: "Username", type: "text" },
          { key: "password", label: "Password", type: "password" },
          { key: "phone", label: "Phone (optional)", type: "text" },
        ].map((f) => (
          <div key={f.key}>
            <label className="block text-sm text-slate-600 mb-1">{f.label}</label>
            <input
              type={f.type}
              value={form[f.key as keyof typeof form]}
              onChange={(e) => update(f.key as keyof typeof form, e.target.value)}
              required={f.key !== "phone"}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-slate-900 text-white py-2 text-sm hover:bg-slate-700 disabled:opacity-50"
        >
          {submitting ? "Creating account…" : "Register"}
        </button>
      </form>
    </div>
  );
}
