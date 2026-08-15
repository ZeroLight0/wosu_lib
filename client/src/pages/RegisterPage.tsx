import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import { ErrorText } from "../components/ErrorText";
import { Button, Card, Label, TextInput } from "../components/ui";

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
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <p className="text-xs font-semibold text-primary mb-2 text-center">New member</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-6 text-center">Create an account</h1>
      <Card className="p-6">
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
              <Label htmlFor={f.key}>{f.label}</Label>
              <TextInput
                id={f.key}
                type={f.type}
                value={form[f.key as keyof typeof form]}
                onChange={(e) => update(f.key as keyof typeof form, e.target.value)}
                required={f.key !== "phone"}
              />
            </div>
          ))}
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Creating account…" : "Register"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
