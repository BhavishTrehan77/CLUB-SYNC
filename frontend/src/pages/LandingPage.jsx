import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Sparkles,
  MessageSquareWarning,
  CheckCircle2,
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  Wrench,
  GraduationCap,
} from "lucide-react";
import HeroCanvas from "../components/three/HeroCanvas";
import MagneticButton from "../components/ui/MagneticButton";
import TiltCard from "../components/ui/TiltCard";
import CountUp from "../components/ui/CountUp";
import Footer from "../components/sections/Footer";
import { SgtLogoBadge } from "../components/ui/ClubSyncLogo";
import { useApp } from "../context/AppContext";

gsap.registerPlugin(ScrollTrigger);

const CHAOS_MESSAGES = [
  {
    id: 1,
    source: "WhatsApp · 412 unread",
    text: "Anyone know where ByteForge workshop is? Auditorium or Block B?",
    bg: "#FFFFFF",
  },
  {
    id: 2,
    source: "Instagram Story · Expired",
    text: "AUDITIONS MOVED TO CENTRAL LAWN! Link in bio broken :/",
    bg: "#FEF3C7",
  },
  {
    id: 3,
    source: "Notice Board Photo",
    text: "Registration closes tonight 11:59 PM (Google Form missing)",
    bg: "#FFF1F2",
  },
  {
    id: 4,
    source: "Hostel Group Chat",
    text: "Wait... did the Design Guild already recruit last week?",
    bg: "#F4F4F5",
  },
];

export default function LandingPage() {
  const { switchRole } = useApp();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [orderedMode, setOrderedMode] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });

      gsap.from(".bento-reveal", {
        scrollTrigger: {
          trigger: ".bento-grid-wrap",
          start: "top 82%",
        },
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
      });

      ScrollTrigger.create({
        trigger: "#problem",
        start: "top 58%",
        onEnter: () => setOrderedMode(true),
        onLeaveBack: () => setOrderedMode(false),
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const launchRole = (role, route) => {
    switchRole(role);
    navigate(route);
  };

  return (
    <div ref={rootRef} className="overflow-hidden">
      {/* SYMMETRIC SPLIT 3D HERO */}
      <section className="relative min-h-[84vh] flex items-center border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 z-10">
            <div className="hero-reveal inline-flex flex-wrap items-center gap-2 mb-6">
              <SgtLogoBadge className="py-1 px-3" />
              <span className="stamp-badge bg-[var(--surface)] text-[var(--ink-muted)]">
                SGT University, Gurugram · Winter 2026
              </span>
            </div>

            <h1 className="hero-reveal font-display text-5xl sm:text-6xl xl:text-[4.8rem] font-extrabold tracking-[-0.035em] leading-[0.98] mb-6">
              Every club.{" "}
              <span className="font-serif-accent font-normal text-[#111827] text-[1.06em]">
                Every event.
              </span>{" "}
              One place.
            </h1>

            <p className="hero-reveal text-lg text-[var(--ink-muted)] max-w-xl leading-relaxed mb-8">
              No more missing fresher auditions buried in 400-message WhatsApp groups. Discover all 12 SGT clubs, RSVP in one tap, and get AI-matched to your crew.
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-3.5">
              <MagneticButton
                onClick={() => navigate("/auth")}
                className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-6 py-3.5 text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                Sign up with @sgtuniversity.ac.in <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <Link
                to="/home"
                className="zine-btn bg-[var(--surface)] text-[var(--ink)] px-6 py-3.5 text-sm font-semibold flex items-center gap-2"
              >
                Explore Student Hub
              </Link>
            </div>

            {/* Symmetric Live Campus Pulse Strip */}
            <div className="hero-reveal mt-10 grid grid-cols-3 gap-4 max-w-md zine-card px-5 py-4 text-center">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold">
                  <CountUp target={12} />
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  Active Clubs
                </div>
              </div>
              <div className="border-x border-[var(--border)] px-3">
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  <CountUp target={20} />
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  Events
                </div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold">
                  <CountUp target={4800} suffix="+" />
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  SGT Passes
                </div>
              </div>
            </div>
          </div>

          {/* Dedicated 3D Interactive Stage */}
          <div className="lg:col-span-6 relative h-[380px] sm:h-[480px] lg:h-[540px] rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[#FFFFFF] via-[#FAFAFA] to-[#F4F4F5] dark:from-[#121215] dark:to-[#09090B] zine-shadow-lg overflow-hidden">
            <HeroCanvas />
            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between">
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md px-3 py-1 text-xs font-semibold">
                Interactive 3D Campus
              </span>
              <span className="rounded-full border border-[#E5E7EB] bg-[#F4F4F5] text-[#111827] px-3 py-1 text-xs font-semibold">
                Drag to Orbit
              </span>
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap justify-center gap-2">
              {["Calendar Cube", "Code Brackets", "DSLR Lens", "Megaphone", "Music"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-sm px-3 py-1 text-[11px] font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE STRIP */}
      <div className="border-b border-[var(--border)] bg-[#F4F4F5] dark:bg-[#121215] text-[var(--ink)] py-3 overflow-hidden">
        <div className="animate-marquee text-xs font-semibold flex items-center gap-8">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-center gap-8">
              <span className="text-[#111827]">✦ Central Lawn Amphitheatre</span>
              <span>Auditorium Main Block</span>
              <span className="text-[#0D9488]">✦ Block B Innovation Lab</span>
              <span>Design Studio 304</span>
              <span className="text-[#F43F5E]">✦ Seminar Hall 1 & 2</span>
              <span>Incubation Hub Block C</span>
              <span className="text-[#10B981]">✦ SGT Turf Ground</span>
            </div>
          ))}
        </div>
      </div>

      {/* PROBLEM: SYMMETRIC CHAOS TO ORDER */}
      <section id="problem" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="stamp-badge bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3] mb-4">
              The campus problem
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.02] mb-5">
              Campus life shouldn’t live in{" "}
              <span className="font-serif-accent font-normal text-[#111827]">
                buried forwards.
              </span>
            </h2>
            <p className="text-base text-[var(--ink-muted)] leading-relaxed mb-6">
              Freshers miss auditions because posters vanish in 24-hour Instagram stories, venues change mid-afternoon in muted WhatsApp groups, and nobody knows which clubs are actually recruiting.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOrderedMode((o) => !o)}
                className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-5 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                {orderedMode ? (
                  <>
                    <MessageSquareWarning className="w-4 h-4 text-[#FEF3C7]" /> Replay Chaos
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#A7F3D0]" /> Snap Into ClubSync
                  </>
                )}
              </button>
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                {orderedMode ? "Synced timeline" : "Click to organize"}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="zine-card p-6 sm:p-8 bg-[#F4F4F5]/70 dark:bg-[#121215] min-h-[340px] flex flex-col justify-center">
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-[var(--border)]">
                <span className="text-xs font-bold">
                  {orderedMode ? "✓ ClubSync Unified Timeline" : "✕ Before ClubSync"}
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 border text-xs font-semibold ${
                    orderedMode
                      ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                      : "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]"
                  }`}
                >
                  {orderedMode ? "Synced" : "412 unread"}
                </span>
              </div>

              {!orderedMode ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {CHAOS_MESSAGES.map((msg) => (
                    <div
                      key={msg.id}
                      style={{ backgroundColor: msg.bg }}
                      className="rounded-2xl border border-[#E5E7EB] zine-shadow-sm p-4 text-[#111827] transition-all duration-300"
                    >
                      <div className="text-xs font-semibold text-[#6B7280] mb-1.5">
                        {msg.source}
                      </div>
                      <div className="font-medium text-sm leading-snug">{msg.text}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      tag: "Today · 3:30 PM",
                      title: "Risograph Poster Sprint",
                      venue: "Design Studio 304",
                      badge: "4 seats left",
                      bg: "#ECFDF5",
                      color: "#047857",
                    },
                    {
                      tag: "Dec 5 · 9:00 AM",
                      title: "SGT Winter HackSprint",
                      venue: "Auditorium & Block B",
                      badge: "RSVP Open",
                      bg: "#F0FDFA",
                      color: "#0D9488",
                    },
                    {
                      tag: "Dec 4 · 5:30 PM",
                      title: "Unplugged Lawn Jam",
                      venue: "Central Lawn Stage",
                      badge: "Free Pass",
                      bg: "#ECFDF5",
                      color: "#047857",
                    },
                    {
                      tag: "Recruiting Now",
                      title: "Pixel & Ink Design Guild",
                      venue: "1-Tap WhatsApp + Follow",
                      badge: "98% Match",
                      bg: "#F4F4F5",
                      color: "#111827",
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] zine-shadow-sm p-4 transition-all duration-300"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-semibold text-[#111827]">
                          {item.tag}
                        </span>
                        <span
                          style={{ backgroundColor: item.bg, color: item.color }}
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        >
                          {item.badge}
                        </span>
                      </div>
                      <div className="font-display font-bold text-sm">{item.title}</div>
                      <div className="text-xs text-[#6B7280] flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" /> {item.venue}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SYMMETRIC 2x2 HOW IT WORKS BENTO */}
      <section
        id="how-it-works"
        className="border-y border-[var(--border)] bg-[var(--surface)] py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bento-grid-wrap">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="stamp-badge bg-[#F4F4F5] text-[#111827] border-[#E5E7EB] mb-3">
                How ClubSync works
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
                From fresher day-one to{" "}
                <span className="font-serif-accent font-normal text-[#111827]">
                  core team.
                </span>
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-sm">
              Engineered specifically around SGT University departments, venues, and club workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TiltCard className="bento-reveal zine-card bg-[#F4F4F5]/60 dark:bg-[#121215] p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[#111827] mb-3">
                  01 · Personalized feed
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mb-3">
                  Tap 3 interests. Get a custom campus bulletin.
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                  Whether you're in B.Tech CSE, B.Des, BBA, or Allied Health, ClubSync surfaces workshops, auditions, and recruiting clubs around your timetable.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Design", "Coding", "Photography", "Robotics", "Music"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </TiltCard>

            <TiltCard className="bento-reveal zine-card bg-[#ECFDF5]/60 dark:bg-[#121215] p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[#10B981] mb-3">
                  02 · One-tap pass & ICS
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mb-3">
                  No endless Google Forms.
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Your @sgtuniversity.ac.in profile auto-fills every event RSVP. Download `.ics` calendar invites and track closing deadlines in real time.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#111827]" /> Pass #SGT-204
                </span>
                <span className="rounded-full bg-[#10B981] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  Confirmed
                </span>
              </div>
            </TiltCard>

            <TiltCard className="bento-reveal zine-card bg-[#F0FDFA]/60 dark:bg-[#121215] p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[#0D9488] mb-3">
                  03 · AI Campus Scout
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mb-3">
                  “I like design, what can I join?”
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Ask in plain English. Get clickable club cards, meeting rooms, and this week’s open events immediately.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  to="/ai"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:underline"
                >
                  Try AI Scout <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </TiltCard>

            <TiltCard className="bento-reveal zine-card bg-[#FFF1F2]/50 dark:bg-[#121215] p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[#F43F5E] mb-3">
                  04 · Verified WhatsApp & DSW approval
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mb-3">
                  Official clubs, verified by Student Welfare.
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Every club on ClubSync has verified faculty endorsement, authentic WhatsApp invite links, live recruiting status, and CSV attendee exports for club leads.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-5 text-xs font-semibold text-[#BE123C]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Zero spam links
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> Live seat counts
                </span>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* SYMMETRIC THREE ROLE CARDS */}
      <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <span className="stamp-badge bg-[#F4F4F5] text-[#111827] border-[#E5E7EB] mb-3">
            Three live portals
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
            Built for everyone on{" "}
            <span className="font-serif-accent font-normal text-[#111827]">campus.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TiltCard className="zine-card p-7 flex flex-col justify-between h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] text-[#111827] border border-[#E5E7EB] flex items-center justify-center mb-5">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                Portal 01
              </div>
              <h3 className="font-display text-2xl font-bold mb-2">Student Hub</h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
                Personalized picks, 3D trending clubs ring, deadlines ticker, one-tap RSVPs, bookmarks, and AI campus scout.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchRole("student", "/home")}
              className="zine-btn w-full bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Launch Student View <ArrowRight className="w-4 h-4" />
            </button>
          </TiltCard>

          <TiltCard className="zine-card p-7 flex flex-col justify-between h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#F0FDFA] text-[#0D9488] border border-[#99F6E4] flex items-center justify-center mb-5">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                Portal 02
              </div>
              <h3 className="font-display text-2xl font-bold mb-2">Club Admin Studio</h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
                Live club profile preview, event creator with poster preview, announcement composer, charts, and CSV registrant export.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchRole("club_admin", "/club-admin")}
              className="zine-btn w-full bg-[#0D9488] text-white border-[#0D9488] py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Launch Club Admin <ArrowRight className="w-4 h-4" />
            </button>
          </TiltCard>

          <TiltCard className="zine-card p-7 flex flex-col justify-between h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#FFF1F2] text-[#F43F5E] border border-[#FECDD3] flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                Portal 03
              </div>
              <h3 className="font-display text-2xl font-bold mb-2">Super Admin (DSW)</h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
                Approve new club proposals with animations, moderate event flags, manage campus categories, and track platform metrics.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchRole("super_admin", "/super-admin")}
              className="zine-btn w-full bg-[#F43F5E] text-white border-[#F43F5E] py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Launch Super Admin <ArrowRight className="w-4 h-4" />
            </button>
          </TiltCard>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div className="zine-card bg-gradient-to-r from-[#F4F4F5] via-[#FAFAFA] to-[#F0FDFA] dark:from-[#121215] dark:to-[#1A1A1F] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-semibold tracking-wide mb-2 text-[#111827]">
              Ready for freshers & seniors
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Grab your SGT Campus Pass.
            </h2>
          </div>
          <Link
            to="/auth"
            className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-7 py-3.5 text-sm font-semibold flex items-center gap-2 shrink-0"
          >
            Continue with University Email <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
