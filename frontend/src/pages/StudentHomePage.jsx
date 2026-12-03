import { useState, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Calendar,
  MapPin,
  Check,
  Sparkles,
  Megaphone,
  Users,
  Clock,
  Bookmark,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import {
  extractId,
  formatEventDate,
  formatEventTime,
  getDeadlineUrgency,
} from "../lib/dateUtils";
import { getClubCoverUrl, resolveMediaUrl } from "../lib/media";

const CLUB_FILTER_CATEGORIES = [
  "All",
  "Cultural",
  "Arts & Photography",
  "Literary",
  "Social Impact",
  "Academic",
];

function FourPointStar({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
    </svg>
  );
}

export default function StudentHomePage() {
  const {
    theme,
    user,
    isAuthenticated,
    myClubs,
    approvedClubs,
    publishedEvents,
    registrations,
    bookmarks,
    memberships,
    announcements,
    toggleRegister,
    toggleBookmark,
  } = useApp();
  const navigate = useNavigate();
  const clubsTrackRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [clubCategory, setClubCategory] = useState("All");
  const [featuredEventIdx, setFeaturedEventIdx] = useState(0);

  // Live search matches across real backend clubs & events
  const quickSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { clubs: [], events: [] };
    const matchedClubs = approvedClubs
      .filter(
        (c) =>
          (c.name || "").toLowerCase().includes(q) ||
          (c.specialty || "").toLowerCase().includes(q) ||
          (c.category || "").toLowerCase().includes(q) ||
          (c.tagline || "").toLowerCase().includes(q) ||
          (c.tags || []).some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3);
    const matchedEvents = publishedEvents
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          (e.tags || []).some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3);
    return { clubs: matchedClubs, events: matchedEvents };
  }, [searchQuery, approvedClubs, publishedEvents]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/discover?q=${encodeURIComponent(q)}`);
    } else {
      navigate("/discover");
    }
  };

  // Filtered clubs for Explore Clubs horizontal shelf
  const visibleClubs = useMemo(() => {
    if (clubCategory === "All") return approvedClubs;
    return approvedClubs.filter((c) => c.category === clubCategory);
  }, [approvedClubs, clubCategory]);

  const scrollClubsTrack = (direction) => {
    if (!clubsTrackRef.current) return;
    clubsTrackRef.current.scrollBy({
      left: direction * 280,
      behavior: "smooth",
    });
  };

  // Upcoming events panel data
  const upcomingEvents = useMemo(() => publishedEvents.slice(0, 4), [publishedEvents]);
  const activeEvent = upcomingEvents[featuredEventIdx] || upcomingEvents[0] || null;
  const activeEventClub = activeEvent
    ? approvedClubs.find((c) => c._id === extractId(activeEvent.clubId))
    : null;
  const isActiveRegistered = activeEvent
    ? registrations.some(
        (r) => extractId(r.eventId) === activeEvent._id && r.status !== "cancelled"
      )
    : false;
  const activeEventUrgency = activeEvent
    ? getDeadlineUrgency(activeEvent.registrationDeadline || activeEvent.startDate)
    : null;

  // Real metrics derived strictly from backend store
  const totalFollowers = useMemo(
    () => approvedClubs.reduce((sum, c) => sum + (c.followersCount || 0), 0),
    [approvedClubs]
  );
  const userJoinedCount = memberships.filter((m) => m.status === "active").length;
  const userRegisteredCount = registrations.filter((r) => r.status !== "cancelled").length;

  // User's own club proposals & pending/rejected membership requests shown directly on Home
  const myClubStatusItems = useMemo(() => {
    if (!isAuthenticated || !user?._id) return [];
    const proposed = myClubs
      .filter((c) => extractId(c.createdBy) === user._id)
      .map((c) => ({
        id: `prop-${c._id}`,
        title: c.name,
        kind: "Club Proposal",
        status: c.status,
        detail:
          c.status === "rejected"
            ? c.rejectionReason || "Declined by Super Admin."
            : c.status === "approved"
            ? "Approved & live in the Club Directory."
            : "Awaiting Super Admin approval.",
        link: c.status === "approved" && c.slug ? `/clubs/${c.slug}` : "/clubs",
        date: c.approvedAt || c.createdAt,
      }));
    const reqs = memberships
      .filter((m) => m.status === "pending" || m.status === "rejected")
      .map((m) => {
        const club =
          (typeof m.clubId === "object" && m.clubId) ||
          approvedClubs.find((c) => c._id === extractId(m.clubId));
        return {
          id: `mem-${m._id}`,
          title: club?.name || "Club Membership",
          kind: "Membership Request",
          status: m.status,
          detail:
            m.status === "rejected"
              ? "Your membership request was declined."
              : `Pending review (${m.requestedRole || "member"}).`,
          link: club?.slug ? `/clubs/${club.slug}` : "/clubs",
          date: m.reviewedAt || m.createdAt,
        };
      });
    return [...proposed, ...reqs]
      .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
      .slice(0, 4);
  }, [isAuthenticated, user?._id, myClubs, memberships, approvedClubs]);

  // Activity feed combining newly published events, announcements, and recently approved clubs
  const activityFeed = useMemo(() => {
    const eventItems = publishedEvents.map((evt) => {
      const club =
        (typeof evt.clubId === "object" && evt.clubId) ||
        approvedClubs.find((c) => c._id === extractId(evt.clubId));
      const when = formatEventDate(evt.startDate);
      const meta = [evt.venue, when ? `Starts ${when}` : ""].filter(Boolean).join(" · ");
      return {
        id: `evt-${evt._id}`,
        kind: `Event · ${evt.category || "Campus"}`,
        title: evt.title,
        subtitle: meta ? `${meta}${evt.description ? ` — ${evt.description}` : ""}` : evt.description || "",
        clubName: club?.name || "Campus Club",
        link: evt.slug ? `/events/${evt.slug}` : "/events",
        date: evt.createdAt || evt.startDate,
      };
    });

    const annItems = announcements.map((ann) => {
      const club =
        (typeof ann.clubId === "object" && ann.clubId) ||
        approvedClubs.find((c) => c._id === extractId(ann.clubId));
      return {
        id: `ann-${ann._id}`,
        kind: ann.tag || "Update",
        title: ann.title,
        subtitle: ann.body,
        clubName: club?.name || "Campus Club",
        link: club?.slug ? `/clubs/${club.slug}` : "/clubs",
        date: ann.createdAt,
      };
    });

    const clubItems = approvedClubs.map((club) => ({
      id: `club-${club._id}`,
      kind: "New Club",
      title: `${club.name} is now live on campus`,
      subtitle: club.tagline || club.description || `${club.category} society`,
      clubName: club.name,
      link: club.slug ? `/clubs/${club.slug}` : "/clubs",
      date: club.approvedAt || club.createdAt,
    }));

    return [...eventItems, ...annItems, ...clubItems]
      .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
      .slice(0, 6);
  }, [publishedEvents, announcements, approvedClubs]);

  // Personalized picks from user interests
  const personalizedEvents = useMemo(() => {
    const interests = (user.interests || []).map((i) => i.toLowerCase());
    return [...publishedEvents]
      .sort((a, b) => {
        const scoreA = (a.tags || []).reduce(
          (acc, t) => acc + (interests.some((i) => t.toLowerCase().includes(i)) ? 1 : 0),
          0
        );
        const scoreB = (b.tags || []).reduce(
          (acc, t) => acc + (interests.some((i) => t.toLowerCase().includes(i)) ? 1 : 0),
          0
        );
        return scoreB - scoreA;
      })
      .slice(0, 3);
  }, [publishedEvents, user.interests]);

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-12">
        {/* PRIMARY WORKSPACE GRID (Matches reference composition) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT / CENTER COLUMN: Hero + Explore Clubs */}
          <div className="xl:col-span-8 space-y-7 min-w-0">
            {/* HERO SECTION */}
            <section
              aria-label="Campus overview hero"
              className="relative rounded-[28px] border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden px-6 sm:px-9 py-7 sm:py-9 shadow-sm"
            >
              {/* Light Mode Organic Peach/Blush Blobs */}
              {theme === "paper" ? (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div
                    className="absolute -top-16 right-[-8%] w-[64%] h-[125%] rounded-[55%_45%_60%_40%/45%_55%_45%_55%]"
                    style={{
                      background:
                        "radial-gradient(circle at 45% 45%, rgba(244, 211, 198, 0.72), rgba(246, 224, 212, 0.35) 68%, transparent 100%)",
                    }}
                  />
                  <div
                    className="absolute -bottom-24 -left-16 w-[320px] h-[220px] rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(241, 208, 202, 0.45), transparent 72%)",
                    }}
                  />
                  {/* Floating organic orb near right photo */}
                  <div
                    className="hidden md:block absolute top-14 right-4 w-24 h-28 rounded-[52%_48%_44%_56%/56%_44%_56%_44%] opacity-80"
                    style={{
                      background:
                        "linear-gradient(145deg, rgba(235, 190, 168, 0.85), rgba(215, 152, 128, 0.55))",
                    }}
                  />
                </div>
              ) : (
                /* Dark Mode Luminous Violet Flowing Ribbon Wave */
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div
                    className="absolute -top-24 right-[-6%] w-[72%] h-[140%] opacity-80"
                    style={{
                      background:
                        "radial-gradient(ellipse at 65% 40%, rgba(139, 92, 246, 0.20), rgba(88, 28, 135, 0.12) 48%, transparent 72%)",
                    }}
                  />
                  <svg
                    viewBox="0 0 720 420"
                    fill="none"
                    className="hidden md:block absolute right-[-2%] top-0 h-full w-[66%] opacity-90"
                    preserveAspectRatio="xMidYMid slice"
                  >
                    <defs>
                      <linearGradient id="ribbon-a" x1="80" y1="60" x2="660" y2="360" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.15" />
                        <stop offset="45%" stopColor="#8B5CF6" stopOpacity="0.72" />
                        <stop offset="100%" stopColor="#DDD6FE" stopOpacity="0.35" />
                      </linearGradient>
                      <linearGradient id="ribbon-b" x1="160" y1="320" x2="680" y2="80" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.18" />
                        <stop offset="50%" stopColor="#C4B5FD" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.18" />
                      </linearGradient>
                    </defs>
                    {Array.from({ length: 14 }).map((_, i) => (
                      <path
                        key={`ra-${i}`}
                        d={`M ${110 + i * 3} ${290 + i * 2} C ${210 + i * 4} ${70 + i * 3}, ${360 - i * 2} ${360 - i * 3}, ${520 + i * 3} ${110 + i * 4} C ${610 + i * 2} ${30 + i * 3}, ${680} ${180 + i * 2}, ${720} ${240 + i * 2}`}
                        stroke="url(#ribbon-a)"
                        strokeWidth={1.35}
                        strokeOpacity={0.28 + i * 0.04}
                      />
                    ))}
                    {Array.from({ length: 10 }).map((_, i) => (
                      <path
                        key={`rb-${i}`}
                        d={`M ${180 + i * 4} ${120 + i * 3} C ${320 + i * 3} ${320 - i * 4}, ${460 - i * 3} ${40 + i * 3}, ${690} ${310 - i * 3}`}
                        stroke="url(#ribbon-b)"
                        strokeWidth={1.1}
                        strokeOpacity={0.22 + i * 0.04}
                      />
                    ))}
                  </svg>
                </div>
              )}

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Hero Text & Search */}
                <div className="md:col-span-6 lg:col-span-6 space-y-4">
                  {/* SGT University Live Status Pill */}
                  <div className="inline-flex items-center gap-2 rounded-full bg-[var(--surface)]/95 border border-[var(--border)] px-3.5 py-1 text-xs font-semibold text-[var(--ink)] shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                    <span>SGT University</span>
                  </div>

                  {/* Editorial Serif Heading */}
                  <div className="relative">
                    {theme === "paper" && (
                      <svg
                        viewBox="0 0 32 32"
                        fill="none"
                        aria-hidden="true"
                        className="hidden sm:block absolute -top-5 left-[48%] w-6 h-6 text-[var(--accent-secondary)] opacity-70"
                      >
                        <path d="M16 4V11M8 9L12 13M24 9L20 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    )}
                    <h1 className="font-editorial text-[2.45rem] sm:text-[3.05rem] xl:text-[3.35rem] font-semibold leading-[1.04] tracking-[-0.02em] text-[var(--ink-heading)]">
                      Your Campus.
                      <br />
                      Your{" "}
                      <span
                        className={
                          theme === "ink"
                            ? "italic font-medium text-[#A78BFA]"
                            : "text-[var(--ink-heading)]"
                        }
                      >
                        Community.
                      </span>
                    </h1>
                  </div>

                  <p className="text-[14px] sm:text-[15px] text-[var(--ink-muted)] leading-relaxed max-w-md">
                    Discover clubs, events and opportunities that make SGT{" "}
                    <strong className="font-semibold text-[var(--ink)]">extraordinary.</strong>
                  </p>

                  {/* Prominent Search Bar */}
                  <div className="relative max-w-[430px] pt-1">
                    <form
                      onSubmit={handleSearchSubmit}
                      className="flex items-center gap-2 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] focus-within:border-[var(--accent)] shadow-sm p-1.5 pl-4 transition-colors"
                    >
                      <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                      <input
                        type="search"
                        value={searchQuery}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search for clubs, events or interests..."
                        aria-label="Search for clubs, events or interests"
                        className="w-full bg-transparent text-[13.5px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none py-1.5"
                      />
                      <button
                        type="submit"
                        aria-label="Search campus"
                        className="w-9 h-9 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Live Search Dropdown */}
                    {searchFocused && searchQuery.trim().length > 0 && (
                      <div className="absolute left-0 right-0 mt-2 editorial-card p-3 z-30 space-y-2.5 max-h-72 overflow-y-auto">
                        {quickSearchResults.clubs.length === 0 &&
                        quickSearchResults.events.length === 0 ? (
                          <div className="text-xs text-[var(--ink-muted)] py-2 px-2">
                            No direct matches for &ldquo;{searchQuery}&rdquo;. Press Enter to explore all results.
                          </div>
                        ) : (
                          <>
                            {quickSearchResults.clubs.length > 0 && (
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)] px-2 mb-1">
                                  Clubs
                                </div>
                                {quickSearchResults.clubs.map((c) => (
                                  <Link
                                    key={c._id}
                                    to={`/clubs/${c.slug}`}
                                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--surface-soft)] transition-colors"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-[var(--ink)] truncate">
                                        {c.name}
                                      </div>
                                      <div className="text-[11px] text-[var(--ink-muted)] truncate">
                                        {c.category} · {c.meetingSpot}
                                      </div>
                                    </div>
                                    <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-highlight)] shrink-0" />
                                  </Link>
                                ))}
                              </div>
                            )}
                            {quickSearchResults.events.length > 0 && (
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)] px-2 mb-1">
                                  Events
                                </div>
                                {quickSearchResults.events.map((evt) => (
                                  <Link
                                    key={evt._id}
                                    to={`/events/${evt.slug}`}
                                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--surface-soft)] transition-colors"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-[var(--ink)] truncate">
                                        {evt.title}
                                      </div>
                                      <div className="text-[11px] text-[var(--ink-muted)] truncate">
                                        {formatEventDate(evt.startDate)} · {evt.venue}
                                      </div>
                                    </div>
                                    <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-highlight)] shrink-0" />
                                  </Link>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Hero Right Visual: Integrated SGT University Campus Photo */}
                <div className="md:col-span-6 lg:col-span-6 relative flex items-center justify-center">
                  <div className="relative w-full max-w-[430px] aspect-[4/3]">
                    {/* Decorative 4-point sparkles */}
                    <FourPointStar
                      className={`w-5 h-5 absolute -left-3 top-6 z-20 ${
                        theme === "ink" ? "text-[#A78BFA]" : "text-[#DDA288]"
                      }`}
                    />
                    <FourPointStar
                      className={`w-4 h-4 absolute right-1 bottom-8 z-20 ${
                        theme === "ink" ? "text-[#DDD6FE]" : "text-[#C87965]"
                      }`}
                    />

                    {/* Organic Masked Campus Frame */}
                    <div
                      className={`relative w-full h-full overflow-hidden shadow-lg transition-all duration-500 ${
                        theme === "ink"
                          ? "rounded-[48%_52%_44%_56%/54%_42%_58%_46%] border border-white/25 opacity-85"
                          : "rounded-[54%_46%_48%_52%/42%_54%_46%_58%] border border-white/60"
                      }`}
                    >
                      <img
                        src="/sgt-campus.jpg"
                        alt="SGT University campus courtyard and main academic block"
                        className="w-full h-full object-cover object-center"
                      />
                      {theme === "paper" ? (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-tr from-[#FAF6F2]/25 via-transparent to-[#F6DFD2]/15"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-tr from-[#0B0A12]/45 via-[#8B5CF6]/15 to-transparent"
                        />
                      )}
                    </div>

                    {/* Handwritten editorial caption integrated into sky */}
                    <div
                      className={`hidden sm:block absolute top-5 right-7 z-20 text-right -rotate-3 pointer-events-none ${
                        theme === "ink"
                          ? "text-[#E9D5FF]/85"
                          : "text-[#4A1525]/80"
                      }`}
                    >
                      <span className="font-script text-[19px] leading-tight block">
                        More than a university.
                      </span>
                      <span className="font-script text-[19px] leading-tight block">
                        A community.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* EXPLORE CLUBS HORIZONTAL DISCOVERY SECTION */}
            <section aria-label="Explore Clubs" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FourPointStar className="w-4 h-4 text-[var(--accent-highlight)]" />
                  <h2 className="font-display font-bold text-lg tracking-tight text-[var(--ink-heading)]">
                    Explore Clubs
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[440px]">
                    {CLUB_FILTER_CATEGORIES.slice(0, 5).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setClubCategory(cat)}
                        className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          clubCategory === cat
                            ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "bg-[var(--surface)] border border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <Link
                    to="/clubs"
                    className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center gap-1 ml-1 whitespace-nowrap"
                  >
                    View all <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Horizontal Image-Led Club Cards Track */}
              {visibleClubs.length === 0 ? (
                <EmptyState
                  title="No clubs in this category yet"
                  description="Reset the filter to explore all verified SGT University societies."
                  actionLabel="Show all clubs"
                  onAction={() => setClubCategory("All")}
                />
              ) : (
                <div className="relative group/track">
                  <div
                    ref={clubsTrackRef}
                    className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-1 scroll-smooth snap-x"
                  >
                    {visibleClubs.map((club) => (
                      <Link
                        key={club._id}
                        to={`/clubs/${club.slug}`}
                        className="group relative w-[186px] sm:w-[196px] h-[126px] rounded-2xl overflow-hidden border border-[var(--border)] hover:border-[var(--border-strong)] shrink-0 snap-start shadow-sm transition-all duration-300 hover:-translate-y-0.5"
                      >
                        <img
                          src={getClubCoverUrl(club.coverImage)}
                          alt={club.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10"
                        />

                        {club.isRecruiting && (
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 backdrop-blur-xs border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white">
                            Recruiting
                          </span>
                        )}

                        <div className="absolute bottom-2.5 left-3 right-2.5 flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-display font-bold text-[13.5px] text-white leading-tight truncate">
                              {club.name}
                            </div>
                            <div className="text-[11px] text-white/75 truncate mt-0.5">
                              {club.specialty || club.category}
                            </div>
                          </div>
                          <span className="w-7 h-7 rounded-full border border-white/45 bg-white/10 backdrop-blur-xs text-white flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-black transition-colors">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Next Chevron Control */}
                  <button
                    type="button"
                    onClick={() => scrollClubsTrack(1)}
                    aria-label="Scroll clubs right"
                    className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--ink)] shadow-md items-center justify-center hover:scale-105 transition-transform cursor-pointer z-10"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT SIDEBAR COLUMN: Upcoming Events + Campus Vibe */}
          <aside className="xl:col-span-4 space-y-5">
            {/* UPCOMING EVENTS PANEL */}
            <section aria-label="Upcoming Events" className="editorial-card p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-display font-bold text-[16px] text-[var(--ink-heading)]">
                  Upcoming Events
                </h2>
                <Link
                  to="/events"
                  className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center gap-1"
                >
                  See all <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {!activeEvent ? (
                <div className="py-6 text-center text-xs text-[var(--ink-muted)]">
                  No upcoming events scheduled right now.
                </div>
              ) : (
                <>
                  <div className="flex gap-3.5 items-stretch mb-4">
                    <Link
                      to={`/events/${activeEvent.slug}`}
                      className="w-[86px] h-[110px] rounded-xl overflow-hidden border border-[var(--border)] shrink-0 block group"
                    >
                      <img
                        src={resolveMediaUrl(activeEvent.poster)}
                        alt={activeEvent.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>
                    <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                      <div>
                        <Link
                          to={`/events/${activeEvent.slug}`}
                          className="font-display font-bold text-[15px] leading-snug text-[var(--ink)] hover:text-[var(--accent-highlight)] transition-colors line-clamp-2 block"
                        >
                          {activeEvent.title}
                        </Link>
                        <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                          {activeEventClub?.name || "SGT University Society"}
                        </div>
                      </div>

                      <div className="space-y-1 text-[11.5px] text-[var(--ink-muted)] mt-2">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0 text-[var(--accent-highlight)]" />
                          <span className="truncate">
                            {formatEventDate(activeEvent.startDate)} ·{" "}
                            {formatEventTime(activeEvent.startDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--accent-highlight)]" />
                          <span className="truncate">{activeEvent.venue}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Registration Action connected to existing toggleRegister */}
                  {activeEvent.registrationRequired === false ? (
                    <div className="w-full rounded-full bg-[var(--surface-soft)] border border-[var(--border)] py-2.5 px-4 text-center text-xs font-semibold text-[var(--ink-muted)]">
                      Open Entry · No Registration Required
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleRegister(activeEvent._id)}
                      className={`w-full rounded-full py-2.5 px-5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isActiveRegistered
                          ? "bg-[var(--emerald)] text-white shadow-sm"
                          : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] shadow-sm"
                      }`}
                    >
                      {isActiveRegistered ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Registered · Tap to Cancel
                        </>
                      ) : (
                        <>
                          Register Now <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  )}

                  {/* Quick Switcher between next upcoming events */}
                  {upcomingEvents.length > 1 && (
                    <div className="mt-3.5 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[var(--ink-muted)] truncate">
                        {activeEventUrgency?.urgent
                          ? activeEventUrgency.label
                          : `${activeEvent.registrationsCount || 0}/${activeEvent.capacity || "∞"} seats filled`}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setFeaturedEventIdx(
                              (i) => (i - 1 + upcomingEvents.length) % upcomingEvents.length
                            )
                          }
                          aria-label="Previous upcoming event"
                          className="w-6 h-6 rounded-full border border-[var(--border)] hover:bg-[var(--surface-soft)] flex items-center justify-center text-[var(--ink-muted)] cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFeaturedEventIdx((i) => (i + 1) % upcomingEvents.length)
                          }
                          aria-label="Next upcoming event"
                          className="w-6 h-6 rounded-full border border-[var(--border)] hover:bg-[var(--surface-soft)] flex items-center justify-center text-[var(--ink-muted)] cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* CAMPUS OVERVIEW ("Campus Vibe") */}
            <section
              aria-label="Campus Overview"
              className="editorial-card p-5 relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="font-display font-bold text-[15px] text-[var(--ink-heading)]">
                  Campus Vibe
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-2.5 py-0.5 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--emerald)]" />
                  Live
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-4">
                <div>
                  <div className="font-display text-3xl font-extrabold text-[var(--ink-heading)] leading-none">
                    {approvedClubs.length}
                  </div>
                  <div className="text-xs font-medium text-[var(--ink-muted)] mt-1">
                    Active Clubs
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <div className="font-display text-lg font-bold text-[var(--ink)] leading-none">
                      {publishedEvents.length}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                      Events
                    </div>
                  </div>
                  <div className="border-l border-[var(--border)] pl-4">
                    <div className="font-display text-lg font-bold text-[var(--ink)] leading-none">
                      {totalFollowers.toLocaleString("en-IN")}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                      Follows
                    </div>
                  </div>
                </div>
              </div>

              {/* Subtle organic sparkline curve matching reference */}
              <svg
                viewBox="0 0 300 44"
                fill="none"
                aria-hidden="true"
                className="w-full h-9 mt-2 text-[var(--accent-highlight)] opacity-45"
              >
                <path
                  d="M0 32 C 45 28, 70 12, 115 24 C 160 36, 195 14, 240 20 C 268 24, 285 16, 300 10"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>

              <div className="mt-2 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11.5px] text-[var(--ink-muted)]">
                <span>{userJoinedCount} clubs joined</span>
                <span>{userRegisteredCount} events registered</span>
              </div>
            </section>
          </aside>
        </div>

        {/* MY CLUB & MEMBERSHIP APPLICATION STATUS (Visible directly on Home) */}
        {isAuthenticated && myClubStatusItems.length > 0 && (
          <section
            aria-label="Your Club and Membership Status"
            className="mt-6 editorial-card p-5 bg-[var(--surface)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent-highlight)]" />
                <h2 className="font-display font-bold text-base text-[var(--ink-heading)]">
                  Your Club Proposals &amp; Requests
                </h2>
              </div>
              <Link
                to="/clubs"
                className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center gap-1"
              >
                All proposals <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {myClubStatusItems.map((item) => {
                const badgeCls =
                  item.status === "approved"
                    ? "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30"
                    : item.status === "rejected"
                    ? "bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30"
                    : "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30";
                const badgeLabel =
                  item.status === "approved"
                    ? "Approved"
                    : item.status === "rejected"
                    ? "Declined"
                    : "Pending";
                return (
                  <Link
                    key={item.id}
                    to={item.link}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 p-3.5 hover:border-[var(--border-strong)] transition-colors block"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10.5px] font-semibold text-[var(--ink-muted)]">
                        {item.kind}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeCls}`}>
                        {badgeLabel}
                      </span>
                    </div>
                    <div className="font-display font-bold text-sm text-[var(--ink-heading)] truncate">
                      {item.title}
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">
                      {item.detail}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* BELOW-THE-FOLD: ACTIVITY FEED & PERSONALIZED PICKS */}
        <div className="mt-10 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Recent Campus Activity Feed */}
          <section
            aria-label="Recent Campus Activity"
            className="xl:col-span-7 editorial-card p-6"
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[var(--accent-highlight)]" />
                <h2 className="font-display font-bold text-lg text-[var(--ink-heading)]">
                  Recent Campus Activity
                </h2>
              </div>
              <Link
                to="/notifications"
                className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center gap-1"
              >
                All alerts <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {activityFeed.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)] py-4">
                  No recent campus activity yet. Newly published events, club approvals, and announcements will appear here automatically.
                </p>
              ) : (
                activityFeed.map((item) => (
                  <Link
                    key={item.id}
                    to={item.link}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4 group"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] px-2.5 py-0.5 text-[10.5px] font-semibold">
                          {item.kind}
                        </span>
                        <span className="text-xs font-semibold text-[var(--ink)]">
                          {item.clubName}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-sm text-[var(--ink)] group-hover:text-[var(--accent-highlight)] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="text-[11px] text-[var(--ink-muted)] shrink-0 mt-1">
                      {formatEventDate(item.date)}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </section>

          {/* Personalized Events Recommended For You */}
          <section
            aria-label="Recommended Events"
            className="xl:col-span-5 editorial-card p-6"
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent-highlight)]" />
                <h2 className="font-display font-bold text-lg text-[var(--ink-heading)]">
                  Tuned to Your Interests
                </h2>
              </div>
              <Link
                to="/discover"
                className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center gap-1"
              >
                Discover <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {personalizedEvents.map((evt) => {
                const club = approvedClubs.find((c) => c._id === extractId(evt.clubId));
                const registered = registrations.some(
                  (r) => extractId(r.eventId) === evt._id && r.status !== "cancelled"
                );
                const bookmarked = bookmarks.some(
                  (b) => extractId(b.targetId || b.eventId) === evt._id
                );
                return (
                  <div
                    key={evt._id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={resolveMediaUrl(evt.poster)}
                        alt={evt.title}
                        className="w-12 h-14 rounded-xl object-cover border border-[var(--border)] shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/events/${evt.slug}`}
                          className="font-display font-bold text-[13.5px] text-[var(--ink)] hover:text-[var(--accent-highlight)] block truncate"
                        >
                          {evt.title}
                        </Link>
                        <div className="text-[11.5px] text-[var(--ink-muted)] truncate">
                          {club?.name || "SGT Club"}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)] mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {formatEventDate(evt.startDate)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" /> {evt.registrationsCount}/{evt.capacity}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(evt._id)}
                        aria-label="Save event"
                        className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                          bookmarked
                            ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                            : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={bookmarked ? "currentColor" : "none"} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleRegister(evt._id)}
                        className={`rounded-xl px-3 py-2 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                          registered
                            ? "bg-[var(--emerald)] text-white"
                            : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)]"
                        }`}
                      >
                        {registered ? "Going ✓" : "RSVP"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}
