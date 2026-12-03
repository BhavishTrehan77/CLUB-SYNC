import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Hash,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { api } from "../lib/api";
import { useApp } from "../context/AppContext";

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { establishSession, addToast } = useApp();
  const initialMode = searchParams.get("mode") === "login" ? "login" : "signup";
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const paramMode = searchParams.get("mode");
    if (paramMode === "login" || paramMode === "signup") {
      setMode(paramMode);
      setError("");
    }
  }, [searchParams]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const cleanRegNo = registrationNumber.trim();
    if (mode === "signup" && !/^\d{9}$/.test(cleanRegNo)) {
      setError("Please enter your 9-digit college registration number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const rawSession =
        mode === "signup"
          ? await api.registerAccount({
              name,
              email,
              password,
              registrationNumber: cleanRegNo,
            })
          : await api.loginAccount({
              email,
              password,
            });
      const session =
        mode === "signup"
          ? {
              ...rawSession,
              user: {
                ...rawSession.user,
                registrationNumber: rawSession.user?.registrationNumber || cleanRegNo,
              },
            }
          : rawSession;
      const user = establishSession(session);

      addToast(`Welcome to ClubSync, ${user.name.split(" ")[0]}!`, "lime");

      if (user.role === "club_admin") navigate("/club-admin");
      else if (user.role === "super_admin") navigate("/super-admin");
      else navigate("/home");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to complete your request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (targetMode) => {
    const next =
      targetMode === "login" || targetMode === "signup"
        ? targetMode
        : mode === "signup"
        ? "login"
        : "signup";
    setMode(next);
    setSearchParams({ mode: next }, { replace: true });
    setError("");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <section className="lg:col-span-5 editorial-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-[var(--border)] pb-4">
            <div>
              <span className="text-xs font-semibold text-[var(--accent-highlight)]">
                SGT University
              </span>
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--ink-heading)]">
                {mode === "signup" ? "Create your account" : "Welcome back"}
              </h1>
            </div>
            <div className="flex rounded-full border border-[var(--border)] bg-[var(--surface-soft)] p-0.5">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  mode === "login"
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  mode === "signup"
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                Sign up
              </button>
            </div>
          </div>

          <p className="text-sm text-[var(--ink-muted)] mb-6">
            {mode === "signup"
              ? "Sign up with your email and 9-digit college registration number to join ClubSync."
              : "Log in with the email and password linked to your ClubSync account."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@sgtuniversity.ac.in"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {mode === "signup" && (
              <div>
                <label htmlFor="auth-regno" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                  College Registration Number (9 digits)
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    id="auth-regno"
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={9}
                    pattern="\d{9}"
                    value={registrationNumber}
                    onChange={(event) =>
                      setRegistrationNumber(event.target.value.replace(/\D/g, "").slice(0, 9))
                    }
                    placeholder="e.g. 241302089"
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm text-[var(--ink)] tracking-wide focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                  Enter your 9-digit SGT University registration number.
                </p>
              </div>
            )}

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                  minLength={mode === "signup" ? 8 : undefined}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              {mode === "signup" && (
                <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                  Use at least 8 characters.
                </p>
              )}
            </div>

            {mode === "login" && (
              <div className="text-right">
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            )}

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
              className="editorial-btn w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-3.5 px-5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? "Please wait..."
                : mode === "signup"
                ? "Create account"
                : "Log in"}
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--ink-muted)]">
            {mode === "signup" ? "Already have an account?" : "New to ClubSync?"}{" "}
            <button
              type="button"
              onClick={() => switchMode()}
              className="font-semibold text-[var(--accent-highlight)] hover:underline cursor-pointer"
            >
              {mode === "signup" ? "Log in" : "Sign up"}
            </button>
          </p>
        </section>

        <aside className="lg:col-span-7 editorial-card p-6 sm:p-8 bg-[var(--bg-elevated)] flex flex-col justify-between">
          <div>
            <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
              Your campus, connected
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-heading)] mt-5 mb-3">
              Find your people. Join your next club.
            </h2>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Your account is checked against ClubSync&apos;s database. Sign in
              to continue, or create a student account to get started.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            {[
              "Passwords are securely hashed before they are stored.",
              "New accounts start with student access.",
              "Password reset links are sent by email and expire after one hour.",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3 text-sm text-[var(--ink)]">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[var(--accent-highlight)]" />
                <span>{item}</span>
              </div>
            ))}
            <div className="pt-4 border-t border-[var(--border)] flex items-center gap-2 text-xs font-semibold text-[var(--ink-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-highlight)]" />
              Protected by ClubSync account security
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
