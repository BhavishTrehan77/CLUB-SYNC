import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, Calendar, Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import EventCard from "../components/sections/EventCard";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";

const DATE_FILTERS = [
  { id: "all", label: "All Dates" },
  { id: "week", label: "This Week" },
  { id: "two_weeks", label: "Next 14 Days" },
  { id: "later", label: "Later" },
];

export default function EventsListPage() {
  const { publishedEvents, user, isAuthenticated } = useApp();
  const canCreateEvent =
    isAuthenticated && (user?.role === "club_admin" || user?.role === "super_admin");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [pricing, setPricing] = useState("all");
  const [dateRange, setDateRange] = useState("all");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(publishedEvents.map((e) => e.category)))],
    [publishedEvents]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const baseNow = new Date();

    return publishedEvents.filter((e) => {
      const matchCat = category === "All" || e.category === category;
      const price = e.price || 0;
      const matchPrice =
        pricing === "all" ||
        (pricing === "free" && price === 0) ||
        (pricing === "paid" && price > 0);
      const matchQ =
        !q ||
        (e.title || "").toLowerCase().includes(q) ||
        (e.venue || "").toLowerCase().includes(q) ||
        (e.description || "").toLowerCase().includes(q);

      const diffDays =
        (new Date(e.startDate).getTime() - baseNow.getTime()) /
        (1000 * 60 * 60 * 24);
      let matchDate = true;
      if (dateRange === "week") matchDate = diffDays >= 0 && diffDays <= 7;
      else if (dateRange === "two_weeks") matchDate = diffDays >= 0 && diffDays <= 14;
      else if (dateRange === "later") matchDate = diffDays > 14;

      return matchCat && matchPrice && matchQ && matchDate;
    });
  }, [publishedEvents, category, pricing, search, dateRange]);

  return (
    <div>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)] mb-3">
              SGT Campus Calendar
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight leading-none text-[var(--ink-heading)]">
              {publishedEvents.length} Events{" "}
              <span className="italic text-[var(--accent-highlight)]">
                this month.
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search venue, hackathon, jam..."
                aria-label="Search events"
                className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm w-64 focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex rounded-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
              {[
                { id: "all", label: "All" },
                { id: "free", label: "Free" },
                { id: "paid", label: "Paid" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPricing(p.id)}
                  className={`px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    pricing === p.id
                      ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {canCreateEvent && (
              <Link
                to="/club-admin?tab=events"
                className="editorial-btn rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Create Event
              </Link>
            )}
          </div>
        </div>

        {/* Date Filter + Category Filter Rows */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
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

          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[var(--accent-highlight)] mr-1" />
            {DATE_FILTERS.map((df) => (
              <button
                key={df.id}
                type="button"
                onClick={() => setDateRange(df.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  dateRange === df.id
                    ? "bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]"
                    : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {df.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No events found"
            description="Try clearing a category, date, or pricing filter to explore all campus workshops and fests."
            actionLabel="Show all events"
            onAction={() => {
              setCategory("All");
              setPricing("all");
              setDateRange("all");
              setSearch("");
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((evt) => (
              <EventCard key={evt._id} event={evt} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
