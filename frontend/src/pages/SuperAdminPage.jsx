import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Check,
  X,
  AlertTriangle,
  Plus,
  Trash2,
  Tags,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import CountUp from "../components/ui/CountUp";
import { EmptyState } from "../components/ui/EmptyState";

export default function SuperAdminPage() {
  const {
    approvedClubs,
    pendingClubs,
    publishedEvents,
    categories,
    moderationQueue,
    syncAll,
    addToast,
  } = useApp();

  const [newCat, setNewCat] = useState("");
  const [newCatColor, setNewCatColor] = useState("#F4F4F5");

  const handleReviewClub = (clubId, decision) => {
    api.reviewClubApplication(clubId, decision);
    syncAll();
    addToast(
      decision === "approved"
        ? "Club approved & published to SGT directory!"
        : "Club proposal declined.",
      decision === "approved" ? "lime" : "default"
    );
  };

  const handleModeration = (id, status) => {
    api.resolveModeration(id, status);
    syncAll();
    addToast(`Moderation item marked ${status}`, "default");
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    api.addCategory(newCat.trim(), newCatColor);
    setNewCat("");
    syncAll();
    addToast("Campus category added", "lime");
  };

  const activeModQueue = moderationQueue.filter(
    (m) => m.status === "needs_review"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-8">
      <div className="zine-card p-6 sm:p-8 bg-gradient-to-r from-[#F4F4F5] via-[var(--surface)] to-[#FFF1F2] dark:from-[#121215] dark:to-[#1A1A1F]">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="stamp-badge bg-[#FFF1F2] text-[#F43F5E] border-[#FECDD3]">
            <ShieldCheck className="w-3.5 h-3.5" /> Super Admin · DSW Office
          </span>
          <span className="text-xs font-medium text-[var(--ink-muted)]">
            SGT University, Gurugram governance
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
          Campus Oversight & Approvals
        </h1>
      </div>

      {/* Symmetric 4-col Platform Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="zine-card p-5 bg-[var(--surface)]">
          <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
            Live SGT Clubs
          </div>
          <div className="font-display text-4xl font-extrabold">
            <CountUp target={approvedClubs.length} />
          </div>
        </div>
        <div className="zine-card p-5 bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]">
          <div className="text-xs font-semibold mb-1">
            Pending Approvals
          </div>
          <div className="font-display text-4xl font-extrabold">
            <CountUp target={pendingClubs.length} />
          </div>
        </div>
        <div className="zine-card p-5 bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]">
          <div className="text-xs font-semibold mb-1">
            Published Events
          </div>
          <div className="font-display text-4xl font-extrabold">
            <CountUp target={publishedEvents.length} />
          </div>
        </div>
        <div className="zine-card p-5 bg-[#F4F4F5] text-[#111827] border-[#E5E7EB]">
          <div className="text-xs font-semibold mb-1">
            Student Reach
          </div>
          <div className="font-display text-4xl font-extrabold">
            <CountUp target={4820} suffix="+" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">
              Pending Club Approvals ({pendingClubs.length})
            </h2>
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              DSW sign-off queue
            </span>
          </div>

          {pendingClubs.length === 0 ? (
            <EmptyState
              title="Approval queue cleared!"
              description="All proposed student clubs at SGT University, Gurugram have been reviewed."
            />
          ) : (
            <AnimatePresence>
              <div className="space-y-4">
                {pendingClubs.map((club) => (
                  <motion.div
                    key={club._id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40, scale: 0.95 }}
                    className="zine-card p-5 bg-[var(--surface)]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="rounded-full bg-[#F4F4F5] text-[#111827] border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-semibold">
                            {club.category}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)]">
                            Faculty Endorser: {club.facultyEndorsement || "DSW Verified"}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold">
                          {club.name}
                        </h3>
                        <p className="text-sm text-[var(--ink-muted)] mt-1 mb-3">
                          {club.description}
                        </p>
                        <div className="text-xs">
                          Proposed Spot: <strong>{club.meetingSpot}</strong>
                        </div>
                      </div>

                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleReviewClub(club._id, "approved")}
                          className="zine-btn bg-[#10B981] text-white border-[#10B981] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-4 h-4" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewClub(club._id, "rejected")}
                          className="zine-btn bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <X className="w-4 h-4" /> Reject
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}

          <div className="pt-4">
            <h2 className="font-display text-2xl font-bold mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#F43F5E]" /> Content Moderation ({activeModQueue.length})
            </h2>
            <div className="space-y-3">
              {activeModQueue.length === 0 ? (
                <div className="zine-card p-5 text-sm text-[var(--ink-muted)]">
                  No flagged events or announcements pending moderation.
                </div>
              ) : (
                activeModQueue.map((item) => (
                  <div
                    key={item._id}
                    className="zine-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#F43F5E] capitalize">
                        {item.type.replace("_", " ")} · {item.submittedBy}
                      </div>
                      <div className="font-display font-bold text-base">
                        {item.title}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {item.reason}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleModeration(item._id, "cleared")}
                        className="zine-btn bg-[#10B981] text-white border-[#10B981] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModeration(item._id, "removed")}
                        className="zine-btn bg-[#F43F5E] text-white border-[#F43F5E] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Hold
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 zine-card p-6">
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
            <Tags className="w-5 h-5 text-[#111827]" /> Category Manager
          </h2>

          <form onSubmit={handleAddCategory} className="flex gap-2 mb-5">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="New club category..."
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
            />
            <select
              value={newCatColor}
              onChange={(e) => setNewCatColor(e.target.value)}
              aria-label="Category color"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2 text-xs font-semibold"
            >
              <option value="#F4F4F5">Indigo</option>
              <option value="#F0FDFA">Violet</option>
              <option value="#FFF1F2">Pink</option>
              <option value="#ECFDF5">Emerald</option>
              <option value="#ECFDF5">Sky</option>
            </select>
            <button
              type="submit"
              aria-label="Add category"
              className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-3 py-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    style={{ backgroundColor: cat.color }}
                    className="w-4 h-4 rounded-full border border-[var(--border)]"
                  />
                  <span className="font-semibold text-sm">{cat.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    api.deleteCategory(cat.id);
                    syncAll();
                    addToast(`Removed ${cat.name}`, "default");
                  }}
                  aria-label={`Remove ${cat.name}`}
                  className="text-[var(--ink-muted)] hover:text-[#F43F5E] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
