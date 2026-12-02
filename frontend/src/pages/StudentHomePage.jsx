import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  Search,
  Clock,
  MapPin,
  Bookmark,
  Check,
  Ticket,
  Megaphone,
  ArrowRight,
  Download,
  Flame,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import ClubCard from "../components/sections/ClubCard";
import EventCard from "../components/sections/EventCard";
import TrendingClubs3D from "../components/three/TrendingClubs3D";
import CampusPass3D from "../components/three/CampusPass3D";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import {
  formatEventDate,
  formatEventDay,
  formatEventTime,
  getDeadlineUrgency,
  downloadEventIcs,
} from "../lib/dateUtils";
import { getEventTypePillStyle } from "../lib/tagStyles";

const SECTION_LINKS = [
  { id: "picks", label: "Picks for you" },
  { id: "timeline", label: "This Week" },
  { id: "trending", label: "3D Trending" },
  { id: "directory", label: "Clubs" },
  { id: "announcements", label: "Bulletins" },
  { id: "my-events", label: "My Passes" },
];

export default function StudentHomePage() {
  const {
    user,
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

  const [aiQuery, setAiQuery] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("All");
  const [clubCatFilter, setClubCatFilter] = useState("All");
  const [clubSearch, setClubSearch] = useState("");
  const [myTab, setMyTab] = useState("registered");

  const pickedEvents = useMemo(() => {
    const interests = (user.interests || []).map((i) => i.toLowerCase());
    const scored = publishedEvents.map((e) => {
      const score = (e.tags || []).reduce(
        (acc, t) =>
          acc + (interests.some((i) => t.toLowerCase().includes(i)) ? 2 : 0),
        0
      );
      return { event: e, score };
    });
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => s.event);
  }, [publishedEvents, user.interests]);

  const urgentEvents = useMemo(() => {
    return publishedEvents
      .map((e) => ({
        ...e,
        urgency: getDeadlineUrgency(e.registrationDeadline || e.startDate),
      }))
      .filter((e) => e.urgency.label !== "Closed")
      .slice(0, 6);
  }, [publishedEvents]);

  const timelineEvents = useMemo(() => {
    return publishedEvents
      .filter((e) => {
        if (eventTypeFilter === "Free") return e.price === 0;
        if (eventTypeFilter === "Paid") return e.price > 0;
        if (eventTypeFilter === "All") return true;
        return e.category === eventTypeFilter;
      })
      .slice(0, 8);
  }, [publishedEvents, eventTypeFilter]);

  const clubCategories = useMemo(() => {
    return ["All", ...Array.from(new Set(approvedClubs.map((c) => c.category)))];
  }, [approvedClubs]);

  const filteredClubs = useMemo(() => {
    return approvedClubs
      .filter((c) => {
        const matchCat = clubCatFilter === "All" || c.category === clubCatFilter;
        const q = clubSearch.trim().toLowerCase();
        const matchQ =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.tagline.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q));
        return matchCat && matchQ;
      })
      .slice(0, 6);
  }, [approvedClubs, clubCatFilter, clubSearch]);

  const followedClubIds = memberships.map((m) => m.clubId);
  const feedAnnouncements = useMemo(() => {
    const prioritized = announcements.filter((a) =>
      followedClubIds.includes(a.clubId)
    );
    return (prioritized.length ? prioritized : announcements).slice(0, 4);
  }, [announcements, followedClubIds]);

  const registeredEvents = useMemo(() => {
    const ids = registrations.map((r) => r.eventId);
    return publishedEvents.filter((e) => ids.includes(e._id));
  }, [registrations, publishedEvents]);

  const bookmarkedEvents = useMemo(() => {
    const ids = bookmarks.map((b) => b.eventId);
    return publishedEvents.filter((e) => ids.includes(e._id));
  }, [bookmarks, publishedEvents]);

  const handleAiSubmit = (e) => {
    e.preventDefault();
    const q = aiQuery.trim() || "I like design, what can I join?";
    navigate(`/ai?q=${encodeURIComponent(q)}`);
  };

  return (
    <div>
      {/* DEADLINES TICKER */}
      <div className="border-b border-[var(--border)] bg-[#F4F4F5] dark:bg-[#121215] text-[var(--ink)] py-2 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-xs font-semibold">
          {Array.from({ length: 2 }).map((_, dup) => (
            <div key={dup} className="flex items-center gap-8">
              <span className="text-[#F43F5E] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> Closing soon at SGT:
              </span>
              {urgentEvents.map((e) => (
                <Link
                  key={`${dup}_${e._id}`}
                  to={`/events/${e.slug}`}
                  className="hover:text-[#10B981] transition-colors flex items-center gap-2"
                >
                  <span className="rounded-full bg-[#FFF1F2] text-[#BE123C] px-2 py-0.5 text-[11px]">
                    {e.urgency.label}
                  </span>
                  <span>{e.title}</span>
                  <span className="text-[var(--ink-muted)]">· {e.venue.split(",")[0]}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* STICKY SECTION NAV */}
      <div className="sticky top-16 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            {SECTION_LINKS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="px-3.5 py-1 rounded-full border border-[var(--border)] hover:bg-[#111827] hover:text-white hover:border-[#111827] text-xs font-semibold whitespace-nowrap transition-colors"
              >
                {s.label}
              </a>
            ))}
          </div>
          <div className="hidden lg:flex items-center gap-3 text-xs font-medium text-[var(--ink-muted)] shrink-0">
            <span>{registeredEvents.length} Registered</span>
            <span>·</span>
            <span>{followedClubIds.length} Clubs Joined</span>
          </div>
        </div>
      </div>

      {/* GREETING HERO + 3D PASS + AI PROMPT BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-10">
        <div className="zine-card p-6 sm:p-8 bg-[var(--surface)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="stamp-badge bg-[#F4F4F5] text-[#111827] border-[#E5E7EB]">
                  {user.department || "SGT Student"} · {user.year || "Campus Pass"}
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  SGT University, Gurugram · Dec 2026
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.02] mb-3">
                Hey {user.name.split(" ")[0]}, here’s your{" "}
                <span className="font-serif-accent font-normal text-[#111827]">
                  SGT pulse.
                </span>
              </h1>

              <div className="flex flex-wrap items-center gap-1.5 mb-5">
                <span className="text-xs font-medium text-[var(--ink-muted)] mr-1">
                  Tuned to:
                </span>
                {(user.interests || ["Design", "Coding"]).map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-[#99F6E4] bg-[#F0FDFA] text-[#0D9488] px-3 py-0.5 text-xs font-semibold"
                  >
                    {interest}
                  </span>
                ))}
                <Link
                  to="/auth"
                  className="text-xs font-semibold text-[#111827] hover:underline ml-1"
                >
                  Edit vibes
                </Link>
              </div>

              <form
                onSubmit={handleAiSubmit}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] zine-shadow-sm p-2 flex flex-col sm:flex-row gap-2"
              >
                <div className="flex items-center gap-2 flex-1 px-2">
                  <Sparkles className="w-4 h-4 text-[#0D9488] shrink-0" />
                  <input
                    type="text"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    placeholder='Ask AI Scout: "I like design, what can I join?"'
                    aria-label="Ask AI Scout"
                    className="w-full bg-transparent text-sm py-1.5 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="zine-btn bg-[#0D9488] text-white border-[#0D9488] px-4 py-2 text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Ask Scout
                </button>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <CampusPass3D user={user} />
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] p-4">
                  <div className="text-xs font-semibold mb-0.5">
                    My Passes
                  </div>
                  <div className="font-display text-2xl font-extrabold">
                    {registeredEvents.length}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F4F5] text-[#111827] p-4">
                  <div className="text-xs font-semibold mb-0.5">
                    Followed Clubs
                  </div>
                  <div className="font-display text-2xl font-extrabold">
                    {followedClubIds.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PICKS FOR YOU */}
      <section id="picks" className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold text-[#111827]">
              Curated for your interests
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Picks for you
            </h2>
          </div>
          <Link
            to="/events"
            className="text-xs font-semibold text-[#111827] hover:underline flex items-center gap-1"
          >
            All 20 Events <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pickedEvents.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      </section>

      {/* UPCOMING EVENTS TIMELINE */}
      <section
        id="timeline"
        className="border-y border-[var(--border)] bg-[var(--surface)] py-12 my-6"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <span className="stamp-badge bg-[#F4F4F5] text-[#111827] border-[#E5E7EB] mb-2">
                This week on campus
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                Upcoming events timeline
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {["All", "Workshop", "Competition", "Hackathon", "Free", "Paid"].map(
                (f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setEventTypeFilter(f)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      eventTypeFilter === f
                        ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] zine-shadow-sm"
                        : "bg-[var(--bg)] border-[var(--border)] hover:bg-[#F4F4F5] hover:text-[#10B981]"
                    }`}
                  >
                    {f}
                  </button>
                )
              )}
            </div>
          </div>

          {timelineEvents.length === 0 ? (
            <EmptyState
              title="No events match that filter"
              description="Try switching back to All events to see the full SGT campus week."
              actionLabel="Reset filter"
              onAction={() => setEventTypeFilter("All")}
            />
          ) : (
            <div className="space-y-3">
              {timelineEvents.map((evt) => {
                const club = approvedClubs.find((c) => c._id === evt.clubId);
                const reg = registrations.some((r) => r.eventId === evt._id);
                const bmk = bookmarks.some((b) => b.eventId === evt._id);
                const tagStyle = getEventTypePillStyle(evt.category);
                return (
                  <div
                    key={evt._id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      {/* Pale indigo #F4F4F5 date block */}
                      <div className="shrink-0 w-16 rounded-xl border border-[#E5E7EB] bg-[#F4F4F5] text-[#111827] text-center py-2">
                        <div className="text-[11px] font-semibold">
                          {formatEventDay(evt.startDate).split(",")[0]}
                        </div>
                        <div className="font-display text-lg font-extrabold leading-none">
                          {formatEventDate(evt.startDate).split(" ")[0]}
                        </div>
                        <div className="text-[10px] font-medium">
                          {formatEventDate(evt.startDate).split(" ")[1]}
                        </div>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            style={tagStyle}
                            className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                          >
                            {evt.category}
                          </span>
                          <span className="text-xs font-semibold">
                            {club?.name || "SGT Club"}
                          </span>
                          {evt.price === 0 ? (
                            <span className="rounded-full border border-[#A7F3D0] px-2.5 py-0.5 text-[11px] font-semibold bg-[#ECFDF5] text-[#047857]">
                              Free
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#FDE68A] px-2.5 py-0.5 text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309]">
                              ₹{evt.price}
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/events/${evt.slug}`}
                          className="font-display text-lg font-bold hover:text-[#10B981] transition-colors"
                        >
                          {evt.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-muted)] mt-1">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#111827]" /> {formatEventTime(evt.startDate)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#111827]" /> {evt.venue}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(evt._id)}
                        aria-label="Bookmark"
                        className={`zine-btn p-2 cursor-pointer ${
                          bmk ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]" : "bg-[var(--surface)]"
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={bmk ? "currentColor" : "none"} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleRegister(evt._id)}
                        className={`zine-btn px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                          reg
                            ? "bg-[#10B981] text-white border-[#10B981]"
                            : "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                        }`}
                      >
                        {reg ? <Check className="w-3.5 h-3.5" /> : <Ticket className="w-3.5 h-3.5" />}
                        {reg ? "Registered" : "Quick RSVP"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3D TRENDING CLUBS CAROUSEL */}
      <section id="trending" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-6">
          <span className="text-xs font-semibold text-[#0D9488]">
            Interactive 3D ring
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Trending clubs recruiting now
          </h2>
        </div>

        <TrendingClubs3D
          clubs={approvedClubs.filter((c) => c.isRecruiting).slice(0, 7)}
        />
      </section>

      {/* SYMMETRIC CLUB DIRECTORY PREVIEW */}
      <section id="directory" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold text-[#111827]">
              12 verified SGT societies
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Club directory preview
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={clubSearch}
                onChange={(e) => setClubSearch(e.target.value)}
                placeholder="Search coding, dance, NSS..."
                aria-label="Search clubs"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 text-sm w-56 sm:w-64"
              />
            </div>
            <Link
              to="/clubs"
              className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold shrink-0"
            >
              All 12 →
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {clubCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setClubCatFilter(cat)}
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                clubCatFilter === cat
                  ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                  : "bg-[var(--surface)] border-[var(--border)] hover:bg-[#F4F4F5] hover:text-[#10B981]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredClubs.length === 0 ? (
          <EmptyState
            title="No matching SGT clubs"
            description="Try a different keyword or clear the category filter."
            actionLabel="Show all clubs"
            onAction={() => {
              setClubCatFilter("All");
              setClubSearch("");
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClubs.map((club) => (
              <ClubCard key={club._id} club={club} />
            ))}
          </div>
        )}
      </section>

      {/* SYMMETRIC ANNOUNCEMENTS + MY EVENTS BENTO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div id="announcements" className="lg:col-span-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
              <Megaphone className="w-6 h-6 text-[#111827]" />
              Club Bulletins
            </h2>
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              From followed clubs
            </span>
          </div>

          <div className="space-y-3.5">
            {feedAnnouncements.map((ann) => {
              const club = approvedClubs.find((c) => c._id === ann.clubId);
              return (
                <div key={ann._id} className="zine-card p-5 bg-[var(--surface)]">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Link
                      to={club ? `/clubs/${club.slug}` : "/clubs"}
                      className="text-xs font-semibold text-[#111827] hover:underline"
                    >
                      {club?.name || "SGT Club"}
                    </Link>
                    <span className="rounded-full border border-[#99F6E4] bg-[#F0FDFA] text-[#0D9488] px-2.5 py-0.5 text-[11px] font-semibold">
                      {ann.tag}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base mb-1">{ann.title}</h3>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{ann.body}</p>
                  <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
                    Posted by {ann.authorName} · {formatEventDate(ann.createdAt)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div id="my-events" className="lg:col-span-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              My Events & Saves
            </h2>
            <div className="flex rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
              <button
                type="button"
                onClick={() => setMyTab("registered")}
                className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  myTab === "registered"
                    ? "bg-[#111827] text-white"
                    : "text-[var(--ink)]"
                }`}
              >
                Passes ({registeredEvents.length})
              </button>
              <button
                type="button"
                onClick={() => setMyTab("bookmarked")}
                className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  myTab === "bookmarked"
                    ? "bg-[#FEF3C7] text-[#B45309]"
                    : "text-[var(--ink)]"
                }`}
              >
                Saved ({bookmarkedEvents.length})
              </button>
            </div>
          </div>

          <div className="zine-card p-5 bg-[var(--surface)] space-y-3">
            {(myTab === "registered" ? registeredEvents : bookmarkedEvents).length ===
            0 ? (
              <EmptyState
                title={
                  myTab === "registered"
                    ? "No active event passes yet"
                    : "No saved events yet"
                }
                description="Register or bookmark any event from the timeline above to build your week."
              />
            ) : (
              (myTab === "registered" ? registeredEvents : bookmarkedEvents).map(
                (evt) => {
                  const club = approvedClubs.find((c) => c._id === evt.clubId);
                  return (
                    <div
                      key={evt._id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#111827]">
                          {formatEventDate(evt.startDate)} · {formatEventTime(evt.startDate)}
                        </div>
                        <Link
                          to={`/events/${evt.slug}`}
                          className="font-display font-bold text-sm hover:underline block truncate"
                        >
                          {evt.title}
                        </Link>
                        <div className="text-xs text-[var(--ink-muted)] truncate">
                          {evt.venue} · {club?.name}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => downloadEventIcs(evt, club?.name)}
                          title="Add to Calendar (.ics)"
                          className="zine-btn bg-[var(--surface)] p-2 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        {myTab === "registered" ? (
                          <button
                            type="button"
                            onClick={() => toggleRegister(evt._id)}
                            className="zine-btn bg-[#10B981] text-white border-[#10B981] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Registered ✓
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleRegister(evt._id)}
                            className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Quick RSVP
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }
              )
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
