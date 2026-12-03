import { useEffect, useRef, useState } from "react";
import {
  X,
  Send,
  MapPin,
  Clock,
  ShieldCheck,
  User,
  Mail,
  Hash,
  Phone,
  Link2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { getClubCoverUrl } from "../../lib/media";

const YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Postgraduate",
  "Faculty",
];

const ROLE_OPTIONS = [
  { value: "member", label: "General Member" },
  { value: "manager", label: "Core Team / Coordinator" },
  { value: "president", label: "Club Lead / President" },
];

export default function JoinClubModal() {
  const { user, joinModalClub, closeJoinClubModal, submitClubApplication } = useApp();
  const dialogRef = useRef(null);

  const [form, setForm] = useState({
    applicantName: "",
    applicantEmail: "",
    registrationNumber: "",
    department: "",
    year: "1st Year",
    phone: "",
    requestedRole: "member",
    preferredWing: "",
    motivation: "",
    portfolioUrl: "",
    consent: true,
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (joinModalClub) {
      setForm({
        applicantName: user?.name || "",
        applicantEmail: user?.email || "",
        registrationNumber: user?.registrationNumber || user?.rollNo || "",
        department:
          user?.department && user.department !== "SGT Student"
            ? user.department
            : "",
        year:
          user?.year && user.year !== "Campus Pass" ? user.year : "1st Year",
        phone: "",
        requestedRole: "member",
        preferredWing: joinModalClub.tags?.[0] || "",
        motivation: "",
        portfolioUrl: "",
        consent: true,
      });
      setError("");
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [joinModalClub, user]);

  const handleClose = () => {
    setError("");
    closeJoinClubModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!joinModalClub) return;
    setError("");

    const cleanReg = form.registrationNumber.trim();
    if (!/^\d{9}$/.test(cleanReg)) {
      setError("Please enter a valid 9-digit college registration number.");
      return;
    }
    if (!form.applicantName.trim() || !form.applicantEmail.trim()) {
      setError("Full name and email are required.");
      return;
    }
    if (!form.department.trim()) {
      setError("Please enter your department or school.");
      return;
    }
    if (!form.motivation.trim()) {
      setError("Please share a short note on why you want to join.");
      return;
    }

    setSubmitting(true);
    try {
      await submitClubApplication(joinModalClub._id, {
        ...form,
        registrationNumber: cleanReg,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your application right now."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
      aria-labelledby="join-club-modal-title"
      className="m-auto w-[min(94vw,640px)] max-h-[90vh] overflow-y-auto rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] p-0 shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-xs"
    >
      {joinModalClub && (
        <div>
          {/* Club Header */}
          <div className="relative h-32 border-b border-[var(--border)] overflow-hidden">
            <img
              src={getClubCoverUrl(joinModalClub.coverImage)}
              alt={joinModalClub.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close membership form"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white border border-white/25 flex items-center justify-center hover:bg-black/75 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-5 right-12 text-white">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="rounded-full bg-white/95 text-[#261319] px-2.5 py-0.5 text-[10.5px] font-bold">
                  {joinModalClub.specialty || joinModalClub.category}
                </span>
                <span className="rounded-full bg-amber-400/20 border border-amber-200/40 text-amber-100 px-2.5 py-0.5 text-[10.5px] font-semibold inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Requires Club Admin Approval
                </span>
              </div>
              <h2
                id="join-club-modal-title"
                className="font-editorial text-2xl font-semibold leading-tight"
              >
                Join {joinModalClub.name}
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
            {/* Club Schedule Info Strip */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-highlight)]" />
                {joinModalClub.meetingSpot}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--accent-highlight)]" />
                {joinModalClub.meetingTime}
              </span>
            </div>

            {/* Student Identity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="text"
                    required
                    value={form.applicantName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, applicantName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  9-Digit Registration No. *
                </label>
                <div className="relative">
                  <Hash className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={9}
                    pattern="\d{9}"
                    placeholder="e.g. 241302089"
                    value={form.registrationNumber}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        registrationNumber: e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 9),
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm text-[var(--ink)] tracking-wide focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  University Email *
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="email"
                    required
                    value={form.applicantEmail}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, applicantEmail: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  WhatsApp / Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </div>

            {/* Academic & Role Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Department / Course *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. B.Tech CSE"
                  value={form.department}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, department: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Academic Year *
                </label>
                <select
                  value={form.year}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, year: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Applying For *
                </label>
                <select
                  value={form.requestedRole}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, requestedRole: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preferred Wing Chips */}
            {joinModalClub.tags?.length > 0 && (
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                  Preferred Wing / Interest Area
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {joinModalClub.tags.map((tag) => {
                    const active = form.preferredWing === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, preferredWing: tag }))
                        }
                        className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                          active
                            ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                            : "bg-[var(--surface-soft)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Statement of Interest */}
            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Why do you want to join {joinModalClub.name}? *
              </label>
              <textarea
                rows={3}
                required
                value={form.motivation}
                onChange={(e) =>
                  setForm((f) => ({ ...f, motivation: e.target.value }))
                }
                placeholder="Share your interest, prior experience, or what you'd love to contribute..."
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Optional Portfolio */}
            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Portfolio / Sample Work Link (optional)
              </label>
              <div className="relative">
                <Link2 className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="url"
                  placeholder="https://instagram.com/... or portfolio link"
                  value={form.portfolioUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, portfolioUrl: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {/* Availability Consent */}
            <label className="flex items-start gap-2.5 text-xs text-[var(--ink-muted)] cursor-pointer">
              <input
                type="checkbox"
                required
                checked={form.consent}
                onChange={(e) =>
                  setForm((f) => ({ ...f, consent: e.target.checked }))
                }
                className="mt-0.5 w-4 h-4 shrink-0"
              />
              <span>
                I confirm my details are accurate and I am available for sessions/auditions at{" "}
                <strong className="text-[var(--ink)]">
                  {joinModalClub.meetingTime}
                </strong>{" "}
                ({joinModalClub.meetingSpot}).
              </span>
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[var(--rose)]/30 bg-[var(--rose-soft)] text-[var(--rose-ink)] px-3 py-2 text-xs font-semibold"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={handleClose}
                className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-5 py-2.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? "Submitting..." : "Submit for Approval"}
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
