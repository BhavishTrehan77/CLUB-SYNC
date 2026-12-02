import { useState, useMemo } from "react";
import { Search, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import ClubCard from "../components/sections/ClubCard";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";

export default function ClubsListPage() {
  const { approvedClubs } = useApp();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [recruitingOnly, setRecruitingOnly] = useState(false);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(approvedClubs.map((c) => c.category)))],
    [approvedClubs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approvedClubs.filter((c) => {
      const matchCat = category === "All" || c.category === category;
      const matchRec = !recruitingOnly || c.isRecruiting;
      const matchQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchRec && matchQ;
    });
  }, [approvedClubs, category, recruitingOnly, search]);

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="stamp-badge bg-[#F4F4F5] text-[#111827] border-[#E5E7EB] mb-3">
              SGT Club Directory
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-none">
              All {approvedClubs.length} Campus{" "}
              <span className="font-serif-accent font-normal text-[#111827]">
                Collectives.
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
                placeholder="Search clubs, robotics, dance..."
                aria-label="Search all clubs"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2.5 text-sm w-64"
              />
            </div>

            <button
              type="button"
              onClick={() => setRecruitingOnly((r) => !r)}
              aria-pressed={recruitingOnly}
              className={`zine-btn px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                recruitingOnly
                  ? "bg-[#10B981] text-white border-[#10B981]"
                  : "bg-[var(--surface)]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Recruiting Now
            </button>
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
            title="No SGT clubs match your filters"
            description="Reset your search or category filter to browse all campus societies."
            actionLabel="Clear Filters"
            onAction={() => {
              setCategory("All");
              setRecruitingOnly(false);
              setSearch("");
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((club) => (
              <ClubCard key={club._id} club={club} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
