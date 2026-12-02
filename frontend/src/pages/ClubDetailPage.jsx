import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  MapPin,
  Clock,
  MessageCircle,
  Instagram,
  Check,
  Plus,
  Award,
  Megaphone,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import EventCard from "../components/sections/EventCard";
import Footer from "../components/sections/Footer";
import { EmptyState } from "../components/ui/EmptyState";
import { formatEventDate } from "../lib/dateUtils";

export default function ClubDetailPage() {
  const { slug } = useParams();
  const {
    clubs,
    publishedEvents,
    announcements,
    memberships,
    toggleFollowClub,
  } = useApp();

  const club = clubs.find((c) => c.slug === slug);

  if (!club) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Club not found"
          description="This society may still be awaiting Student Welfare approval or the link is outdated."
          actionLabel="Back to Directory"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const following = memberships.some((m) => m.clubId === club._id);
  const clubEvents = publishedEvents.filter((e) => e.clubId === club._id);
  const clubAnnouncements = announcements.filter((a) => a.clubId === club._id);

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <Link
          to="/clubs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold hover:text-[#10B981] mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Club Directory
        </Link>

        {/* Hero Banner Card */}
        <div className="zine-card overflow-hidden mb-10">
          <div className="relative h-56 sm:h-72 border-b border-[var(--border)] bg-[var(--surface-alt)]">
            <img
              src={club.coverImage}
              alt={club.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-[#09090B]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  style={{ backgroundColor: club.accentColor }}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-white/40 zine-shadow-sm text-[#111827] font-display font-extrabold text-2xl flex items-center justify-center shrink-0"
                >
                  {club.logo}
                </div>
                <div className="text-white">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="rounded-full bg-white/95 text-[#111827] px-2.5 py-0.5 text-[11px] font-semibold">
                      {club.category}
                    </span>
                    {club.isRecruiting && (
                      <span className="rounded-full bg-[#10B981] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                        Recruiting Now
                      </span>
                    )}
                  </div>
                  <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
                    {club.name}
                  </h1>
                  <p className="text-sm text-white/90">{club.tagline}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-[var(--surface)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Users className="w-4 h-4 text-[#111827]" /> {club.followersCount} followers
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <MapPin className="w-4 h-4 text-[#111827]" /> {club.meetingSpot}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <Clock className="w-4 h-4 text-[#111827]" /> {club.meetingTime}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => toggleFollowClub(club._id)}
                className={`zine-btn px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  following
                    ? "bg-[#10B981] text-white border-[#10B981]"
                    : "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                }`}
              >
                {following ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {following ? "Following Club" : "Follow Club"}
              </button>

              {club.whatsappLink && (
                <a
                  href={club.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="zine-btn bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> Join WhatsApp
                </a>
              )}

              {club.socialLinks?.instagram && (
                <a
                  href={club.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="zine-btn bg-[var(--bg)] text-[var(--ink)] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Instagram className="w-4 h-4 text-[#F43F5E]" /> Instagram
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="zine-card p-6">
              <h2 className="font-display text-xl font-bold mb-3">About the Club</h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-4">
                {club.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {club.tags?.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-0.5 text-[11px] font-medium"
                  >
                    #{t}
                  </span>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[var(--border)] text-xs text-[var(--ink-muted)]">
                Active at SGT University, Gurugram since {club.foundedYear}
              </div>
            </div>

            <div className="zine-card p-6">
              <h2 className="font-display text-xl font-bold mb-4">Core Team</h2>
              <div className="space-y-3">
                {club.coreTeam?.map((member, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-sm">{member.name}</div>
                      <div className="text-xs text-[var(--ink-muted)]">{member.batch}</div>
                    </div>
                    <span className="rounded-full bg-[#F4F4F5] text-[#111827] border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-semibold">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {club.pastEventsSummary?.length > 0 && (
              <div className="zine-card p-6 bg-[#F4F4F5]/70 dark:bg-[#1A1A1F]">
                <h2 className="font-display text-xl font-bold mb-3 flex items-center gap-2 text-[#111827] dark:text-[#E5E7EB]">
                  <Award className="w-5 h-5" /> Past Highlights
                </h2>
                <ul className="space-y-2 text-sm">
                  {club.pastEventsSummary.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-[#111827]">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div>
              <h2 className="font-display text-2xl font-bold mb-4">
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
                <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-[#111827]" /> Recent Bulletins
                </h2>
                <div className="space-y-3">
                  {clubAnnouncements.map((a) => (
                    <div key={a._id} className="zine-card p-5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-[#0D9488]">
                          {a.tag}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {formatEventDate(a.createdAt)}
                        </span>
                      </div>
                      <div className="font-display font-bold text-base">{a.title}</div>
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
