import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Check,
  X,
  AlertTriangle,
  Plus,
  Trash2,
  Tags,
  Users,
  Search,
  UserPlus,
  UserMinus,
  Building2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import CountUp from "../components/ui/CountUp";
import { EmptyState } from "../components/ui/EmptyState";
import { ClubLogo } from "../components/ui/ClubMedia";
import { getClubCoverUrl } from "../lib/media";

export default function SuperAdminPage() {
  const {
    approvedClubs,
    pendingClubs,
    publishedEvents,
    categories,
    moderationQueue,
    addCategoryLocal,
    deleteCategoryLocal,
    resolveModerationLocal,
    refreshData,
    syncVersion,
    addToast,
  } = useApp();

  const [tab, setTab] = useState("approvals");
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [reviewingClubId, setReviewingClubId] = useState(null);

  // User & Club-Admin Assignment state
  const [userSearch, setUserSearch] = useState("");
  const [debouncedUserSearch, setDebouncedUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [usersList, setUsersList] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [selectedClubByUser, setSelectedClubByUser] = useState({});

  const [newCat, setNewCat] = useState("");
  const [newCatColor, setNewCatColor] = useState("#EFE3DC");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedUserSearch(userSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearch]);

  const loadGovernanceData = useCallback(async () => {
    setLoadingAdminData(true);
    try {
      const [usersRes, assignRes] = await Promise.all([
        api.getAdminUsers({ search: debouncedUserSearch, role: roleFilter, limit: 30 }),
        api.getAdminAssignments(),
      ]);
      setUsersList(usersRes?.users || []);
      setAssignments(assignRes || []);
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to load user directory.", "default");
    } finally {
      setLoadingAdminData(false);
    }
  }, [debouncedUserSearch, roleFilter, addToast]);

  useEffect(() => {
    if (tab === "admins") {
      loadGovernanceData();
    }
  }, [tab, loadGovernanceData, syncVersion]);

  const handleReviewClub = async (clubId, decision) => {
    setReviewingClubId(clubId);
    try {
      await api.reviewClubApplication(
        clubId,
        decision,
        rejectionReasons[clubId] || ""
      );
      await refreshData();
      addToast(
        decision === "approved"
          ? "Club approved & published to directory!"
          : "Club proposal declined.",
        decision === "approved" ? "lime" : "default"
      );
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Club review failed.", "default");
    } finally {
      setReviewingClubId(null);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    try {
      await api.updateAdminUserRole(userId, nextRole);
      addToast(`User role updated to ${nextRole.replace("_", " ")}.`, "lime");
      await loadGovernanceData();
      await refreshData();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to update role.", "default");
    }
  };

  const handleAssignClub = async (userId, currentRole) => {
    const clubId = selectedClubByUser[userId] || approvedClubs[0]?._id;
    if (!clubId) {
      addToast("Select an approved club first.", "default");
      return;
    }
    try {
      await api.assignClubAdmin(clubId, userId, currentRole === "student");
      addToast("Club administrator assigned!", "lime");
      await loadGovernanceData();
      await refreshData();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Assignment failed.", "default");
    }
  };

  const handleRemoveAssignment = async (clubId, userId) => {
    try {
      await api.removeClubAdmin(clubId, userId, false);
      addToast("Club administrator removed from club.", "default");
      await loadGovernanceData();
      await refreshData();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Removal failed.", "default");
    }
  };

  const handleModeration = async (id, status) => {
    try {
      await resolveModerationLocal(id, status);
      addToast(`Report marked ${status}`, "default");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to update report.", "default");
    }
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    addCategoryLocal(newCat.trim(), newCatColor);
    setNewCat("");
    addToast("Campus category added (UI preview)", "lime");
  };

  const activeModQueue = moderationQueue.filter(
    (m) => m.status === "needs_review"
  );

  const totalClubFollows = useMemo(
    () => approvedClubs.reduce((sum, c) => sum + (c.followersCount || 0), 0),
    [approvedClubs]
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 space-y-8">
      <div className="editorial-card p-6 sm:p-8 bg-[var(--bg-elevated)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="stamp-badge bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30">
              <ShieldCheck className="w-3.5 h-3.5" /> Super Admin · Platform Governance
            </span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-heading)]">
            Campus Oversight &amp; Approvals
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "approvals", label: `Club Approvals (${pendingClubs.length})`, icon: Building2 },
            { id: "admins", label: "Users & Club Admins", icon: Users },
            { id: "moderation", label: "Moderation & Categories", icon: Tags },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  tab === t.id
                    ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                    : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-col Platform Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="editorial-card p-5 bg-[var(--surface)]">
          <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
            Approved Clubs
          </div>
          <div className="font-display text-4xl font-extrabold text-[var(--ink-heading)]">
            <CountUp target={approvedClubs.length} />
          </div>
        </div>
        <div className="editorial-card p-5 bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30">
          <div className="text-xs font-semibold mb-1">Pending Approvals</div>
          <div className="font-display text-4xl font-extrabold">
            <CountUp target={pendingClubs.length} />
          </div>
        </div>
        <div className="editorial-card p-5 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30">
          <div className="text-xs font-semibold mb-1">Published Events</div>
          <div className="font-display text-4xl font-extrabold">
            <CountUp target={publishedEvents.length} />
          </div>
        </div>
        <div className="editorial-card p-5 bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
          <div className="text-xs font-semibold mb-1">Total Club Members</div>
          <div className="font-display text-4xl font-extrabold">
            <CountUp target={totalClubFollows} />
          </div>
        </div>
      </div>

      {/* TAB 1: PENDING CLUB APPROVALS */}
      {tab === "approvals" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[var(--ink-heading)]">
              Pending Club Approvals ({pendingClubs.length})
            </h2>
          </div>

          {pendingClubs.length === 0 ? (
            <EmptyState
              title="Approval queue cleared!"
              description="All proposed student clubs have been reviewed."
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
                    className="editorial-card p-5 bg-[var(--surface)]"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="w-full lg:w-44 h-28 rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-alt)] relative shrink-0">
                        <img
                          src={getClubCoverUrl(club.coverImage)}
                          alt={club.name}
                          className="w-full h-full object-cover"
                        />
                        <ClubLogo
                          club={club}
                          className="absolute bottom-2 left-2 w-9 h-9 rounded-lg border border-white/40 bg-[var(--surface)] text-[var(--ink-heading)] text-xs font-bold flex items-center justify-center shadow"
                        />
                      </div>
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[11px] font-semibold">
                            {club.category}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)]">
                            Submitted by: {club.createdBy?.name || "Student"}{" "}
                            {club.createdBy?.email ? `(${club.createdBy.email})` : ""}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                          {club.name}
                        </h3>
                        <p className="text-sm text-[var(--ink-muted)]">{club.description}</p>
                        {club.meetingSpot && (
                          <div className="text-xs text-[var(--ink)]">
                            Proposed Spot: <strong>{club.meetingSpot}</strong>
                          </div>
                        )}
                        <input
                          type="text"
                          value={rejectionReasons[club._id] || ""}
                          onChange={(e) =>
                            setRejectionReasons((prev) => ({
                              ...prev,
                              [club._id]: e.target.value,
                            }))
                          }
                          placeholder="Optional rejection reason (if declining)..."
                          className="w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--ink)]"
                        />
                      </div>

                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={reviewingClubId === club._id}
                          onClick={() => handleReviewClub(club._id, "approved")}
                          className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          <Check className="w-4 h-4" /> Approve
                        </button>
                        <button
                          type="button"
                          disabled={reviewingClubId === club._id}
                          onClick={() => handleReviewClub(club._id, "rejected")}
                          className="editorial-btn bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30 px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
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
        </div>
      )}

      {/* TAB 2: USERS, PROMOTION & CLUB ADMIN ASSIGNMENTS */}
      {tab === "admins" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 editorial-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                  User Directory &amp; Role Promotion
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Promote students to Club Admin and assign them to approved clubs.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Name, email, reg no..."
                    className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] pl-8 pr-3 py-1.5 text-xs text-[var(--ink)]"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
                >
                  <option value="">All Roles</option>
                  <option value="student">Students</option>
                  <option value="club_admin">Club Admins</option>
                  <option value="super_admin">Super Admins</option>
                </select>
              </div>
            </div>

            {loadingAdminData ? (
              <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
                Loading users...
              </div>
            ) : usersList.length === 0 ? (
              <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
                No users match your search.
              </div>
            ) : (
              <div className="space-y-3">
                {usersList.map((u) => {
                  const role = u.role || "student";
                  return (
                  <div
                    key={u._id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 p-4 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-sm text-[var(--ink-heading)]">
                          {u.name}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {u.email}
                          {u.registrationNumber ? ` · Reg. ${u.registrationNumber}` : ""}
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[var(--ink)]">
                        {role.replace("_", " ")}
                      </span>
                    </div>

                    {role !== "super_admin" && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                        <div className="flex items-center gap-2">
                          <select
                            disabled={approvedClubs.length === 0}
                            value={selectedClubByUser[u._id] || approvedClubs[0]?._id || ""}
                            onChange={(e) =>
                              setSelectedClubByUser((prev) => ({
                                ...prev,
                                [u._id]: e.target.value,
                              }))
                            }
                            className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] disabled:opacity-50"
                          >
                            {approvedClubs.length === 0 ? (
                              <option value="">No approved clubs yet</option>
                            ) : (
                              approvedClubs.map((c) => (
                                <option key={c._id} value={c._id}>
                                  {c.name}
                                </option>
                              ))
                            )}
                          </select>
                          <button
                            type="button"
                            disabled={approvedClubs.length === 0}
                            onClick={() => handleAssignClub(u._id, role)}
                            className="editorial-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            {role === "student" ? "Promote & Assign" : "Assign Club"}
                          </button>
                        </div>

                        {role === "student" ? (
                          <button
                            type="button"
                            onClick={() => handleRoleChange(u._id, "club_admin")}
                            className="editorial-btn bg-[var(--surface)] text-[var(--ink)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Promote to Club Admin
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRoleChange(u._id, "student")}
                            className="editorial-btn bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Demote to Student
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 editorial-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] border-b border-[var(--border)] pb-3">
              Active Club Admin Assignments ({assignments.length})
            </h2>
            {assignments.length === 0 ? (
              <div className="text-sm text-[var(--ink-muted)] py-4">
                No active club administrator assignments yet.
              </div>
            ) : (
              <div className="space-y-3">
                {assignments.map((a) => (
                  <div
                    key={a._id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--accent-highlight)] truncate">
                        {a.clubId?.name || "Club"}
                      </div>
                      <div className="font-display font-bold text-sm text-[var(--ink)] truncate">
                        {a.userId?.name || "Admin"}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)] truncate">
                        {a.userId?.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveAssignment(a.clubId?._id, a.userId?._id)
                      }
                      className="editorial-btn bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30 px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <UserMinus className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MODERATION & CATEGORIES */}
      {tab === "moderation" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[var(--rose)]" /> Content Moderation ({activeModQueue.length})
            </h2>
            {activeModQueue.length === 0 ? (
              <div className="editorial-card p-5 text-sm text-[var(--ink-muted)]">
                No flagged events or announcements pending moderation.
              </div>
            ) : (
              activeModQueue.map((item) => (
                <div
                  key={item._id}
                  className="editorial-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--rose)] capitalize">
                      {item.targetType || item.type || "report"} ·{" "}
                      {item.reporterId?.name || item.submittedBy || "Student"}
                    </div>
                    <div className="font-display font-bold text-base text-[var(--ink-heading)]">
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
                      className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModeration(item._id, "removed")}
                      className="editorial-btn bg-[var(--rose)] text-white border-[var(--rose)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Hold
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-5 editorial-card p-6">
            <h2 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-4 flex items-center gap-2">
              <Tags className="w-5 h-5 text-[var(--accent-highlight)]" /> Category Manager
            </h2>

            <form onSubmit={handleAddCategory} className="flex gap-2 mb-5">
              <input
                type="text"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                placeholder="New club category..."
                className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
              <select
                value={newCatColor}
                onChange={(e) => setNewCatColor(e.target.value)}
                aria-label="Category color"
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2 text-xs font-semibold text-[var(--ink)]"
              >
                <option value="#EFE3DC">Blush</option>
                <option value="#DDD6FE">Lavender</option>
                <option value="#FFE4E6">Rose</option>
                <option value="#DCFCE7">Sage</option>
                <option value="#FEF3C7">Peach</option>
              </select>
              <button
                type="submit"
                aria-label="Add category"
                className="editorial-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-3 py-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      style={{ backgroundColor: cat.color }}
                      className="w-4 h-4 rounded-full border border-[var(--border)]"
                    />
                    <span className="font-semibold text-sm text-[var(--ink)]">{cat.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCategoryLocal(cat.id);
                      addToast(`Removed ${cat.name}`, "default");
                    }}
                    aria-label={`Remove ${cat.name}`}
                    className="text-[var(--ink-muted)] hover:text-[var(--rose)] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
