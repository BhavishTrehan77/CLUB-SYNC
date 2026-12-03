import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Users, MapPin, ArrowUpRight, Sparkles } from "lucide-react";
import { ClubLogo } from "../ui/ClubMedia";
import { getClubCoverUrl } from "../../lib/media";

export default function TrendingClubs3D({ clubs = [] }) {
  const [activeIndex, setActiveIndex] = useState(2);
  const dragStartX = useRef(null);
  const isDragging = useRef(false);

  const count = clubs.length;
  if (!count) return null;

  const shift = (dir) => {
    setActiveIndex((prev) => (prev + dir + count) % count);
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
    isDragging.current = true;
  };

  const handlePointerUp = (e) => {
    if (!isDragging.current || dragStartX.current === null) return;
    const diff = e.clientX - dragStartX.current;
    if (diff > 45) shift(-1);
    else if (diff < -45) shift(1);
    dragStartX.current = null;
    isDragging.current = false;
  };

  return (
    <div className="relative select-none">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="stamp-badge bg-[var(--violet-soft)] text-[var(--violet)] border-[var(--violet)]/20">
            <Sparkles className="w-3 h-3" /> Drag 3D Ring
          </span>
          <span className="text-xs font-medium text-[var(--ink-muted)] hidden sm:inline">
            {activeIndex + 1} / {count} Trending on Campus
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shift(-1)}
            aria-label="Previous club"
            className="zine-btn bg-[var(--surface)] text-[var(--ink)] p-2.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            aria-label="Next club"
            className="zine-btn bg-[var(--surface)] text-[var(--ink)] p-2.5 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative h-[380px] sm:h-[410px] w-full overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ perspective: "1300px" }}
      >
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {clubs.map((club, idx) => {
            let offset = idx - activeIndex;
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;

            const abs = Math.abs(offset);
            if (abs > 3) return null;

            const translateX = offset * 245;
            const translateZ = -abs * 145;
            const rotateY = offset * -22;
            const scale = 1 - abs * 0.11;
            const opacity = 1 - abs * 0.22;
            const zIndex = 30 - abs;

            return (
              <div
                key={club._id}
                onClick={() => {
                  if (offset !== 0) setActiveIndex(idx);
                }}
                style={{
                  transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                  transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease",
                }}
                className="absolute w-[285px] sm:w-[325px] zine-card p-5 cursor-pointer"
              >
                <div className="relative h-36 rounded-xl border border-[var(--border)] overflow-hidden mb-4 bg-[var(--surface-alt)]">
                  <img
                    src={getClubCoverUrl(club.coverImage)}
                    alt={`${club.name} campus activity`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div
                    style={{ backgroundColor: club.accentColor }}
                    className="absolute top-2.5 left-2.5 rounded-full border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#111827]"
                  >
                    {club.category}
                  </div>
                  {club.isRecruiting && (
                    <div className="absolute bottom-2.5 right-2.5 rounded-full bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] px-2.5 py-0.5 text-[11px] font-semibold">
                      Recruiting
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-display text-lg font-bold leading-tight">
                      {club.name}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5 line-clamp-1">
                      {club.tagline}
                    </p>
                  </div>
                  <ClubLogo
                    club={club}
                    className="w-9 h-9 rounded-xl shrink-0 border border-[var(--border)] bg-[#F4F4F5] text-[#111827] text-xs font-bold flex items-center justify-center"
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] border-t border-[var(--border)] pt-3 mt-3">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {club.followersCount}
                  </span>
                  <span className="inline-flex items-center gap-1 truncate max-w-[140px]">
                    <MapPin className="w-3.5 h-3.5 shrink-0" /> {club.meetingSpot.split("—")[0]}
                  </span>
                </div>

                {offset === 0 && (
                  <Link
                    to={`/clubs/${club.slug}`}
                    className="mt-4 w-full zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    Enter Club Space <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center gap-2 mt-2">
        {clubs.map((c, i) => (
          <button
            key={c._id}
            type="button"
            aria-label={`Focus ${c.name}`}
            onClick={() => setActiveIndex(i)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              i === activeIndex
                ? "w-7 bg-[#111827]"
                : "w-2 bg-[var(--border-strong)] hover:bg-[var(--ink-muted)]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
