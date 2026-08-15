import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { ErrorText } from "../components/ErrorText";
import { SuccessText } from "../components/SuccessText";
import { Button, Card, Label, TextInput } from "../components/ui";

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
      <p className="text-xs font-semibold text-primary mb-2 text-center">Account recovery</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-2 text-center">Reset your password</h1>
      <p className="text-sm text-muted mb-6 text-center">
        No email provider is configured for this demo — see the note below instead.
      </p>
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorText message={error} />
          <SuccessText message={message} />
          <div>
            <Label htmlFor="email">Email</Label>
            <TextInput id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </div>
          <Button type="submit" className="w-full">
            Send reset link
          </Button>
        </form>
      </Card>
      {devToken && (
        <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-xs text-ink">
          <p className="font-semibold mb-1 text-primary">Dev mode</p>
          <p className="mb-2 text-muted">No email provider is wired up — here's the token directly:</p>
          <p className="break-all font-mono bg-surface rounded-lg px-2 py-1.5 border border-border">{devToken}</p>
          <Link to="/reset-password" className="inline-block mt-2 text-primary hover:underline">
            Go to reset password page →
          </Link>
        </div>
      )}
    </div>
  );
}
