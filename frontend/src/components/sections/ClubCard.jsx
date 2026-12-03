import { Link } from "react-router-dom";
import { Users, MapPin, ArrowUpRight, Check, Plus, Bookmark, Clock } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { extractId } from "../../lib/dateUtils";
import { ClubLogo } from "../ui/ClubMedia";
import { getClubCoverUrl } from "../../lib/media";

export default function ClubCard({ club }) {
  const {
    memberships,
    savedClubs,
    openJoinClubModal,
    leaveOrWithdrawClub,
    toggleSaveClub,
  } = useApp();

  const membership = memberships.find((m) => extractId(m.clubId) === club._id);
  const status = membership?.status; // "active" | "pending" | "rejected" | undefined
  const saved = savedClubs.some((s) => extractId(s.targetId || s.clubId) === club._id);

  const handleMembershipAction = (e) => {
    e.preventDefault();
    if (status === "active" || status === "pending") {
      leaveOrWithdrawClub(club._id);
    } else {
      openJoinClubModal(club);
    }
  };

  return (
    <article className="editorial-card flex flex-col justify-between overflow-hidden group h-full hover:-translate-y-0.5">
      <Link
        to={`/clubs/${club.slug}`}
        className="block relative h-44 overflow-hidden border-b border-[var(--border)] bg-[var(--surface-alt)]"
      >
        <img
          src={getClubCoverUrl(club.coverImage)}
          alt={club.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
        />
        <span className="absolute top-3 left-3 rounded-full bg-[var(--surface)]/95 backdrop-blur-xs border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)] z-10">
          {club.specialty || club.category}
        </span>
        {club.isRecruiting && (
          <span className="absolute bottom-3 left-3 rounded-full bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border border-[var(--emerald)]/30 px-2.5 py-0.5 text-[11px] font-semibold z-10">
            Recruiting
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSaveClub(club._id);
          }}
          aria-label={saved ? "Remove saved club" : "Save club"}
          aria-pressed={saved}
          className={`absolute top-3 right-3 p-1.5 rounded-full border backdrop-blur-xs transition-colors z-10 cursor-pointer ${
            saved
              ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/40"
              : "bg-black/40 text-white border-white/25 hover:bg-black/60"
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" fill={saved ? "currentColor" : "none"} />
        </button>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3 mb-2">
            <Link
              to={`/clubs/${club.slug}`}
              className="hover:text-[var(--accent-highlight)] transition-colors"
            >
              <h3 className="font-display text-[17px] font-bold leading-snug tracking-tight text-[var(--ink-heading)]">
                {club.name}
              </h3>
            </Link>
            <ClubLogo
              club={club}
              className="w-9 h-9 rounded-xl shrink-0 border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--ink-heading)] text-xs font-bold flex items-center justify-center"
            />
          </div>

          <p className="text-[13.5px] text-[var(--ink-muted)] line-clamp-2 mb-3 leading-relaxed">
            {club.tagline}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {club.tags?.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <div className="text-xs text-[var(--ink-muted)] space-y-0.5 min-w-0">
            <div className="flex items-center gap-1 font-medium">
              <Users className="w-3.5 h-3.5 shrink-0 text-[var(--accent-highlight)]" />
              <span>{club.followersCount} followers</span>
            </div>
            <div className="flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--accent-highlight)]" />
              <span className="truncate">{(club.meetingSpot || "Campus").split("—")[0]}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleMembershipAction}
              aria-pressed={status === "active"}
              title={
                status === "pending"
                  ? "Pending Club Admin approval — click to withdraw"
                  : status === "active"
                  ? "Joined — click to leave club"
                  : "Apply to join club"
              }
              className={`editorial-btn px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                status === "active"
                  ? "bg-[var(--emerald)] text-white border-[var(--emerald)]"
                  : status === "pending"
                  ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                  : "bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              {status === "active" ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Joined
                </>
              ) : status === "pending" ? (
                <>
                  <Clock className="w-3.5 h-3.5" /> Pending
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" /> Join
                </>
              )}
            </button>
            <Link
              to={`/clubs/${club.slug}`}
              aria-label={`Open ${club.name}`}
              className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] p-1.5"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
