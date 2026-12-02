import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Mail, Lock, User, GraduationCap, Wrench, ShieldCheck } from "lucide-react";
import InterestChips3D from "../components/three/InterestChips3D";
import { api } from "../lib/api";
import { useApp } from "../context/AppContext";

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, syncAll, addToast } = useApp();
  const interestOptions = api.getInterestOptions();

  const [mode, setMode] = useState("signup");
  const [role, setRole] = useState(user.role || "student");
  const [name, setName] = useState("Gracy Singh");
  const [email, setEmail] = useState("gracy.24cse@sgtuniversity.ac.in");
  const [password, setPassword] = useState("sgtcampus2026");
  const [selectedInterests, setSelectedInterests] = useState(
    user.interests || ["Design", "Coding", "Photography"]
  );
  const [error, setError] = useState("");

  const toggleInterest = (id) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Enter a valid @sgtuniversity.ac.in email address.");
      return;
    }
    setError("");

    api.loginDemo({
      email,
      name: mode === "signup" ? name : undefined,
      role,
      interests: selectedInterests,
    });
    syncAll();
    addToast(`Welcome to ClubSync, ${name.split(" ")[0]}!`, "lime");

    if (role === "club_admin") navigate("/club-admin");
    else if (role === "super_admin") navigate("/super-admin");
    else navigate("/home");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 zine-card p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6 border-b border-[var(--border)] pb-4">
              <div>
                <span className="text-xs font-semibold text-[#111827]">
                  SGT University SSO
                </span>
                <h1 className="font-display text-3xl font-extrabold tracking-tight">
                  {mode === "signup" ? "Claim Campus Pass" : "Welcome Back"}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setMode((m) => (m === "signup" ? "login" : "signup"))}
                className="text-xs font-semibold text-[#111827] hover:underline cursor-pointer"
              >
                {mode === "signup" ? "Have account? Log in" : "New fresher? Sign up"}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-2">
                  Demo portal role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "student", label: "Student", icon: GraduationCap },
                    { id: "club_admin", label: "Club Admin", icon: Wrench },
                    { id: "super_admin", label: "Super Admin", icon: ShieldCheck },
                  ].map((r) => {
                    const Icon = r.icon;
                    const active = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setRole(r.id);
                          if (r.id === "student") {
                            setName("Gracy Singh");
                            setEmail("gracy.24cse@sgtuniversity.ac.in");
                          } else if (r.id === "club_admin") {
                            setName("Rohan Malhotra");
                            setEmail("rohan.design@sgtuniversity.ac.in");
                          } else {
                            setName("Dr. Meera Verma");
                            setEmail("dsw.clubs@sgtuniversity.ac.in");
                          }
                        }}
                        className={`rounded-xl border py-2.5 px-2 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                          active
                            ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] zine-shadow-sm"
                            : "bg-[var(--surface-alt)] border-[var(--border)] hover:bg-[var(--bg)]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold mb-1.5">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold mb-1.5">
                  University email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name.roll@sgtuniversity.ac.in"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] px-3 py-2 text-xs font-semibold">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="zine-btn w-full bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] py-3.5 px-5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                Enter ClubSync SGT <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-7 zine-card p-6 sm:p-8 bg-[var(--surface)] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="stamp-badge bg-[#F0FDFA] text-[#0D9488] border-[#99F6E4]">
                Step 02 · 3D interest tuner
              </span>
              <span className="text-xs font-semibold text-[#111827]">
                {selectedInterests.length} selected
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              What gets you out of the hostel?
            </h2>
            <p className="text-sm text-[var(--ink-muted)] mb-5">
              Tap the 3D chips below. Your Student Hub and AI Scout immediately tune to your picks.
            </p>

            <InterestChips3D
              options={interestOptions}
              selected={selectedInterests}
              onToggle={toggleInterest}
            />
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
            <span>Recommended: pick at least 3 vibes for accurate fresher matches.</span>
            <button
              type="button"
              onClick={() => setSelectedInterests(["Design", "Coding", "Photography", "Music"])}
              className="font-semibold text-[#111827] hover:underline cursor-pointer"
            >
              Use fresher preset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
