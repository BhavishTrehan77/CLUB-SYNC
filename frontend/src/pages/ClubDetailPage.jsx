import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  MapPin,
  Clock,
  MessageCircle,
  Instagram,
  Globe,
  Check,
  Plus,
  Award,
  Megaphone,
  Bookmark,
  Flag,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import EventCard from "../components/sections/EventCard";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import { ClubLogo } from "../components/ui/ClubMedia";
import { extractId, formatEventDate } from "../lib/dateUtils";
import { getClubCoverUrl } from "../lib/media";

export default function ClubDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    clubs,
    publishedEvents,
    announcements,
    memberships,
    savedClubs,
    isAuthenticated,
    openJoinClubModal,
    leaveOrWithdrawClub,
    toggleSaveClub,
    submitReport,
  } = useApp();

  const club = clubs.find((c) => c.slug === slug);

  if (!club) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Club not found"
          description="This society may still be awaiting Student Welfare approval or the link is outdated."
          actionLabel="Back to Directory"
          onAction={() => navigate("/clubs")}
        />
      </div>
    );
  }

  const membership = memberships.find((m) => extractId(m.clubId) === club._id);
  const status = membership?.status; // "active" | "pending" | "rejected" | undefined
  const saved = savedClubs.some((s) => extractId(s.targetId || s.clubId) === club._id);
  const clubEvents = publishedEvents.filter((e) => extractId(e.clubId) === club._id);
  const clubAnnouncements = announcements.filter((a) => extractId(a.clubId) === club._id);

  return (
    <div>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <Link
          to="/clubs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] mb-5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Club Directory
        </Link>

        {/* Hero Banner Card */}
        <div className="editorial-card overflow-hidden mb-8">
          <div className="relative h-56 sm:h-72 border-b border-[var(--border)] bg-[var(--surface-alt)]">
            <img
              src={getClubCoverUrl(club.coverImage)}
              alt={club.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-4">
                <ClubLogo
                  club={club}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-white/30 bg-[var(--surface)] text-[var(--ink-heading)] font-display font-extrabold text-2xl flex items-center justify-center shrink-0 shadow-md"
                />
                <div className="text-white">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="rounded-full bg-white/95 text-[#261319] px-2.5 py-0.5 text-[11px] font-semibold">
                      {club.category}
                    </span>
                    {club.isRecruiting && (
                      <span className="rounded-full bg-[var(--emerald)] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                        Recruiting Now
                      </span>
                    )}
                  </div>
                  <h1 className="font-editorial text-2xl sm:text-4xl font-semibold tracking-tight">
                    {club.name}
                  </h1>
                  <p className="text-sm text-white/90">{club.tagline}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-[var(--surface)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                <Users className="w-4 h-4 text-[var(--accent-highlight)]" /> {club.followersCount} followers
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <MapPin className="w-4 h-4 text-[var(--accent-highlight)]" /> {club.meetingSpot}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <Clock className="w-4 h-4 text-[var(--accent-highlight)]" /> {club.meetingTime}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => toggleSaveClub(club._id)}
                className={`editorial-btn px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  saved
                    ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                    : "bg-[var(--surface-soft)] text-[var(--ink)]"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" fill={saved ? "currentColor" : "none"} />
                {saved ? "Saved" : "Save"}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (status === "active" || status === "pending") {
                    leaveOrWithdrawClub(club._id);
                  } else {
                    openJoinClubModal(club);
                  }
                }}
                className={`editorial-btn px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  status === "active"
                    ? "bg-[var(--emerald)] text-white border-[var(--emerald)]"
                    : status === "pending"
                    ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                    : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)]"
                }`}
              >
                {status === "active" ? (
                  <>
                    <Check className="w-4 h-4" /> Joined Club
                  </>
                ) : status === "pending" ? (
                  <>
                    <Clock className="w-4 h-4" /> Pending Approval (Withdraw)
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Join / Follow Club
                  </>
                )}
              </button>

              {club.whatsappLink && (
                <a
                  href={club.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-btn bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30 px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Group
                </a>
              )}

              {club.socialLinks?.instagram && (
                <a
                  href={club.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Instagram className="w-4 h-4 text-[var(--rose)]" /> Instagram
                </a>
              )}

              {club.socialLinks?.website && (
                <a
                  href={club.socialLinks.website}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink)] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Globe className="w-4 h-4 text-[var(--accent-highlight)]" /> Website
                </a>
              )}

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    const reason = window.prompt(
                      "Describe outdated or inappropriate info (e.g., broken WhatsApp link):"
                    );
                    if (reason && reason.trim()) {
                      submitReport({
                        targetType: "club",
                        targetId: club._id,
                        reason: reason.trim(),
                      });
                    }
                  }}
                  className="editorial-btn bg-[var(--surface-soft)] text-[var(--ink-muted)] hover:text-[var(--rose)] px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" /> Report
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="editorial-card p-6">
              <h2 className="font-display text-lg font-bold text-[var(--ink-heading)] mb-3">
                About the Club
              </h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-4">
                {club.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {club.tags?.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
              {club.foundedYear && (
                <div className="mt-4 pt-4 border-t border-[var(--border)] text-xs text-[var(--ink-muted)]">
                  Active on campus since {club.foundedYear}
                </div>
              )}
            </div>

            <div className="editorial-card p-6">
              {(() => {
                const manualTeam = Array.isArray(club.coreTeam) ? club.coreTeam : [];
                const approvedList = Array.isArray(club.approvedMembers) ? club.approvedMembers : [];
                const seenNames = new Set(
                  manualTeam.map((m) => `${(m.name || "").toLowerCase()}:${(m.role || "").toLowerCase()}`)
                );
                const mergedMembers = [
                  ...manualTeam,
                  ...approvedList.filter(
                    (m) => !seenNames.has(`${(m.name || "").toLowerCase()}:${(m.role || "").toLowerCase()}`)
                  ),
                ];
                return (
                  <>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <h2 className="font-display text-lg font-bold text-[var(--ink-heading)]">
                        Core &amp; Approved Members
                      </h2>
                      <span className="text-xs font-semibold text-[var(--ink-muted)]">
                        {mergedMembers.length}
                      </span>
                    </div>
                    {mergedMembers.length === 0 ? (
                      <p className="text-xs text-[var(--ink-muted)]">
                        No approved members listed yet. Apply to join this club to appear here once approved.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {mergedMembers.map((member, i) => (
                          <div
                            key={member._id || i}
                            className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]/70 p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-[var(--ink)] truncate">
                                {member.name}
                              </div>
                              <div className="text-xs text-[var(--ink-muted)] truncate">
                                {member.batch || "Active Member"}
                              </div>
                            </div>
                            <span className="rounded-full bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[11px] font-semibold capitalize shrink-0">
                              {member.role || "member"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {club.pastEventsSummary?.length > 0 && (
              <div className="editorial-card p-6 bg-[var(--surface-soft)]">
                <h2 className="font-display text-lg font-bold mb-3 flex items-center gap-2 text-[var(--ink-heading)]">
                  <Award className="w-5 h-5 text-[var(--accent-highlight)]" /> Past Highlights
                </h2>
                <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
                  {club.pastEventsSummary.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-[var(--accent-highlight)]">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-4">
                Upcoming Events by {club.name}
              </h2>
              {clubEvents.length === 0 ? (
                <EmptyState
                  title="No upcoming events posted yet"
                  description="Follow this club to get notified the moment they drop a workshop or audition."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {clubEvents.map((e) => (
                    <EventCard key={e._id} event={e} />
                  ))}
                </div>
              )}
            </div>

            {clubAnnouncements.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-4 flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-[var(--accent-highlight)]" /> Recent Bulletins
                </h2>
                <div className="space-y-3">
                  {clubAnnouncements.map((a) => (
                    <div key={a._id} className="editorial-card p-5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-[var(--accent-highlight)]">
                          {a.tag}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {formatEventDate(a.createdAt)}
                        </span>
                      </div>
                      <div className="font-display font-bold text-base text-[var(--ink)]">
                        {a.title}
                      </div>
                      <p className="text-sm text-[var(--ink-muted)] mt-1">{a.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
