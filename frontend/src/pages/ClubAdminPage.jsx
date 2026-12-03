import { useState, useMemo } from "react";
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
  Upload,
  MessageCircle,
  Instagram,
  Check,
  X,
  UserCheck,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import CountUp from "../components/ui/CountUp";
import { formatEventDate } from "../lib/dateUtils";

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

export default function ClubAdminPage() {
  const {
    user,
    clubs,
    events,
    announcements,
    memberships,
    reviewMembershipRequest,
    syncAll,
    addToast,
  } = useApp();

  const managedClub =
    clubs.find((c) => c._id === user.managedClubId) ||
    clubs.find((c) => c._id === "club_05") ||
    clubs[0];

  const [tab, setTab] = useState("requests");

  const pendingRequests = useMemo(
    () => api.getPendingMembershipRequests(managedClub?._id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [managedClub?._id, memberships]
  );

  const allPendingRequests = useMemo(
    () => api.getPendingMembershipRequests(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [memberships]
  );

  const [profile, setProfile] = useState({
    name: managedClub?.name || "",
    tagline: managedClub?.tagline || "",
    logo: managedClub?.logo || "",
    coverImage: managedClub?.coverImage || "",
    description: managedClub?.description || "",
    whatsappLink: managedClub?.whatsappLink || "",
    instagram: managedClub?.socialLinks?.instagram || "",
    isRecruiting: managedClub?.isRecruiting ?? true,
  });

  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState({
    title: "",
    category: "Workshop",
    venue: SGT_VENUES[0],
    startDate: "2026-12-18T15:30",
    capacity: 60,
    price: 0,
    poster:
      "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=80",
    description: "",
  });

  const [annForm, setAnnForm] = useState({
    title: "",
    body: "",
    tag: "Update",
    pinned: false,
  });

  const clubEvents = useMemo(
    () => events.filter((e) => e.clubId === managedClub?._id),
    [events, managedClub]
  );

  const clubAnnouncements = useMemo(
    () => announcements.filter((a) => a.clubId === managedClub?._id),
    [announcements, managedClub]
  );

  const [selectedEventForReg, setSelectedEventForReg] = useState(
    clubEvents[0]?._id || "evt_01"
  );

  const registrants = useMemo(
    () => api.getEventRegistrants(selectedEventForReg),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedEventForReg, events]
  );

  const handleSaveProfile = (e) => {
    e.preventDefault();
    api.updateClub(managedClub._id, {
      name: profile.name,
      tagline: profile.tagline,
      logo: profile.logo,
      coverImage: profile.coverImage,
      description: profile.description,
      whatsappLink: profile.whatsappLink,
      socialLinks: {
        ...managedClub.socialLinks,
        instagram: profile.instagram,
      },
      isRecruiting: profile.isRecruiting,
    });
    syncAll();
    addToast("Club profile updated live!", "lime");
  };

  const handlePosterUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setEventForm((f) => ({ ...f, poster: url }));
  };

  const handleSaveEvent = (e) => {
    e.preventDefault();
    if (!eventForm.title.trim()) return;
    if (editingEventId) {
      api.updateEvent(editingEventId, {
        ...eventForm,
        startDate: new Date(eventForm.startDate).toISOString(),
        endDate: new Date(eventForm.startDate).toISOString(),
        capacity: Number(eventForm.capacity),
        price: Number(eventForm.price),
      });
      addToast("Event updated!", "lime");
    } else {
      api.createEvent({
        ...eventForm,
        clubId: managedClub._id,
        startDate: new Date(eventForm.startDate).toISOString(),
        endDate: new Date(eventForm.startDate).toISOString(),
      });
      addToast("New campus event published!", "accent");
    }
    setEditingEventId(null);
    setEventForm({
      title: "",
      category: "Workshop",
      venue: SGT_VENUES[0],
      startDate: "2026-12-18T15:30",
      capacity: 60,
      price: 0,
      poster:
        "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=80",
      description: "",
    });
    syncAll();
  };

  const handlePostAnnouncement = (e) => {
    e.preventDefault();
    if (!annForm.title.trim()) return;
    api.createAnnouncement({
      clubId: managedClub._id,
      ...annForm,
    });
    setAnnForm({ title: "", body: "", tag: "Update", pinned: false });
    syncAll();
    addToast("Announcement broadcasted to followers!", "lime");
  };

  const exportCsv = () => {
    const headers = ["Name", "Email", "Department", "Year", "RollNo", "Status"];
    const rows = registrants.map((r) => [
      r.user.name,
      r.user.email,
      r.user.department || "SGT",
      r.user.year || "Student",
      r.user.rollNo || "N/A",
      r.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${managedClub.slug}-registrants.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast("Exported registrants CSV", "lime");
  };

  const totalRegs = clubEvents.reduce((acc, e) => acc + (e.registrationsCount || 0), 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24">
      <div className="editorial-card p-6 sm:p-7 bg-[var(--bg-elevated)] mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
              Club Admin Studio
            </span>
            <span className="text-xs font-semibold text-[var(--accent-highlight)]">
              {managedClub?.name}
            </span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-heading)]">
            Manage club, publish events &amp; export rosters.
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {
              id: "requests",
              label: `Requests (${pendingRequests.length})`,
              icon: UserCheck,
            },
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
        <div className="space-y-6">
          <div className="editorial-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--ink-heading)]">
                  Pending Membership Requests — {managedClub?.name}
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Review student applications, 9-digit registration numbers, and requested roles before approving.
                </p>
              </div>
              <span className="stamp-badge bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30">
                {pendingRequests.length} pending for this club
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
                No pending membership requests for {managedClub?.name} right now.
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
                          {req.applicantName}
                        </span>
                        <span className="rounded-full bg-[var(--surface)] border border-[var(--border-strong)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink)]">
                          Reg. No: {req.registrationNumber || "N/A"}
                        </span>
                        <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                          Role: {req.requestedRole || "member"}
                        </span>
                        {req.preferredWing && (
                          <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                            Wing: {req.preferredWing}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-[var(--ink-muted)] flex flex-wrap gap-x-3 gap-y-1">
                        <span>{req.applicantEmail}</span>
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

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => reviewMembershipRequest(req._id, "active")}
                        className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewMembershipRequest(req._id, "rejected")}
                        className="editorial-btn bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30 px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-4 h-4" /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {allPendingRequests.length > pendingRequests.length && (
            <div className="editorial-card p-6">
              <h3 className="font-display text-lg font-bold text-[var(--ink-heading)] mb-3">
                Other Campus Club Requests ({allPendingRequests.length - pendingRequests.length})
              </h3>
              <div className="space-y-3">
                {allPendingRequests
                  .filter((r) => r.clubId !== managedClub?._id)
                  .map((req) => (
                    <div
                      key={req._id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--accent-highlight)]">
                          {req.clubName} · {req.requestedRole || "member"}
                        </div>
                        <div className="font-display font-bold text-sm text-[var(--ink)]">
                          {req.applicantName} (Reg. {req.registrationNumber || "N/A"})
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] truncate">
                          {req.applicantEmail} · {req.department} {req.year}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => reviewMembershipRequest(req._id, "active")}
                          className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewMembershipRequest(req._id, "rejected")}
                          className="editorial-btn bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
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

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-3">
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
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Logo Badge
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={profile.logo}
                  onChange={(e) => setProfile((p) => ({ ...p, logo: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm font-bold text-[var(--ink)]"
                />
              </div>
            </div>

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

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Cover Banner Image URL
              </label>
              <input
                type="url"
                value={profile.coverImage}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, coverImage: e.target.value }))
                }
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  src={profile.coverImage}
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
                  <div className="w-12 h-12 rounded-xl bg-[var(--surface-soft)] text-[var(--ink-heading)] border border-[var(--border)] font-display font-extrabold text-lg flex items-center justify-center">
                    {profile.logo || "CL"}
                  </div>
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
                  <span className="rounded-full border border-[var(--emerald)]/30 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" /> WhatsApp Ready
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1 text-[var(--ink)]">
                    <Instagram className="w-3 h-3 text-[var(--rose)]" /> Instagram Linked
                  </span>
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
                onChange={(e) =>
                  setEventForm((f) => ({ ...f, title: e.target.value }))
                }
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
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, category: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                >
                  {["Workshop", "Hackathon", "Competition", "Seminar", "Fest", "Audition"].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  SGT Venue
                </label>
                <select
                  value={eventForm.venue}
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, venue: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                >
                  {SGT_VENUES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Capacity
                </label>
                <input
                  type="number"
                  min={5}
                  value={eventForm.capacity}
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, capacity: e.target.value }))
                  }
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
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, price: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                  Date
                </label>
                <input
                  type="datetime-local"
                  value={eventForm.startDate}
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, startDate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-2 text-xs text-[var(--ink)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Poster Upload Preview
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={eventForm.poster}
                  alt="Event poster preview"
                  className="w-16 h-20 rounded-xl object-cover border border-[var(--border)] shrink-0"
                />
                <label className="editorial-btn bg-[var(--surface-soft)] px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer text-[var(--ink)]">
                  <Upload className="w-3.5 h-3.5" /> Upload Poster
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePosterUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-[var(--ink)]">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={eventForm.description}
                onChange={(e) =>
                  setEventForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Tell students what to bring and what they'll build..."
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="editorial-btn flex-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {editingEventId ? "Update Event" : "Publish Event"}
              </button>
              {editingEventId && (
                <button
                  type="button"
                  onClick={() => setEditingEventId(null)}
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
            {clubEvents.map((evt) => (
              <div
                key={evt._id}
                className="editorial-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={evt.poster}
                    alt={evt.title}
                    className="w-14 h-16 rounded-xl object-cover border border-[var(--border)] shrink-0"
                  />
                  <div>
                    <div className="text-xs font-semibold text-[var(--accent-highlight)]">
                      {evt.category} · {formatEventDate(evt.startDate)}
                    </div>
                    <div className="font-display font-bold text-base text-[var(--ink-heading)]">
                      {evt.title}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {evt.venue} · {evt.registrationsCount}/{evt.capacity} registered
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEventId(evt._id);
                      setEventForm({
                        title: evt.title,
                        category: evt.category,
                        venue: evt.venue,
                        startDate: evt.startDate.slice(0, 16),
                        capacity: evt.capacity,
                        price: evt.price,
                        poster: evt.poster,
                        description: evt.description,
                      });
                    }}
                    aria-label="Edit event"
                    className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] p-2 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      api.deleteEvent(evt._id);
                      syncAll();
                      addToast("Event deleted", "default");
                    }}
                    aria-label="Delete event"
                    className="editorial-btn bg-[var(--surface)] text-[var(--rose)] p-2 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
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
                {["Update", "Urgent", "Recruitment", "Audition", "Opportunity"].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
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
              <Megaphone className="w-4 h-4" /> Post to Followers
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--ink-heading)] mb-2">
              Sent Bulletins ({clubAnnouncements.length})
            </h2>
            {clubAnnouncements.map((a) => (
              <div key={a._id} className="editorial-card p-5">
                <div className="flex items-center justify-between mb-1">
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
                <Users className="w-4 h-4 text-[var(--accent-highlight)]" /> Club Followers
              </div>
              <div className="font-display text-4xl font-extrabold text-[var(--ink-heading)]">
                <CountUp target={managedClub?.followersCount || 0} />
              </div>
            </div>
            <div className="editorial-card p-5 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30">
              <div className="text-xs font-semibold mb-1">
                Total Registrations
              </div>
              <div className="font-display text-4xl font-extrabold">
                <CountUp target={totalRegs} />
              </div>
            </div>
            <div className="editorial-card p-5 bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
              <div className="text-xs font-semibold mb-1">
                Active Events
              </div>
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
                const pct = Math.min(
                  100,
                  Math.round((evt.registrationsCount / Math.max(1, evt.capacity)) * 100)
                );
                return (
                  <div key={evt._id}>
                    <div className="flex justify-between text-xs font-semibold mb-1 text-[var(--ink)]">
                      <span>{evt.title}</span>
                      <span>
                        {evt.registrationsCount} / {evt.capacity} ({pct}%)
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
                onClick={exportCsv}
                className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs font-semibold text-[var(--ink-muted)]">
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">Roll No</th>
                    <th className="py-2 pr-4">Department</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {registrants.map((r) => (
                    <tr key={r._id} className="border-b border-[var(--border)]">
                      <td className="py-2.5 pr-4 font-semibold text-[var(--ink)]">{r.user.name}</td>
                      <td className="py-2.5 pr-4 text-xs text-[var(--ink)]">
                        {r.user.rollNo}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-[var(--ink-muted)]">
                        {r.user.department}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-[var(--ink-muted)]">{r.user.email}</td>
                      <td className="py-2.5">
                        <span className="rounded-full border border-[var(--emerald)]/30 bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
