import { Link } from "react-router-dom";
import { MapPin, Mail, Sparkles } from "lucide-react";
import { ClubSyncLogo, SgtLogoBadge } from "../ui/ClubSyncLogo";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] mt-16 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5 mb-3">
            <ClubSyncLogo size={34} />
            <span className="font-display font-bold text-xl">ClubSync</span>
            <SgtLogoBadge />
          </div>
          <p className="text-sm text-[var(--ink-muted)] max-w-sm leading-relaxed">
            Built for SGT University, Gurugram to turn scattered WhatsApp forwards and lost Instagram stories into one calm, living campus calendar.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2 text-sm">
          <div className="text-xs font-semibold text-[#111827] mb-2">
            Campus routes
          </div>
          <Link to="/home" className="block hover:text-[#10B981]">Student Hub</Link>
          <Link to="/clubs" className="block hover:text-[#10B981]">12 Active Clubs</Link>
          <Link to="/events" className="block hover:text-[#10B981]">Upcoming Events</Link>
          <Link to="/ai" className="block hover:text-[#0D9488] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> AI Matchmaker
          </Link>
        </div>

        <div className="md:col-span-4 space-y-2 text-sm">
          <div className="text-xs font-semibold text-[#111827] mb-2">
            Campus coordinates
          </div>
          <div className="flex items-start gap-2 text-[var(--ink-muted)]">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#111827]" />
            <span>SGT University, Gurugram</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-muted)]">
            <Mail className="w-4 h-4 shrink-0 text-[#111827]" />
            <span>student.clubs@sgtuniversity.ac.in</span>
          </div>
          <div className="pt-2 text-xs text-[var(--ink-muted)]">
            Student Welfare Desk · Auditorium · Seminar Halls · Central Lawn
          </div>
        </div>
      </div>
    </footer>
  );
}
