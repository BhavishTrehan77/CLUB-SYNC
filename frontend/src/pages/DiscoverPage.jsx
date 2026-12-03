import { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Sparkles, ArrowRight, Compass, Users } from "lucide-react";
import { useApp } from "../context/AppContext";
import ClubCard from "../components/sections/ClubCard";
import EventCard from "../components/sections/EventCard";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import { getClubCoverUrl } from "../lib/media";

export default function DiscoverPage() {
  const { user, approvedClubs, publishedEvents } = useApp();
  const [params, setParams] = useSearchParams();
  const initialQ = params.get("q") || "";

  const [search, setSearch] = useState(initialQ);
  const [category, setCategory] = useState("All");
  const [recruitingOnly, setRecruitingOnly] = useState(false);

  useEffect(() => {
    const qParam = params.get("q") || "";
    setSearch(qParam);
  }, [params]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(approvedClubs.map((c) => c.category)))],
    [approvedClubs]
  );

  // Featured clubs: top recruiting societies by follower count
  const featuredClubs = useMemo(() => {
    return [...approvedClubs]
      .filter((c) => c.isRecruiting)
      .sort((a, b) => (b.followersCount || 0) - (a.followersCount || 0))
      .slice(0, 3);
  }, [approvedClubs]);

  // Recommended communities matched to user's interests
  const recommendedClubs = useMemo(() => {
    const interests = (user.interests || []).map((i) => i.toLowerCase());
    return approvedClubs
      .filter((c) =>
        (c.tags || []).some((t) =>
          interests.some((i) => t.toLowerCase().includes(i))
        )
      )
      .slice(0, 3);
  }, [approvedClubs, user.interests]);

  // Search + filter results
  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approvedClubs.filter((c) => {
      const matchCat = category === "All" || c.category === category;
      const matchRec = !recruitingOnly || c.isRecruiting;
      const matchQ =
        !q ||
        (c.name || "").toLowerCase().includes(q) ||
        (c.specialty || "").toLowerCase().includes(q) ||
        (c.tagline || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        (c.category || "").toLowerCase().includes(q) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchCat && matchRec && matchQ;
    });
  }, [approvedClubs, category, recruitingOnly, search]);

  const matchingEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return publishedEvents
      .filter(
        (e) =>
          (e.title || "").toLowerCase().includes(q) ||
          (e.description || "").toLowerCase().includes(q) ||
          (e.venue || "").toLowerCase().includes(q) ||
          (e.category || "").toLowerCase().includes(q) ||
          (e.tags || []).some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [publishedEvents, search]);

  const handleSearchChange = (val) => {
    setSearch(val);
    if (val.trim()) {
      setParams({ q: val }, { replace: true });
    } else {
      setParams({}, { replace: true });
    }
  };

  return (
    <div>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 space-y-10">
        {/* Header + Search Bar */}
        <section className="editorial-card p-6 sm:p-8 bg-[var(--bg-elevated)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)] mb-3">
                <Compass className="w-3.5 h-3.5 text-[var(--accent-highlight)]" /> Discover SGT Campus
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-heading)] leading-[1.06]">
                Find your{" "}
                <span className="italic text-[var(--accent-highlight)]">communities</span> &amp; crews.
              </h1>
              <p className="text-sm text-[var(--ink-muted)] mt-2 max-w-xl leading-relaxed">
                Explore {approvedClubs.length} active clubs and student organizations across SGT University by category, interest, or recruiting status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search clubs, events, interests..."
                  aria-label="Search clubs and interests"
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm w-72 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <button
                type="button"
                onClick={() => setRecruitingOnly((r) => !r)}
                aria-pressed={recruitingOnly}
                className={`editorial-btn rounded-full px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  recruitingOnly
                    ? "bg-[var(--emerald)] text-white border-[var(--emerald)]"
                    : "bg-[var(--surface)] text-[var(--ink)]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Recruiting Now
              </button>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-[var(--border)]">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  category === cat
                    ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                    : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--border-strong)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Matching Events when Searching */}
        {matchingEvents.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                Matching Events for &ldquo;{search}&rdquo;
              </h2>
              <Link
                to="/events"
                className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline flex items-center gap-1"
              >
                All Events <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {matchingEvents.map((evt) => (
                <EventCard key={evt._id} event={evt} />
              ))}
            </div>
          </section>
        )}

        {/* Featured & Recommended (shown when not filtering narrowly) */}
        {!search.trim() && category === "All" && !recruitingOnly && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Featured Clubs */}
            <section className="lg:col-span-7 editorial-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-[var(--accent-highlight)]">
                    Most followed &amp; recruiting
                  </span>
                  <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                    Featured Clubs
                  </h2>
                </div>
                <Link
                  to="/clubs"
                  className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center gap-1"
                >
                  Directory <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="space-y-3">
                {featuredClubs.map((club) => (
                  <Link
                    key={club._id}
                    to={`/clubs/${club.slug}`}
                    className="flex items-center justify-between gap-4 p-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 hover:border-[var(--border-strong)] transition-all group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={getClubCoverUrl(club.coverImage)}
                        alt={club.name}
                        className="w-16 h-14 rounded-xl object-cover border border-[var(--border)] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-bold text-sm text-[var(--ink)] group-hover:text-[var(--accent-highlight)] truncate">
                            {club.name}
                          </h3>
                          <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-muted)] shrink-0">
                            {club.category}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                          {club.tagline}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)] mt-1">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" /> {club.followersCount} followers
                          </span>
                          <span>· {club.meetingTime}</span>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </Link>
                ))}
              </div>
            </section>

            {/* Recommended Communities */}
            <section className="lg:col-span-5 editorial-card p-6 space-y-4">
              <div>
                <span className="text-[11px] font-semibold text-[var(--accent-highlight)]">
                  Based on {(user.interests || ["Design", "Coding"]).slice(0, 3).join(", ")}
                </span>
                <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                  Recommended Communities
                </h2>
              </div>

              <div className="space-y-3">
                {recommendedClubs.map((club) => (
                  <Link
                    key={club._id}
                    to={`/clubs/${club.slug}`}
                    className="block p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 hover:border-[var(--border-strong)] transition-all group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display font-bold text-sm text-[var(--ink)] group-hover:text-[var(--accent-highlight)]">
                        {club.name}
                      </span>
                      <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] px-2 py-0.5 text-[10.5px] font-semibold">
                        Match
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] line-clamp-2 leading-relaxed">
                      {club.description}
                    </p>
                  </Link>
                ))}
              </div>

              <Link
                to="/ai"
                className="editorial-btn w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" /> Ask AI Assistant for custom picks
              </Link>
            </section>
          </div>
        )}

        {/* Full Filtered Communities Grid */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[var(--ink-heading)]">
              {search.trim()
                ? `Clubs matching "${search}" (${filteredClubs.length})`
                : category === "All"
                ? `All Campus Communities (${filteredClubs.length})`
                : `${category} Clubs (${filteredClubs.length})`}
            </h2>
          </div>

          {filteredClubs.length === 0 ? (
            <EmptyState
              title="No matching SGT communities"
              description="Try adjusting your search keywords or resetting the category filter."
              actionLabel="Reset filters"
              onAction={() => {
                handleSearchChange("");
                setCategory("All");
                setRecruitingOnly(false);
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
      </div>

      <Footer />
    </div>
  );
}
