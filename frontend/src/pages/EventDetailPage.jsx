import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Bookmark,
  Ticket,
  Check,
  Download,
  Users,
  AlertCircle,
  Flag,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import {
  extractId,
  formatEventDay,
  formatEventTime,
  getDeadlineUrgency,
  downloadEventIcs,
} from "../lib/dateUtils";
import { getEventTypePillStyle } from "../lib/tagStyles";
import { resolveMediaUrl } from "../lib/media";

export default function EventDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    events,
    clubs,
    registrations,
    bookmarks,
    isAuthenticated,
    toggleRegister,
    toggleBookmark,
    submitReport,
    addToast,
  } = useApp();

  const event = events.find((e) => e.slug === slug);

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Event not found"
          description="This campus event may have moved or been archived."
          actionLabel="Browse Events"
          onAction={() => navigate("/events")}
        />
      </div>
    );
  }

  const club =
    (typeof event.clubId === "object" && event.clubId) ||
    clubs.find((c) => c._id === extractId(event.clubId));
  const registered = registrations.some(
    (r) => extractId(r.eventId) === event._id && r.status !== "cancelled"
  );
  const bookmarked = bookmarks.some(
    (b) => extractId(b.targetId || b.eventId) === event._id
  );
  const regCount = event.registrationsCount || 0;
  const capacity = event.capacity || 0;
  const isFull = capacity > 0 && regCount >= capacity;
  const urgency = getDeadlineUrgency(event.registrationDeadline || event.startDate);
  const fillPct = capacity > 0 ? Math.min(100, Math.round((regCount / capacity) * 100)) : 0;
  const tagStyle = getEventTypePillStyle(event.category);

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] mb-5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Events Calendar
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 editorial-card overflow-hidden">
            <img
              src={resolveMediaUrl(event.poster)}
              alt={event.title}
              className="w-full aspect-[4/5] object-cover border-b border-[var(--border)]"
            />
            <div className="p-4 bg-[var(--surface)] flex items-center justify-between">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  (event.price || 0) === 0
                    ? "bg-[var(--emerald-soft)] text-[var(--emerald-ink)]"
                    : "bg-[var(--amber-soft)] text-[var(--amber-ink)]"
                }`}
              >
                {(event.price || 0) === 0 ? "Free Entry" : `Entry fee: ₹${event.price}`}
              </span>
              <span style={tagStyle} className="stamp-badge border">
                {event.category}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="editorial-card p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {urgency.urgent && (
                  <span className="rounded-full bg-[var(--rose-soft)] text-[var(--rose-ink)] border border-[var(--rose)]/30 px-3 py-0.5 text-xs font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {urgency.label}
                  </span>
                )}
                {club && (
                  <Link
                    to={`/clubs/${club.slug}`}
                    className="rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--ink-heading)] px-3 py-0.5 text-xs font-semibold hover:underline"
                  >
                    Hosted by {club.name}
                  </Link>
                )}
              </div>

              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.06] text-[var(--ink-heading)] mb-4">
                {event.title}
              </h1>

              <p className="text-base text-[var(--ink-muted)] leading-relaxed mb-6">
                {event.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--ink)] p-4">
                  <div className="text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                    Date &amp; Time
                  </div>
                  <div className="font-semibold text-sm flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[var(--accent-highlight)]" />
                    {formatEventDay(event.startDate)}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5 mt-1">
                    <Clock className="w-3.5 h-3.5" /> {formatEventTime(event.startDate)} –{" "}
                    {formatEventTime(event.endDate)}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-4">
                  <div className="text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                    Campus Venue
                  </div>
                  <div className="font-semibold text-sm flex items-center gap-1.5 text-[var(--ink)]">
                    <MapPin className="w-4 h-4 text-[var(--accent-highlight)]" />
                    {event.venue}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-1">
                    {event.eligibility || "Open to all university students"}
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5 text-[var(--ink)]">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[var(--accent-highlight)]" /> {regCount} registered
                  </span>
                  <span>
                    {capacity > 0
                      ? `${Math.max(0, capacity - regCount)} / ${capacity} spots left`
                      : "Unlimited spots"}
                  </span>
                </div>
                <div className="h-3 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] overflow-hidden">
                  <div
                    style={{ width: `${fillPct}%` }}
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {event.registrationRequired === false ? (
                  <div className="flex-1 min-w-[180px] rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] py-3.5 px-5 text-xs sm:text-sm font-semibold text-center text-[var(--ink-muted)]">
                    Open Entry · No Registration Required
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!registered && (isFull || urgency.closed)}
                    onClick={() => toggleRegister(event._id)}
                    className={`editorial-btn flex-1 min-w-[180px] py-3.5 px-5 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                      registered
                        ? "bg-[var(--emerald)] text-white border-[var(--emerald)]"
                        : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)]"
                    }`}
                  >
                    {registered ? (
                      <>
                        <Check className="w-4 h-4" /> Registered (Cancel)
                      </>
                    ) : urgency.closed ? (
                      "Registration Closed"
                    ) : isFull ? (
                      "Event Full"
                    ) : (
                      <>
                        <Ticket className="w-4 h-4" /> Register Now
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleBookmark(event._id)}
                  className={`editorial-btn px-4 py-3.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    bookmarked
                      ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                      : "bg-[var(--surface)] text-[var(--ink)]"
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={bookmarked ? "currentColor" : "none"} />
                  {bookmarked ? "Saved" : "Bookmark"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadEventIcs(event, club?.name);
                    addToast("Downloaded .ics calendar file", "lime");
                  }}
                  className="editorial-btn bg-[var(--surface)] text-[var(--ink)] px-4 py-3.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[var(--accent-highlight)]" /> Add to Calendar
                </button>

                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => {
                      const reason = window.prompt(
                        "Report outdated or inappropriate event info:"
                      );
                      if (reason && reason.trim()) {
                        submitReport({
                          targetType: "event",
                          targetId: event._id,
                          reason: reason.trim(),
                        });
                      }
                    }}
                    className="editorial-btn bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--rose)] px-3.5 py-3.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Flag className="w-4 h-4" /> Report
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
