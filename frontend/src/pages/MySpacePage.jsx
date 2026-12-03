import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Calendar,
  Users,
  Bell,
  Clock,
  Download,
  Check,
  Sparkles,
  ArrowRight,
  CheckCheck,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import { extractId, formatEventDate, formatEventTime, downloadEventIcs } from "../lib/dateUtils";
import { getClubCoverUrl, resolveMediaUrl } from "../lib/media";

export default function MySpacePage() {
  const navigate = useNavigate();
  const {
    user,
    approvedClubs,
    publishedEvents,
    registrations,
    bookmarks,
    savedClubs,
    memberships,
    notifications,
    unreadCount,
    toggleRegister,
    leaveOrWithdrawClub,
    toggleBookmark,
    toggleSaveClub,
    updateUserInterests,
    markNotificationRead,
    markAllNotificationsRead,
    addToast,
  } = useApp();

  const [tab, setTab] = useState("events");
  const interestOptions = api.getInterestOptions();

  const joinedClubs = useMemo(() => {
    const ids = memberships
      .filter((m) => m.status === "active")
      .map((m) => extractId(m.clubId));
    return approvedClubs.filter((c) => ids.includes(c._id));
  }, [approvedClubs, memberships]);

  const pendingClubsList = useMemo(() => {
    return memberships
      .filter((m) => m.status === "pending")
      .map((m) => ({
        membership: m,
        club: approvedClubs.find((c) => c._id === extractId(m.clubId)),
      }))
      .filter((item) => item.club);
  }, [approvedClubs, memberships]);

  const registeredEvents = useMemo(() => {
    const ids = registrations
      .filter((r) => r.status !== "cancelled")
      .map((r) => extractId(r.eventId));
    return publishedEvents.filter((e) => ids.includes(e._id));
  }, [publishedEvents, registrations]);

  const savedEventsList = useMemo(() => {
    const ids = bookmarks.map((b) => extractId(b.targetId || b.eventId));
    return publishedEvents.filter((e) => ids.includes(e._id));
  }, [publishedEvents, bookmarks]);

  const savedClubsList = useMemo(() => {
    const ids = savedClubs.map((s) => extractId(s.targetId || s.clubId));
    return approvedClubs.filter((c) => ids.includes(c._id));
  }, [approvedClubs, savedClubs]);

  const personalActivity = useMemo(() => {
    const items = [
      ...registrations.map((r) => {
        const evt = publishedEvents.find((e) => e._id === extractId(r.eventId));
        return {
          id: r._id,
          label: `Registered for ${evt?.title || "campus event"}`,
          date: r.registeredAt,
          link: evt ? `/events/${evt.slug}` : "/events",
          type: "Event Pass",
        };
      }),
      ...memberships.map((m) => {
        const club = approvedClubs.find((c) => c._id === extractId(m.clubId));
        return {
          id: m._id,
          label: `${m.status === "pending" ? "Applied to" : "Joined"} ${club?.name || "Campus Club"}`,
          date: m.joinedAt || m.createdAt,
          link: club ? `/clubs/${club.slug}` : "/clubs",
          type: "Membership",
        };
      }),
    ];
    return items.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [registrations, memberships, publishedEvents, approvedClubs]);

  const handleToggleInterest = (interestId) => {
    const current = user.interests || [];
    const next = current.includes(interestId)
      ? current.filter((i) => i !== interestId)
      : [...current, interestId];
    updateUserInterests(next);
    addToast("Campus interests updated", "default");
  };

  return (
    <div>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 space-y-8">
        {/* Student Identity Banner */}
        <section className="editorial-card p-6 sm:p-8 bg-[var(--bg-elevated)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[var(--accent)] text-[var(--accent-ink)] font-display text-xl font-extrabold flex items-center justify-center shrink-0">
                {user.avatarInitials || "SG"}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]">
                    {user.department || "SGT University"} · {user.year || "Student"}
                  </span>
                  <span className="stamp-badge bg-[var(--surface)] text-[var(--ink-heading)] border-[var(--border-strong)] font-bold">
                    Reg. No: {user.registrationNumber || user.rollNo || "Not linked"}
                  </span>
                </div>
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--ink-heading)]">
                  {user.name}&apos;s Space
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
                  <span>{user.email}</span>
                  <span>·</span>
                  <span>
                    Registration Number:{" "}
                    <strong className="text-[var(--ink)] font-semibold">
                      {user.registrationNumber || user.rollNo || "Not linked"}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-center">
                <div className="font-display text-2xl font-extrabold text-[var(--ink-heading)]">
                  {joinedClubs.length}
                </div>
                <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                  Joined Clubs
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-center">
                <div className="font-display text-2xl font-extrabold text-[var(--ink-heading)]">
                  {registeredEvents.length}
                </div>
                <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                  Event Passes
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-center">
                <div className="font-display text-2xl font-extrabold text-[var(--ink-heading)]">
                  {savedEventsList.length + savedClubsList.length}
                </div>
                <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                  Saved Items
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Interest Selector */}
          <div className="mt-6 pt-5 border-t border-[var(--border)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-muted)] mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-highlight)]" />
              Your Campus Interests (click to customize recommendations):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {interestOptions.map((opt) => {
                const selected = (user.interests || []).includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleToggleInterest(opt.id)}
                    aria-pressed={selected}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                      selected
                        ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                        : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "events", label: `Registered Events (${registeredEvents.length})`, icon: Calendar },
            { id: "clubs", label: `Joined Clubs (${joinedClubs.length})`, icon: Users },
            {
              id: "saved",
              label: `Saved (${savedEventsList.length + savedClubsList.length})`,
              icon: Bookmark,
            },
            { id: "notifications", label: `Notifications (${unreadCount} unread)`, icon: Bell },
            { id: "activity", label: `Activity (${personalActivity.length})`, icon: Clock },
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
                    : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB: REGISTERED EVENTS */}
        {tab === "events" && (
          <section className="space-y-4">
            {registeredEvents.length === 0 ? (
              <EmptyState
                title="No registered events yet"
                description="Browse upcoming workshops, hackathons, and campus nights to reserve your pass."
                actionLabel="Explore Events"
                onAction={() => navigate("/events")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {registeredEvents.map((evt) => {
                  const club = approvedClubs.find((c) => c._id === extractId(evt.clubId));
                  return (
                    <div
                      key={evt._id}
                      className="editorial-card p-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={resolveMediaUrl(evt.poster)}
                          alt={evt.title}
                          className="w-16 h-20 rounded-xl object-cover border border-[var(--border)] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[var(--accent-highlight)]">
                            {formatEventDate(evt.startDate)} · {formatEventTime(evt.startDate)}
                          </div>
                          <Link
                            to={`/events/${evt.slug}`}
                            className="font-display font-bold text-base text-[var(--ink-heading)] hover:underline block truncate"
                          >
                            {evt.title}
                          </Link>
                          <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                            {club?.name || "SGT Club"} · {evt.venue}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            downloadEventIcs(evt, club?.name);
                            addToast("Calendar invite downloaded", "lime");
                          }}
                          title="Add to Calendar (.ics)"
                          className="editorial-btn bg-[var(--surface-soft)] p-2 text-[var(--ink)] cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRegister(evt._id)}
                          className="editorial-btn bg-[var(--emerald)] text-white border-[var(--emerald)] px-3 py-2 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Going
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB: JOINED CLUBS & PENDING REQUESTS */}
        {tab === "clubs" && (
          <section className="space-y-8">
            {pendingClubsList.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold text-[var(--ink-heading)]">
                  Pending Club Admin Approval ({pendingClubsList.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {pendingClubsList.map(({ membership, club }) => (
                    <div
                      key={membership._id}
                      className="editorial-card p-5 flex flex-col justify-between gap-4 border-[var(--amber)]/35"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={getClubCoverUrl(club.coverImage)}
                          alt={club.name}
                          className="w-14 h-14 rounded-xl object-cover border border-[var(--border)] shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber-ink)] px-2.5 py-0.5 text-[10.5px] font-semibold mb-1">
                            Pending · {membership.requestedRole || "member"}
                          </span>
                          <Link
                            to={`/clubs/${club.slug}`}
                            className="font-display font-bold text-base text-[var(--ink-heading)] hover:underline block truncate"
                          >
                            {club.name}
                          </Link>
                          <div className="text-xs text-[var(--ink-muted)] truncate">
                            Reg. No: {membership.registrationNumber || user.registrationNumber || "N/A"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                        <Link
                          to={`/clubs/${club.slug}`}
                          className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline flex items-center gap-1"
                        >
                          View Club <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => leaveOrWithdrawClub(club._id)}
                          className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Withdraw
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[var(--ink-heading)]">
                Active Memberships ({joinedClubs.length})
              </h2>
              {joinedClubs.length === 0 ? (
                <EmptyState
                  title="No approved club memberships yet"
                  description="Explore SGT societies and submit a membership form to get approved by a Club Admin."
                  actionLabel="Browse Clubs"
                  onAction={() => navigate("/clubs")}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {joinedClubs.map((club) => (
                    <div
                      key={club._id}
                      className="editorial-card p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={getClubCoverUrl(club.coverImage)}
                          alt={club.name}
                          className="w-14 h-14 rounded-xl object-cover border border-[var(--border)] shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-[var(--accent-highlight)]">
                            {club.specialty || club.category}
                          </span>
                          <Link
                            to={`/clubs/${club.slug}`}
                            className="font-display font-bold text-base text-[var(--ink-heading)] hover:underline block truncate"
                          >
                            {club.name}
                          </Link>
                          <div className="text-xs text-[var(--ink-muted)] truncate">
                            {club.meetingSpot}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                        <Link
                          to={`/clubs/${club.slug}`}
                          className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline flex items-center gap-1"
                        >
                          Open Club <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => leaveOrWithdrawClub(club._id)}
                          className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Leave
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB: SAVED CLUBS & EVENTS */}
        {tab === "saved" && (
          <section className="space-y-8">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--ink-heading)] mb-3">
                Saved Events ({savedEventsList.length})
              </h2>
              {savedEventsList.length === 0 ? (
                <div className="editorial-card p-6 text-sm text-[var(--ink-muted)]">
                  No saved events yet. Click the bookmark icon on any event card to save it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedEventsList.map((evt) => (
                    <div
                      key={evt._id}
                      className="editorial-card p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--accent-highlight)]">
                          {formatEventDate(evt.startDate)} · {formatEventTime(evt.startDate)}
                        </div>
                        <Link
                          to={`/events/${evt.slug}`}
                          className="font-display font-bold text-sm text-[var(--ink-heading)] hover:underline block truncate"
                        >
                          {evt.title}
                        </Link>
                        <div className="text-xs text-[var(--ink-muted)] truncate">
                          {evt.venue}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleBookmark(evt._id)}
                          className="editorial-btn bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRegister(evt._id)}
                          className="editorial-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          RSVP
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-[var(--ink-heading)] mb-3">
                Saved Clubs ({savedClubsList.length})
              </h2>
              {savedClubsList.length === 0 ? (
                <div className="editorial-card p-6 text-sm text-[var(--ink-muted)]">
                  No saved clubs yet. Bookmark any club from Discover or the Clubs directory.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedClubsList.map((club) => (
                    <div
                      key={club._id}
                      className="editorial-card p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/clubs/${club.slug}`}
                          className="font-display font-bold text-sm text-[var(--ink-heading)] hover:underline block truncate"
                        >
                          {club.name}
                        </Link>
                        <div className="text-xs text-[var(--ink-muted)] truncate">
                          {club.category} · {club.meetingTime}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSaveClub(club._id)}
                        className="editorial-btn bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB: NOTIFICATIONS */}
        {tab === "notifications" && (
          <section className="editorial-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="font-display text-lg font-bold text-[var(--ink-heading)]">
                Relevant Notifications
              </h2>
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            </div>
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <Link
                  key={n._id}
                  to={n.link || "/notifications"}
                  onClick={() => markNotificationRead(n._id)}
                  className={`block p-3.5 rounded-2xl border transition-colors ${
                    n.read
                      ? "border-[var(--border)] bg-[var(--bg)] opacity-80"
                      : "border-[var(--accent-soft-border)] bg-[var(--accent-soft)]/50"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-semibold text-[var(--accent-highlight)] capitalize">
                      {n.type} {!n.read && "· Unread"}
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {formatEventDate(n.createdAt)} · {formatEventTime(n.createdAt)}
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm text-[var(--ink)]">
                    {n.title}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-0.5">{n.message}</div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* TAB: PERSONAL ACTIVITY */}
        {tab === "activity" && (
          <section className="editorial-card p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[var(--ink-heading)] border-b border-[var(--border)] pb-3">
              Personal Campus Activity
            </h2>
            {personalActivity.length === 0 ? (
              <div className="text-sm text-[var(--ink-muted)] py-4">
                No recent registrations or club memberships recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {personalActivity.map((act) => (
                  <Link
                    key={act.id}
                    to={act.link}
                    className="py-3 flex items-center justify-between gap-4 hover:text-[var(--accent-highlight)] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                        {act.type}
                      </span>
                      <span className="text-sm font-medium truncate">{act.label}</span>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)] shrink-0">
                      {formatEventDate(act.date)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
