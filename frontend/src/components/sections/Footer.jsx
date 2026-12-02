import { Link } from "react-router-dom";
import { MapPin, Mail, Sparkles } from "lucide-react";
import { ClubSyncLogo, SgtLogoBadge } from "../ui/ClubSyncLogo";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]/70 mt-12 pb-20 lg:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5 mb-3">
            <ClubSyncLogo size={32} />
            <span className="font-display font-bold text-lg text-[var(--ink-heading)]">
              ClubSync
            </span>
            <SgtLogoBadge />
          </div>
          <p className="text-sm text-[var(--ink-muted)] max-w-sm leading-relaxed">
            Official student club and campus event ecosystem for SGT University, Gurugram — connecting every student to communities, workshops, and opportunities.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2 text-sm">
          <div className="text-xs font-bold text-[var(--ink-heading)] mb-2">
            Explore
          </div>
          <Link to="/home" className="block text-[var(--ink-muted)] hover:text-[var(--ink)]">
            Dashboard
          </Link>
          <Link to="/discover" className="block text-[var(--ink-muted)] hover:text-[var(--ink)]">
            Discover
          </Link>
          <Link to="/clubs" className="block text-[var(--ink-muted)] hover:text-[var(--ink)]">
            Club Directory
          </Link>
          <Link to="/events" className="block text-[var(--ink-muted)] hover:text-[var(--ink)]">
            Upcoming Events
          </Link>
          <Link
            to="/ai"
            className="text-[var(--accent-highlight)] hover:underline flex items-center gap-1 font-medium"
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Assistant
          </Link>
        </div>

        <div className="md:col-span-4 space-y-2 text-sm">
          <div className="text-xs font-bold text-[var(--ink-heading)] mb-2">
            SGT University Campus
          </div>
          <div className="flex items-start gap-2 text-[var(--ink-muted)]">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-highlight)]" />
            <span>SGT University, Budhera, Gurugram, Haryana</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-muted)]">
            <Mail className="w-4 h-4 shrink-0 text-[var(--accent-highlight)]" />
            <span>student.clubs@sgtuniversity.ac.in</span>
          </div>
          <div className="pt-2 text-xs text-[var(--ink-muted)]">
            Office of Student Welfare · Auditorium · Seminar Halls · Central Lawn
          </div>
        </div>
      </div>
    </footer>
  );
}
