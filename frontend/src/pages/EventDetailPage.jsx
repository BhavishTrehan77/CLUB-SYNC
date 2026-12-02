import { useParams, Link } from "react-router-dom";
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
} from "lucide-react";
import { useApp } from "../context/AppContext";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import {
  formatEventDay,
  formatEventTime,
  getDeadlineUrgency,
  downloadEventIcs,
} from "../lib/dateUtils";
import { getEventTypePillStyle } from "../lib/tagStyles";

export default function EventDetailPage() {
  const { slug } = useParams();
  const {
    events,
    clubs,
    registrations,
    bookmarks,
    toggleRegister,
    toggleBookmark,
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
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const club = clubs.find((c) => c._id === event.clubId);
  const registered = registrations.some((r) => r.eventId === event._id);
  const bookmarked = bookmarks.some((b) => b.eventId === event._id);
  const urgency = getDeadlineUrgency(event.registrationDeadline || event.startDate);
  const fillPct = Math.min(
    100,
    Math.round((event.registrationsCount / Math.max(1, event.capacity)) * 100)
  );
  const tagStyle = getEventTypePillStyle(event.category);

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold hover:text-[#10B981] mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Events Calendar
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 zine-card overflow-hidden">
            <img
              src={event.poster}
              alt={event.title}
              className="w-full aspect-[4/5] object-cover border-b border-[var(--border)]"
            />
            <div className="p-4 bg-[var(--surface)] flex items-center justify-between">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  event.price === 0
                    ? "bg-[#ECFDF5] text-[#047857]"
                    : "bg-[#FEF3C7] text-[#B45309]"
                }`}
              >
                {event.price === 0 ? "Free for SGTians" : `Entry fee: ₹${event.price}`}
              </span>
              <span style={tagStyle} className="stamp-badge border">
                {event.category}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="zine-card p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {urgency.urgent && (
                  <span className="rounded-full bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] px-3 py-0.5 text-xs font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {urgency.label}
                  </span>
                )}
                {club && (
                  <Link
                    to={`/clubs/${club.slug}`}
                    className="rounded-full border border-[#E5E7EB] bg-[#F4F4F5] text-[#111827] px-3 py-0.5 text-xs font-semibold hover:underline"
                  >
                    Hosted by {club.name}
                  </Link>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.04] mb-4">
                {event.title}
              </h1>

              <p className="text-base text-[var(--ink-muted)] leading-relaxed mb-6">
                {event.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F4F5] text-[#111827] p-4">
                  <div className="text-[11px] font-semibold text-[#111827] mb-1">
                    Date & Time
                  </div>
                  <div className="font-semibold text-sm flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#111827]" />
                    {formatEventDay(event.startDate)}
                  </div>
                  <div className="text-xs opacity-80 flex items-center gap-1.5 mt-1">
                    <Clock className="w-3.5 h-3.5" /> {formatEventTime(event.startDate)} –{" "}
                    {formatEventTime(event.endDate)}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                    Campus Venue
                  </div>
                  <div className="font-semibold text-sm flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#111827]" />
                    {event.venue}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-1">
                    SGT University, Gurugram
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#111827]" /> {event.registrationsCount} registered
                  </span>
                  <span>
                    {Math.max(0, event.capacity - event.registrationsCount)} / {event.capacity} spots left
                  </span>
                </div>
                <div className="h-3 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] overflow-hidden">
                  <div
                    style={{ width: `${fillPct}%` }}
                    className="h-full rounded-full bg-[#111827] transition-all duration-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => toggleRegister(event._id)}
                  className={`zine-btn flex-1 min-w-[180px] py-3.5 px-5 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                    registered
                      ? "bg-[#10B981] text-white border-[#10B981]"
                      : "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                  }`}
                >
                  {registered ? (
                    <>
                      <Check className="w-4 h-4" /> Registered (Cancel)
                    </>
                  ) : (
                    <>
                      <Ticket className="w-4 h-4" /> Quick RSVP
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleBookmark(event._id)}
                  className={`zine-btn px-4 py-3.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    bookmarked
                      ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                      : "bg-[var(--surface)]"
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
                  className="zine-btn bg-[var(--surface)] text-[var(--ink)] px-4 py-3.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#111827]" /> Add to Calendar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
