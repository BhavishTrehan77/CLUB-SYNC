import { Link } from "react-router-dom";
import { Bookmark, Calendar, MapPin, Check, Ticket } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { extractId, formatEventDate, formatEventTime, getDeadlineUrgency } from "../../lib/dateUtils";
import { getEventTypePillStyle } from "../../lib/tagStyles";
import { resolveMediaUrl } from "../../lib/media";

export default function EventCard({ event, compact = false }) {
  const {
    clubs,
    registrations,
    bookmarks,
    toggleRegister,
    toggleBookmark,
  } = useApp();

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
  const tagStyle = getEventTypePillStyle(event.category);

  return (
    <article className="editorial-card flex flex-col justify-between overflow-hidden group h-full hover:-translate-y-0.5">
      {!compact && (
        <Link
          to={`/events/${event.slug}`}
          className="block relative h-44 overflow-hidden border-b border-[var(--border)] bg-[var(--surface-alt)]"
        >
          <img
            src={resolveMediaUrl(event.poster)}
            alt={event.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 rounded-xl bg-[var(--surface)]/95 backdrop-blur-xs text-[var(--ink)] border border-[var(--border)] shadow-xs px-2.5 py-1 text-center leading-tight">
            <div className="text-[10px] font-semibold text-[var(--ink-muted)]">
              {formatEventDate(event.startDate).split(" ")[1]}
            </div>
            <div className="font-display text-base font-bold text-[var(--ink-heading)]">
              {formatEventDate(event.startDate).split(" ")[0]}
            </div>
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {(event.price || 0) === 0 ? (
              <span className="rounded-full border border-[var(--emerald)]/30 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-2.5 py-0.5 text-[11px] font-semibold">
                Free
              </span>
            ) : (
              <span className="rounded-full border border-[var(--amber)]/30 bg-[var(--amber-soft)] text-[var(--amber-ink)] px-2.5 py-0.5 text-[11px] font-semibold">
                ₹{event.price}
              </span>
            )}
          </div>

          {urgency.urgent && (
            <div className="absolute bottom-2.5 left-3 rounded-full bg-[var(--rose-soft)] text-[var(--rose-ink)] border border-[var(--rose)]/30 px-2.5 py-0.5 text-[11px] font-semibold">
              {urgency.label}
            </div>
          )}
        </Link>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                style={tagStyle}
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shrink-0"
              >
                {event.category}
              </span>
              <span className="text-xs font-medium text-[var(--ink-muted)] truncate">
                {club ? club.name : "SGT Club"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleBookmark(event._id)}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark event"}
              aria-pressed={bookmarked}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                bookmarked
                  ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                  : "border-transparent hover:border-[var(--border)] text-[var(--ink-muted)]"
              }`}
            >
              <Bookmark className="w-4 h-4" fill={bookmarked ? "currentColor" : "none"} />
            </button>
          </div>

          <Link
            to={`/events/${event.slug}`}
            className="hover:text-[var(--accent-highlight)] transition-colors"
          >
            <h3 className="font-display text-[17px] font-bold leading-snug tracking-tight text-[var(--ink-heading)] mb-2">
              {event.title}
            </h3>
          </Link>

          <div className="space-y-1 text-xs text-[var(--ink-muted)] mb-4">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-[var(--accent-highlight)]" />
              <span>
                {formatEventDate(event.startDate)} · {formatEventTime(event.startDate)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--accent-highlight)]" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <div className="text-xs text-[var(--ink-muted)]">
            <strong className="text-[var(--ink)]">{regCount}</strong>
            {capacity > 0 ? `/${capacity} seats` : " registered"}
          </div>

          {event.registrationRequired === false ? (
            <Link
              to={`/events/${event.slug}`}
              className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink-muted)] px-3.5 py-1.5 text-xs font-semibold"
            >
              Open Entry
            </Link>
          ) : (
            <button
              type="button"
              disabled={!registered && (isFull || urgency.closed)}
              onClick={() => toggleRegister(event._id)}
              className={`editorial-btn px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                registered
                  ? "bg-[var(--emerald)] text-white border-[var(--emerald)]"
                  : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)]"
              }`}
            >
              {registered ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Registered
                </>
              ) : urgency.closed ? (
                "Closed"
              ) : isFull ? (
                "Full"
              ) : (
                <>
                  <Ticket className="w-3.5 h-3.5" /> Register
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
