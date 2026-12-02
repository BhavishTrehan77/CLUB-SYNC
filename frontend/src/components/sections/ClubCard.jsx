import { Link } from "react-router-dom";
import { Users, MapPin, ArrowUpRight, Check, Plus } from "lucide-react";
import TiltCard from "../ui/TiltCard";
import { useApp } from "../../context/AppContext";

export default function ClubCard({ club }) {
  const { memberships, toggleFollowClub } = useApp();
  const following = memberships.some(
    (m) => m.clubId === club._id && m.status === "active"
  );

  return (
    <TiltCard
      maxTilt={5}
      className="zine-card flex flex-col justify-between overflow-hidden group h-full"
    >
      <Link
        to={`/clubs/${club.slug}`}
        className="block relative h-44 overflow-hidden border-b border-[var(--border)] bg-[var(--surface-alt)]"
      >
        <img
          src={club.coverImage}
          alt={club.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          style={{ backgroundColor: club.accentColor }}
          className="absolute top-3 left-3 rounded-full border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#111827] z-10"
        >
          {club.category}
        </div>
        {club.isRecruiting && (
          <div className="absolute bottom-3 right-3 rounded-full bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] px-2.5 py-0.5 text-[11px] font-semibold z-10">
            Recruiting
          </div>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3 mb-2">
            <Link to={`/clubs/${club.slug}`} className="hover:text-[#10B981] transition-colors">
              <h3 className="font-display text-lg font-bold leading-snug tracking-tight">
                {club.name}
              </h3>
            </Link>
            <div className="w-9 h-9 rounded-xl shrink-0 border border-[var(--border)] bg-[#F4F4F5] text-[#111827] text-xs font-bold flex items-center justify-center">
              {club.logo}
            </div>
          </div>

          <p className="text-sm text-[var(--ink-muted)] line-clamp-2 mb-3">
            {club.tagline}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {club.tags?.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-0.5 text-[11px] font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <div className="text-xs text-[var(--ink-muted)] space-y-0.5 min-w-0">
            <div className="flex items-center gap-1 font-medium">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{club.followersCount} followers</span>
            </div>
            <div className="flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{club.meetingSpot.split("—")[0]}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                toggleFollowClub(club._id);
              }}
              aria-pressed={following}
              className={`zine-btn px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                following
                  ? "bg-[#10B981] text-white border-[#10B981]"
                  : "bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              {following ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {following ? "Joined" : "Follow"}
            </button>
            <Link
              to={`/clubs/${club.slug}`}
              aria-label={`Open ${club.name}`}
              className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] p-1.5"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
