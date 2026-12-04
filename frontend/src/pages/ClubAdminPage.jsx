import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Save,
  Plus,
  Trash2,
  Download,
  Megaphone,
  BarChart3,
  Edit3,
  Users,
  Calendar,
  Eye,
  MessageCircle,
  Instagram,
  Check,
  X,
  UserCheck,
  CheckCircle2,
  Building2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import CountUp from "../components/ui/CountUp";
import { EmptyState } from "../components/ui/EmptyState";
import { ClubLogo, ImageUploadField } from "../components/ui/ClubMedia";
import { getClubCoverUrl, resolveMediaUrl } from "../lib/media";
import {
  extractId,
  formatEventDate,
  toLocalDatetimeInputValue,
} from "../lib/dateUtils";

const SGT_VENUES = [
  "Design Studio 304, Block D",
  "Auditorium, Main Academic Block",
  "Seminar Hall 1, Block A",
  "Seminar Hall 2, Engineering Block",
  "Central Lawn Amphitheatre",
  "Block B — Innovation Lab 204",
  "Incubation Hub, Block C",
  "SGT Main Turf Ground",
];

const DEFAULT_POSTER =
  "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=80";

const VALID_CLUB_ADMIN_TABS = new Set([
  "requests",
  "members",
  "proposals",
  "profile",
  "events",
  "announcements",
  "analytics",
]);

export default function ClubAdminPage() {
  const {
    user,
    myClubs,
    approvedClubs,
    managedEvents,
    announcements,
    reviewMembershipRequest,
    createAnnouncementLocal,
    deleteAnnouncement,
    refreshData,
    syncVersion,
    addToast,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();

  const availableClubs = useMemo(() => {
    if (user.role === "super_admin") return approvedClubs;
    const byId = new Map();
    if (Array.isArray(user.managedClubs)) {
      for (const c of user.managedClubs) {
        if (c?._id && (!c.status || c.status === "approved")) {
          byId.set(c._id, c);
        }
      }
    }
    if (Array.isArray(myClubs)) {
      for (const c of myClubs) {
        if (c?._id && c.status === "approved" && !byId.has(c._id)) {
          byId.set(c._id, c);
        }
      }
    }
    return Array.from(byId.values());
  }, [user.role, user.managedClubs, myClubs, approvedClubs]);

  const myProposals = useMemo(() => {
    if (!user?._id) return [];
    return myClubs.filter((c) => extractId(c.createdBy) === user._id);
  }, [myClubs, user?._id]);

  const [selectedClubId, setSelectedClubId] = useState("");
  const hasManuallySelectedClubRef = useRef(false);

  const handleSelectClub = useCallback((clubId) => {
    hasManuallySelectedClubRef.current = true;
    setSelectedClubId(clubId);
  }, []);

  useEffect(() => {
    if (availableClubs.length === 0) {
      setSelectedClubId("");
      return;
    }
    if (!availableClubs.some((c) => c._id === selectedClubId)) {
      setSelectedClubId(availableClubs[0]._id);
    }
  }, [availableClubs, selectedClubId]);

  const managedClub = useMemo(() => {
    const basic = availableClubs.find((c) => c._id === selectedClubId) || availableClubs[0] || null;
    if (!basic) return null;
    return approvedClubs.find((c) => c._id === basic._id) || basic;
  }, [availableClubs, selectedClubId, approvedClubs]);

  const paramTab = searchParams.get("tab");
  const [tab, setTabState] = useState(() =>
    VALID_CLUB_ADMIN_TABS.has(paramTab) ? paramTab : "requests"
  );

  useEffect(() => {
    if (VALID_CLUB_ADMIN_TABS.has(paramTab)) {
      setTabState((prev) => (prev === paramTab ? prev : paramTab));
    }
  }, [paramTab]);

  const setTab = useCallback(
    (nextTab) => {
      setTabState(nextTab);
      if (nextTab === "requests") {
        setSearchParams({}, { replace: true });
      } else {
        setSearchParams({ tab: nextTab }, { replace: true });
      }
    },
    [setSearchParams]
  );
  const [requestScope, setRequestScope] = useState("club");
  const [requestStatusFilter, setRequestStatusFilter] = useState("pending");
  const [pendingRequests, setPendingRequests] = useState([]);
  const [allPendingRequests, setAllPendingRequests] = useState([]);
  const [activeMembers, setActiveMembers] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const pendingCountByClub = useMemo(() => {
    const counts = new Map();
    for (const r of allPendingRequests) {
      const cid = extractId(r.clubId);
      if (cid) counts.set(cid, (counts.get(cid) || 0) + 1);
    }
    return counts;
  }, [allPendingRequests]);

  const loadClubRequestsAndMembers = useCallback(async () => {
    if (!managedClub?._id) {
      setPendingRequests([]);
      setAllPendingRequests([]);
      setActiveMembers([]);
      return;
    }
    setLoadingRequests(true);
    try {
      const [allPending, clubPending, members, scopedHistory] = await Promise.all([
        api.getPendingMembershipRequests(""),
        requestScope === "club" && requestStatusFilter === "pending"
          ? api.getPendingMembershipRequests(managedClub._id)
          : Promise.resolve(null),
        api.getClubMembers(managedClub._id, { status: "active" }),
        requestScope === "club" && requestStatusFilter !== "pending"
          ? api.getClubMembers(managedClub._id, { status: requestStatusFilter })
          : Promise.resolve(null),
      ]);
      setAllPendingRequests(allPending);
      setActiveMembers(members);

      if (
        !hasManuallySelectedClubRef.current &&
        allPending.length > 0 &&
        !allPending.some((r) => extractId(r.clubId) === managedClub._id)
      ) {
        const firstClubWithPending = extractId(allPending[0].clubId);
        if (
          firstClubWithPending &&
          availableClubs.some((c) => c._id === firstClubWithPending)
        ) {
          setSelectedClubId(firstClubWithPending);
          return;
        }
      }

      if (requestScope === "all") {
        setPendingRequests(allPending);
      } else if (requestStatusFilter === "pending") {
        setPendingRequests(clubPending || []);
      } else {
        setPendingRequests(scopedHistory || []);
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to load club requests.", "default");
    } finally {
      setLoadingRequests(false);
    }
  }, [managedClub?._id, availableClubs, requestScope, requestStatusFilter, addToast]);

  useEffect(() => {
    loadClubRequestsAndMembers();
  }, [loadClubRequestsAndMembers, syncVersion]);

  const [profile, setProfile] = useState({
    name: "",
    tagline: "",
    logo: "",
    coverImage: "",
    description: "",
    meetingSpot: "",
    meetingTime: "",
    whatsappLink: "",
    instagram: "",
    website: "",
    isRecruiting: true,
  });

  useEffect(() => {
    if (!managedClub) return;
    setProfile({
      name: managedClub.name || "",
      tagline: managedClub.tagline || "",
      logo: managedClub.logo || "",
      coverImage: managedClub.coverImage || "",
      description: managedClub.description || "",
      meetingSpot: managedClub.meetingSpot || "",
      meetingTime: managedClub.meetingTime || "",
      whatsappLink: managedClub.whatsappLink || "",
      instagram: managedClub.socialLinks?.instagram || "",
      website: managedClub.socialLinks?.website || "",
      isRecruiting: managedClub.isRecruiting ?? true,
    });
  }, [managedClub]);

  const [editingEventId, setEditingEventId] = useState(null);
  const [savingEvent, setSavingEvent] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: "",
    category: "Workshop",
    venue: SGT_VENUES[0],
    startDate: toLocalDatetimeInputValue(new Date(Date.now() + 3 * 86400000).toISOString()),
    endDate: toLocalDatetimeInputValue(new Date(Date.now() + 3 * 86400000 + 7200000).toISOString()),
    registrationDeadline: toLocalDatetimeInputValue(
      new Date(Date.now() + 2 * 86400000).toISOString()
    ),
    capacity: 60,
    price: 0,
    eligibility: "Open to all university students",
    poster: DEFAULT_POSTER,
    description: "",
  });

  const [annForm, setAnnForm] = useState({
    title: "",
    body: "",
    tag: "Update",
  });

  const clubEvents = useMemo(() => {
    if (!managedClub?._id) return [];
    return managedEvents.filter((e) => extractId(e.clubId) === managedClub._id);
  }, [managedEvents, managedClub?._id]);

  const clubAnnouncements = useMemo(
    () => announcements.filter((a) => extractId(a.clubId) === managedClub?._id),
    [announcements, managedClub?._id]
  );

  const [selectedEventForReg, setSelectedEventForReg] = useState("");

  useEffect(() => {
    if (clubEvents.length === 0) {
      setSelectedEventForReg("");
      return;
    }
    if (!clubEvents.some((e) => e._id === selectedEventForReg)) {
      setSelectedEventForReg(clubEvents[0]._id);
    }
  }, [clubEvents, selectedEventForReg]);

  const [registrants, setRegistrants] = useState([]);
  const [loadingRegistrants, setLoadingRegistrants] = useState(false);

  const loadRegistrants = useCallback(async () => {
    if (!selectedEventForReg) {
      setRegistrants([]);
      return;
    }
    setLoadingRegistrants(true);
    try {
      const list = await api.getEventRegistrants(selectedEventForReg);
      setRegistrants(list);
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to load registrants.", "default");
    } finally {
      setLoadingRegistrants(false);
    }
  }, [selectedEventForReg, addToast]);

  useEffect(() => {
    if (tab === "analytics" && selectedEventForReg) {
      loadRegistrants();
    }
  }, [tab, selectedEventForReg, loadRegistrants, syncVersion]);

  const handleReviewMembership = async (membershipId, decision) => {
    try {
      await reviewMembershipRequest(membershipId, decision);
      await loadClubRequestsAndMembers();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Action failed.", "default");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!managedClub?._id) return;
    try {
      await api.updateClub(managedClub._id, {
        name: profile.name,
        tagline: profile.tagline,
        logo: profile.logo,
        coverImage: profile.coverImage,
        description: profile.description,
        meetingSpot: profile.meetingSpot,
        meetingTime: profile.meetingTime,
        whatsappLink: profile.whatsappLink,
        socialLinks: {
          ...managedClub.socialLinks,
          instagram: profile.instagram,
          website: profile.website,
        },
        isRecruiting: profile.isRecruiting,
      });
      await refreshData();
      addToast("Club profile updated live!", "lime");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to update club.", "default");
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventForm({
      title: "",
      category: "Workshop",
      venue: SGT_VENUES[0],
      startDate: toLocalDatetimeInputValue(new Date(Date.now() + 3 * 86400000).toISOString()),
      endDate: toLocalDatetimeInputValue(new Date(Date.now() + 3 * 86400000 + 7200000).toISOString()),
      registrationDeadline: toLocalDatetimeInputValue(
        new Date(Date.now() + 2 * 86400000).toISOString()
      ),
      capacity: 60,
      price: 0,
      eligibility: "Open to all university students",
      poster: DEFAULT_POSTER,
      description: "",
    });
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!managedClub?._id) {
      addToast("Please select a club first.", "default");
      return;
    }
    if (!eventForm.title.trim()) {
      addToast("Event title is required.", "default");
      return;
    }
    if (!eventForm.venue.trim()) {
      addToast("Event venue is required.", "default");
      return;
    }
    if (!eventForm.description.trim()) {
      addToast("Event description is required.", "default");
      return;
    }

    const startObj = new Date(eventForm.startDate);
    const endObj = new Date(eventForm.endDate || eventForm.startDate);
    if (Number.isNaN(startObj.getTime()) || Number.isNaN(endObj.getTime())) {
      addToast("Please enter valid start and end dates.", "default");
      return;
    }
    if (endObj < startObj) {
      addToast("End date & time cannot be earlier than start date & time.", "default");
      return;
    }

    let deadlineIso;
    if (eventForm.registrationDeadline) {
      const deadlineObj = new Date(eventForm.registrationDeadline);
      if (Number.isNaN(deadlineObj.getTime())) {
        addToast("Please enter a valid registration deadline.", "default");
        return;
      }
      if (deadlineObj > endObj) {
        addToast("Registration deadline cannot be after the event end date.", "default");
        return;
      }
      deadlineIso = deadlineObj.toISOString();
    }

    const parsedCapacity =
      eventForm.capacity === "" || eventForm.capacity === null || eventForm.capacity === undefined
        ? undefined
        : Number(eventForm.capacity);
    if (parsedCapacity !== undefined && (!Number.isFinite(parsedCapacity) || parsedCapacity < 1)) {
      addToast("Capacity must be at least 1.", "default");
      return;
    }

    const parsedPrice =
      eventForm.price === "" || eventForm.price === null || eventForm.price === undefined
        ? 0
        : Number(eventForm.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      addToast("Fee must be 0 or greater.", "default");
      return;
    }

    const payload = {
      title: eventForm.title.trim(),
      category: eventForm.category,
      venue: eventForm.venue.trim(),
      startDate: startObj.toISOString(),
      endDate: endObj.toISOString(),
      registrationDeadline: deadlineIso,
      capacity: parsedCapacity,
      price: parsedPrice,
      eligibility: eventForm.eligibility.trim() || "Open to all university students",
      poster: eventForm.poster.trim() || DEFAULT_POSTER,
      description: eventForm.description.trim(),
      status: "published",
    };

    setSavingEvent(true);
    try {
      if (editingEventId) {
        await api.updateEvent(editingEventId, payload);
        addToast("Event updated!", "lime");
      } else {
        await api.createEvent({
          ...payload,
          clubId: managedClub._id,
        });
        addToast("New campus event published!", "accent");
      }
      resetEventForm();
      await refreshData();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to save event.", "default");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await api.deleteEvent(eventId);
      addToast("Event deleted", "default");
      await refreshData();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to delete event.", "default");
    }
  };

  const handleCheckIn = async (registrationId) => {
    if (!selectedEventForReg) return;
    try {
      await api.checkInRegistrant(selectedEventForReg, registrationId);
      addToast("Student checked in!", "lime");
      await loadRegistrants();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Check-in failed.", "default");
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!annForm.title.trim() || !managedClub?._id) return;
    try {
      await createAnnouncementLocal({
        clubId: managedClub._id,
        ...annForm,
      });
      setAnnForm({ title: "", body: "", tag: "Update" });
      addToast("Announcement posted and sent to club members!", "lime");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to post announcement.", "default");
    }
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    try {
      await deleteAnnouncement(announcementId);
      addToast("Bulletin deleted", "default");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to delete bulletin.", "default");
    }
  };

  const exportCsv = () => {
    const headers = ["Name", "Email", "RegNo", "Department", "Year", "Status"];
    const rows = registrants.map((r) => [
      r.userId?.name || "Student",
      r.userId?.email || "",
      r.userId?.registrationNumber || "N/A",
      r.userId?.department || "",
      r.userId?.year || "",
      r.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${managedClub?.slug || "club"}-registrants.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast("Exported registrants CSV", "lime");
  };

  if (!managedClub) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <EmptyState
          title="No clubs assigned to your account"
          description="Ask a Super Admin to assign you to an approved club before managing club profiles, membership requests, or events."
          actionLabel="Browse or Propose a Club"
          onAction={() => window.location.assign("/clubs")}
        />
        {myProposals.length > 0 && (
          <div className="editorial-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <h2 className="font-display text-lg font-bold text-[var(--ink-heading)]">
                Your Club Proposals ({myProposals.length})
              </h2>
              <Link
                to="/clubs"
                className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline"
              >
                Open Directory →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myProposals.map((club) => (
                <div
                  key={club._id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 p-4 flex items-start gap-3"
                >
                  <ClubLogo
                    club={club}
                    className="w-11 h-11 rounded-xl shrink-0 border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-heading)] text-xs font-bold flex items-center justify-center"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-[var(--ink-heading)] truncate">
                        {club.name}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${
                          club.status === "approved"
                            ? "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30"
                            : club.status === "rejected"
                            ? "bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30"
                            : "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                        }`}
                      >
                        {club.status === "rejected" ? "Declined" : club.status}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                      {club.category} · Submitted {formatEventDate(club.createdAt)}
                    </div>
                    {club.status === "rejected" && club.rejectionReason && (
                      <p className="text-xs text-[var(--rose-ink)] mt-1.5">
                        Reason: {club.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const totalRegs = clubEvents.reduce((acc, e) => acc + (e.registrationsCount || 0), 0);
  const selectedClubPendingCount =
    requestScope === "club" && requestStatusFilter === "pending"
      ? pendingRequests.length
      : pendingCountByClub.get(managedClub._id) || 0;
  const clubSelectOptions = availableClubs.map((c) => {
    const count = pendingCountByClub.get(c._id) || 0;
    return (
      <option key={c._id} value={c._id}>
        {c.name}
        {count > 0 ? ` (${count} pending)` : ""}
      </option>
    );
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24">
      <div className="editorial-card p-6 sm:p-7 bg-[var(--bg-elevated)] mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
              Club Admin Studio
            </span>
            {availableClubs.length > 1 ? (
              <select
                value={managedClub._id}
                onChange={(e) => handleSelectClub(e.target.value)}
                aria-label="Select managed club"
                className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--ink-heading)]"
              >
                {clubSelectOptions}
              </select>
            ) : (
              <span className="text-xs font-semibold text-[var(--accent-highlight)]">
                {managedClub.name}
              </span>
            )}
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-heading)]">
            Manage club, publish events &amp; export rosters.
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "requests", label: `Join Requests (${allPendingRequests.length})`, icon: UserCheck },
            { id: "members", label: `Members (${activeMembers.length})`, icon: Users },
            { id: "proposals", label: `Club Proposals (${myProposals.length})`, icon: Building2 },
            { id: "profile", label: "Profile + Preview", icon: Eye },
            { id: "events", label: "Events", icon: Calendar },
            { id: "announcements", label: "Bulletins", icon: Megaphone },
            { id: "analytics", label: "Analytics & CSV", icon: BarChart3 },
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

      {/* TAB 0: MEMBERSHIP APPROVAL REQUESTS */}
      {tab === "requests" && (
        <div className="editorial-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 mb-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                {requestScope === "all"
                  ? "Pending Join Requests — All Assigned Clubs"
                  : `Membership Requests — ${managedClub.name}`}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Review student join applications, registration numbers, and requested roles.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {availableClubs.length > 1 && requestScope === "club" && (
                <select
                  value={managedClub._id}
                  onChange={(e) => handleSelectClub(e.target.value)}
                  aria-label="Filter requests by club"
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--ink-heading)]"
                >
                  {clubSelectOptions}
                </select>
              )}

              {availableClubs.length > 1 && (
                <div className="flex rounded-full overflow-hidden border border-[var(--border)] bg-[var(--surface-soft)]">
                  <button
                    type="button"
                    onClick={() => setRequestScope("club")}
                    className={`px-3 py-1 text-xs font-semibold cursor-pointer ${
                      requestScope === "club"
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    This Club ({selectedClubPendingCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestScope("all")}
                    className={`px-3 py-1 text-xs font-semibold cursor-pointer ${
                      requestScope === "all"
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    All Clubs ({allPendingRequests.length})
                  </button>
                </div>
              )}

              {requestScope === "club" && (
                <div className="flex rounded-full overflow-hidden border border-[var(--border)] bg-[var(--surface-soft)]">
                  {[
                    { id: "pending", label: "Pending" },
                    { id: "active", label: "Approved" },
                    { id: "rejected", label: "Declined" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setRequestStatusFilter(f.id)}
                      className={`px-3 py-1 text-xs font-semibold cursor-pointer ${
                        requestStatusFilter === f.id
                          ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                          : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              <span className="stamp-badge bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30">
                {pendingRequests.length} shown
              </span>
            </div>
          </div>

          {loadingRequests ? (
            <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
              Loading membership requests...
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
              No {requestScope === "all" ? "pending" : requestStatusFilter === "active" ? "approved" : requestStatusFilter === "rejected" ? "declined" : "pending"} membership requests right now.
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((req) => (
                <div
                  key={req._id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-base text-[var(--ink-heading)]">
                        {req.applicantName || req.userId?.name}
                      </span>
                      {requestScope === "all" && extractId(req.clubId) ? (
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectClub(extractId(req.clubId));
                            setRequestScope("club");
                            setRequestStatusFilter("pending");
                          }}
                          title="View requests for this club"
                          className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[11px] font-semibold hover:underline cursor-pointer"
                        >
                          {req.clubId?.name || managedClub.name}
                        </button>
                      ) : (
                        <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[11px] font-semibold">
                          {req.clubId?.name || managedClub.name}
                        </span>
                      )}
                      <span className="rounded-full bg-[var(--surface)] border border-[var(--border-strong)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink)]">
                        Reg. No: {req.registrationNumber || req.userId?.registrationNumber || "N/A"}
                      </span>
                      <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[var(--ink)]">
                        Role: {req.role || req.requestedRole || "member"}
                      </span>
                      {req.preferredWing && (
                        <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                          Wing: {req.preferredWing}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-[var(--ink-muted)] flex flex-wrap gap-x-3 gap-y-1">
                      <span>{req.applicantEmail || req.userId?.email}</span>
                      {req.department && <span>· {req.department}</span>}
                      {req.year && <span>· {req.year}</span>}
                      {req.phone && <span>· WhatsApp: {req.phone}</span>}
                    </div>

                    {req.motivation && (
                      <p className="text-sm text-[var(--ink)] leading-relaxed pt-1">
                        &ldquo;{req.motivation}&rdquo;
                      </p>
                    )}

                    {req.portfolioUrl && (
                      <a
                        href={req.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs font-semibold text-[var(--accent-highlight)] hover:underline pt-0.5"
                      >
                        View portfolio / sample work →
                      </a>
                    )}
                  </div>

                  {req.status === "pending" ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReviewMembership(req._id, "active")}
                        className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewMembership(req._id, "rejected")}
                        className="editorial-btn bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30 px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-4 h-4" /> Decline
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize shrink-0 ${
                        req.status === "active"
                          ? "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30"
                          : "bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30"
                      }`}
                    >
                      {req.status === "active" ? "Approved" : "Declined"}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: CLUB CREATION PROPOSALS & STATUS */}
      {tab === "proposals" && (
        <div className="editorial-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                Submitted Club Proposals ({myProposals.length})
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Track clubs you proposed — including pending Super Admin review, approvals, and rejection reasons.
              </p>
            </div>
            <Link
              to="/clubs"
              className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Propose New Club
            </Link>
          </div>

          {myProposals.length === 0 ? (
            <EmptyState
              title="No club proposals submitted yet"
              description="Submit a new club proposal from the Campus Club Directory and track its approval status here."
              actionLabel="Go to Club Directory"
              onAction={() => window.location.assign("/clubs")}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myProposals.map((club) => {
                const badge =
                  club.status === "approved"
                    ? {
                        label: "Approved & Live",
                        cls: "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30",
                        Icon: CheckCircle2,
                      }
                    : club.status === "rejected"
                    ? {
                        label: "Declined",
                        cls: "bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30",
                        Icon: AlertCircle,
                      }
                    : {
                        label: "Pending Super Admin",
                        cls: "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30",
                        Icon: Clock,
                      };
                const BadgeIcon = badge.Icon;
                return (
                  <div
                    key={club._id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/70 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative h-28 border-b border-[var(--border)] bg-[var(--surface-alt)]">
                      <img
                        src={getClubCoverUrl(club.coverImage)}
                        alt={club.name}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2.5 right-2.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1 backdrop-blur-xs ${badge.cls}`}
                      >
                        <BadgeIcon className="w-3 h-3" /> {badge.label}
                      </span>
                    </div>
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <ClubLogo
                            club={club}
                            className="w-10 h-10 rounded-xl shrink-0 border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-heading)] text-xs font-bold flex items-center justify-center"
                          />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-base text-[var(--ink-heading)] truncate">
                              {club.name}
                            </div>
                            <div className="text-xs text-[var(--ink-muted)]">
                              {club.category} · Submitted {formatEventDate(club.createdAt)}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] line-clamp-2">
                          {club.tagline || club.description}
                        </p>
                        {club.status === "rejected" && club.rejectionReason && (
                          <div className="mt-2 rounded-xl border border-[var(--rose)]/30 bg-[var(--rose-soft)] text-[var(--rose-ink)] px-3 py-2 text-xs">
                            Rejection reason: {club.rejectionReason}
                          </div>
                        )}
                      </div>
                      {club.status === "approved" && club.slug && (
                        <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
                          <Link
                            to={`/clubs/${club.slug}`}
                            className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline"
                          >
                            View Public Club Page →
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: ACTIVE MEMBERS ROSTER */}
      {tab === "members" && (
        <div className="editorial-card p-6">
          <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] mb-4">
            Active Club Members ({activeMembers.length})
          </h2>
          {activeMembers.length === 0 ? (
            <div className="text-sm text-[var(--ink-muted)] py-6 text-center">
              No active members approved yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs font-semibold text-[var(--ink-muted)]">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Reg. No</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Department</th>
                    <th className="py-2">Club Role</th>
                  </tr>
                </thead>
                <tbody>
                  {activeMembers.map((m) => (
                    <tr key={m._id} className="border-b border-[var(--border)]">
                      <td className="py-2.5 pr-4 font-semibold text-[var(--ink)]">
                        {m.userId?.name || m.applicantName}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-[var(--ink)]">
                        {m.userId?.registrationNumber || m.registrationNumber || "N/A"}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-[var(--ink-muted)]">
                        {m.userId?.email || m.applicantEmail}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-[var(--ink-muted)]">
                        {m.department || m.userId?.department || "—"}
                      </td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                          {m.role || "member"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: PROFILE EDITOR + LIVE PREVIEW */}
      {tab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 editorial-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                Club Identity Editor
              </h2>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                <input
                  type="checkbox"
                  checked={profile.isRecruiting}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, isRecruiting: e.target.checked }))
                  }
                  className="w-4 h-4"
                />
                Recruiting Open
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Club Name
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

            <ImageUploadField
              label="Club Logo (Image or Short Badge)"
              value={profile.logo}
              onChange={(logo) => setProfile((p) => ({ ...p, logo }))}
              placeholder="Upload logo photo, paste URL, or enter initials (e.g. CC)"
              previewAspect="square"
              helperText="Upload a square logo or type short initials."
              onError={(msg) => addToast(msg, "default")}
            />

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Tagline
              </label>
              <input
                type="text"
                value={profile.tagline}
                onChange={(e) => setProfile((p) => ({ ...p, tagline: e.target.value }))}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Meeting Spot
                </label>
                <input
                  type="text"
                  value={profile.meetingSpot}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, meetingSpot: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Meeting Time
                </label>
                <input
                  type="text"
                  value={profile.meetingTime}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, meetingTime: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            <ImageUploadField
              label="Cover Banner Picture"
              value={profile.coverImage}
              onChange={(coverImage) => setProfile((p) => ({ ...p, coverImage }))}
              placeholder="https://... or upload from device"
              previewAspect="banner"
              helperText="Shown on club cards and the club hero header."
              onError={(msg) => addToast(msg, "default")}
            />

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                About Description
              </label>
              <textarea
                rows={3}
                value={profile.description}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  WhatsApp Group Link
                </label>
                <input
                  type="url"
                  value={profile.whatsappLink}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, whatsappLink: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Instagram Link
                </label>
                <input
                  type="url"
                  value={profile.instagram}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, instagram: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Website
                </label>
                <input
                  type="url"
                  value={profile.website}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, website: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-5 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Club Profile
            </button>
          </form>

          <div className="lg:col-span-5">
            <div className="text-xs font-semibold text-[var(--ink-muted)] mb-2">
              Live Student View Preview
            </div>
            <div className="editorial-card overflow-hidden">
              <div className="relative h-44 border-b border-[var(--border)] bg-[var(--surface-alt)]">
                <img
                  src={getClubCoverUrl(profile.coverImage)}
                  alt="Club banner preview"
                  className="w-full h-full object-cover"
                />
                {profile.isRecruiting && (
                  <span className="absolute top-3 right-3 rounded-full bg-[var(--emerald)] text-white px-3 py-0.5 text-[11px] font-semibold">
                    Recruiting Now
                  </span>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <ClubLogo
                    logo={profile.logo}
                    name={profile.name}
                    className="w-12 h-12 rounded-xl bg-[var(--surface-soft)] text-[var(--ink-heading)] border border-[var(--border)] font-display font-extrabold text-lg flex items-center justify-center shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-xl font-bold leading-tight text-[var(--ink-heading)]">
                      {profile.name}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">{profile.tagline}</p>
                  </div>
                </div>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-4">
                  {profile.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.whatsappLink && (
                    <span className="rounded-full border border-[var(--emerald)]/30 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" /> WhatsApp Ready
                    </span>
                  )}
                  {profile.instagram && (
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1 text-[var(--ink)]">
                      <Instagram className="w-3 h-3 text-[var(--rose)]" /> Instagram Linked
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EVENT MANAGER */}
      {tab === "events" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleSaveEvent} className="lg:col-span-5 editorial-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] border-b border-[var(--border)] pb-3">
              {editingEventId ? "Edit Campus Event" : "Create New Event"}
            </h2>

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Event Title
              </label>
              <input
                type="text"
                required
                value={eventForm.title}
                onChange={(e) => setEventForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Typography Zine Jam"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Category
                </label>
                <select
                  value={eventForm.category}
                  onChange={(e) => setEventForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                >
                  {[
                    "Workshop",
                    "Hackathon",
                    "Competition",
                    "Seminar",
                    "Fest",
                    "Networking",
                    "Audition",
                    "Sports",
                    "Other",
                  ].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Venue
                </label>
                <input
                  type="text"
                  required
                  list="sgt-venues"
                  value={eventForm.venue}
                  onChange={(e) => setEventForm((f) => ({ ...f, venue: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
                <datalist id="sgt-venues">
                  {SGT_VENUES.map((v) => (
                    <option key={v} value={v} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Start Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={eventForm.startDate}
                  onChange={(e) => setEventForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-2 text-xs text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  End Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={eventForm.endDate}
                  onChange={(e) => setEventForm((f) => ({ ...f, endDate: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-2 text-xs text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  value={eventForm.capacity}
                  onChange={(e) => setEventForm((f) => ({ ...f, capacity: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={eventForm.price}
                  onChange={(e) => setEventForm((f) => ({ ...f, price: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Reg. Deadline
                </label>
                <input
                  type="datetime-local"
                  value={eventForm.registrationDeadline}
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, registrationDeadline: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-2 text-xs text-[var(--ink)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Eligibility
              </label>
              <input
                type="text"
                value={eventForm.eligibility}
                onChange={(e) => setEventForm((f) => ({ ...f, eligibility: e.target.value }))}
                placeholder="e.g. Open to all university students"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

            <ImageUploadField
              label="Event Poster Image"
              value={eventForm.poster}
              onChange={(poster) => setEventForm((f) => ({ ...f, poster }))}
              placeholder="https://... or upload from device"
              previewAspect="banner"
              onError={(msg) => addToast(msg, "default")}
            />

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={eventForm.description}
                onChange={(e) => setEventForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Tell students what to bring and what they'll build..."
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingEvent}
                className="editorial-btn flex-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                {savingEvent
                  ? editingEventId
                    ? "Updating..."
                    : "Publishing..."
                  : editingEventId
                  ? "Update Event"
                  : "Publish Event"}
              </button>
              {editingEventId && (
                <button
                  type="button"
                  onClick={resetEventForm}
                  className="editorial-btn bg-[var(--surface)] px-3 py-2 text-xs cursor-pointer text-[var(--ink)]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] mb-2">
              Your Club Events ({clubEvents.length})
            </h2>
            {clubEvents.length === 0 ? (
              <div className="editorial-card p-6 text-sm text-[var(--ink-muted)]">
                No events created for {managedClub.name} yet.
              </div>
            ) : (
              clubEvents.map((evt) => (
                <div
                  key={evt._id}
                  className="editorial-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    {evt.poster && (
                      <img
                        src={resolveMediaUrl(evt.poster)}
                        alt={evt.title}
                        className="w-14 h-16 rounded-xl object-cover border border-[var(--border)] shrink-0"
                      />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-[var(--accent-highlight)]">
                        {evt.category} · {formatEventDate(evt.startDate)}
                      </div>
                      <div className="font-display font-bold text-base text-[var(--ink-heading)]">
                        {evt.title}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {evt.venue} · {evt.registrationsCount || 0}/{evt.capacity || "∞"} registered
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEventId(evt._id);
                        setEventForm({
                          title: evt.title || "",
                          category: evt.category || "Workshop",
                          venue: evt.venue || SGT_VENUES[0],
                          startDate: toLocalDatetimeInputValue(evt.startDate),
                          endDate: toLocalDatetimeInputValue(evt.endDate || evt.startDate),
                          registrationDeadline: toLocalDatetimeInputValue(
                            evt.registrationDeadline || evt.startDate
                          ),
                          capacity: evt.capacity || 60,
                          price: evt.price || 0,
                          eligibility: evt.eligibility || "Open to all university students",
                          poster: evt.poster || DEFAULT_POSTER,
                          description: evt.description || "",
                        });
                      }}
                      aria-label="Edit event"
                      className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] p-2 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(evt._id)}
                      aria-label="Delete event"
                      className="editorial-btn bg-[var(--surface)] text-[var(--rose)] p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ANNOUNCEMENTS COMPOSER */}
      {tab === "announcements" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handlePostAnnouncement} className="lg:col-span-5 editorial-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] border-b border-[var(--border)] pb-3">
              Broadcast Bulletin
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Headline
              </label>
              <input
                type="text"
                required
                value={annForm.title}
                onChange={(e) => setAnnForm((a) => ({ ...a, title: e.target.value }))}
                placeholder="e.g. Portfolio review session moved to Studio 304"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Tag
              </label>
              <select
                value={annForm.tag}
                onChange={(e) => setAnnForm((a) => ({ ...a, tag: e.target.value }))}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              >
                {["Update", "Urgent", "Recruitment", "Audition", "Opportunity"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Message Body
              </label>
              <textarea
                rows={4}
                required
                value={annForm.body}
                onChange={(e) => setAnnForm((a) => ({ ...a, body: e.target.value }))}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>
            <button
              type="submit"
              className="editorial-btn w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Megaphone className="w-4 h-4" /> Post Bulletin
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] mb-2">
              Sent Bulletins ({clubAnnouncements.length})
            </h2>
            {clubAnnouncements.map((a) => (
              <div key={a._id} className="editorial-card p-5 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[11px] font-semibold">
                      {a.tag}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {formatEventDate(a.createdAt)}
                    </span>
                  </div>
                  <div className="font-display font-bold text-base text-[var(--ink-heading)]">
                    {a.title}
                  </div>
                  <p className="text-sm text-[var(--ink-muted)] mt-1">{a.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAnnouncement(a._id)}
                  aria-label="Delete bulletin"
                  className="editorial-btn bg-[var(--surface)] text-[var(--rose)] p-2 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ANALYTICS + REGISTRANTS CSV */}
      {tab === "analytics" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="editorial-card p-5 bg-[var(--surface)]">
              <div className="text-xs font-semibold mb-1 flex items-center gap-1.5 text-[var(--ink-muted)]">
                <Users className="w-4 h-4 text-[var(--accent-highlight)]" /> Active Members
              </div>
              <div className="font-display text-4xl font-extrabold text-[var(--ink-heading)]">
                <CountUp target={managedClub.followersCount || activeMembers.length || 0} />
              </div>
            </div>
            <div className="editorial-card p-5 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30">
              <div className="text-xs font-semibold mb-1">Total Registrations</div>
              <div className="font-display text-4xl font-extrabold">
                <CountUp target={totalRegs} />
              </div>
            </div>
            <div className="editorial-card p-5 bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
              <div className="text-xs font-semibold mb-1">Published Events</div>
              <div className="font-display text-4xl font-extrabold">
                <CountUp target={clubEvents.length} />
              </div>
            </div>
          </div>

          <div className="editorial-card p-6">
            <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] mb-4">
              Registrations per Event
            </h2>
            <div className="space-y-4">
              {clubEvents.map((evt) => {
                const count = evt.registrationsCount || 0;
                const cap = Math.max(1, evt.capacity || count || 1);
                const pct = Math.min(100, Math.round((count / cap) * 100));
                return (
                  <div key={evt._id}>
                    <div className="flex justify-between text-xs font-semibold mb-1 text-[var(--ink)]">
                      <span>{evt.title}</span>
                      <span>
                        {count} / {evt.capacity || "∞"} ({pct}%)
                      </span>
                    </div>
                    <div className="h-3.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full bg-[var(--accent)]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="editorial-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                  Registrants
                </h2>
                <select
                  value={selectedEventForReg}
                  onChange={(e) => setSelectedEventForReg(e.target.value)}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)]"
                >
                  {clubEvents.map((e) => (
                    <option key={e._id} value={e._id}>
                      {e.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={registrants.length === 0}
                onClick={exportCsv}
                className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>

            {loadingRegistrants ? (
              <div className="py-6 text-center text-sm text-[var(--ink-muted)]">
                Loading registrants...
              </div>
            ) : registrants.length === 0 ? (
              <div className="py-6 text-center text-sm text-[var(--ink-muted)]">
                No registrations for this event yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-xs font-semibold text-[var(--ink-muted)]">
                      <th className="py-2 pr-4">Student</th>
                      <th className="py-2 pr-4">Reg No</th>
                      <th className="py-2 pr-4">Department</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrants.map((r) => (
                      <tr key={r._id} className="border-b border-[var(--border)]">
                        <td className="py-2.5 pr-4 font-semibold text-[var(--ink)]">
                          {r.userId?.name || "Student"}
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-[var(--ink)]">
                          {r.userId?.registrationNumber || "N/A"}
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-[var(--ink-muted)]">
                          {r.userId?.department || "—"}
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-[var(--ink-muted)]">
                          {r.userId?.email || ""}
                        </td>
                        <td className="py-2.5 pr-4">
                          <span className="rounded-full border border-[var(--emerald)]/30 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                            {r.status}
                          </span>
                        </td>
                        <td className="py-2.5">
                          {r.status === "registered" ? (
                            <button
                              type="button"
                              onClick={() => handleCheckIn(r._id)}
                              className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] px-2.5 py-1 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--emerald)]" /> Check in
                            </button>
                          ) : (
                            <span className="text-xs text-[var(--ink-muted)]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
