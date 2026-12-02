import { Link } from "react-router-dom";
import { Bookmark, Calendar, MapPin, Check, Ticket } from "lucide-react";
import TiltCard from "../ui/TiltCard";
import { useApp } from "../../context/AppContext";
import { formatEventDate, formatEventTime, getDeadlineUrgency } from "../../lib/dateUtils";
import { getEventTypePillStyle } from "../../lib/tagStyles";

export default function EventCard({ event, compact = false }) {
  const {
    clubs,
    registrations,
    bookmarks,
    toggleRegister,
    toggleBookmark,
  } = useApp();

  const club = clubs.find((c) => c._id === event.clubId);
  const registered = registrations.some(
    (r) => r.eventId === event._id && r.status !== "cancelled"
  );
  const bookmarked = bookmarks.some((b) => b.eventId === event._id);
  const urgency = getDeadlineUrgency(event.registrationDeadline || event.startDate);
  const tagStyle = getEventTypePillStyle(event.category);

  return (
    <TiltCard maxTilt={5} className="zine-card flex flex-col justify-between overflow-hidden group h-full">
      {!compact && (
        <Link
          to={`/events/${event.slug}`}
          className="block relative h-44 overflow-hidden border-b border-[var(--border)] bg-[var(--surface-alt)]"
        >
          <img
            src={event.poster}
            alt={event.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {/* Date block in pale indigo #F4F4F5 */}
          <div className="absolute top-3 left-3 rounded-xl bg-[#F4F4F5] text-[#111827] border border-[#E5E7EB] zine-shadow-sm px-2.5 py-1 text-center leading-tight">
            <div className="text-[10px] font-semibold text-[#111827]">
              {formatEventDate(event.startDate).split(" ")[1]}
            </div>
            <div className="font-display text-base font-bold">
              {formatEventDate(event.startDate).split(" ")[0]}
            </div>
          </div>

          <div className="absolute top-3 right-10 flex items-center gap-1.5">
            {event.price === 0 ? (
              <span className="rounded-full border border-[#10B981]/30 bg-[#ECFDF5] text-[#047857] px-2.5 py-0.5 text-[11px] font-semibold">
                Free
              </span>
            ) : (
              <span className="rounded-full border border-[#F59E0B]/30 bg-[#FEF3C7] text-[#B45309] px-2.5 py-0.5 text-[11px] font-semibold">
                ₹{event.price}
              </span>
            )}
          </div>

          {urgency.urgent && (
            <div className="absolute bottom-2.5 left-3 rounded-full bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] px-2.5 py-0.5 text-[11px] font-semibold">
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
                  ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                  : "border-transparent hover:border-[var(--border)] text-[var(--ink-muted)]"
              }`}
            >
              <Bookmark className="w-4 h-4" fill={bookmarked ? "currentColor" : "none"} />
            </button>
          </div>

          <Link to={`/events/${event.slug}`} className="hover:text-[#10B981] transition-colors">
            <h3 className="font-display text-lg font-bold leading-snug tracking-tight mb-2">
              {event.title}
            </h3>
          </Link>

          <div className="space-y-1 text-xs text-[var(--ink-muted)] mb-4">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-[#111827]" />
              <span>
                {formatEventDate(event.startDate)} · {formatEventTime(event.startDate)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#111827]" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <div className="text-xs text-[var(--ink-muted)]">
            <strong className="text-[var(--ink)]">{event.registrationsCount}</strong>/{event.capacity} seats
          </div>

          <button
            type="button"
            onClick={() => toggleRegister(event._id)}
            className={`zine-btn px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              registered
                ? "bg-[#10B981] text-white border-[#10B981]"
                : "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
            }`}
          >
            {registered ? (
              <>
                <Check className="w-3.5 h-3.5" /> Registered
              </>
            ) : (
              <>
                <Ticket className="w-3.5 h-3.5" /> Quick RSVP
              </>
            )}
          </button>
        </div>
      </div>
    </TiltCard>
  );
}
