import { useState, useMemo } from "react";
import { Search, Sparkles, Plus, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import ClubCard from "../components/sections/ClubCard";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";

const CLUB_CATEGORIES = [
  "Technology",
  "Cultural",
  "Sports",
  "Entrepreneurship",
  "Arts & Photography",
  "Social Impact",
  "Literary",
  "Academic",
  "Other",
];

export default function ClubsListPage() {
  const { approvedClubs, isAuthenticated, loading, addToast, refreshData } = useApp();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [recruitingOnly, setRecruitingOnly] = useState(false);

  const [proposeOpen, setProposeOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [proposal, setProposal] = useState({
    name: "",
    tagline: "",
    category: "Technology",
    description: "",
    meetingSpot: "",
    meetingTime: "",
    whatsappLink: "",
    instagram: "",
  });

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
        (c.name || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        (c.tagline || "").toLowerCase().includes(q) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchCat && matchRec && matchQ;
    });
  }, [approvedClubs, category, recruitingOnly, search]);

  const handleSubmitProposal = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      addToast("Please sign in to propose a club.", "default");
      return;
    }
    setSubmitting(true);
    try {
      await api.createClubApplication({
        name: proposal.name,
        tagline: proposal.tagline,
        category: proposal.category,
        description: proposal.description,
        meetingSpot: proposal.meetingSpot,
        meetingTime: proposal.meetingTime,
        whatsappLink: proposal.whatsappLink,
        socialLinks: { instagram: proposal.instagram },
      });
      addToast("Club proposal submitted for Super Admin approval!", "lime");
      setProposeOpen(false);
      setProposal({
        name: "",
        tagline: "",
        category: "Technology",
        description: "",
        meetingSpot: "",
        meetingTime: "",
        whatsappLink: "",
        instagram: "",
      });
      await refreshData();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to submit club proposal.", "default");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)] mb-3">
              Campus Club Directory
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight leading-none text-[var(--ink-heading)]">
              All {approvedClubs.length} Campus{" "}
              <span className="italic text-[var(--accent-highlight)]">
                Collectives.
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
                placeholder="Search clubs, robotics, dance..."
                aria-label="Search all clubs"
                className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm w-64 focus:outline-none focus:border-[var(--accent)]"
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

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setProposeOpen(true)}
                className="editorial-btn rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Propose a Club
              </button>
            )}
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
                  ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                  : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--border-strong)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading && approvedClubs.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--ink-muted)]">
            Loading approved clubs...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No clubs match your filters"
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

      {proposeOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="editorial-card bg-[var(--surface)] w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                Submit New Club Application
              </h2>
              <button
                type="button"
                onClick={() => setProposeOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-full hover:bg-[var(--surface-soft)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitProposal} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Club Name *
                </label>
                <input
                  type="text"
                  required
                  value={proposal.name}
                  onChange={(e) => setProposal((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                    Category *
                  </label>
                  <select
                    value={proposal.category}
                    onChange={(e) => setProposal((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                  >
                    {CLUB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={proposal.tagline}
                    onChange={(e) => setProposal((p) => ({ ...p, tagline: e.target.value }))}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={proposal.description}
                  onChange={(e) => setProposal((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                    Meeting Spot
                  </label>
                  <input
                    type="text"
                    value={proposal.meetingSpot}
                    onChange={(e) => setProposal((p) => ({ ...p, meetingSpot: e.target.value }))}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                    WhatsApp Group Link
                  </label>
                  <input
                    type="url"
                    value={proposal.whatsappLink}
                    onChange={(e) => setProposal((p) => ({ ...p, whatsappLink: e.target.value }))}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="editorial-btn w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit for Super Admin Approval"}
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
