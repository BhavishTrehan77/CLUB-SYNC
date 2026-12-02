import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { useApp } from "../context/AppContext";
import EventCard from "../components/sections/EventCard";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";

export default function EventsListPage() {
  const { publishedEvents } = useApp();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [pricing, setPricing] = useState("all");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(publishedEvents.map((e) => e.category)))],
    [publishedEvents]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedEvents.filter((e) => {
      const matchCat = category === "All" || e.category === category;
      const matchPrice =
        pricing === "all" ||
        (pricing === "free" && e.price === 0) ||
        (pricing === "paid" && e.price > 0);
      const matchQ =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q);
      return matchCat && matchPrice && matchQ;
    });
  }, [publishedEvents, category, pricing, search]);

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="stamp-badge bg-[#F4F4F5] text-[#111827] border-[#E5E7EB] mb-3">
              SGT Campus Calendar
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-none">
              {publishedEvents.length} Events{" "}
              <span className="font-serif-accent font-normal text-[#111827]">
                this month.
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search venue, hackathon, jam..."
                aria-label="Search events"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2.5 text-sm w-64"
              />
            </div>

            <div className="flex rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
              {[
                { id: "all", label: "All" },
                { id: "free", label: "Free" },
                { id: "paid", label: "Paid" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPricing(p.id)}
                  className={`px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    pricing === p.id
                      ? p.id === "free"
                        ? "bg-[#10B981] text-white"
                        : p.id === "paid"
                        ? "bg-[#FEF3C7] text-[#B45309]"
                        : "bg-[#111827] text-white"
                      : "hover:bg-[var(--surface-alt)]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                category === cat
                  ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] zine-shadow-sm"
                  : "bg-[var(--surface)] border-[var(--border)] hover:bg-[#F4F4F5] hover:text-[#10B981]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No events found"
            description="Try clearing a category or pricing filter to explore all campus workshops and fests."
            actionLabel="Show all events"
            onAction={() => {
              setCategory("All");
              setPricing("all");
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
