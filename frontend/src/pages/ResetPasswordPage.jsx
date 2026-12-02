import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import { api } from "../lib/api";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await api.resetPassword(token, newPassword);
      setMessage(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to reset your password. Request a new reset link and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 md:py-20">
      <section className="editorial-card p-6 sm:p-8">
        <div className="mb-6">
          <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
            Secure password reset
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-heading)] mt-4">
            Choose a new password
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-2">
            Reset links expire after one hour. Choose a password with at least
            8 characters.
          </p>
        </div>

        {message ? (
          <div className="space-y-4">
            <div
              role="status"
              className="rounded-xl border border-[var(--emerald)]/30 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-3 py-2 text-sm font-semibold"
            >
              {message}
            </div>
            <Link
              to="/auth"
              className="editorial-btn w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-3 px-5 text-xs font-semibold flex items-center justify-center gap-2"
            >
              Return to login <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="new-password" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                New password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                Confirm new password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[var(--rose)]/30 bg-[var(--rose-soft)] text-[var(--rose-ink)] px-3 py-2 text-xs font-semibold"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="editorial-btn w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-3 px-5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Updating..." : "Reset password"}
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
