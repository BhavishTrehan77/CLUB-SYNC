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
  },
  {
    id: 2,
    source: "Instagram Story · Expired",
    text: "AUDITIONS MOVED TO CENTRAL LAWN! Link in bio broken :/",
  },
  {
    id: 3,
    source: "Notice Board Photo",
    text: "Registration closes tonight 11:59 PM (Google Form missing)",
  },
  {
    id: 4,
    source: "Hostel Group Chat",
    text: "Wait... did the Design Guild already recruit last week?",
  },
];

export default function LandingPage() {
  const { user, isAuthenticated, approvedClubs, publishedEvents } = useApp();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [orderedMode, setOrderedMode] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
      });

      gsap.from(".bento-reveal", {
        scrollTrigger: {
          trigger: ".bento-grid-wrap",
          start: "top 82%",
        },
        y: 20,
        opacity: 0,
        duration: 0.55,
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
    if (role === "student") {
      navigate(route);
      return;
    }
    if (isAuthenticated && (user.role === role || user.role === "super_admin")) {
      navigate(route);
      return;
    }
    navigate("/auth");
  };

  return (
    <div ref={rootRef} className="overflow-hidden">
      {/* EDITORIAL HERO */}
      <section className="relative min-h-[82vh] flex items-center border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 z-10">
            <div className="hero-reveal inline-flex flex-wrap items-center gap-2 mb-6">
              <SgtLogoBadge className="py-1 px-3" />
              <span className="stamp-badge bg-[var(--surface)] text-[var(--ink-muted)]">
                SGT University, Gurugram · Winter 2026
              </span>
            </div>

            <h1 className="hero-reveal font-editorial text-5xl sm:text-6xl xl:text-[4.6rem] font-semibold tracking-[-0.02em] leading-[1.02] text-[var(--ink-heading)] mb-6">
              Every club.{" "}
              <span className="italic text-[var(--accent-highlight)]">
                Every event.
              </span>{" "}
              One campus hub.
            </h1>

            <p className="hero-reveal text-lg text-[var(--ink-muted)] max-w-xl leading-relaxed mb-8">
              Discover all {approvedClubs.length} SGT University clubs, reserve event seats in one tap, and bring student communities together in one organized campus ecosystem.
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-3.5">
              <MagneticButton
                onClick={() => navigate("/auth")}
                className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-6 py-3.5 text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                Sign up with @sgtuniversity.ac.in <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <Link
                to="/home"
                className="editorial-btn bg-[var(--surface)] text-[var(--ink)] px-6 py-3.5 text-sm font-semibold flex items-center gap-2"
              >
                Open Student Dashboard
              </Link>
            </div>

            {/* Live Metrics Strip */}
            <div className="hero-reveal mt-10 grid grid-cols-3 gap-4 max-w-md editorial-card px-5 py-4 text-center">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink-heading)]">
                  <CountUp target={approvedClubs.length} />
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  Active Clubs
                </div>
              </div>
              <div className="border-x border-[var(--border)] px-3">
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--accent-highlight)]">
                  <CountUp target={publishedEvents.length} />
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  Events
                </div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink-heading)]">
                  <CountUp
                    target={approvedClubs.reduce((s, c) => s + (c.followersCount || 0), 0)}
                  />
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  Club Follows
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 3D Campus Stage */}
          <div className="lg:col-span-6 relative h-[380px] sm:h-[480px] lg:h-[520px] rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-lg overflow-hidden">
            <HeroCanvas />
            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between">
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-[var(--ink)]">
                Interactive 3D Campus
              </span>
              <span className="rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--ink-heading)] px-3 py-1 text-xs font-semibold">
                Drag to Orbit
              </span>
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap justify-center gap-2">
              {["Calendar Cube", "Code Brackets", "DSLR Lens", "Megaphone", "Music"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-sm px-3 py-1 text-[11px] font-medium text-[var(--ink)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE STRIP */}
      <div className="border-b border-[var(--border)] bg-[var(--surface-soft)] text-[var(--ink)] py-3 overflow-hidden">
        <div className="animate-marquee text-xs font-semibold flex items-center gap-8">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-center gap-8">
              <span className="text-[var(--accent-highlight)]">✦ Central Lawn Amphitheatre</span>
              <span>Auditorium Main Block</span>
              <span className="text-[var(--accent-highlight)]">✦ Block B Innovation Lab</span>
              <span>Design Studio 304</span>
              <span className="text-[var(--accent-highlight)]">✦ Seminar Hall 1 &amp; 2</span>
              <span>Incubation Hub Block C</span>
              <span className="text-[var(--accent-highlight)]">✦ SGT Turf Ground</span>
            </div>
          ))}
        </div>
      </div>

      {/* PROBLEM: CHAOS TO ORDER */}
      <section id="problem" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="stamp-badge bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/25 mb-4">
              The campus problem
            </span>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.04] text-[var(--ink-heading)] mb-5">
              Campus life shouldn&apos;t live in{" "}
              <span className="italic text-[var(--accent-highlight)]">
                buried forwards.
              </span>
            </h2>
            <p className="text-base text-[var(--ink-muted)] leading-relaxed mb-6">
              Students miss auditions when posters vanish in 24-hour stories, venues shift in muted group chats, and there&apos;s no single directory showing which societies are recruiting.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOrderedMode((o) => !o)}
                className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-5 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                {orderedMode ? (
                  <>
                    <MessageSquareWarning className="w-4 h-4" /> Replay Chaos
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Snap Into ClubSync
                  </>
                )}
              </button>
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                {orderedMode ? "Synced timeline" : "Click to organize"}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="editorial-card p-6 sm:p-8 bg-[var(--surface-soft)] min-h-[340px] flex flex-col justify-center">
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-[var(--border)]">
                <span className="text-xs font-bold text-[var(--ink)]">
                  {orderedMode ? "✓ ClubSync Unified Timeline" : "✕ Before ClubSync"}
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 border text-xs font-semibold ${
                    orderedMode
                      ? "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30"
                      : "bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/30"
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
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs p-4 text-[var(--ink)] transition-all duration-300"
                    >
                      <div className="text-xs font-semibold text-[var(--ink-muted)] mb-1.5">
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
                    },
                    {
                      tag: "Dec 5 · 9:00 AM",
                      title: "SGT Winter HackSprint",
                      venue: "Auditorium & Block B",
                      badge: "RSVP Open",
                    },
                    {
                      tag: "Dec 4 · 5:30 PM",
                      title: "Unplugged Lawn Jam",
                      venue: "Central Lawn Stage",
                      badge: "Free Pass",
                    },
                    {
                      tag: "Recruiting Now",
                      title: "Pixel & Ink Design Guild",
                      venue: "1-Tap Follow & Alerts",
                      badge: "Verified",
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs p-4 transition-all duration-300"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-semibold text-[var(--accent-highlight)]">
                          {item.tag}
                        </span>
                        <span className="rounded-full bg-[var(--emerald-soft)] text-[var(--emerald-ink)] px-2.5 py-0.5 text-[11px] font-semibold">
                          {item.badge}
                        </span>
                      </div>
                      <div className="font-display font-bold text-sm text-[var(--ink-heading)]">
                        {item.title}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)] flex items-center gap-1 mt-1">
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

      {/* HOW IT WORKS 2x2 BENTO */}
      <section
        id="how-it-works"
        className="border-y border-[var(--border)] bg-[var(--surface)]/60 py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bento-grid-wrap">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)] mb-3">
                How ClubSync works
              </span>
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-heading)]">
                From fresher day-one to{" "}
                <span className="italic text-[var(--accent-highlight)]">
                  core team.
                </span>
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-sm">
              Engineered specifically around SGT University departments, venues, and club workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TiltCard className="bento-reveal editorial-card p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[var(--accent-highlight)] mb-3">
                  01 · Personalized discovery
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-3">
                  Select your interests. Get a custom campus feed.
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                  Whether you&apos;re in B.Tech CSE, B.Des, BBA, or Allied Health, ClubSync surfaces workshops, auditions, and recruiting clubs tailored to you.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Design", "Coding", "Photography", "Robotics", "Music"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </TiltCard>

            <TiltCard className="bento-reveal editorial-card p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[var(--emerald-ink)] mb-3">
                  02 · One-tap registration &amp; ICS
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-3">
                  No scattered Google Forms.
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Your university profile auto-fills event RSVPs. Export `.ics` calendar invites and track closing registration deadlines in real time.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3.5 flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-2 text-[var(--ink)]">
                  <Calendar className="w-4 h-4 text-[var(--accent-highlight)]" /> Pass #SGT-204
                </span>
                <span className="rounded-full bg-[var(--emerald)] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  Confirmed
                </span>
              </div>
            </TiltCard>

            <TiltCard className="bento-reveal editorial-card p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[var(--accent-highlight)] mb-3">
                  03 · AI Campus Assistant
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-3">
                  &ldquo;I like design, what can I join?&rdquo;
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Ask in natural language. Get direct club cards, meeting venues, and this week&apos;s open events immediately.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  to="/ai"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-highlight)] hover:underline"
                >
                  Open AI Assistant <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </TiltCard>

            <TiltCard className="bento-reveal editorial-card p-7 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-semibold text-[var(--rose-ink)] mb-3">
                  04 · DSW-verified governance
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-3">
                  Official societies endorsed by Student Welfare.
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Every club on ClubSync carries verified faculty endorsement, official invite links, live recruiting status, and CSV attendee exports for club leads.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-5 text-xs font-semibold text-[var(--ink-heading)]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--emerald)]" /> Verified clubs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[var(--accent-highlight)]" /> Live seat counts
                </span>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* THREE ROLE PORTALS */}
      <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)] mb-3">
            Three live portals
          </span>
          <h2 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-heading)]">
            Built for everyone on{" "}
            <span className="italic text-[var(--accent-highlight)]">campus.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TiltCard className="editorial-card p-7 flex flex-col justify-between h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)] flex items-center justify-center mb-5">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                Portal 01
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-2">
                Student Workspace
              </h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
                Editorial campus dashboard, club discovery, event calendar, personal My Space, and AI Assistant.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchRole("student", "/home")}
              className="editorial-btn w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Launch Student View <ArrowRight className="w-4 h-4" />
            </button>
          </TiltCard>

          <TiltCard className="editorial-card p-7 flex flex-col justify-between h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border border-[var(--emerald)]/30 flex items-center justify-center mb-5">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                Portal 02
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-2">
                Club Admin Studio
              </h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
                Live club profile preview, event creator, announcement broadcaster, analytics, and CSV registrant export.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchRole("club_admin", "/club-admin")}
              className="editorial-btn w-full bg-[var(--surface-soft)] hover:bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--border-strong)] py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Launch Club Admin <ArrowRight className="w-4 h-4" />
            </button>
          </TiltCard>

          <TiltCard className="editorial-card p-7 flex flex-col justify-between h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[var(--rose-soft)] text-[var(--rose-ink)] border border-[var(--rose)]/30 flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                Portal 03
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--ink-heading)] mb-2">
                Super Admin (DSW)
              </h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
                Review club proposals, moderate event flags, manage campus categories, and oversee university engagement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchRole("super_admin", "/super-admin")}
              className="editorial-btn w-full bg-[var(--surface-soft)] hover:bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--border-strong)] py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Launch Super Admin <ArrowRight className="w-4 h-4" />
            </button>
          </TiltCard>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div className="editorial-card bg-[var(--bg-elevated)] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-semibold tracking-wide mb-2 text-[var(--accent-highlight)]">
              Ready for freshers &amp; seniors
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-tight text-[var(--ink-heading)]">
              Enter SGT&apos;s Campus Ecosystem.
            </h2>
          </div>
          <Link
            to="/auth"
            className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-7 py-3.5 text-sm font-semibold flex items-center gap-2 shrink-0"
          >
            Continue with University Email <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
